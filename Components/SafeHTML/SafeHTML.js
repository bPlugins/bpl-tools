/**
	* SafeHTML Component
	*
	* Renders an HTML string from another server (api.bplugins.com, api.wordpress.org, the template
	* server…) as React elements, without dangerouslySetInnerHTML or innerHTML.
	*
	* The string is parsed in an inert DOMParser document (nothing in it runs or loads), and only the
	* allowed elements are turned into React elements; text is rendered as text, so React escapes it.
	*  - Elements not in `tags` are unwrapped: their text stays, the element goes.
	*  - script, style, iframe, svg, form fields and the like are dropped together with their content.
	*  - Attributes: only class, href (http, https, mailto, tel or relative) and target="_blank", which
	*    gets rel="noopener noreferrer". Everything else (on*, style, src, id…) is dropped.
	*
	* @props html (required): The HTML string (String)
	* @props as (optional): 'span' - the wrapping element (String)
	* @props tags (optional): b, strong, i, em, span, a, br - the elements kept (Array)
	* @props …rest (optional): Passed to the wrapping element (className etc.)
	*
	* @example <SafeHTML html={feature.title} />
	* @example <SafeHTML as='p' className='desc' html={plugin.short_description} />
	*/

import { createElement, Fragment, useMemo } from 'react';

import { sanitizeURL } from '../../utils/common';

export const SAFE_HTML_TAGS = ['b', 'strong', 'i', 'em', 'span', 'a', 'br'];

// Dropped with everything inside them, so their content doesn't show up as page text either
const DROP_TAGS = ['script', 'style', 'template', 'noscript', 'iframe', 'frame', 'frameset', 'object', 'embed', 'svg', 'math', 'title', 'head', 'textarea', 'select', 'option', 'button', 'input', 'form'];

const VOID_TAGS = ['br', 'hr', 'wbr'];

const toProps = (node, key) => {
	const props = { key };

	const className = node.getAttribute('class');
	if (className) {
		props.className = className;
	}

	if ('a' === node.tagName.toLowerCase()) {
		const href = sanitizeURL(node.getAttribute('href'));
		if (href) {
			props.href = href;
		}

		// A new tab must not get a handle on this page (window.opener)
		if ('_blank' === node.getAttribute('target')) {
			props.target = '_blank';
			props.rel = 'noopener noreferrer';
		}
	}

	return props;
}

const toReact = (node, tags, key) => {
	if (Node.TEXT_NODE === node.nodeType) {
		return node.nodeValue;
	}

	if (Node.ELEMENT_NODE !== node.nodeType) {
		return null; // Comments, processing instructions
	}

	const tag = node.tagName.toLowerCase();

	if (DROP_TAGS.includes(tag)) {
		return null;
	}

	const children = [...node.childNodes].map((child, i) => toReact(child, tags, i));

	if (!tags.includes(tag)) {
		return createElement(Fragment, { key }, ...children);
	}

	return VOID_TAGS.includes(tag) ? createElement(tag, { key }) : createElement(tag, toProps(node, key), ...children);
}

/**
 * The React elements for an HTML string, as SafeHTML renders them.
 */
export const htmlToReact = (html, tags = SAFE_HTML_TAGS) => {
	const input = String(html ?? '');

	if (!input || 'undefined' === typeof DOMParser) {
		return input;
	}

	const doc = new DOMParser().parseFromString(input, 'text/html');

	return [...doc.body.childNodes].map((child, i) => toReact(child, tags, i));
}

const SafeHTML = ({ html, as: Tag = 'span', tags = SAFE_HTML_TAGS, ...props }) => {
	const content = useMemo(() => htmlToReact(html, tags), [html, tags]);

	return <Tag {...props}>{content}</Tag>;
}

export default SafeHTML;
