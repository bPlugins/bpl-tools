import { isExist, queryEditorElement, secondsToMs } from '../utils/common';
import { deskBreakpoint, mobileBreakpoint, tabBreakpoint, tabOnlyBreakpoint } from '../utils/data';
import { getAdvBGCSS, getBorderBoxCSS, getBoxCSS, getMultiShadowCSS, getOverlayCSS, isValidCSS } from '../utils/getCSS';

const dimensionCSS = (dimension) => {
	const { padding, margin, height, width } = dimension || {};

	const hwCSS = (p, v) => isValidCSS(p, v);

	const heightWidthCSS = (type, obj, d) => hwCSS(type, obj?.[type]?.[d]) + hwCSS(`min-${type}`, obj?.min?.[d]) + hwCSS(`max-${type}`, obj?.max?.[d]);

	const pCSS = (p) => isValidCSS('padding', getBoxCSS(p));
	const mCSS = (m) => isValidCSS('margin', getBoxCSS(m));

	return {
		desktop: pCSS(padding?.desktop) + mCSS(margin?.desktop) + heightWidthCSS('height', height, 'desktop') + heightWidthCSS('width', width, 'desktop'),

		tablet: pCSS(padding?.tablet) + mCSS(margin?.tablet) + heightWidthCSS('height', height, 'tablet') + heightWidthCSS('width', width, 'tablet'),

		mobile: pCSS(padding?.mobile) + mCSS(margin?.mobile) + heightWidthCSS('height', height, 'mobile') + heightWidthCSS('width', width, 'mobile')
	}
}

const borderShadowCSS = (borderShadow) => {
	const { normal, hover } = borderShadow || {};

	const stateGenerate = (state) => {
		const { border, radius, shadow } = state || {};

		const radiusCSS = isValidCSS('border-radius', getBoxCSS(radius));
		const shadowCSS = isValidCSS('box-shadow', getMultiShadowCSS(shadow, 'box'));

		return getBorderBoxCSS(border) + radiusCSS + shadowCSS;
	}

	return {
		normal: stateGenerate(normal),
		hover: stateGenerate(hover)
	}
}

const visibilityCSS = (visibility) => {
	const { zIndex, overflow } = visibility || {};

	const overflowCSS = ['auto', 'hidden', 'visible', 'scroll', 'clip'].includes(overflow) ? `overflow: ${overflow};` : '';
	const zIndexCSS = device => `${isValidCSS('z-index', zIndex?.[device])} ${isValidCSS('position', isExist(zIndex?.[device]) ? 'relative' : '')}`

	return {
		desktop: zIndexCSS('desktop') + overflowCSS,
		tablet: zIndexCSS('tablet'),
		mobile: zIndexCSS('mobile')
	}
}

const responsiveCSS = (responsive, isBackend) => {
	const { desktop = false, tablet = false, mobile = false } = responsive || {};

	const css = isBackend ? 'opacity: 0.5;' : 'display: none;';

	const resCSS = val => val ? css : '';

	return {
		desktop: resCSS(desktop),
		tablet: resCSS(tablet),
		mobile: resCSS(mobile)
	}
}

const transitionCSS = (background, borderShadow) => {
	// Saved timings are numbers; anything else falls back to the default.
	// 0 is a timing (no transition); only an empty value falls back.
	const time = (value, fallback) => (null !== value && undefined !== value && '' !== String(value).trim() && Number.isFinite(Number(value))) ? Number(value) : fallback;

	const bgT = time(background?.transition, 0.4);
	const bsT = time(borderShadow?.transition, 0.4);

	return `transition: background ${bgT}s, border ${bsT}s, border-radius ${bsT}s, box-shadow ${bsT}s;`
}

// export const animationFn = (animation, id,isBackend) => {
// 	const selector = isBackend?`#${id} > div`:`$#${id}`;
// 	const element = document.querySelector(selector);
// 	if (element && animation && animation?.type) {
// 		element.setAttribute('data-aos', animation.type);
// 		element.setAttribute('data-aos-duration', animation.duration || 0.4);
// 		element.setAttribute('data-aos-delay', animation.delay || 0);
// 	}
// }
// Editor preview state per block element: whether it is in view, and the animation last applied.
const animationPreviews = new WeakMap();

export const animationFn = (animation, id, isBackend) => {
	const selector = isBackend ? `#${id} > div` : `#${id}`;
	// In the editor the block is drawn inside the editor's iframe, not in the admin page.
	const element = isBackend ? queryEditorElement(selector) : document.querySelector(selector);
	if (element && animation && animation.type) {
		const win = element.ownerDocument?.defaultView || window;

		// The Animation control saves seconds; AOS reads milliseconds (default 0.4 s)
		element.setAttribute('data-aos', animation.type);
		element.setAttribute('data-aos-duration', secondsToMs(animation.duration, 400));
		element.setAttribute('data-aos-delay', secondsToMs(animation.delay, 0));

		if (!element.classList.contains('aos-init')) {
			element.classList.add('aos-init');
			win?.AOS?.init?.();
		}

		if (isBackend) {
			let preview = animationPreviews.get(element);

			// One observer per element, however often the block re-renders
			if (!preview && win.IntersectionObserver) {
				preview = { inView: false, key: '' };
				animationPreviews.set(element, preview);

				new win.IntersectionObserver((entries) => {
					entries.forEach(entry => {
						preview.inView = entry.intersectionRatio > 0.5;
						element.classList.toggle('aos-animate', preview.inView);
					});
				}, { threshold: [0.5] }).observe(element);
			}

			// A changed type, duration or delay plays again, so the user sees the new animation.
			const key = [animation.type, animation.duration, animation.delay].join('|');
			if (preview && preview.key !== key) {
				const replay = '' !== preview.key && preview.inView;
				preview.key = key;

				if (replay) {
					element.classList.remove('aos-animate');
					win.setTimeout(() => preview.inView && element.classList.add('aos-animate'), 50);
				}
			}
		}
	}
};

export const generateCSS = (id, advanced, isBackend = false, isFirstChild = true) => {
	const { dimension, background, borderShadow, animation, visibility, responsive, css = '' } = advanced || {};

	const selector = isBackend ? `#${id}>div>div${isFirstChild ? ':first-child' : ''}` : `#${id}>div`;

	// !isBackend && animationFn(animation, id);
	animationFn(animation, id, isBackend);

	const dCSS = dimensionCSS(dimension).desktop + visibilityCSS(visibility).desktop + transitionCSS(background, borderShadow);
	const tCSS = dimensionCSS(dimension).tablet + visibilityCSS(visibility).tablet;
	const mCSS = dimensionCSS(dimension).mobile + visibilityCSS(visibility).mobile + responsiveCSS(responsive, isBackend).mobile;

	const nCSS = borderShadowCSS(borderShadow).normal;
	const hCSS = borderShadowCSS(borderShadow).hover;

	const resCSS = responsiveCSS(responsive, isBackend).desktop;
	// Hide on Tablet stops at the mobile breakpoint, so a block shown on mobile stays shown there
	const tabResCSS = responsiveCSS(responsive, isBackend).tablet;

	return `
		${(dCSS || nCSS) ? `${selector} {
			${dCSS}
			${nCSS}
		}` : ''}
		${(hCSS) ? `${selector}:hover {
			${hCSS}
		}` : ''}

		${resCSS ? `${deskBreakpoint} {
			${selector}{
				${resCSS}
			}
		}` : ''}

		${tCSS ? `${tabBreakpoint} {
			${selector}{
				${tCSS}
			}
		}` : ''}

		${tabResCSS ? `${tabOnlyBreakpoint} {
			${selector}{
				${tabResCSS}
			}
		}` : ''}

		${mCSS ? `${mobileBreakpoint} {
			${selector}{
				${mCSS}
			}
		}` : ''}

		${getAdvBGCSS(background?.normal, selector)}
		${getAdvBGCSS(background?.hover, selector, true)}
		${getOverlayCSS(background?.overlay, selector)}
		${getOverlayCSS(background?.hoverOverlay, selector, true)}
		${css}
	`.replace(/\s+/g, ' ');
}
export default generateCSS;