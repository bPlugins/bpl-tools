import { useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';

import { checkIcon, closeIcon } from '../../utils/icons';

import './style.scss';

/**
 * BFCMBanner Component
 * Renders a promotional Black Friday / Cyber Monday banner for bPlugins products.
 *
 * @param {object} props
 * @param {string} props.pluginName - Plugin name, e.g. "Advanced Post Block"
 * @param {string} props.slug - Plugin slug, e.g. "advanced-post-block"
 * @param {string} [props.brandName] - Text for brand block (defaults to uppercase pluginName)
 * @param {string} [props.logo] - URL to logo image
 * @param {string} [props.badgeText] - Badge text (defaults to "Save 45%")
 * @param {string} [props.heading] - Headline text
 * @param {string} [props.description] - Description text under headline
 * @param {Array<string>} [props.features] - Feature checkmarks array
 * @param {string} [props.ctaText] - Button text (defaults to "Unlock PRO Features →")
 * @param {string} props.ctaUrl - Target URL with UTM parameters
 * @param {boolean} [props.ctaNewTab] - Open the button link in a new tab (defaults to true); set false for a page inside the admin
 * @param {string} [props.endDate] - ISO string or date string (defaults to "2026-12-05T23:59:59")
 * @param {boolean} [props.isPremium] - Premium flag (if true, banner will not render)
 * @param {boolean} [props.isDismissed] - Server-side dismissed flag
 * @param {Function} [props.onDismiss] - Callback when user dismisses the banner
 * @param {object} [props.colors] - Custom colors object
 * @returns {JSX.Element|null}
 */
const BFCMBanner = ({
	pluginName = '',
	slug = '',
	brandName = '',
	logo = '',
	badgeText = __('Save 45%', 'bpl-tools'),
	heading = '',
	description = '',
	features = [],
	ctaText = __('Unlock PRO Features →', 'bpl-tools'),
	ctaUrl = '',
	ctaNewTab = true,
	endDate = '2026-12-05T23:59:59',
	isPremium = false,
	isDismissed = false,
	onDismiss = null,
	colors = {}
}) => {
	const storageKey = `bpl_bfcm_2026_dismissed_${slug || 'default'}`;

	const [dismissed, setDismissed] = useState(() => {
		if (isDismissed) {
			return true;
		}
		try {
			return window.localStorage.getItem(storageKey) === 'true';
		} catch (e) {
			return false;
		}
	});

	// Check if offer has expired
	const isExpired = () => {
		try {
			const expiryTime = endDate ? new Date(endDate).getTime() : new Date('2026-12-05T23:59:59').getTime();
			return Date.now() > expiryTime;
		} catch (e) {
			return false;
		}
	};

	// Do not display if dismissed, premium, expired, or missing CTA URL
	if (dismissed || isPremium || isExpired() || !ctaUrl) {
		return null;
	}

	const handleDismiss = () => {
		setDismissed(true);
		try {
			window.localStorage.setItem(storageKey, 'true');
		} catch (e) {
			// localStorage might be unavailable or disabled
		}
		if (typeof onDismiss === 'function') {
			try {
				onDismiss();
			} catch (e) {
				// ignore callback error
			}
		}
	};

	const displayBrandName = brandName || (pluginName ? pluginName.toUpperCase() : 'BPLUGINS');
	const displayHeading = heading || (pluginName ? sprintf(__('Upgrade to %s Pro', 'bpl-tools'), pluginName) : __('Upgrade to Pro', 'bpl-tools'));

	return (
		<div className='bPlBFCMBanner'>
			<div
				className='bPlBFCMBrand'
				style={{
					background: colors.brandBg || undefined,
					borderColor: colors.brandBorder || undefined
				}}
			>
				{logo && <img src={logo} alt={displayBrandName} className='bPlBFCMBrandLogo' />}
				{displayBrandName && (
					<span
						className='bPlBFCMBrandTitle'
						style={colors.brandColor ? { color: colors.brandColor } : undefined}
					>
						{displayBrandName}
					</span>
				)}
			</div>

			<div className='bPlBFCMContent'>
				<div className='bPlBFCMHeadingRow'>
					<h3 className='bPlBFCMHeading'>{displayHeading}</h3>
					{badgeText && (
						<span
							className='bPlBFCMBadge'
							style={{
								background: colors.badgeBg || undefined,
								color: colors.badgeColor || undefined
							}}
						>
							{badgeText}
						</span>
					)}
				</div>

				{description && (
					<p className='bPlBFCMDescription'>
						{typeof description === 'string' && (description.includes('\n') || /<br\s*\/?>/i.test(description))
							? description.split(/\n|<br\s*\/?>/i).map((line, idx, arr) => (
								<span key={idx}>
									{line}
									{idx < arr.length - 1 && <br />}
								</span>
							))
							: description}
					</p>
				)}

				{features && features.length > 0 && (
					<ul className='bPlBFCMFeatures'>
						{features.map((feature, idx) => (
							<li key={idx} className='bPlBFCMFeatureItem'>
								<span
									className='bPlBFCMCheck'
									style={colors.checkColor ? { color: colors.checkColor } : undefined}
								>
									{checkIcon}
								</span>
								<span>{feature}</span>
							</li>
						))}
					</ul>
				)}
			</div>

			<div className='bPlBFCMActions'>
				<a
					href={ctaUrl}
					{...(ctaNewTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
					className='bPlBFCMCtaButton'
					style={{
						background: colors.buttonBg || undefined,
						color: colors.buttonColor || undefined
					}}
				>
					{ctaText}
				</a>
			</div>

			<button
				type='button'
				className='bPlBFCMDismiss'
				onClick={handleDismiss}
				aria-label={__('Dismiss BFCM offer', 'bpl-tools')}
				title={__('Dismiss', 'bpl-tools')}
			>
				{closeIcon}
			</button>
		</div>
	);
};

export default BFCMBanner;
