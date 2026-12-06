/**
 * Whether this plugin may load Google Fonts. **Off until the plugin turns it on.**
 *
 * While it is off, getTypoCSS() returns an empty googleFontLink, so no request goes to
 * fonts.googleapis.com, and <Typography /> shows a note instead of the "Load Google Font" toggle.
 *
 * Each plugin bundles its own copy of bpl-tools, so the switch belongs to that plugin alone. Turn it
 * on in every bundle that renders block CSS: the editor (Edit.js) and the frontend (view script).
 *
 *   setGoogleFonts({ enabled: Boolean(prefixgooglefonts ?? false), settingsUrl: prefixgooglefontsurl ?? '' });
 *
 * `enabled` should follow a setting an administrator turned on (WordPress.org guideline 7: no
 * request to another server without consent). `settingsUrl` is where that setting is; the
 * Typography note links to it. Leave it '' for users who can't change it.
 *
 * Passing a boolean works too: setGoogleFonts(true).
 */

let state = { enabled: false, settingsUrl: '' };

export const setGoogleFonts = (value = false) => {
	const { enabled = false, settingsUrl = '' } = 'object' === typeof value && null !== value ? value : { enabled: value };

	state = {
		enabled: true === enabled,
		settingsUrl: 'string' === typeof settingsUrl ? settingsUrl : ''
	};
};

export const getGoogleFonts = () => state;

export const isGoogleFontsOn = () => state.enabled;
