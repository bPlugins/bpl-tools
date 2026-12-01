/**
 * Global Colors helpers: build, read and resolve colour references.
 *
 * A block saves "var(--apb-color-primary, #3b4bdb)". The part after the comma is the colour at
 * the time it was picked, used when the palette is not printed (plugin off, colour deleted).
 *
 * A tint mixes a reference into another colour, for example light text on a dark image overlay:
 * "color-mix(in srgb, var(--apb-color-primary, #146EF5) 25%, #fff)".
 */
import { THEME_PREFIX, ROLES, getVarPrefix } from './config';

export const toVar = (slug, color) => `var(${getVarPrefix()}${slug}, ${color})`;
export const toThemeVar = (slug, color) => `var(${THEME_PREFIX}${slug}, ${color})`;

/**
 * @param {string} value A saved colour.
 * @returns {{type: 'global'|'theme', slug: string, fallback: string}|null} null for a plain colour.
 */
export const parseRef = value => {
	if ('string' !== typeof value) {
		return null;
	}
	const own = getVarPrefix();
	const match = value.trim().match(/^var\(\s*(--[a-z0-9]+-color-|--wp--preset--color--)([a-z0-9-]+)\s*(?:,\s*(.+))?\)$/i);
	// Another plugin's palette is not this one: treat its reference as a plain colour.
	if (!match || (THEME_PREFIX !== match[1].toLowerCase() && own !== match[1].toLowerCase())) {
		return null;
	}
	return { type: own === match[1].toLowerCase() ? 'global' : 'theme', slug: match[2].toLowerCase(), fallback: (match[3] || '').trim() };
};

// Roles first, then custom colours: [{ slug, name, color }]
export const paletteColors = palette => [
	...ROLES.map(({ slug, name }) => ({ slug, name, color: palette?.colors?.[slug] || '' })),
	...(palette?.custom || [])
].filter(({ color }) => color);

const isMix = value => 'string' === typeof value && /^\s*color-mix\(.*var\(/i.test(value);
// A var() with its fallback, which may hold one level of brackets: var(--x, rgba(0, 0, 0, .5))
const INNER_REF = /var\((?:[^()]|\([^()]*\))*\)/gi;
const mixed = new Map();

// The browser mixes the colours, so the result is exactly what the block shows.
// Empty when the browser does not know color-mix().
const mixColor = css => {
	if (mixed.has(css)) {
		return mixed.get(css);
	}
	let color = '';
	if ('undefined' !== typeof document && document.body) {
		const probe = document.createElement('i');
		probe.style.display = 'none';
		probe.style.color = css;
		if (probe.style.color) {
			document.body.appendChild(probe);
			// Computed as "color(srgb 0.92 0.93 0.98)" or "color(srgb 0.92 0.93 0.98 / 0.5)"
			const computed = getComputedStyle(probe).color;
			const parts = computed.match(/^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?\)$/i);
			color = parts ? `rgba(${parts.slice(1, 4).map(v => Math.round(parseFloat(v) * 255)).join(', ')}, ${parts[4] ?? 1})` : computed;
			probe.remove();
		}
	}
	mixed.set(css, color);
	return color;
};

/**
 * The real colour behind a saved value, for places that cannot read a CSS variable:
 * the colour picker, a canvas, a chart or animation library.
 */
export const resolveColor = (value, palette, themeColors = []) => {
	const ref = parseRef(value);
	if (!ref) {
		// A tint: resolve the references inside it, then mix what is left.
		return isMix(value) ?
			mixColor(value.replace(INNER_REF, inner => resolveColor(inner, palette, themeColors) || 'transparent')) || value :
			value;
	}
	const found = 'global' === ref.type ?
		paletteColors(palette).find(({ slug }) => slug === ref.slug) :
		themeColors.find(({ slug }) => slug === ref.slug);

	return found?.color || ref.fallback || '';
};

// WordPress turns a theme slug into kebab-case for the variable name; only slugs it leaves alone can be referenced safely.
export const isSafeThemeSlug = slug => 'string' === typeof slug && /^[a-z]+(?:-[a-z0-9]+)*$/.test(slug) && !/[a-z][0-9]|[0-9][a-z]/.test(slug);

export const paletteCSS = palette => `:root{${paletteColors(palette).map(({ slug, color }) => `${getVarPrefix()}${slug}:${color};`).join('')}}`;

export const slugify = text => String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);

// A slug no role or custom colour uses yet.
export const uniqueSlug = (name, palette) => {
	const taken = paletteColors(palette).map(({ slug }) => slug).concat(ROLES.map(({ slug }) => slug));
	const base = slugify(name) || 'custom';
	let slug = base;
	for (let i = 2; taken.includes(slug); i++) {
		slug = `${base}-${i}`;
	}
	return slug;
};
