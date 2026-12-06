/**
 * Google Fonts note for <Typography />.
 *
 * Typography follows the plugin's Google Fonts switch, setGoogleFonts() in utils/googleFonts.js.
 * That switch is off until the plugin turns it on, and it also decides whether getTypoCSS() builds a
 * Google Font link. So a plugin only calls setGoogleFonts() (in Edit.js and the view script):
 *
 *   setGoogleFonts({ enabled: Boolean(prefixgooglefonts ?? false), settingsUrl: prefixgooglefontsurl ?? '' });
 *
 * While it is off, Typography drops its "Load Google Font" toggle and, once a font is chosen, says the font
 * shows only if the theme or the device has it, with a link to `settingsUrl` (or "ask an administrator" without one).
 *
 * GoogleFontsProvider still works and overrides the switch for the note in its subtree, but it does not
 * change the CSS: prefer setGoogleFonts().
 *
 * @value enabled (required): Whether the plugin loads Google Fonts (Boolean)
 * @value settingsUrl (optional): Where Google Fonts are turned on. Print it for administrators only (String)
 */

import { createContext, useContext } from 'react';
import { __ } from '@wordpress/i18n';

import { getGoogleFonts } from '../../utils/googleFonts';

const GoogleFontsContext = createContext(null);

export const GoogleFontsProvider = GoogleFontsContext.Provider;

export const useGoogleFonts = () => useContext(GoogleFontsContext) || getGoogleFonts();

export const GoogleFontsNote = ({ settingsUrl }) => {
	const url = 'string' === typeof settingsUrl ? settingsUrl : '';

	return <>
		<strong>{__('Google Fonts are off.')}</strong>{' '}
		{__('This font shows only if your theme or the visitor\'s device has it.')}{' '}
		{url ?
			<a href={url} target='_blank' rel='noopener noreferrer'>{__('Turn on Google Fonts')}</a> :
			__('Ask an administrator to turn on Google Fonts.')}
	</>;
};
