import generateCSS from './generateCSS';

// Counts the elements this file has processed, for the marker each one gets
let count = 0;

// Custom CSS is read only from the tag the plugin's PHP prints inside the element (see the readme), never
// from data-bblocks-advanced: a Contributor can type that attribute, and WordPress removes their <script> tags.
const printedCSS = (element) => {
	const tag = element.querySelector(':scope > script[type="application/json"][data-bblocks-css]');

	try {
		const css = tag ? JSON.parse(tag.textContent) : '';
		return 'string' === typeof css ? css : '';
	} catch {
		return '';
	}
};

document.addEventListener('DOMContentLoaded', () => {
	const advancedEls = document.querySelectorAll('[data-bblocks-advanced]');

	const regenerateCSS = (element) => {
		const dataAdvanced = element.getAttribute('data-bblocks-advanced');

		// The id is printed as a selector (#id>div), so it must be a plain name like bBlocksIconBox-1.
		// Any element in the content can carry this attribute, so only its checked settings are used.
		if (dataAdvanced && /^[a-z][\w-]*$/i.test(element.id)) {
			try {
				const advanced = JSON.parse(dataAdvanced);
				const { animation } = advanced;

				// AOS is loaded by the plugin only where it is needed; without it there is nothing to start.
				if (animation?.type && 'function' === typeof window.AOS?.init) {
					setTimeout(() => {
						window.AOS.init();
					}, 0);
				}

				// The id can be anyone's (a hand-typed id="page" is the theme's wrapper), so the CSS and the
				// animation match only this element: by its id and a marker set here, which no content knows.
				const scope = `bPlAdv${++count}${Math.random().toString(36).slice(2, 8)}`;
				element.setAttribute('data-bpl-adv-scope', scope);

				// One <style> per block: CSS the browser can't read in one block can't reach the next
				const css = generateCSS(element.id, { ...advanced, css: printedCSS(element) }, false, true, scope);
				if (css.trim()) {
					const style = document.createElement('style');
					style.textContent = css;
					document.head.appendChild(style);
				}
				element.removeAttribute('data-bblocks-advanced');
			} catch (error) {
				// eslint-disable-next-line no-console
				console.error('Invalid JSON in data-bblocks-advanced attribute:', error);
			}
		}
	}

	advancedEls.length && advancedEls.forEach(advancedEl => {
		regenerateCSS(advancedEl);
	});
});