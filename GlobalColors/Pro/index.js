/**
 * What a plugin's Pro edition adds to its colour palette: ready-made palettes, saved palettes
 * and custom colours.
 *
 * Only the Pro plugin imports this folder, so none of it is in a free build:
 *
 *   import { enableGlobalColors } from '../../bpl-tools/GlobalColors';
 *   import globalColorsPro from '../../bpl-tools/GlobalColors/Pro';
 *   enableGlobalColors({ prefix: 'apb', title, icon, upgradeUrl, extension: globalColorsPro });
 *
 * The Pro plugin's PHP (its own GlobalColors.php) validates, stores and prints what is saved here.
 */
import Sections from './Sections';

export { PRESETS } from './presets';

export default {
	// The extra sections of the colour panel.
	Sections,
	// Custom colours are offered next to the roles in every colour control, and printed as variables.
	colors: palette => palette?.custom || [],
	// Saved with the role colours. Only the fields the REST schema knows; anything else would be refused.
	toSaved: ({ custom = [], palettes = [] }) => ({
		custom: custom.map(({ slug, name, color }) => ({ slug, name, color })),
		palettes: palettes.map(({ slug, name, colors }) => ({ slug, name, colors }))
	})
};
