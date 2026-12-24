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
 */
export const escapeHTML = (input = '') => {
	if (!input) {
		return '';
	}

	const allowedTags = ['b', 'strong', 'i', 'em', 'span', 'a', 'br'];
	const allowedAttrs = ['style', 'href', 'target', 'rel', 'class'];

	return String(input).replace(/<([a-z][a-z0-9]*)\b([^>]*)>/gi, (match, tagName, attrs) => {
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
	});
}

// Text of an attribute value as the browser reads it (&amp; → &, &#106; → j). A <textarea>'s content
// is only text, so nothing in the value is parsed as markup or runs.
const decodeEntities = (value) => {
	if (!value.includes('&') || 'undefined' === typeof document) {
		return value;
	}

	const textarea = document.createElement('textarea');
	textarea.innerHTML = value;
	return textarea.value;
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
 * numbers are kept; a value that would load a resource, and anything that is not a string, becomes ''.
 * Images go through safeCSSUrl() in getCSS.js instead.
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

	return cssLoadsResource(clean) ? '' : clean;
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
 * The input is parsed in an inert DOMParser document, so nothing in it runs or loads while it is
 * cleaned.
 *
 * HTML from another server (api.bplugins.com, api.wordpress.org, the template server) must not go
 * into dangerouslySetInnerHTML at all, even cleaned: render it with <SafeHTML> (Components/SafeHTML),
 * which builds React elements instead.
 */
export const sanitizeHTML = (input, { style = true } = {}) => {
	const parser = new DOMParser();
	const doc = parser.parseFromString(String(input ?? ''), 'text/html');

	// Inline formatting is kept. Other tags are unwrapped, so their text stays,
	// except these, which go with their content.
	const allowedTags = ['b', 'strong', 'i', 'em', 'u', 's', 'del', 'ins', 'mark', 'small', 'sub', 'sup', 'code', 'kbd', 'abbr', 'span', 'a', 'br'];
	const droppedTags = ['script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'template', 'noscript', 'noembed', 'noframes', 'svg', 'math', 'textarea', 'select', 'option', 'button', 'input', 'form', 'link', 'meta', 'base', 'title', 'head', 'xmp', 'plaintext', 'audio', 'video', 'canvas'];
	const allowedAttrs = ['href', 'target', 'rel', 'class', 'title', ...(style ? ['style'] : [])];

	const clean = parent => [...parent.childNodes].forEach(node => {
		if (8 === node.nodeType) { // Comment
			node.remove();
			return;
		}
		if (1 !== node.nodeType) return; // Text stays

		const tag = node.tagName.toLowerCase();
		if (droppedTags.includes(tag)) {
			node.remove();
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
	clean(doc.body);

	return doc.body.innerHTML;
}

export const sanitizeInput = (input) => {
	return input.replace(/[<>]/g, '').replace(/javascript:/gi, '').replace(/on\w+=/gi, '').trim();
};

//-------- Sanitize SVG ----------//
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
	}

	sanitize(svgString) {
		if ('string' !== typeof svgString || '' === svgString.trim()) {
			return '';
		}

		const doc = new DOMParser().parseFromString(svgString, 'image/svg+xml');
		const root = doc.documentElement;

		// Malformed markup does not throw: the parser hands back a <parsererror>
		// tree, which would otherwise be serialised straight into the page.
		if (!root || 'svg' !== root.localName.toLowerCase() || doc.getElementsByTagName('parsererror').length) {
			return '';
		}

		this.removeScripts(doc);
		this.sanitizeElements(doc);

		return new XMLSerializer().serializeToString(doc.documentElement);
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

			const baseName = lowerName.replace('xlink:', '');
			if (!this.allowedAttributeSet.has(lowerName) && !this.allowedAttributeSet.has(baseName)) {
				element.removeAttribute(name);
				return;
			}

			// url() may only reference a fragment of this same document; anything
			// else - fill, clip-path, mask, style - is an external reference.
			if (this.options.removeExternalResources && this.hasExternalUrl(value)) {
				element.removeAttribute(name);
				return;
			}

			if ('style' === lowerName && this.options.sanitizeStyle) {
				element.setAttribute(name, this.sanitizeCss(value));
			}
		});
	}

	hasExternalUrl(value) {
		if ('string' !== typeof value || !/url\s*\(/i.test(value)) {
			return false;
		}

		return Array.from(value.matchAll(/url\s*\(\s*['"]?([^'")]*)/gi))
			.some(([, target]) => !target.trim().startsWith('#'));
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

	sanitizeCss(css) {
		return String(css || '')
			.replace(/expression\s*\(/gi, '')
			.replace(/javascript:/gi, '')
			.replace(/behavior\s*:/gi, '')
			.replace(/binding\s*:/gi, '')
			.replace(/@import[^;]*;?/gi, '')
			.replace(/url\s*\(\s*(['"]?)(?!#)[^)]*\)/gi, 'none');
	}
}

// Shared instance: rebuilding the allow lists on every render is wasted work,
// and a render sink can run this hundreds of times on one page. Memoise the
// result at the call site (useMemo on the raw markup) rather than re-sanitizing.
export const svgSanitizer = new SVGSanitizer();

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
