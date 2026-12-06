/**
 * Google Fonts switch for <Typography />, for plugins that keep Google Fonts off until an administrator turns them on.
 *
 * Set it once in the block's Edit.js, the way isPremium is read there, and every <Typography /> inside follows it:
 *
 *   const googleFonts = { enabled: Boolean(prefixgooglefonts ?? false), settingsUrl: prefixgooglefontsurl ?? '' };
 *
 *   <GoogleFontsProvider value={googleFonts}>
 *   	<Settings {...{ attributes, setAttributes }} />
 *   </GoogleFontsProvider>
 *
 * While `enabled` is false, Typography drops its "Load Google Font" toggle and, once a font is chosen, says the font
 * shows only if the theme or the device has it, with a link to `settingsUrl` (or "ask an administrator" without one).
 * Without the provider, Typography keeps the toggle, as before.
 *
 * @value enabled (required): Whether the plugin loads Google Fonts (Boolean)
 * @value settingsUrl (optional): Where Google Fonts are turned on. Print it for administrators only (String)
 */

import { createContext, useContext } from 'react';
import { __ } from '@wordpress/i18n';

const GoogleFontsContext = createContext(null);

export const GoogleFontsProvider = GoogleFontsContext.Provider;

export const useGoogleFonts = () => useContext(GoogleFontsContext);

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
