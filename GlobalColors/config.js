/**
 * Plugin colours: names, the per-plugin switch and the roles.
 *
 * Each plugin has its own palette. It turns the feature on from its editor entry with
 * enableGlobalColors({ prefix: 'apb', ... }) (see index.js); every name below comes from that
 * prefix: CSS variables --apb-color-*, the data store apb/global-colors, the sidebar
 * apb-global-colors and the data PHP prints as window.apbGlobalColors.
 * Each plugin bundles its own copy of bpl-tools, so the switch only affects that plugin:
 * plugins that have not been checked for script-fed colours keep the classic picker.
 */
import { dispatch } from '@wordpress/data';

export const THEME_PREFIX = '--wp--preset--color--';

// extension: what a plugin's Pro edition adds to the palette (see Pro/index.js). Empty in a free build.
const config = { enabled: false, prefix: '', title: '', icon: 'art', upgradeUrl: '', hasSidebar: false, extension: null };

export const setConfig = values => Object.assign(config, values);
export const getConfig = () => config;

export const getStore = () => `${config.prefix}/global-colors`;
export const getVarPrefix = () => `--${config.prefix}-color-`;
export const getPluginName = () => `${config.prefix}-global-colors`;
export const getSidebarId = () => `${getPluginName()}/panel`;

// Fixed roles: every palette fills the same slots. Keep in sync with ROLES in the plugin's GlobalColors.php (APB: APB\GlobalColors::ROLES).
// Only what a content block needs: the theme owns page backgrounds. `color` is the role's default.
export const ROLES = [
	{ slug: 'primary', name: 'Primary', use: 'Buttons, links, active states', color: '#3b4bdb' },
	{ slug: 'secondary', name: 'Secondary', use: 'Hover states, badges', color: '#2a36a8' },
	{ slug: 'on-primary', name: 'On Primary', use: 'Text on Primary and Secondary', color: '#ffffff' },
	{ slug: 'heading', name: 'Heading', use: 'Titles and headings', color: '#12142e' },
	{ slug: 'text', name: 'Text', use: 'Body text, excerpts', color: '#2b2f52' },
	{ slug: 'muted', name: 'Muted', use: 'Meta text, icons, captions', color: '#5a5f7d' },
	{ slug: 'surface', name: 'Surface', use: 'Chips, date badges, light panels', color: '#eef0fb' },
	{ slug: 'border', name: 'Border', use: 'Borders, lines, dividers', color: '#d5d9ee' }
];

// The palette a site starts with: every role at its default colour.
export const DEFAULT_PALETTE = { colors: Object.fromEntries(ROLES.map(({ slug, color }) => [slug, color])) };

// What the plugin's PHP hands to the editor (APB: APB\GlobalColors::enqueueEditorData).
export const serverData = () => (config.prefix && window[`${config.prefix}GlobalColors`]) || null;

// True when this plugin opted in and its PHP is loaded.
export const isGlobalColorsEnabled = () => config.enabled && !!serverData();

// Opens the plugin's colour panel in the editor sidebar.
export const openGlobalColors = () => {
	const editPost = dispatch('core/edit-post');
	if (editPost?.openGeneralSidebar) {
		editPost.openGeneralSidebar(getSidebarId());
		return;
	}
	dispatch('core/interface')?.enableComplementaryArea?.('core', getSidebarId());
};
