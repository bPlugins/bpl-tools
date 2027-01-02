import { useState, useEffect, useRef } from 'react';
import { __, sprintf } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';

import useWPAjax from '../../hooks/useWPAjax';
import useDialogKeyboard from '../../hooks/useDialogKeyboard';

import './style.scss';

import { trashIcon, alertIcon, shieldIcon, checkCircleIcon, closeIcon } from '../utils/icons';

/**
 * Uninstall-data management page — toggle to permanently delete plugin data on uninstall.
 * Requires a PHP AJAX handler whose action name matches `ajaxAction`.
 *
 * @param {object}	props
 * @param {string} props.name					- Plugin name shown in description text
 * @param {boolean} props.deleteDataOnUninstall - Current setting value (from PHP option)
 * @param {string} props.uninstallNonce			- wp_create_nonce('myPluginSaveUninstallOption'): a nonce made for this action only
 * @param {string} props.ajaxAction				- WP Ajax action to call on toggle (e.g. 'apbSaveUninstallOption')
 * @param {string} [props.version]				- Plugin version shown in the status strip
 * @param {string[]} [props.cleanupItems]		- Overrides default list of items deleted on uninstall
 * @param {object} [props.cleanupTexts]		- Overrides the sentences that say what uninstall removes, for a plugin that removes less than "all data":
 *                                          {status?, description?, confirm?} — status: the status strip while deletion is on;
 *                                          description: under the Danger Zone heading; confirm: the confirm dialog. Each defaults to the current text.
 * @param {React.ReactNode} [props.children]	- Extra setting cards, shown above the Danger Zone
 */
const Settings = ({ name, deleteDataOnUninstall, uninstallNonce, version, ajaxAction = '', cleanupItems, cleanupTexts = {}, children }) => {
	const [enabled, setEnabled] = useState(deleteDataOnUninstall);
	// { message, isError }: a failed save shows its own warning toast
	const [notice, setNotice] = useState(null);
	const [showConfirm, setShowConfirm] = useState(false);
	const [confirmInput, setConfirmInput] = useState('');
	const dialogRef = useRef(null);
	const confirmInputRef = useRef(null);

	useDialogKeyboard(showConfirm, () => setShowConfirm(false), dialogRef, confirmInputRef);

	// Without wp-util, saveData returns nothing and isError is set (see useWPAjax)
	const { data, saveData, isLoading, isError, error } = useWPAjax(ajaxAction, { nonce: uninstallNonce }, false) || {};

	useEffect(() => {
		if (data) {
			setEnabled(data.enabled);
			setNotice(data.message ? { message: data.message, isError: false } : null);
			// Only hides the success toast: a failure that came after it stays
			const t = setTimeout(() => setNotice(n => (n?.isError ? n : null)), 4000);
			return () => clearTimeout(t);
		}
	}, [data]);

	// `isError`, not `error`: a failure without a message (wp_send_json_error() with no data) still
	// counts. The switch keeps its old value: it only changes on a successful reply.
	useEffect(() => {
		if (isError) {
			const message = 'string' === typeof error ? error : error?.message;
			setNotice({
				message: ('string' === typeof message && message.trim()) ? message : __('Failed to save setting.'),
				isError: true
			});
		}
	}, [isError, error]);

	const defaultCleanupItems = [
		__('All plugin posts and custom post types'),
		__('Plugin settings and options'),
		__('Layout configuration and meta data'),
		__('Taxonomy terms and associations'),
	];

	const items = cleanupItems || defaultCleanupItems;

	const requestToggle = () => {
		if (isLoading) return;
		if (!enabled) {
			setConfirmInput('');
			setShowConfirm(true);
			return;
		}
		setNotice(null);
		saveData?.({ enabled: String(false) });
	};

	const confirmEnable = () => {
		if (confirmInput.trim().toUpperCase() !== 'DELETE') return;
		setShowConfirm(false);
		setNotice(null);
		saveData?.({ enabled: String(true) });
	};

	return <div className='bPlDashboardSettings'>
		<header className='settingsHero'>
			<span className='settingsEyebrow'>{__('Settings')}</span>
			<h1>{__('Manage plugin preferences')}</h1>
			<p>{sprintf(
				/* translators: %s: Plugin name. */
				__('Control how %s behaves on your site. Destructive options live in their own clearly-marked zone.'),
				name
			)}</p>
		</header>

		<section className='settingsStatus'>
			<div className='settingsStatusIcon'>
				{shieldIcon}
			</div>

			<div className='settingsStatusBody'>
				<h2>{enabled ? __('Data deletion is enabled') : __('Your data is protected')}</h2>
				<p>
					{enabled
						? (cleanupTexts?.status || __('All plugin data will be permanently removed if the plugin is uninstalled.'))
						: __('Even if you deactivate or uninstall the plugin, your settings and data stay intact.')}
				</p>
			</div>

			{version && <span className='settingsVer'>v{version}</span>}
		</section>

		{children}

		<section className={`settingsCard dangerZone ${enabled ? 'isArmed' : ''}`}>
			<header className='settingsCardHead'>
				<span className='dangerBadge'>
					{alertIcon}
					{__('Danger Zone')}
				</span>

				<div>
					<h2>{__('Delete plugin data on uninstall')}</h2>
					<p>{cleanupTexts?.description || sprintf(
						/* translators: %s: Plugin name. */
						__('When enabled, every piece of %s data is wiped from your database the moment the plugin is uninstalled.'),
						name
					)}</p>
				</div>
			</header>

			<div className='settingsCardBody'>
				<p className='cleanupLabel'>{__('What will be permanently deleted:')}</p>

				<ul className='cleanupList'>
					{items.map((item, i) => <li key={i}>
						<span className='cleanupDot'>{trashIcon}</span>
						{item}
					</li>)}
				</ul>

				<div className='settingsWarn'>
					{alertIcon}
					<span>{__('This action cannot be undone. Deactivating the plugin alone is non-destructive — your data is only deleted when you also click "Delete" on the plugins screen.')}</span>
				</div>
			</div>

			<footer className='settingsCardFoot'>
				<div className='toggleRow'>
					<label className='settingsToggle'>
						<input
							type='checkbox'
							checked={!!enabled}
							onChange={requestToggle}
							// Not `disabled`: that would drop the focus the dialog gives back. requestToggle does nothing while saving
							aria-disabled={!!isLoading}
							aria-label={__('Toggle data deletion on uninstall')}
						/>
						<span className='toggleSlider' />
					</label>

					<div className='toggleLabel'>
						<strong>{enabled ? __('Deletion is ON') : __('Deletion is OFF')}</strong>
						<span>{enabled ? __('Data will be removed on uninstall') : __('Data will be preserved on uninstall')}</span>
					</div>
				</div>

				{isLoading && <span className='settingsSaving'>{__('Saving…')}</span>}
			</footer>
		</section>

		{notice?.message && <div
			className={`settingsToast ${(notice.isError || enabled) ? 'warning' : 'success'}`}
			role={notice.isError ? 'alert' : 'status'}
		>
			{notice.isError ? alertIcon : checkCircleIcon}
			<span>{notice.message}</span>
			<button onClick={() => setNotice(null)} aria-label={__('Dismiss')}>
				{closeIcon}
			</button>
		</div>}

		{showConfirm && <div ref={dialogRef} className='settingsConfirmModal' role='dialog' aria-modal='true' aria-label={__('Enable data deletion on uninstall?')}>
			<div className='confirmBackdrop' onClick={() => setShowConfirm(false)} />

			<div className='confirmContent'>
				<header>
					<span className='confirmIcon'>{trashIcon}</span>
					<h3>{__('Enable data deletion on uninstall?')}</h3>
					<button className='confirmClose' onClick={() => setShowConfirm(false)} aria-label={__('Close')}>
						{closeIcon}
					</button>
				</header>

				<div className='confirmBody'>
					<p>{cleanupTexts?.confirm || __('Switching this on means that the next time this plugin is uninstalled, all data, configurations, and settings will be permanently removed from your database.')}</p>

					<div className='confirmCallout'>
						{alertIcon}
						<span>{__('There is no recovery once data is deleted. Make sure you have a recent backup.')}</span>
					</div>

					<label className='confirmField'>
						<span>{createInterpolateElement(
							/* translators: Keep <code>DELETE</code> untranslated, the user has to type that exact word. */
							__('Type <code>DELETE</code> to confirm'),
							{ code: <code /> }
						)}</span>
						<input
							ref={confirmInputRef}
							type='text'
							value={confirmInput}
							onChange={(e) => setConfirmInput(e.target.value)}
							placeholder='DELETE'
						/>
					</label>
				</div>

				<footer>
					<button className='confirmCancel' onClick={() => setShowConfirm(false)}>
						{__('Cancel')}
					</button>
					<button
						className='confirmAction'
						onClick={confirmEnable}
						disabled={confirmInput.trim().toUpperCase() !== 'DELETE'}
					>
						{trashIcon}
						{__('Enable deletion')}
					</button>
				</footer>
			</div>
		</div>}
	</div>;
};
export default Settings;