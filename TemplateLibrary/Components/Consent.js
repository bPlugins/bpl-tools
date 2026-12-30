/**
	* Consent Component — shown in place of the library until the site is connected to the template server.
	*
	* Nothing is requested from the server while this is on screen: every fetch in the library waits
	* for the connection (see `consent` in ../index.js). The icons are inline SVG for the same reason.
	*
	* @props consent (required): { host, canGrant, ajaxAction, termsUrl, privacyUrl, tracking } (Object). Without `ajaxAction` the Connect button is not offered. `tracking` (default true):
	*   false hides the "Templates you import or favorite" row, for a plugin that never reports imports or favorites
	* @props onConsent (required): Connects (true) or disconnects (false) (Function)
	* @props consentBusy (optional): Whether the choice is being saved (Boolean)
	* @props consentError (optional): Message when saving failed (String)
	*/

import { __, sprintf } from '@wordpress/i18n';
import { Spinner } from '@wordpress/components';

const svgProps = { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' };

const libraryIcon = <svg {...svgProps}><rect x='3' y='3' width='7' height='9' rx='1.5' /><rect x='14' y='3' width='7' height='5' rx='1.5' /><rect x='14' y='12' width='7' height='9' rx='1.5' /><rect x='3' y='16' width='7' height='5' rx='1.5' /></svg>;
const linkIcon = <svg {...svgProps}><path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' /><path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' /></svg>;
const plugIcon = <svg {...svgProps}><path d='M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0V7zM12 17v5' /></svg>;
const layersIcon = <svg {...svgProps}><path d='m12 3 9 4.5-9 4.5-9-4.5L12 3z' /><path d='m3 12 9 4.5 9-4.5' /><path d='m3 16.5 9 4.5 9-4.5' /></svg>;
const searchIcon = <svg {...svgProps}><circle cx='11' cy='11' r='7' /><path d='m20 20-3.5-3.5' /></svg>;
const heartIcon = <svg {...svgProps}><path d='M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z' /></svg>;
const imageIcon = <svg {...svgProps}><rect x='3' y='3' width='18' height='18' rx='2' /><circle cx='9' cy='9' r='2' /><path d='m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21' /></svg>;
const shieldIcon = <svg {...svgProps}><path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' /><path d='m9 12 2 2 4-4' /></svg>;
const lockIcon = <svg {...svgProps}><rect x='4' y='11' width='16' height='10' rx='2' /><path d='M8 11V7a4 4 0 0 1 8 0v4' /></svg>;

const Consent = ({ consent, onConsent, consentBusy, consentError }) => {
	const { host = 'templates.bplugins.com', canGrant, ajaxAction, termsUrl, privacyUrl, tracking = true } = consent || {};

	const sent = [
		{ icon: plugIcon, label: __('Plugin name and version') },
		{ icon: layersIcon, label: __('Template type, category and results page') },
		{ icon: searchIcon, label: __('Your search keywords') },
		tracking && { icon: heartIcon, label: __('Templates you import or favorite'), tag: __('Only with usage tracking') },
		{ icon: imageIcon, label: __('Thumbnails, loaded in your browser'), note: __('The server sees your IP address, as any website does.') }
	].filter(Boolean);

	return <div className='modalBodyCanvas'>
		<div className='templatesConsent'>
			<div className='templatesConsentHead'>
				<span className='templatesConsentBadge'>{libraryIcon}</span>

				<h2>{__('Connect to the Template Library')}</h2>

				<p>{sprintf(
					/* translators: %s: The template server's host name. */
					__('Ready-made templates are loaded from %s, a service run by bPlugins. Nothing is sent to it until you connect.'),
					host
				)}</p>
			</div>

			<div className='templatesConsentBody'>
				<div className='templatesConsentList'>
					<h3>{__('Shared while you browse')}</h3>

					<ul>{sent.map(({ icon, label, tag, note }) => <li key={label}>
						<span className='templatesConsentItemIcon'>{icon}</span>
						<span className='templatesConsentItemText'>
							<span className='templatesConsentItemLabel'>
								{label}
								{tag && <span className='templatesConsentTag'>{tag}</span>}
							</span>
							{note && <span className='templatesConsentItemNote'>{note}</span>}
						</span>
					</li>)}</ul>
				</div>

				<p className='templatesConsentNever'>
					{shieldIcon}
					<span><strong>{__('Never shared:')}</strong> {__('your site address or any of your content.')}</span>
				</p>
			</div>

			<div className='templatesConsentActions'>
				{canGrant && ajaxAction ?
					<>
						<button type='button' className='templatesConsentBtn' disabled={consentBusy} aria-busy={consentBusy || undefined} onClick={() => onConsent(true)}>
							{consentBusy ? <Spinner className='bPlSpinner' /> : <>{linkIcon}{__('Connect')}</>}
						</button>

						<p className='templatesConsentNote'>{__('You can disconnect at any time from the bottom of the library\'s sidebar.')}</p>
					</> :
					<p className='templatesConsentNote isLocked'>{lockIcon}{canGrant ?
						// The plugin passed no `consent.ajaxAction`: there is nothing to save the choice to
						__('This plugin cannot connect to the Template Library yet.') :
						__('Only an administrator can connect the Template Library.')}</p>}

				{consentError && <p className='templatesConsentError' role='alert'>{consentError}</p>}
			</div>

			{(termsUrl || privacyUrl) && <p className='templatesConsentLinks'>
				{termsUrl && <a href={termsUrl} target='_blank' rel='noopener noreferrer'>{__('Terms of service')}</a>}
				{termsUrl && privacyUrl && <span aria-hidden='true'>·</span>}
				{privacyUrl && <a href={privacyUrl} target='_blank' rel='noopener noreferrer'>{__('Privacy policy')}</a>}
			</p>}
		</div>
	</div>;
};
export default Consent;
