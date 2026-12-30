import generateCSS from './generateCSS';

document.addEventListener('DOMContentLoaded', () => {
	const advancedEls = document.querySelectorAll('[data-bblocks-advanced]');

	const regenerateCSS = (element) => {
		const dataAdvanced = element.getAttribute('data-bblocks-advanced');

		// The id is printed as a selector (#id>div), so it must be a plain name like bBlocksIconBox-1.
		// Any element in the content can carry this attribute; its custom CSS is cleaned in generateCSS().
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

				// One <style> per block: CSS the browser can't read in one block can't reach the next
				const css = generateCSS(element.id, advanced);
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