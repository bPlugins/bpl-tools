import { __ } from '@wordpress/i18n';
import { parse } from '@wordpress/blocks';
import { parse as parseRaw } from '@wordpress/block-serialization-default-parser';

// wp.ajax rejects with the data of wp_send_json_error() (often a message string), or with the
// jqXHR when the request itself failed.
export const ajaxErrorText = (error, fallback = __('The templates could not be loaded. Please try again.')) => {
	if ('string' === typeof error && error.trim()) return error;
	if (error?.message && 'string' === typeof error.message) return error.message;
	if (Array.isArray(error) && 'string' === typeof error[0]?.message) return error[0].message;

	return fallback;
};

// Called through the prototype: a form answers form.getAttributeNames… with its field of that name
const { matches, getAttribute, getAttributeNames, querySelectorAll } = Element.prototype;
const fragmentQuery = DocumentFragment.prototype.querySelectorAll;

// The browser drops tabs, line breaks and spaces in a scheme (java\tscript:), and the HTML parser has
// already decoded entities (javascript&colon;)
// eslint-disable-next-line no-control-regex
const isScriptURL = (value) => /^(?:javascript:|vbscript:|data:text\/html)/i.test(String(value).replace(/[\u0000-\u0020]+/g, ''));

// <noscript> is read as markup here and as text in the page, so what is in it can't be checked;
// <template> keeps its content out of reach of querySelectorAll; <base> and refresh change where links go
const refused = 'script, noscript, template, base, meta[http-equiv], [srcdoc]';

// Text for people, where javascript: at the start is only a word (alt='JavaScript: the basics')
const isTextAttribute = (name) => /^(?:alt|title|placeholder|aria-[\w-]+)$/i.test(name);

const isScriptElement = (element) => matches.call(element, refused) ||
	getAttributeNames.call(element).some((name) => {
		const value = getAttribute.call(element, name);

		// data-wp-bind--srcdoc / --on…: the Interactivity API sets the attribute named after the --
		return /^(?:on|data-wp-bind--(?:on|srcdoc))/i.test(name) || (!isTextAttribute(name) && isScriptURL(value)) ||
			// <animate attributeName='href' values='0;javascript:…'> sets a link, whatever is in values
			('attributename' === name.toLowerCase() && /href/i.test(value));
	});

// A <template> reads these start tags differently from the body (it keeps a <td> without a table, and
// <col><img onerror=…> keeps the image only in the body). Some code reads markup in a <template>.
const hasTableTag = (html) => /<(?:col|colgroup|caption|thead|tbody|tfoot|tr|td|th)[\s/>]/i.test(html);

const hasScriptElement = (root, query) => Array.from(query.call(root, '*')).some(isScriptElement);

// Whether HTML holds a script, an event handler (onerror=…) or a javascript: address. It is read in a
// document that runs nothing, in a body as the editor reads it, and also in a <template> when that
// reads it differently. HTML with SVG or MathML is read once more from what the first reading writes
// out, because that can read differently (<math><mtext><table><mglyph><style><img onerror=…>).
const hasScript = (html) => {
	const inert = document.implementation.createHTMLDocument('');
	const body = inert.createElement('body');
	body.innerHTML = html;

	if (hasScriptElement(body, querySelectorAll)) {
		return true;
	}

	if (/<(?:svg|math)/i.test(html)) {
		const again = inert.createElement('body');
		again.innerHTML = body.innerHTML;

		if (hasScriptElement(again, querySelectorAll)) {
			return true;
		}
	}

	if (hasTableTag(html)) {
		const template = inert.createElement('template');
		template.innerHTML = html;

		return hasScriptElement(template.content, fragmentQuery);
	}

	return false;
};

// A block attribute with an address in it (url, mediaUrl, link: { href })
const isURLKey = (key) => /url|href|link|src|action|uri/i.test(key);

// A block attribute with text for people in it, where "JavaScript: the basics" is only words
const isTextKey = (key) => /^name$|quote|tagline|title|label|text|content|alt|desc|caption|heading|placeholder|excerpt|question|answer|message|tooltip/i.test(key);

// A block may print a value in an attribute that decodes entities (javascript&colon;), so they are
// decoded first: by a <textarea> of a document that runs and loads nothing.
let decoder;
const decodeEntities = (value) => {
	if (!value.includes('&')) {
		return value;
	}
	decoder = decoder || document.implementation.createHTMLDocument('').createElement('textarea');
	decoder.innerHTML = value;

	return decoder.value;
};

// What a value is read as: 'url' an address, 'text' words for people, 'any' anything else. Any value but
// text is refused when it is a script address ({ "btn": "javascript:…" } could be printed as a link);
// in an address that holds also under a text key (link: { title }). A list's items keep the list's kind.
const kindOf = (key, kind) => {
	if (/^\d+$/.test(key)) {
		return kind;
	}
	if ('url' === kind || isURLKey(key)) {
		return 'url';
	}

	return isTextKey(key) ? 'text' : 'any';
};

// A tag that is never closed (<img src=x onerror=pwn() ) is dropped when the value is read alone, but the
// block's own markup after the value would close it. So the value is also read with each possible end.
const tagEnds = ['', '>', '">', "'>"];

const isSafeValue = (value, kind = 'any', depth = 0) => {
	if ('string' === typeof value) {
		return !('text' !== kind && isScriptURL(decodeEntities(value))) && (!value.includes('<') || !tagEnds.some((end) => hasScript(value + end)));
	}
	if (!value || 'object' !== typeof value) {
		return true;
	}

	return depth < 50 && Object.entries(value).every(([key, item]) => isSafeValue(item, kindOf(key, kind), depth + 1));
};

// A block as the block parser reads it: its attributes from the block comment (also those of a block
// that is not registered here) and its own HTML. The HTML between blocks is a block without a name; it
// is markup, checked for scripts as HTML (its text may start with "JavaScript:").
const isSafeBlock = ({ attrs, innerHTML, innerBlocks }) => isSafeValue(attrs) && isSafeValue(innerHTML, 'text') &&
	(innerBlocks || []).every(isSafeBlock);

/**
 * A template's blocks, or null when its markup holds a script. The editor and BlockPreview print
 * markup as it is, so an onerror in a heading would run in the administrator's browser. Checked: the
 * whole markup (as the published page gets it), and each block's own HTML and every value in its
 * block comment, inner blocks included. Markup is only checked, never rewritten, so a good template
 * keeps its blocks valid. The plugin's PHP cleans the markup too (README, step 4).
 */
export const parseSafeMarkup = (markup) => {
	if ('string' !== typeof markup) {
		return null;
	}

	try {
		if (hasScript(markup) || !parseRaw(markup).every(isSafeBlock)) {
			return null;
		}

		return parse(markup);
	} catch {
		return null;
	}
};
