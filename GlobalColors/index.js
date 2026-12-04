/**
 * Plugin colours entry: a palette of the plugin's own.
 *
 * Call enableGlobalColors() once from the plugin's editor script, before registering blocks:
 *
 *   import { enableGlobalColors } from '../../bpl-tools/GlobalColors';
 *   enableGlobalColors({ prefix: 'apb', title: __('Advanced Post Block Colors'), icon: pluginIcon, upgradeUrl });
 *
 * A Pro edition also passes its extension, the only place the Pro colour features live:
 *
 *   import globalColorsPro from '../../bpl-tools/GlobalColors/Pro';
 *   enableGlobalColors({ prefix: 'apb', ..., extension: globalColorsPro });
 *
 * The prefix names everything: CSS variables --apb-color-*, the store apb/global-colors and the data
 * PHP prints as window.apbGlobalColors. The plugin's PHP must use the same names and says where the
 * palette is stored (Advanced Post Block: includes/GlobalColors.php, APB\GlobalColors, the
 * color_palette key of apb_options).
 */
import domReady from '@wordpress/dom-ready';
import { __ } from '@wordpress/i18n';
import { cloneElement, isValidElement } from 'react';

import { setConfig, getConfig, serverData, getStore, getPluginName } from './config';
import { registerGlobalColorsStore } from './store';
import GlobalColorsPanel from './Panel';

export { ROLES, getStore, isGlobalColorsEnabled, openGlobalColors } from './config';
export { toVar, toThemeVar, parseRef, resolveColor, paletteColors } from './utils';
export { GlobalColorsPanel };

// The editor packages are read from the page, not imported: importing them would load the post
// editor's scripts on screens that must not have them (widgets, customizer).
const registerSidebar = () => {
	const { registerPlugin, getPlugin } = window.wp?.plugins || {};
	const PluginSidebar = window.wp?.editor?.PluginSidebar || window.wp?.editPost?.PluginSidebar;

	if (!registerPlugin || !PluginSidebar) {
		return;
	}
	setConfig({ hasSidebar: true });

	const name = getPluginName();
	if (getPlugin?.(name)) {
		return;
	}

	const { title, icon } = getConfig();
	// The header button is 24px: an SVG without a size would fill it unevenly.
	const sidebarIcon = isValidElement(icon) ? cloneElement(icon, { width: 24, height: 24 }) : icon;

	registerPlugin(name, {
		icon: sidebarIcon,
		render: () => <PluginSidebar name='panel' title={title} icon={sidebarIcon}>
			<GlobalColorsPanel />
		</PluginSidebar>
	});
};

/**
 * @param {Object}         options
 * @param {string}         options.prefix              The plugin's short prefix, e.g. 'apb'. Names the CSS variables, option and store.
 * @param {string}         [options.title]             Sidebar title and the heading of the swatches in every colour picker.
 * @param {string|Element} [options.icon='art']        Sidebar icon: a dashicon name or the plugin's SVG icon.
 * @param {string}         [options.upgradeUrl='']     Where the note about the Pro plugin links to.
 * @param {Object}         [options.extension=null]    A Pro edition's additions: the default export of ./Pro.
 */
export const enableGlobalColors = ({ prefix, title = __('Colors'), icon = 'art', upgradeUrl = '', extension = null }) => {
	if (!prefix) {
		return;
	}
	setConfig({ enabled: true, prefix, title, icon, upgradeUrl, extension });

	// The plugin's PHP is not loaded: keep the classic picker.
	if (!serverData()) {
		return;
	}

	registerGlobalColorsStore();
	domReady(registerSidebar);
};
