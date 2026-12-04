/**
 * Ready-made palettes and the limits of saved palettes. Pro only: imported through Pro/index.js.
 */
import { ROLES } from '../config';

// Ready-made palettes, in ROLES order. The first one is the default (the same colours as ROLES).
// Each Secondary is a darker shade of its Primary (Slate and Mono: a lighter one), so On Primary
// text stays readable on both. Every palette passes: On Primary on Primary and Secondary, Primary
// on white, Text and Muted on white and on Surface — WCAG AA, 4.5:1 or better. Re-check contrast
// before adding or changing one.
// A block saves the colours, never the palette's name, so palettes can be added or reordered freely.
export const PRESETS = [
	{ name: 'Indigo', colors: ['#3b4bdb', '#2a36a8', '#ffffff', '#12142e', '#2b2f52', '#5a5f7d', '#eef0fb', '#d5d9ee'] },
	{ name: 'Forest', colors: ['#2f7d4f', '#1f5c38', '#ffffff', '#132416', '#27402c', '#586b5a', '#edf4ea', '#cfdcc9'] },
	{ name: 'Clay', colors: ['#b5562a', '#8a3f1c', '#ffffff', '#2b1c10', '#46311f', '#6f5f51', '#f7ede3', '#e3d2c0'] },
	{ name: 'Ocean', colors: ['#1f72a6', '#155a84', '#ffffff', '#0f222d', '#26404f', '#4d6170', '#e9f3f9', '#c9dce8'] },
	{ name: 'Rose', colors: ['#c8315f', '#9a2147', '#ffffff', '#2b0f19', '#4a2331', '#735861', '#fbedf1', '#ebcfd9'] },
	{ name: 'Slate', colors: ['#1f2a37', '#475569', '#ffffff', '#11161d', '#323c49', '#5f6b7a', '#f1f3f5', '#d5dae0'] },
	// Based on the popular Coolors palette #2b2d42 / #8d99ae / #edf2f4 / #ef233c / #d90429
	{ name: 'Crimson', colors: ['#d90429', '#a5031f', '#ffffff', '#2b2d42', '#3d4058', '#5c6178', '#edf2f4', '#d3dae0'] },
	// Nord (MIT): Polar Night text, Snow Storm surfaces, Frost blue darkened for AA
	{ name: 'Arctic', colors: ['#4c6a92', '#3b5475', '#ffffff', '#2e3440', '#3b4252', '#4c566a', '#eceff4', '#d8dee9'] },
	// Catppuccin Latte (MIT): Mauve accent, Text/Subtext and Base/Surface neutrals
	{ name: 'Lavender', colors: ['#8839ef', '#6a24c9', '#ffffff', '#303446', '#4c4f69', '#5c5f77', '#eff1f5', '#ccd0da'] },
	// Rosé Pine Dawn (MIT): Pine accent on warm cream
	{ name: 'Dawn', colors: ['#286983', '#1d5064', '#ffffff', '#2a2745', '#575279', '#6e6a86', '#f8f1ea', '#e4dbd3'] },
	// Tailwind CSS teal 700/800 (MIT)
	{ name: 'Teal', colors: ['#0f766e', '#115e59', '#ffffff', '#102a28', '#29403d', '#556866', '#ebf6f4', '#c8e0dc'] },
	// Earthy neutrals (2026 trend roundups)
	{ name: 'Olive', colors: ['#5f6f3a', '#46522a', '#ffffff', '#24261a', '#3f4130', '#646451', '#f3f2e7', '#dbd8c4'] },
	// Warm brown in the family of Pantone 2025 Mocha Mousse (#a47864), darkened for AA
	{ name: 'Mocha', colors: ['#8b5e4a', '#6b4636', '#ffffff', '#2b1d17', '#4a362d', '#6e5b52', '#f6eee9', '#e3d4ca'] },
	// Classic navy on cream
	{ name: 'Midnight', colors: ['#1e3a8a', '#172554', '#ffffff', '#0b1324', '#2c3650', '#5b6478', '#f5f1e6', '#ddd5c0'] },
	// Tailwind CSS fuchsia 800/900 with pastel surfaces (muted-pastel trend)
	{ name: 'Plum', colors: ['#86198f', '#6b1373', '#ffffff', '#2a1030', '#45284b', '#6c5571', '#fbf0fc', '#ead3ee'] },
	// Tailwind CSS yellow 700/800: the darkest gold that still carries white text
	{ name: 'Saffron', colors: ['#a16207', '#854d0e', '#ffffff', '#2a1f0d', '#463720', '#6c5e48', '#fcf5e4', '#ecdcb5'] },
	// Black-and-white minimal (Tailwind CSS zinc, the shadcn/ui default look)
	{ name: 'Mono', colors: ['#18181b', '#3f3f46', '#fafafa', '#09090b', '#3f3f46', '#63636b', '#f4f4f5', '#e4e4e7'] }
];

export const presetColors = preset => Object.fromEntries(ROLES.map(({ slug }, i) => [slug, preset.colors[i]]));

// The most palettes an administrator can save. Keep in sync with MAX_PALETTES in the Pro plugin's GlobalColors.php.
export const MAX_PALETTES = 20;

// The colours a palette's preview dots show: Primary, Secondary, Heading, Muted, Surface.
export const PREVIEW_ROLES = ['primary', 'secondary', 'heading', 'muted', 'surface'];

// Whether two sets of role colours are the same palette.
export const isSamePalette = (a = {}, b = {}) => ROLES.every(({ slug }) => String(a[slug] || '').toLowerCase() === String(b[slug] || '').toLowerCase());
