export const isExist = (value) => {
	if (value === undefined || value === null || value === '') {
		return false;
	}
	if (Array.isArray(value) && value.length === 0) {
		return false;
	}
	if (typeof value === 'object' && Object.keys(value).length === 0) {
		return false;
	}
	if (typeof value === 'string' && value.trim() === '') {
		return false;
	}
	if (typeof value === 'number' && value === 0) {
		return false;
	}
	return true;
}

/**
 * Keeps b, strong, i, em, span, a and br with class, style, href, target and rel, and shows any
 * other tag as text (&lt;tag&gt;). Each kept tag is written again from the attributes it keeps, so
 * an unquoted or slash-separated attribute (<a onclick=…>, <b/onmouseover=…>) can't get through;
 * href must be a safe URL (sanitizeURL) and style must not load anything. Links that open a new tab
 * get rel="noopener noreferrer".
 *
 * A tag name is read as the browser reads it, up to a space, / or > (<a_ onfocus=…> is the tag
 * a_, not a). A tag that is never closed (<img src=x onerror=…) would take its > from the markup
 * printed after this text, so a < that starts one after the last > is shown as text too.
 */
export const escapeHTML = (input = '') => {
	if (!input) {
		return '';
	}

	const allowedTags = ['b', 'strong', 'i', 'em', 'span', 'a', 'br'];
	const allowedAttrs = ['style', 'href', 'target', 'rel', 'class'];

	// A tag needs a >, so only the text up to the last one is searched. Past it, each < would be
	// tried against the whole rest of the text (seconds for a few KB of "<a<a<a").
	const text = String(input);
	const lastClose = text.lastIndexOf('>') + 1;

	const html = text.slice(0, lastClose).replace(/<([a-z][^\t\n\f\r />]*)([^>]*)>/gi, (match, tagName, attrs) => {
		const tag = tagName.toLowerCase();

		if (!allowedTags.includes(tag)) {
			return match.replace(/</g, '&lt;').replace(/>/g, '&gt;');
		}

		const kept = {};
		attrs.replace(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g, (attrMatch, name, dq, sq, uq) => {
			const attr = name.toLowerCase();
			if (!allowedAttrs.includes(attr) || attr in kept) {
				return '';
			}

			let value = decodeEntities(dq ?? sq ?? uq ?? '');

			if ('href' === attr) {
				value = sanitizeURL(value);
			} else if ('style' === attr && cssLoadsResource(value)) {
				value = null;
			}

			if (null !== value) {
				kept[attr] = value;
			}
			return '';
		});

		if ('_blank' === kept.target) {
			const rel = new Set((kept.rel || '').split(/\s+/).filter(Boolean));
			rel.add('noopener');
			rel.add('noreferrer');
			kept.rel = [...rel].join(' ');
		}

		const attrText = Object.entries(kept).map(([name, value]) => ` ${name}="${escapeAttr(value)}"`).join('');

		return `<${tag}${attrText}>`;
	}) + text.slice(lastClose);

	// Every tag before the last > was matched above; one after it is never closed. Nor is a comment
	// opened after the last -->, which would hide the markup that follows this text.
	const end = html.lastIndexOf('>') + 1;
	const commentEnd = html.lastIndexOf('-->');

	return (html.slice(0, end) + html.slice(end).replace(/<(?=[a-z!/?])/gi, '&lt;'))
		.replace(/<!--/g, (match, offset) => offset > commentEnd ? '&lt;!--' : match);
}

// Text of an attribute value as the browser reads it (&amp; → &, &#106; → j), read from an attribute
// of an inert <template>, where nothing is loaded or run. Attribute rules, not text rules: a name
// without ; that is followed by = or a letter stays as written (?a=1&section=2&copy=3 is not ?a=1§ion=2©=3).
const decodeEntities = (value) => {
	if (!value.includes('&') || 'undefined' === typeof document) {
		return value;
	}

	const template = document.createElement('template');
	template.innerHTML = `<i title="${value.replace(/"/g, '&quot;')}"></i>`;

	return template.content.firstElementChild?.getAttribute('title') ?? value;
}

const escapeAttr = (value) => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Returns a URL that is safe for href, src or CSS url(), or null.
 * Absolute URLs must use an allowed protocol; relative URLs (#section, ?query, /path, page.html) are kept as written.
 */
export const sanitizeURL = (inputUrl, allowedProtocols = ['http:', 'https:', 'mailto:', 'tel:']) => {
	if (typeof inputUrl !== 'string') {
		return null;
	}

	// Browsers ignore tabs/newlines inside URLs (java\nscript:), so drop control characters before checking
	// eslint-disable-next-line no-control-regex
	const value = inputUrl.replace(/[\u0000-\u001F\u007F]/g, '').trim();

	if (!value) {
		return null;
	}

	try {
		// Absolute URL (https://…, javascript:…, mailto:…)
		const url = new URL(value);

		return allowedProtocols.includes(url.protocol) ? url.toString() : null;
	} catch (err) {
		// No scheme, so it resolves against the current page and can't be javascript:, data:, etc.
		return value;
	}
}

/**
 * Returns a value that stays one CSS value: it can't end its declaration (;), its rule ({ }) or the
 * <style> element it is printed in (< >), can't hide characters behind CSS escapes (\) or comment
 * out what follows, and can't make the browser load anything. Control characters become spaces;
 * numbers are kept; a value that would load a resource, one with an unclosed quote, bracket or
 * parenthesis (which would carry on into the CSS printed after it), and anything that is not a
 * string, becomes ''. Images go through safeCSSUrl() in getCSS.js instead.
 */
export const sanitizeCSSValue = value => {
	if ('number' === typeof value) {
		return Number.isFinite(value) ? String(value) : '';
	}
	if ('string' !== typeof value) {
		return '';
	}

	const clean = value
		// eslint-disable-next-line no-control-regex
		.replace(/[\u0000-\u001F\u007F]+/g, ' ')
		.replace(/\/\*|\*\//g, '')
		.replace(/[{}<>;\\]/g, '')
		.trim();

	return cssLoadsResource(clean) || !isBalancedCSS(clean) ? '' : clean;
}

// Whether every quote, ( and [ in a value is closed, in order. Backslashes are already gone, so a
// quote can't be escaped. An open one would make the browser read the CSS after the value as part of it.
const isBalancedCSS = (text) => {
	const closers = [];
	let quote = '';

	for (const char of text) {
		if (quote) {
			quote = char === quote ? '' : quote;
		} else if ('"' === char || "'" === char) {
			quote = char;
		} else if ('(' === char || '[' === char) {
			closers.push('(' === char ? ')' : ']');
		} else if ((')' === char || ']' === char) && closers.pop() !== char) {
			return false;
		}
	}

	return !quote && !closers.length;
}

/**
 * Whether CSS text would make the browser load something (url(), src(), image(), image-set(),
 * @import…) or run script (expression(), javascript:). CSS escapes (\) and comments, which could
 * hide one of these, count as loading.
 */
export const cssLoadsResource = (css) => {
	const text = String(css ?? '');

	return /\\|\/\*/.test(text) || /(?:url|src|image|image-set|cross-fade|element|expression|paint)\s*\(|@import|javascript:/i.test(text);
}

// A CSS name as the browser reads it, escapes resolved (\69 → i, \m → m), lower-cased.
const decodeCSSName = (name) => name.replace(/\\(?:([0-9a-f]{1,6})\s?|([^\n]))/gi, (match, hex, char) => {
	if (undefined === hex) {
		return char;
	}
	const code = parseInt(hex, 16);

	return !code || code > 0x10FFFF || (code >= 0xD800 && code <= 0xDFFF) ? '\uFFFD' : String.fromCodePoint(code);
}).toLowerCase();

// A CSS name (ident chars or escapes of up to six hex digits) and, when one follows it, the ( of a
// function or the : of a property or scheme. A name is always taken whole, so the scan is linear.
const cssNamePattern = /((?:[\w-]|[^\x00-\x7F]|\\(?:[0-9a-f]{6}|[0-9a-f]{1,5}(?![0-9a-f]))\s?|\\[^\n0-9a-f])+)(\s*[(:])?/gi; // eslint-disable-line no-control-regex

// The rest of an @import rule, up to the ; that ends it. A ; inside a string or url() is part of the
// address (fonts.googleapis.com/css2?family=Inter:wght@400;700). As in the browser, an unclosed string
// ends at the line break or the end (a \ at the very end included) and an unclosed url( at the end,
// and the ; is optional: no part can fail, so the scan never backtracks and stays linear
// (url(url(url(…, "\"\"\"… or "\"\"…\ at the end don't rescan the rest).
const importRest = /(?:"(?:[^"\\\n]|\\(?:[\s\S]|$))*(?:"|\n|$)|'(?:[^'\\\n]|\\(?:[\s\S]|$))*(?:'|\n|$)|url\(\s*(?!["'\s])[^)]*(?:\)|$)|[^;])*;?/iy;

// Removes every @import rule, as written or escaped (@\69mport), up to its ; (or the end).
const removeCSSImports = (text) => {
	const atKeyword = /@((?:[\w-]|\\(?:[0-9a-f]{6}|[0-9a-f]{1,5}(?![0-9a-f]))\s?|\\[^\n0-9a-f])+)/gi;
	let result = '';
	let last = 0;
	let match;

	while ((match = atKeyword.exec(text))) {
		if ('import' !== decodeCSSName(match[1])) {
			continue;
		}
		importRest.lastIndex = atKeyword.lastIndex;
		importRest.exec(text);
		const end = importRest.lastIndex;

		result += text.slice(last, match.index);
		last = end;
		atKeyword.lastIndex = end;
	}

	return result + text.slice(last);
}

/**
 * Custom CSS (the Advanced panel's CSS box), cleaned so it stays CSS: comments, @import and the
 * script-like constructs (expression(), behavior:, -moz-binding:, javascript:) are removed, escaped
 * forms included (@\69mport), and so is anything that would end the <style> element it is printed in
 * (</style, <!--, -->). Selectors, media queries, url() backgrounds and fonts stay as written.
 * Anything that is not a string gives ''.
 */
export const sanitizeCustomCSS = (css) => {
	if ('string' !== typeof css) {
		return '';
	}

	// Line breaks as the browser reads them (\r\n, \r and \f are one \n), so @\69\r\nmport is seen as @import
	let text = css.replace(/\0/g, '').replace(/\r\n?|\f/g, '\n');
	let previous;
	let passes = 0;

	do {
		// Each removal can join the text around it into a new one (java<</style>script:): normal CSS
		// settles in a pass or two, so text that keeps changing is built to do that and is dropped.
		if (++passes > 10) {
			return '';
		}
		previous = text;

		// Comments go first, so a name split by one (@im/**/port) is seen whole below
		text = removeCSSImports(text.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, '').replace(/<\/style|<!--|-->/gi, ''))
			.replace(cssNamePattern, (match, name, next, offset, source) => {
				// A class or id in a selector (.javascript:hover) is not a property or a scheme
				if (!next || ['.', '#'].includes(source[offset - 1])) {
					return match;
				}
				const decoded = decodeCSSName(name).replace(/[\t\n\r]/g, '');

				if (next.endsWith('(')) {
					return 'expression' === decoded ? next : match;
				}
				if (['javascript', 'vbscript'].includes(decoded)) {
					return '';
				}
				// The property name goes; its value is then a parse error the browser skips
				return ['behavior', '-moz-binding', 'binding'].includes(decoded) ? next : match;
			});
	} while (text !== previous);

	return text;
}

/**
 * Keeps only simple inline markup, for HTML rendered with dangerouslySetInnerHTML.
 *
 * Kept: inline formatting (b, strong, i, em, u, s, del, ins, mark, small, sub, sup, code, kbd, abbr,
 * span, a and br) with class, title, target, rel, href (http, https, mailto, tel or relative) and,
 * unless `style: false`, a style that loads nothing (cssLoadsResource). Other elements are
 * unwrapped, so their text stays; script, style, iframe, svg, math, form fields and other active
 * elements are removed with their content. Comments and any other attribute (onerror, onclick,
 * src…) are dropped. Links that open a new tab get rel="noopener noreferrer".
 *
 * The input is parsed into an inert <template>, so nothing in it runs or loads while it is cleaned.
 *
 * HTML from another server (api.bplugins.com, api.wordpress.org, the template server) must not go
 * into dangerouslySetInnerHTML at all, even cleaned: render it with <SafeHTML> (Components/SafeHTML),
 * which builds React elements instead.
 */
export const sanitizeHTML = (input, { style = true } = {}) => {
	// A <template>'s content is inert and is a fragment. Unlike a document, a fragment's properties
	// can't be replaced by an element's name (<img name=body>).
	const template = document.createElement('template');
	template.innerHTML = String(input ?? '');
	const { content } = template;

	// Inline formatting is kept. Other tags are unwrapped, so their text stays,
	// except these, which go with their content.
	const allowedTags = ['b', 'strong', 'i', 'em', 'u', 's', 'del', 'ins', 'mark', 'small', 'sub', 'sup', 'code', 'kbd', 'abbr', 'span', 'a', 'br'];
	const droppedTags = ['script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'template', 'noscript', 'noembed', 'noframes', 'svg', 'math', 'textarea', 'select', 'option', 'button', 'input', 'form', 'link', 'meta', 'base', 'title', 'head', 'xmp', 'plaintext', 'audio', 'video', 'canvas'];
	const allowedAttrs = ['href', 'target', 'rel', 'class', 'title', ...(style ? ['style'] : [])];

	// A <form> answers form.nodeType, form.tagName, form.remove… with its field of that name
	// (<input name=nodeType>), which would let it pass as text with everything in it. So the dropped
	// elements, forms among them, go before any node is read, removed with the browser's own method.
	const removeNode = Element.prototype.remove;
	content.querySelectorAll(droppedTags.join()).forEach(node => removeNode.call(node));

	// Read through the browser's own getters too, so no element left can answer for itself
	const nodeType = Object.getOwnPropertyDescriptor(Node.prototype, 'nodeType').get;
	const tagName = Object.getOwnPropertyDescriptor(Element.prototype, 'tagName').get;

	const clean = parent => [...parent.childNodes].forEach(node => {
		const type = nodeType.call(node);

		if (8 === type) { // Comment
			node.remove();
			return;
		}
		if (1 !== type) return; // Text stays

		const tag = tagName.call(node).toLowerCase();
		if (droppedTags.includes(tag)) {
			removeNode.call(node);
			return;
		}

		clean(node);

		if (!allowedTags.includes(tag)) {
			node.replaceWith(...node.childNodes);
			return;
		}

		// Loop through attributes and sanitize
		[...node.attributes].forEach(attr => {
			if (!allowedAttrs.includes(attr.name)) {
				node.removeAttribute(attr.name);
				return;
			}

			if ('style' === attr.name && cssLoadsResource(attr.value)) {
				node.removeAttribute('style');
				return;
			}

			if (attr.name === 'href') {
				const sanitizeHref = sanitizeURL(attr.value);

				if (sanitizeHref) {
					node.setAttribute('href', sanitizeHref)
				} else {
					node.removeAttribute('href');
				}
			}
		});

		// A new tab must not get a handle on this page (window.opener)
		if ('_blank' === node.getAttribute('target')) {
			const rel = new Set((node.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
			rel.add('noopener');
			rel.add('noreferrer');
			node.setAttribute('rel', [...rel].join(' '));
		}
	});
	clean(content);

	return template.innerHTML;
}

export const sanitizeInput = (input) => {
	return input.replace(/[<>]/g, '').replace(/javascript:/gi, '').replace(/on\w+=/gi, '').trim();
};

//-------- Sanitize SVG ----------//
// An icon's elements: SVG, or no namespace at all (an icon written without xmlns, which HTML reads as SVG)
const SVG_NAMESPACES = ['http://www.w3.org/2000/svg', null];

// For the <style> of an icon (SVGSanitizer.scopeStyles): a @keyframes name the output can print as it is
const svgIdentPattern = /^-?[_a-zA-Z\u00A0-\uFFFF][\w\u00A0-\uFFFF-]*$/;

// A @keyframes name without the suffix of an earlier cleaning (spin-bPlSvg-1x2y3z → spin)
const svgPlainName = name => String(name).replace(/-bPlSvg-[0-9a-z]+$/, '');

// A selector without the scope of an earlier cleaning. Taken apart by length, not by a pattern with a
// back-reference, which would be slow on a long selector.
const svgUnscope = selector => {
	const match = /^:where\(\.bPlSvg-([0-9a-z]+)\) :is\(/.exec(selector);
	if (!match) {
		return selector;
	}
	const middle = `), :where(.bPlSvg-${match[1]}):is(`;
	const length = (selector.length - match[0].length - middle.length - 1) / 2;
	const inner = selector.slice(match[0].length, match[0].length + length);

	return Number.isInteger(length) && length >= 0 && selector === `${match[0]}${inner}${middle}${inner})` ? inner : selector;
};

// Declarations with each animation name that is one of the icon's @keyframes given that icon's suffix
const svgAnimationNames = (declarations, names, id) => names.size ? declarations.replace(/(^|;)(\s*(?:-webkit-)?animation(?:-name)?\s*:)([^;]*)/gi, (match, start, property, value) => start + property + value.replace(/[\w\u00A0-\uFFFF-]+/g, word => {
	const name = svgPlainName(word);

	return names.has(name) ? (id ? `${name}-bPlSvg-${id}` : name) : word;
})) : declarations;

export class SVGSanitizer {
	constructor(options = {}) {
		this.defaultOptions = {
			allowedTags: [
				'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline',
				'polygon', 'text', 'tspan', 'defs', 'clipPath', 'mask', 'linearGradient',
				'radialGradient', 'stop', 'style', 'title', 'desc'
			],
			allowedAttributes: [
				// Core
				'id', 'class', 'style', 'transform', 'xmlns', 'xmlns:xlink', 'version',
				'baseProfile', 'xml:space',
				// Geometry
				'd', 'x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'points',
				'x1', 'y1', 'x2', 'y2', 'viewBox', 'preserveAspectRatio', 'overflow',
				// Paint
				'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width',
				'stroke-linecap', 'stroke-linejoin', 'stroke-opacity', 'stroke-dasharray',
				'stroke-dashoffset', 'stroke-miterlimit', 'opacity', 'color',
				'paint-order', 'vector-effect', 'shape-rendering', 'display', 'visibility',
				// Clipping and masking
				'clip-path', 'clip-rule', 'clipPathUnits', 'mask', 'maskUnits',
				'maskContentUnits',
				// Gradients
				'offset', 'stop-color', 'stop-opacity', 'gradientUnits',
				'gradientTransform', 'spreadMethod', 'fx', 'fy', 'fr',
				// Text
				'dx', 'dy', 'text-anchor', 'dominant-baseline', 'alignment-baseline',
				'font-family', 'font-size', 'font-style', 'font-weight',
				'letter-spacing', 'word-spacing', 'textLength', 'lengthAdjust',
				// Accessibility
				'role', 'focusable', 'aria-hidden', 'aria-label', 'aria-labelledby',
				'aria-describedby'
			],
			allowedProtocols: ['http', 'https', 'data'],
			removeScripts: true,
			removeEvents: true,
			removeExternalResources: true,
			sanitizeStyle: true
		};

		this.options = { ...this.defaultOptions, ...options };

		// The markup is parsed as XML, which is case sensitive, but the markup this
		// output is injected into (innerHTML) is not. Names are therefore matched
		// lower-cased, so `onLoad` is caught the same way `onload` is - it would
		// otherwise survive here and turn back into a live handler in the page.
		this.allowedTagSet = new Set(this.options.allowedTags.map(tag => tag.toLowerCase()));
		this.allowedAttributeSet = new Set(this.options.allowedAttributes.map(attr => attr.toLowerCase()));

		// Attributes that hold words rather than CSS (aria-* too)
		this.textAttributes = new Set(['id', 'class', 'role', 'focusable']);
	}

	sanitize(svgString) {
		if ('string' !== typeof svgString || '' === svgString.trim()) {
			return '';
		}

		const doc = new DOMParser().parseFromString(svgString, 'image/svg+xml');
		const root = doc.documentElement;

		// Malformed markup does not throw: the parser hands back a <parsererror>
		// tree, which would otherwise be serialised straight into the page.
		// The root must be a real SVG element: <s:svg> or an <svg> in the HTML namespace is no SVG once
		// the output is read as HTML, so neither would its content be.
		if (!root || 'svg' !== root.nodeName.toLowerCase() || !SVG_NAMESPACES.includes(root.namespaceURI) || doc.getElementsByTagName('parsererror').length) {
			return '';
		}

		this.removeForeignElements(root);
		this.removeNonElementNodes(root);
		this.removeScripts(doc);
		this.sanitizeElements(doc);

		// The root itself can be removed (too many attributes)
		if (!doc.documentElement) {
			return '';
		}
		this.scopeStyles(doc.documentElement);

		return new XMLSerializer().serializeToString(doc.documentElement);
	}

	// In the page, a <style> in an icon would style the whole page (p{display:none}). So every rule is
	// limited to its icon: the root gets a class made from its CSS (bPlSvg-<hash>), and each selector
	// matches only the root and what is in it. :where() adds no weight, so the page's own CSS wins or loses
	// as before. @keyframes get a name of their own, which the animations of this icon follow. @media and
	// @supports stay; everything else (@font-face, @property, @layer, @import, nested rules…) goes.
	// Cleaning a cleaned icon again gives the same result.
	scopeStyles(root) {
		const elements = [root, ...Array.from(root.querySelectorAll('*'))];
		const styles = elements.filter(element => 'style' === element.localName.toLowerCase());

		if (!styles.length) {
			return;
		}

		// The browser reads the CSS, in a document that is never shown. Without one (no DOM) a rule can't
		// be limited to the icon, so the CSS goes rather than stay page-wide.
		const inert = 'undefined' !== typeof document && document.implementation?.createHTMLDocument ? document.implementation.createHTMLDocument('') : null;
		const first = inert && this.scopeCss(inert, styles.map(({ textContent }) => textContent));
		const scoped = first && this.scopeCss(inert, first.css);

		styles.forEach((style, i) => {
			const css = scoped?.css[i] || '';
			// Re-serialised CSS is checked again: nothing the first check removed may come back
			style.textContent = this.options.sanitizeStyle && this.hasExternalUrl(css) ? '' : css;
		});

		if (!scoped) {
			return;
		}

		const classes = (root.getAttribute('class') || '').split(/\s+/).filter(name => name && !/^bPlSvg-[0-9a-z]+$/.test(name));
		root.setAttribute('class', [...classes, `bPlSvg-${scoped.id}`].join(' '));

		// An animation named in a style attribute follows its @keyframes
		if (scoped.names.size) {
			elements.forEach(element => {
				const value = element.getAttribute('style');
				if (value && /animation/i.test(value)) {
					element.setAttribute('style', svgAnimationNames(value, scoped.names, scoped.id));
				}
			});
		}
	}

	// The CSS of each <style>, every rule limited to the class bPlSvg-<id>. Run twice (scopeStyles): the
	// second run reads the first one's output as the browser does, so a third run changes nothing.
	// null when the browser gives no style sheet to read.
	scopeCss(inert, texts) {
		const sheets = texts.map(text => {
			const style = inert.createElement('style');
			style.textContent = text;
			inert.head.appendChild(style);
			if (style.sheet) {
				return style.sheet;
			}

			// A browser that reads no CSS in a document that is never shown
			style.remove();
			try {
				const sheet = new CSSStyleSheet();
				sheet.replaceSync(text);
				return sheet;
			} catch {
				return null;
			}
		});
		if (!sheets.some(Boolean)) {
			return null;
		}
		const list = rules => Array.from(rules || []);

		// The names of this icon's @keyframes, without an earlier suffix
		const names = new Set();
		// @media and @supports deeper than this go: CSS nested thousands deep would overflow the stack
		const maxDepth = 10;
		const collect = (rules, depth = 0) => list(rules).forEach(rule => {
			if (7 === rule.type) { // CSSRule.KEYFRAMES_RULE
				names.add(svgPlainName(rule.name));
			} else if ((4 === rule.type || 12 === rule.type) && depth < maxDepth) { // MEDIA_RULE, SUPPORTS_RULE
				collect(rule.cssRules, depth + 1);
			}
		});
		sheets.forEach(sheet => collect(sheet?.cssRules));

		const print = (rules, id, depth = 0) => list(rules).map(rule => {
			if (1 === rule.type) { // STYLE_RULE: only the declarations, a nested rule could reach out of the icon
				// :root is the icon's root, as in the icon's own file (:root{--speed:2s} is common)
				const plain = svgUnscope(rule.selectorText).replace(/:where\(\.bPlSvg-[0-9a-z]+\)/g, ':root');
				const selector = id ? plain.replace(/:root(?![\w-])/gi, `:where(.bPlSvg-${id})`) : plain;
				const declarations = svgAnimationNames(rule.style.cssText, names, id);

				return `${id ? `:where(.bPlSvg-${id}) :is(${selector}), :where(.bPlSvg-${id}):is(${selector})` : selector}{${declarations}}`;
			}
			if (7 === rule.type) {
				const name = svgPlainName(rule.name);

				return svgIdentPattern.test(name) ? `@keyframes ${id ? `${name}-bPlSvg-${id}` : name}{${list(rule.cssRules).map(({ keyText, style }) => `${keyText}{${style.cssText}}`).join('')}}` : '';
			}
			if ((4 === rule.type || 12 === rule.type) && depth < maxDepth) {
				return `@${4 === rule.type ? 'media' : 'supports'} ${4 === rule.type ? rule.media.mediaText : rule.conditionText}{${print(rule.cssRules, id, depth + 1)}}`;
			}

			return '';
		}).join('');

		// The id comes from the CSS without any id, so a cleaned icon gets the same one again
		const plain = sheets.map(sheet => print(sheet?.cssRules, '')).join('\n');
		let hash = 5381;
		for (let i = 0; i < plain.length; i++) {
			hash = ((hash * 33) ^ plain.charCodeAt(i)) >>> 0;
		}
		const id = hash.toString(36);

		const css = sheets.map(sheet => print(sheet?.cssRules, id));
		sheets.forEach(sheet => sheet?.ownerNode?.remove());

		return { css, id, names };
	}

	// The output is injected as HTML, which reads some elements differently from XML:
	// - An HTML element (xmlns="http://www.w3.org/1999/xhtml") is live HTML there, and an HTML form
	//   answers form.remove, form.localName… with its field of that name, which stops the cleaning.
	// - A prefixed element (<s:style>) is an unknown HTML element there, not the SVG one that was checked.
	// - <title> and <desc> hold HTML: an empty <style/> in one is an open <style> there, which turns
	//   the text after it into live CSS for the page. They keep only their text.
	// So these go first, removed with the browser's own method, before any of their properties is read.
	removeForeignElements(root) {
		const removeNode = Element.prototype.remove;
		const prefix = Object.getOwnPropertyDescriptor(Element.prototype, 'prefix').get;
		const namespace = Object.getOwnPropertyDescriptor(Element.prototype, 'namespaceURI').get;

		Array.from(root.querySelectorAll('*')).forEach(element => {
			if (null !== prefix.call(element) || !SVG_NAMESPACES.includes(namespace.call(element))) {
				removeNode.call(element);
			}
		});

		// By name, any case: the cleaning matches tags case-insensitively, so a <TITLE> is kept, and the
		// HTML parser reads it as a title. A selector is case-sensitive in this XML document.
		Array.from(root.querySelectorAll('*')).forEach(element => {
			if (['title', 'desc'].includes(element.localName.toLowerCase()) && element.firstElementChild) {
				const text = element.textContent;
				element.textContent = text;
			}
		});
	}

	// The output is injected as HTML, which reads comments, CDATA sections and processing instructions
	// differently from XML (<!--> closes a comment at once, <?…> ends at the first >), so what was inside
	// one could become live markup. They are serialised as written, not escaped. Only elements and text
	// are kept; a CDATA section becomes text, which the serialiser escapes.
	removeNonElementNodes(root) {
		const stack = [root];

		while (stack.length) {
			Array.from(stack.pop().childNodes).forEach(node => {
				if (1 === node.nodeType) { // Element
					stack.push(node);
				} else if (4 === node.nodeType) { // CDATA section
					node.replaceWith(node.ownerDocument.createTextNode(node.data));
				} else if (3 !== node.nodeType) { // Comment, processing instruction…
					node.remove();
				}
			});
		}
	}

	// Sanitize from a File object / URL
	async sanitizeFile(file) {
		const response = await fetch(file);
		const svgText = await response.text();

		return this.sanitize(`${svgText}`);
	}

	removeScripts(doc) {
		if (!this.options.removeScripts) {
			return;
		}

		Array.from(doc.querySelectorAll('*')).forEach(element => {
			if (element.localName.toLowerCase().includes('script')) {
				element.remove();
			}
		});
	}

	sanitizeElements(doc) {
		Array.from(doc.querySelectorAll('*')).forEach(element => {
			const tagName = element.localName.toLowerCase();

			if (!this.allowedTagSet.has(tagName)) {
				element.remove();
				return;
			}

			// A <style> element's CSS is never seen by sanitizeAttributes().
			if ('style' === tagName && this.options.sanitizeStyle) {
				element.textContent = this.sanitizeCss(element.textContent);
			}

			this.sanitizeAttributes(element);
		});
	}

	sanitizeAttributes(element) {
		// No real SVG element has this many; removing thousands one at a time would take seconds
		if (element.attributes.length > 200) {
			Element.prototype.remove.call(element);
			return;
		}

		Array.from(element.attributes).forEach(attr => {
			// The case-preserved name: removeAttribute() is case sensitive on an XML
			// document, so removing by a lower-cased name silently does nothing.
			const name = attr.name;
			const lowerName = name.toLowerCase();
			const value = attr.value;

			if (this.options.removeEvents && lowerName.startsWith('on')) {
				element.removeAttribute(name);
				return;
			}

			if (this.options.removeExternalResources && ('href' === lowerName || lowerName.endsWith(':href')) && !this.isAllowedUrl(value)) {
				element.removeAttribute(name);
				return;
			}

			// A gradient may take its colours from another gradient of this icon (Inkscape, Illustrator)
			if (('href' === lowerName || 'xlink:href' === lowerName) && /^#[^\s"'()\\<>]+$/.test(value) && ['lineargradient', 'radialgradient'].includes(element.localName.toLowerCase())) {
				return;
			}

			const baseName = lowerName.replace('xlink:', '');
			if (!this.allowedAttributeSet.has(lowerName) && !this.allowedAttributeSet.has(baseName)) {
				element.removeAttribute(name);
				return;
			}

			// url() may only reference a fragment of this same document; anything
			// else - fill, clip-path, mask, style - is an external reference. Text
			// attributes (aria-label="Image (1)") are only checked for url().
			if (this.options.removeExternalResources && (this.textAttributes.has(lowerName) || lowerName.startsWith('aria-') ? this.hasUrl(value) : this.hasExternalUrl(value))) {
				element.removeAttribute(name);
				return;
			}

			if ('style' === lowerName && this.options.sanitizeStyle) {
				element.setAttribute(name, this.sanitizeCss(value));
			}
		});
	}

	// Whether a text attribute holds a url() to anything but a fragment of this document.
	hasUrl(value) {
		if ('string' !== typeof value || !/url\s*\(/i.test(value)) {
			return false;
		}

		return Array.from(value.matchAll(/url\s*\(\s*['"]?([^'")]*)/gi))
			.some(([, target]) => !target.trim().startsWith('#'));
	}

	// Whether CSS (a style, or a value such as fill) would load something or run script once its
	// comments are gone: image-set(), an escaped u\72l() or @\69mport, behavior: … (cssLoadsResource).
	// A url() that points at a fragment of this document (url(#gradient)) is not loading anything.
	hasExternalUrl(value) {
		if ('string' !== typeof value) {
			return false;
		}

		// Any name of a fragment, quoted or not (Illustrator: url(#Dégradé_sans_nom), url(#_x31_))
		const css = this.stripCssComments(value).replace(/url\(\s*(?:'#[^'"()\\]*'|"#[^'"()\\]*"|#[^'"()\\\s]*)\s*\)/gi, '');

		// The properties (-ms-)behavior and (-moz-)binding, not overscroll-behavior or scroll-behavior. An
		// escaped name (\62 ehavior) has a backslash, which cssLoadsResource() refuses anyway.
		return cssLoadsResource(css) || /(?:^|[^\w-])(?:(?:-ms-)?behavior|(?:-moz-)?binding)\s*:/i.test(css);
	}

	stripCssComments(css) {
		return String(css || '').replace(/\/\*[\s\S]*?(?:\*\/|$)/g, '');
	}

	isAllowedUrl(url) {
		const value = String(url || '').trim();

		if (value.startsWith('#')) {
			return true;
		}

		if (/^data:/i.test(value)) {
			// Inline images only - never data:text/html and friends.
			return this.options.allowedProtocols.includes('data') && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(value);
		}

		try {
			return this.options.allowedProtocols.includes(new URL(value).protocol.replace(':', ''));
		} catch {
			return false;
		}
	}

	// CSS without its comments, or '' when anything in it would load or run (hasExternalUrl): a style
	// is dropped whole rather than patched, so no half-removed construct is left to rebuild itself.
	sanitizeCss(css) {
		const text = this.stripCssComments(css);

		return this.hasExternalUrl(text) ? '' : text;
	}
}

// Shared instance: rebuilding the allow lists on every render is wasted work,
// and a render sink can run this hundreds of times on one page. Memoise the
// result at the call site (useMemo on the raw markup) rather than re-sanitizing.
// PURE: the constructor only builds the allow lists, so a bundle that uses no SVG function can drop
// the class (and the fetch() of sanitizeFile) instead of keeping it for this line.
export const svgSanitizer = /*#__PURE__*/ new SVGSanitizer();

export const sanitizeSVG = (svg) => svgSanitizer.sanitize(svg);

/**
 * Seconds, as the Animation control saves them, in the milliseconds AOS reads from
 * data-aos-duration / data-aos-delay. A missing or invalid value gives `fallback` (in ms); 0 stays 0.
 */
export const secondsToMs = (seconds, fallback = 0) => {
	const number = Number(seconds);

	return null === seconds || undefined === seconds || '' === seconds || !Number.isFinite(number) ? fallback : Math.round(number * 1000);
}

/**
 * The documents a block can be in: the editor's iframe (where the block editor draws blocks) and
 * the page itself (the front end, and an editor that is not in an iframe).
 */
export const getEditorDocuments = () => {
	const docs = [];

	document.querySelectorAll('iframe[name="editor-canvas"]').forEach((frame) => {
		try {
			if (frame.contentDocument) {
				docs.push(frame.contentDocument);
			}
		} catch (e) {
			// A frame from another origin can't be read; it holds no blocks.
		}
	});
	docs.push(document);

	return docs;
}

/** The first element matching `selector` in the editor's iframe or, failing that, in the page. */
export const queryEditorElement = (selector) => {
	for (const doc of getEditorDocuments()) {
		const element = doc.querySelector(selector);

		if (element) {
			return element;
		}
	}

	return null;
}
