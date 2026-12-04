/**
	* Consent Component — shown in place of the library until the site is connected to the template server.
	*
	* Nothing is requested from the server while this is on screen: every fetch in the library waits
	* for the connection (see `consent` in ../index.js).
	*
	* @props consent (required): { host, canGrant, termsUrl, privacyUrl } (Object)
	* @props onConsent (required): Connects (true) or disconnects (false) (Function)
	* @props consentBusy (optional): Whether the choice is being saved (Boolean)
	* @props consentError (optional): Message when saving failed (String)
	*/

import { __, sprintf } from '@wordpress/i18n';
import { Spinner } from '@wordpress/components';

const Consent = ({ consent, onConsent, consentBusy, consentError }) => {
	const { host = 'templates.bplugins.com', canGrant, termsUrl, privacyUrl } = consent;

	return <div className='modalBodyCanvas'>
		<div className='templatesConsent'>
			<h2>{__('Connect to the Template Library')}</h2>

			<p>{sprintf(
				/* translators: %s: The template server's host name. */
				__('The templates are loaded from %s, a service run by bPlugins. Nothing is sent to it until you connect.'),
				host
			)}</p>

			<p>{__('Once connected, browsing the library sends this plugin\'s name and version, the template type, category and page, and the keywords you search for. Template thumbnails load from the same server in your browser. Your site address and your content are not sent.')}</p>

			{(termsUrl || privacyUrl) && <p className='templatesConsentLinks'>
				{termsUrl && <a href={termsUrl} target='_blank' rel='noopener noreferrer'>{__('Terms of service')}</a>}
				{privacyUrl && <a href={privacyUrl} target='_blank' rel='noopener noreferrer'>{__('Privacy policy')}</a>}
			</p>}

			{canGrant ?
				<>
					<button className='templatesConsentBtn' disabled={consentBusy} onClick={() => onConsent(true)}>
						{consentBusy ? <Spinner className='bPlSpinner' /> : __('Connect')}
					</button>

					<p className='templatesConsentNote'>{__('You can disconnect at any time from the bottom of the library\'s sidebar.')}</p>
				</> :
				<p className='templatesConsentNote'>{__('Only an administrator can connect the Template Library.')}</p>}

			{consentError && <p className='templatesConsentError' role='alert'>{consentError}</p>}
		</div>
	</div>;
};
export default Consent;
