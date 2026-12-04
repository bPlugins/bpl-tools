/**
 * Slugs for custom colours and saved palettes. Pro only: imported through Pro/index.js.
 */
import { ROLES } from '../config';
import { paletteColors } from '../utils';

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
