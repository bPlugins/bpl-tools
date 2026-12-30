import { isExist, sanitizeCSSValue, sanitizeURL } from './common';

const safeCSSUrl = (url) => {
	const sanitized = sanitizeURL(url);
	if (!sanitized) {
		return 'none';
	}
	// Quotes, brackets, backslashes and spaces are percent-encoded, so the URL still works (photo(1).jpg);
	// so are < > { } ;, so even text outside the quotes couldn't end the rule or the style element.
	const cleanUrl = sanitized.replace(/['"()\\\s<>{};]/g, c => `%${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}`);
	return `url('${cleanUrl}')`;
};
import { gradient as defaultGradient, mobileBreakpoint, primaryColor300, tabBreakpoint } from './data';
import { isGoogleFontsOn } from './googleFonts';

// Nothing is printed when the value is empty or the cleaning leaves nothing of it. The number 0 is a
// value (opacity: 0, z-index: 0), although isExist() treats it as empty.
export const isValidCSS = (p, v) => {
	const value = isExist(v) || 0 === v ? sanitizeCSSValue(v) : '';

	return '' !== value ? `${p}: ${value};` : '';
};

export const getBackgroundCSS = (bg, isSolid = true, isGradient = true, isImage = true) => {
	const { type = 'solid', color = '', gradient = defaultGradient, image = {}, position = 'center center', attachment = '', repeat = 'no-repeat', size = '', overlayColor = '' } = bg || {};

	const styles = ('gradient' === type && isGradient) ? isValidCSS('background', gradient) :
		('image' === type && isImage) ?
			`background: ${safeCSSUrl(image?.url)};
				${isValidCSS('background-color', overlayColor)}
				${isValidCSS('background-position', position)}
				${isValidCSS('background-size', size)}
				${isValidCSS('background-repeat', repeat)}
				${isValidCSS('background-attachment', attachment)}
				${isValidCSS('background-repeat', repeat)}
				background-blend-mode: overlay;` :
			isSolid && isValidCSS('background', color);

	return styles;
}

export const getBorderCSS = (border) => {
	const { width = '', style = 'solid', color = '', side = 'all', radius = '' } = border || {};

	const borderSideCheck = s => {
		const bSide = 'string' === typeof side ? side.toLowerCase() : 'all';
		return bSide?.includes('all') || bSide?.includes(s);
	}
	const borderCSS = `${sanitizeCSSValue(width)} ${sanitizeCSSValue(style)} ${sanitizeCSSValue(color)}`;

	const styles = `
		${!width || parseFloat(width) === 0 ? '' : ['top', 'right', 'bottom', 'left'].map(side => borderSideCheck(side) ? `border-${side}: ${borderCSS};` : '').join('')}
		${isValidCSS('border-radius', radius)}
	`;

	return styles;
}

export const getBorderBoxCSS = (border) => {
	if (!border) return '';

	// Each part is cleaned on its own, so a bad part drops only itself
	const generateBorderCSS = (borderObj) => {
		const { color = '#000000', style = 'solid', width = '0px' } = 'object' === typeof borderObj && borderObj ? borderObj : {};
		return [width, style, color].map(sanitizeCSSValue).filter(Boolean).join(' ');
	}

	if ('object' === typeof border && !Array.isArray(border)) {
		if (['top', 'right', 'bottom', 'left'].some(side => Object.prototype.hasOwnProperty.call(border, side))) {
			const sides = ['top', 'right', 'bottom', 'left'];
			return sides.map(side =>
				border[side] ? isValidCSS(`border-${side}`, generateBorderCSS(border[side])) : ''
			).join(' ').trim();
		} else {
			return isValidCSS('border', generateBorderCSS(border));
		}
	}

	return '';
}

export const getColorsCSS = (colors) => {
	const { color = '', bgType = 'solid', bg = '', gradient = defaultGradient } = colors || {};

	const styles = `
		${isValidCSS('color', color)}
		${gradient || bg ? isValidCSS('background', 'gradient' === bgType ? gradient : bg) : ''}
	`;

	return styles;
}

export const getIconCSS = (icon, isSize = true, isColor = true) => {
	const { fontSize = 16, colorType = 'solid', color = 'inherit', gradient = defaultGradient } = icon || {};

	const colorCSS = 'gradient' === colorType ?
		`color: transparent; ${isValidCSS('background-image', gradient)} -webkit-background-clip: text; background-clip: text;` : isValidCSS('color', color);

	const styles = `
		${[undefined, null, ''].includes(fontSize) || !isSize ? '' : isValidCSS('font-size', `${fontSize}px`)}
		${isColor ? colorCSS : ''}
	`;

	return styles;
}

// A number from a saved value, or the fallback when it is empty or not a number.
// 0 is a value here (saturation 0 is greyscale, z-index 0, opacity 0); only empty falls back.
const cssNumber = (value, fallback) => {
	if (null === value || undefined === value || '' === String(value).trim()) {
		return fallback;
	}
	const number = Number(value);

	return Number.isFinite(number) ? number : fallback;
}

// A saved keyword only when it is one of the allowed values, otherwise the fallback.
const oneOf = (value, allowed, fallback = '') => allowed.includes(value) ? value : fallback;

// One shadow (box or text) with every part cleaned, so a saved value can't leave the declaration.
const shadowValue = (shadow, type, defColor) => {
	const { hOffset = '0px', vOffset = '0px', blur = '0px', spreed = '0px', color = defColor, isInset = false } = shadow || {};

	const offsetBlur = `${sanitizeCSSValue(hOffset)} ${sanitizeCSSValue(vOffset)} ${sanitizeCSSValue(blur)}`;

	return 'text' === type ?
		`${offsetBlur} ${sanitizeCSSValue(color)}` :
		`${offsetBlur} ${sanitizeCSSValue(spreed)} ${sanitizeCSSValue(color)} ${isInset ? 'inset' : ''}`;
}

export const getMultiShadowCSS = (value, type = 'box') => {
	if (!Array.isArray(value)) {
		return '';
	}

	return value.map(item => shadowValue(item, type, '#e7f0fe')).join(', ');
}

export const getSeparatorCSS = (separator) => {
	const { width = '50%', height = '2px', style = 'solid', color = primaryColor300 } = separator || {};

	const styles = `
		${isValidCSS('width', width)}
		${0 === parseFloat(height) ? '' : `border-top: ${sanitizeCSSValue(height)} ${sanitizeCSSValue(style)} ${sanitizeCSSValue(color)};`}
	`;

	return styles;
}

export const getShadowCSS = (shadow, type = 'box') => shadowValue(shadow, type, '#7090b0') || 'none';

export const getSpaceCSS = (space) => {
	const { side = 2, vertical = '0px', horizontal = '0px', top = '0px', right = '0px', bottom = '0px', left = '0px' } = space || {};

	const styles = (2 === side ? [vertical, horizontal] : [top, right, bottom, left]).map(sanitizeCSSValue).join(' ');

	return styles;
}

export const getTypoCSS = (selector, typo, isFamily = true) => {
	const { fontFamily = 'Default', fontCategory = 'sans-serif', fontVariant = 400, fontWeight, isUploadFont = true, fontSize = { desktop: null, tablet: null, mobile: null }, fontStyle, textTransform, textDecoration, lineHeight, letterSpace } = typo || {};

	const isEmptyFamily = !isFamily || 'string' !== typeof fontFamily || !fontFamily || 'Default' === fontFamily;
	const desktopFontSize = fontSize?.desktop || fontSize;
	const tabletFontSize = fontSize?.tablet || desktopFontSize;
	const mobileFontSize = fontSize?.mobile || tabletFontSize;

	// A number is in px. A text size is kept when it is a CSS length in any unit (16px, 1.2rem, 12pt,
	// 40ch, 2vw…), a bare number (16 → 16px) or a function such as clamp(), calc(), var(), min() or
	// max(); where the browser can check it (CSS.supports), it must be a valid font-size too.
	const checkUnit = (size) => {
		const value = String(size);

		const units = ['px', 'em', 'rem', '%', 'vh', 'vw'];

		if (units.some(unit => value.endsWith(unit))) {
			return value;
		} else if (typeof size === 'number') {
			return Number.isFinite(size) ? `${value}px` : '';
		} else if (typeof size !== 'string') {
			return '';
		}

		const text = value.trim();

		if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text)) {
			return `${text}px`;
		}

		const isLength = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?:px|r?em|r?ex|r?ch|r?cap|r?ic|r?lh|q|mm|cm|in|pt|pc|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max))$/i.test(text);
		const isFunction = /^(?:calc|clamp|min|max|var|env)\(.*\)$/is.test(text);
		const canCheck = 'undefined' !== typeof CSS && 'function' === typeof CSS.supports;

		return (isLength || isFunction) && (!canCheck || CSS.supports('font-size', text)) ? text : '';
	}

	const styles = `
		${isEmptyFamily ? '' : `font-family: '${sanitizeCSSValue(fontFamily).replace(/['"]/g, '')}', ${sanitizeCSSValue(fontCategory)};`}
		${isValidCSS('font-weight', fontWeight)}
		${isValidCSS('font-size', checkUnit(desktopFontSize))}
		${isValidCSS('font-style', fontStyle)}
		${isValidCSS('text-transform', textTransform)}
		${isValidCSS('text-decoration', textDecoration)}
		${isValidCSS('line-height', lineHeight)}
		${isValidCSS('letter-spacing', letterSpace)}
	`;

	// Google font link
	// A weight saved as a number (700) is read as text: numbers have no includes()
	const variant = String(fontVariant ?? '');
	const linkQuery = !fontVariant || 400 === fontVariant ? '' : '400i' === variant ? ':ital@1' : variant.includes('00i') ? `: ital, wght@1, ${variant.replace('00i', '00')} ` : `: wght@${variant} `;

	const link = isEmptyFamily ? '' : `https://fonts.googleapis.com/css2?family=${fontFamily?.split(' ').join('+')}${linkQuery.replace(/ /g, '')}&display=swap`;

	return {
		// The link sits in an unquoted url(), so it must not contain quotes, parentheses, backslashes or whitespace
		// Only once the plugin has turned Google Fonts on (setGoogleFonts in utils/googleFonts.js): off by default
		googleFontLink: !isGoogleFontsOn() || !isUploadFont || isEmptyFamily ? '' : `@import url(${sanitizeCSSValue(link).replace(/[()'"\\\s]/g, '')});`,
		styles: `${selector}{
			${styles}
		}
		${tabBreakpoint} {
			${selector}{
				${isValidCSS('font-size', checkUnit(tabletFontSize))}
			}
		}
		${mobileBreakpoint} {
			${selector}{
				${isValidCSS('font-size', checkUnit(mobileFontSize))}
			}
		}`.replace(/\s+/g, ' ').trim()
	}
}

// Each value is cleaned (sanitizeCSSValue), so a saved box can't leave its declaration.
export const getBoxCSS = (val) => {
	if (!val) return '';

	if (typeof val === 'string') return sanitizeCSSValue(val);

	if (typeof val === 'object' && !Array.isArray(val)) {
		const order = ['top', 'right', 'bottom', 'left'];

		const values = order.map(side => sanitizeCSSValue(val[side] || ''));

		const allEmpty = values.every(value => !value);

		return allEmpty ? '' : values.map(value => value || '0').join(' ');
	}

	return '';
}

// Murad Wahid
export const getGradientCSS = (gradient) => {
	const { type = 'linear', radialType = 'ellipse', colors = [], centerPositions = { x: 0, y: 0 }, angel = 0 } = gradient || {};
	if (isExist(gradient)) {
		// Saved data may be anything: only an array of objects gives colours
		const gradientColors = (Array.isArray(colors) ? colors : []).map(stop => `${stop?.color} ${stop?.position}%`);
		const liner = `linear-gradient(${angel}deg, ${gradientColors})`;
		const radial = `radial-gradient(${radialType} at ${centerPositions?.x}% ${centerPositions?.y}%,${gradientColors})`;

		return isValidCSS('background', type === 'radial' ? radial : liner);
	}
	return '';
}

const getImagePosition = (img) => {
	const { position = 'center center', xPosition = 0, yPosition = 0, attachment = '', repeat = 'no-repeat', size = 'cover', customSize = '0px' } = img || {};

	// Every value is cleaned (isValidCSS), so a saved one can't leave its declaration or rule
	return `
		${isValidCSS('background-position', 'custom' === position ? `${sanitizeCSSValue(xPosition)} ${sanitizeCSSValue(yPosition)}`.trim() : position)}
		${isValidCSS('background-attachment', attachment)}
		${isValidCSS('background-repeat', repeat)}
		${isValidCSS('background-size', 'custom' === size ? `${sanitizeCSSValue(customSize)} auto` : size)}
	`;
}

const getImageCSS = (img = {}) => {
	if (img) {
		return {
			desktop: isExist(img.url) ? `background-image: ${safeCSSUrl(img.url)}; ${getImagePosition(img?.desktop)}` : '',
			tablet: isExist(img.url) ? getImagePosition(img?.tablet) : '',
			mobile: isExist(img.url) ? getImagePosition(img?.mobile) : '',
		}
	}
	return '';
}

export const getAdvBGCSS = (background, selector, isHover = false) => {
	const { type = 'color', color, gradient, img } = background || {};

	const bgCSS =
		type === 'color'
			? isValidCSS('background', color)
			: type === 'gradient'
				? getGradientCSS(gradient)
				: type === 'image'
					? getImageCSS(img).desktop
					: '';

	const tablet = type === 'image' ? getImageCSS(img).tablet : '';
	const mobile = type === 'image' ? getImageCSS(img).mobile : '';

	const sl = isHover ? `${selector}:hover` : selector;

	return `
		${bgCSS ? `${sl}{
			${bgCSS}
		}` : ''}

		${tablet ? `${tabBreakpoint} {
			${sl}{
				${tablet}
			}
		}` : ''}

		${mobile ? `${mobileBreakpoint} {
			${sl}{
				${mobile}
			}
		}` : ''}
	`.replace(/\s+/g, ' ').trim()
}

export const getOverlayCSS = (overlay, selector, isHover = false) => {
	const { isEnabled, colors, opacity = 1, blend, filter = '', blur = 0, brightness = 100, contrast = 100, saturation = 100, hue = 0, position = { top: 0, right: 0, bottom: 0, left: 0 }, zIndex = -1 } = overlay || {};

	const filterName = oneOf(filter, ['filter', 'backdrop-filter']);
	const [b, c, s, bl, h] = [cssNumber(brightness, 100), cssNumber(contrast, 100), cssNumber(saturation, 100), cssNumber(blur, 0), cssNumber(hue, 0)];
	const filterCSSValue = `${100 !== b ? `brightness(${b}%)` : ''} ${100 !== c ? `contrast(${c}%)` : ''} ${100 !== s ? `saturate(${s}%)` : ''} ${0 !== bl ? `blur(${bl}px)` : ''} ${0 !== h ? `hue-rotate(${h}deg)` : ''}`;
	const filterCSS = filterName ? `${filterName}: ${filterCSSValue}; -webkit-${filterName}: ${filterCSSValue};` : '';

	const sl = isHover ? `${selector}:hover::after` : `${selector}::after`;
	const side = (value) => sanitizeCSSValue(isExist(value) ? value : 0) || 0;

	return isEnabled ? `
		${selector}{
			position:relative;
			z-index:1;
		}
		${selector}::after{
			content: '';
			position: absolute;
			top:${side(position?.top)};
			right:${side(position?.right)};
			bottom:${side(position?.bottom)};
			left:${side(position?.left)};
			z-index:${cssNumber(zIndex, -1)};
		}
		${getAdvBGCSS(colors, sl, false)}
		${sl}{
			opacity: ${cssNumber(opacity, 1)};
			${isValidCSS('mix-blend-mode', blend)}
			${filterCSS}
		}
	`.replace(/\s+/g, ' ').trim() : ''
}