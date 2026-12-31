/**
 * Limits a block's custom CSS (Advanced > Custom CSS) to the block itself.
 *
 * The browser reads the CSS in a document that is not shown, and the rules are printed again from what
 * it read, so an unclosed { or quote can't reach past them. Each selector then matches only the block
 * (#id) and what is in it: `.x` becomes `:where(#id) :is(.x), :where(#id):is(.x)`. :where() adds no
 * weight, so the user's selector keeps its own, and `#id .x` or `#id:hover` keep working.
 * @media, @supports and @container stay; @keyframes get a name of their own for the block; rules that
 * act on the whole page (@font-face, @import, @layer, @property, @page, @scope…) are dropped.
 *
 * Without a DOM (a build or a server) nothing can be checked, so nothing is printed.
 *
 * On the page Advanced/style.js passes a scope too, a marker it set on the element: `#id` alone would also
 * match an element of the theme with the same id (id="page"), `#id:where([data-bpl-adv-scope="…"])` does not.
 * In the editor (inEditor) the selectors also need the block to be in the editor canvas,
 * `:where(.editor-styles-wrapper #id)`, so an id like wpwrap can't restyle the wp-admin screen around it.
 *
 * The browser prints a CSS escape in a string as the character (content:"\3c/style\3e" comes back as
 * "</style>"), so every </ in the result is written as the escape \3c / again: the text can then be put in
 * a <style> element in any way, and it shows the same.
 */

// The marker that limits a selector to one element, for a scope made of letters, digits, _ and -
// only (anything else is no scope); :where() adds no weight
export const scopeMarker = scope => ('string' === typeof scope && /^[\w-]+$/.test(scope)) ? `:where([data-bpl-adv-scope="${scope}"])` : '';

const isRule = (rule, type) => 'function' === typeof window[type] && rule instanceof window[type];

// Splits a selector list at its top-level commas: not inside (), [] or a string
const splitList = (text) => {
	const parts = [];
	let depth = 0;
	let quote = '';
	let start = 0;

	for (let i = 0; i < text.length; i++) {
		const char = text[i];

		if ('\\' === char) {
			i++;
		} else if (quote) {
			quote = char === quote ? '' : quote;
		} else if ('"' === char || '\'' === char) {
			quote = char;
		} else if ('(' === char || '[' === char) {
			depth++;
		} else if (')' === char || ']' === char) {
			depth--;
		} else if (',' === char && 0 === depth) {
			parts.push(text.slice(start, i));
			start = i + 1;
		}
	}
	parts.push(text.slice(start));

	return parts.map(part => part.trim()).filter(Boolean);
};

// Where a pseudo-element (::before, or the old :before) starts at the top level, or -1. It can't go
// inside :is(), so it is kept after it.
const pseudoElementAt = (selector) => {
	let depth = 0;
	let quote = '';

	for (let i = 0; i < selector.length; i++) {
		const char = selector[i];

		if ('\\' === char) {
			i++;
		} else if (quote) {
			quote = char === quote ? '' : quote;
		} else if ('"' === char || '\'' === char) {
			quote = char;
		} else if ('(' === char || '[' === char) {
			depth++;
		} else if (')' === char || ']' === char) {
			depth--;
		} else if (':' === char && 0 === depth && ':' === selector[i + 1]) {
			return i;
		} else if (':' === char && 0 === depth && /^:(?:before|after|first-line|first-letter)(?![\w-])/i.test(selector.slice(i, i + 14))) {
			return i;
		}
	}

	return -1;
};

// In a nested rule a selector without & is read as "& selector", so it gets the & here: the scope
// put in front of it would otherwise have to be inside the parent rule's element.
const scopeSelector = (selectorText, scope, isNested) => splitList(selectorText).map(selector => {
	const at = pseudoElementAt(selector);
	// `.x ::before` is the ::before of what is in .x: the * keeps that meaning inside :is()
	let base = (-1 === at ? selector : selector.slice(0, at)).replace(/(^|[\s>+~])$/, '$1*').trim();
	const pseudo = -1 === at ? '' : selector.slice(at);

	if (isNested && !selector.includes('&')) {
		base = `& ${base}`;
	}

	return `${scope} :is(${base})${pseudo}, ${scope}:is(${base})${pseudo}`;
}).join(', ');

// A name as the browser prints it in animation-name, without quotes
const plainName = name => name.trim().replace(/^(['"])([\s\S]*)\1$/, '$2');

// Real CSS nests a few levels; very deep nesting is dropped, as the browser takes seconds to print it
const maxDepth = 10;

const scopeRules = (rules, scope, keyframes, isNested = false, depth = 0) => depth > maxDepth ? '' : Array.from(rules || []).map(rule => {
	// Declarations that come after nested rules
	if (isRule(rule, 'CSSNestedDeclarations')) {
		return declarations(rule.style, keyframes);
	}

	if (isRule(rule, 'CSSStyleRule')) {
		// Nested rules are limited too: with & they could reach out (:not(&), body:has(&))
		return `${scopeSelector(rule.selectorText, scope, isNested)}{${declarations(rule.style, keyframes)}${scopeRules(rule.cssRules, scope, keyframes, true, depth + 1)}}`;
	}

	if (isRule(rule, 'CSSMediaRule')) {
		return `@media ${rule.media.mediaText}{${scopeRules(rule.cssRules, scope, keyframes, isNested, depth + 1)}}`;
	}

	if (isRule(rule, 'CSSSupportsRule')) {
		return `@supports ${rule.conditionText}{${scopeRules(rule.cssRules, scope, keyframes, isNested, depth + 1)}}`;
	}

	if (isRule(rule, 'CSSContainerRule')) {
		return `@container ${rule.conditionText}{${scopeRules(rule.cssRules, scope, keyframes, isNested, depth + 1)}}`;
	}

	if (!isNested && isRule(rule, 'CSSKeyframesRule') && keyframes.has(plainName(rule.name))) {
		const frames = Array.from(rule.cssRules).map(frame => `${frame.keyText}{${frame.style.cssText}}`).join('');

		return `@keyframes ${keyframes.get(plainName(rule.name))}{${frames}}`;
	}

	return '';
}).join('');

// The declarations, with the names of this block's @keyframes changed in animation-name
function declarations(style, keyframes) {
	const names = style.getPropertyValue('animation-name');

	if (keyframes.size && names) {
		const scoped = splitList(names).map(name => keyframes.get(plainName(name)) || name).join(', ');
		style.setProperty('animation-name', scoped, style.getPropertyPriority('animation-name'));
	}

	return style.cssText;
}

// Names of the @keyframes in the CSS, also inside @media, @supports and @container
const keyframesNames = (rules, id, names = new Map(), depth = 0) => {
	Array.from(rules || []).forEach(rule => {
		if (isRule(rule, 'CSSKeyframesRule')) {
			// Under its name and as animation-name prints it (a\.b for the name a.b)
			const name = plainName(rule.name);
			const scoped = CSS.escape(`${name}-${id}`);
			names.set(name, scoped);
			names.set(CSS.escape(name), scoped);
		} else if (rule.cssRules && !isRule(rule, 'CSSStyleRule') && depth < maxDepth) {
			keyframesNames(rule.cssRules, id, names, depth + 1);
		}
	});

	return names;
};

// Whether { or ( nests deeper than real CSS does. The browser's own reader takes seconds on thousands
// of levels (the old code made the page wait the same), so such text is not read at all.
const isTooDeep = (css) => {
	let braces = 0;
	let brackets = 0;
	let quote = '';

	for (let i = 0; i < css.length; i++) {
		const char = css[i];

		if ('\\' === char) {
			i++;
		} else if (quote) {
			quote = char === quote || '\n' === char ? '' : quote;
		} else if ('"' === char || '\'' === char) {
			quote = char;
		} else if ('{' === char && ++braces > maxDepth * 2) {
			return true;
		} else if (('(' === char || '[' === char) && ++brackets > 64) {
			return true;
		} else if ('}' === char) {
			braces = Math.max(0, braces - 1);
		} else if (')' === char || ']' === char) {
			brackets = Math.max(0, brackets - 1);
		}
	}

	return false;
};

const readSheet = (doc, css) => {
	const style = doc.createElement('style');
	style.textContent = css;
	doc.head.appendChild(style);
	const { sheet } = style;
	style.remove();

	return sheet;
};

// The editor prints the CSS again on every change of any setting, so the last results are kept
const cache = new Map();

export const scopeCSS = (css, id, scope = '', inEditor = false) => {
	if ('string' !== typeof css || !css.trim() || 'string' !== typeof id || !/^[a-z][\w-]*$/i.test(id)) {
		return '';
	}
	if ('undefined' === typeof document || 'undefined' === typeof window || !document.implementation?.createHTMLDocument || 'undefined' === typeof CSS) {
		return '';
	}

	const own = scopeMarker(scope);
	const canvas = inEditor ? '.editor-styles-wrapper ' : '';
	const key = `${id}\n${own}\n${canvas}\n${css}`;
	if (cache.has(key)) {
		return cache.get(key);
	}

	let result = '';
	try {
		if (isTooDeep(css)) {
			throw new Error('Nested too deep');
		}

		const inert = document.implementation.createHTMLDocument('');
		const sheet = readSheet(inert, css);
		const rules = sheet?.cssRules;
		const scoped = scopeRules(rules, `:where(${canvas}#${id}${own})`, keyframesNames(rules, own ? `${id}-${scope}` : id));

		// Read once more and printed by the browser: a rule the browser does not accept goes alone
		result = Array.from(readSheet(inert, scoped)?.cssRules || []).map(rule => rule.cssText).join('\n')
			// </ appears only in strings (content, attribute values) and as \3c / it reads the same there
			.replace(/<\//g, '\\3c /');
	} catch {
		result = '';
	}

	cache.set(key, result);
	if (cache.size > 50) {
		cache.delete(cache.keys().next().value);
	}

	return result;
};
export default scopeCSS;
