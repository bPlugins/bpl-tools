/**
	* Overview layout: the plan badge and the upgrade link come as slots, which ./index fills in.
	*
	* @props name (required): plugin name (String)
	* @props version (required): plugin version (String)
	* @props description (required): tagline text (String)
	* @props planBadge (optional): the plan badge in the status row (Node)
	* @props upgradeLink (optional): an upgrade link after the action buttons (Node)
	* @props media (required): {thumbnail?, video?} (Object) - a local thumbnail; with video, it links to the video in a new tab
	* @props videoCaption (optional): caption on the video thumbnail (String), default "Watch quick start · 2 min"; pass an empty string to hide it
	* @props pages (required): {landing?} - enables "View Demos" button (Object)
	* @props startButton (required): {label, url} - primary CTA button (Object)
	* @props keywords (required): chip labels shown below the tagline (Array)
	* @props keywordsLabel (required): label before keyword chips (String)
	* @props currentUser (required): injected by withSelect from the WP core store (Object)
	*/

import { __, sprintf } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';
import { withSelect } from '@wordpress/data';

import Button from '../../../Components/Button/Button';
import { playIcon, plusIcon, gridIcon, questionIcon } from '../../utils/icons';
import { getVideoLink } from '../../utils/video';

import './style.scss';

const OverviewBase = (props) => {
	const { name, version, description, planBadge, upgradeLink, media, pages, startButton, currentUser, keywords, keywordsLabel, videoCaption = __('Watch quick start · 2 min') } = props;
	const { thumbnail, video } = media || {};

	const videoLink = getVideoLink(video);

	const firstName = currentUser?.name ? currentUser.name.split(/\s+/)[0] : '';

	return <div className='bPlDashboardWelcomeOverview bPlDashboardCard'>
		<div className='statusRow'>
			<span className='activeStatus'>
				<span className='statusDot' aria-hidden='true' />
				{__('Plugin active')}
			</span>

			{planBadge}

			{version && <span className='versionBadge'>v{version}</span>}
		</div>

		{name && <h2>{sprintf(
			/* translators: %s: Plugin name. */
			__('Welcome to %s'),
			name
		)}</h2>}

		{description && <p className='tagline'>
			{firstName ? <>{createInterpolateElement(
				sprintf(
					/* translators: %s: Current user's first name. */
					__('Hi <strong>%s</strong>,'),
					firstName
				),
				{ strong: <strong /> }
			)} {description}</> : description}
		</p>}

		{/* The video is a link to YouTube, not an embed: nothing loads from there until the user goes. */}
		{thumbnail && (videoLink ? <a
			className='banner'
			href={videoLink}
			target='_blank'
			rel='noopener noreferrer'
			aria-label={__('Watch the quick start video (opens in a new tab)')}
		>
			<img src={thumbnail} alt='' />

			<span className='playBtn' aria-hidden='true'>{playIcon}</span>

			{videoCaption && <span className='bannerCaption' aria-hidden='true'>{videoCaption}</span>}
		</a> : <div className='banner'>
			<img src={thumbnail} alt={name} />
		</div>)}

		{keywords?.length > 0 && <div className='keywords'>
			<span className='keywordsLabel'>{keywordsLabel}</span>
			{keywords.map(f => <span key={f} className='formatChip'>{f}</span>)}
		</div>}

		<div className='actionButtons'>
			{startButton?.url && startButton?.label && <Button
				className='primaryBtn'
				href={startButton.url}
				target='_blank'
				rel='noopener noreferrer'
			>
				{plusIcon}
				{startButton.label}
			</Button>}

			{pages?.docs && <Button
				className='secondaryBtn'
				href={pages.docs}
				target='_blank'
				rel='noopener noreferrer'
			>
				{questionIcon}
				{__('Read Documentation')}
			</Button>}

			{pages?.landing && <Button
				className='secondaryBtn'
				href={pages.landing}
				target='_blank'
				rel='noopener noreferrer'
			>
				{gridIcon}
				{__('View Demos')}
			</Button>}

			{upgradeLink}
		</div>
	</div>;
};
export default withSelect((select, ownProps) => {
	if (ownProps?.currentUser) {
		return { currentUser: ownProps.currentUser };
	}
	return {
		currentUser: select('core')?.getCurrentUser?.()
	};
})(OverviewBase);