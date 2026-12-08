import { withSelect } from '@wordpress/data';
import { __, sprintf } from '@wordpress/i18n';

import Button from '../../Components/Button/Button';
import { playIcon, facebookIcon } from '../utils/icons';
import { getVideoLink } from '../utils/video';

import './style.scss';
import supportThumbnail from '../assets/image/support.png';

/**
 * Overview Component
 * Renders the welcome section of the plugin dashboard with banners and quick links.
 *
 * @param {object} props - Component props
 * @param {string} [props.name] - Plugin name
 * @param {string} props.slug - WordPress.org plugin slug
 * @param {object} [props.media] - Media configuration {thumbnail, video?}: a local thumbnail; with video, it links to the video in a new tab
 * @param {object} [props.pages] - Link configuration {docs, landing}
 * @returns {JSX.Element}
 */
const Overview = (props) => {
	const { name, description, slug, media, isPremium, pages, startButton, site, children } = props;
	const { thumbnail, video } = media || {};

	const videoLink = getVideoLink(video);

	const helpInfo = [
		{
			title: __('Looking for Documentation?'),
			description: __('We have detailed documentation on every aspects of the plugin.'),
			link: pages?.docs,
			linkText: __('Documentation')
		},
		{
			title: __('Liked This Plugin?'),
			description: __('Glad to know that, you can support us by leaving a feedback.'),
			link: `https://wordpress.org/support/plugin/${slug}/reviews#new-post`,
			linkText: __('Rate the Plugin')
		},
		{
			image: supportThumbnail,
			title: __('Need any Assistance?'),
			description: __('Our Expert Support Team is always ready to help you out promptly.'),
			link: 'https://bplugins.com/support',
			linkText: __('Contact Support')
		},
		{
			titleIcon: facebookIcon,
			title: __('Join Our Community'),
			description: __('Get tutorials, plugin updates, feature announcements, and support from other WordPress users.'),
			link: 'https://facebook.com/groups/1828495198556137',
			linkText: __('Join Now →')
		}
	];

	return <div className='bPlDashboardOverview'>
		<div className='overviewLeft'>
			<div className='overviewLeftTop bPlDashboardCard'>
				<div>
					{name && <h2>{sprintf(
						/* translators: %s: Plugin name. */
						__('Welcome to %s'),
						name
					)}</h2>}

					{description && <p>{description}</p>}

					<div className='buttons'>
						{!isPremium && <Button href='#pricing'>{__('Buy Now')}</Button>}

						{startButton?.url && startButton?.label && <Button href={`${site?.url}/${startButton.url}`} target='_blank' rel='noopener noreferrer'>{startButton.label}</Button>}

						{pages?.docs && <Button href={pages.docs} target='_blank' rel='noopener noreferrer'>{__('Read Documentation')}</Button>}

						{pages?.landing && <Button href={pages.landing} target='_blank' rel='noopener noreferrer'>{__('Learn More')}</Button>}
					</div>
				</div>

				{/* The video is a link to YouTube, not an embed: nothing loads from there until the user goes. */}
				{thumbnail && (videoLink ? <a
					className='overviewBanner'
					href={videoLink}
					target='_blank'
					rel='noopener noreferrer'
					aria-label={__('Watch the video (opens in a new tab)')}
				>
					<img src={thumbnail} alt='' />

					<span className='playButton' aria-hidden='true'>{playIcon}</span>
				</a> : <div className='overviewBanner'>
					<img src={thumbnail} alt={name} />
				</div>)}
			</div>

			{children}
		</div>

		<div className='overviewRight'>
			{helpInfo?.map((item, index) => {
				const { image, titleIcon, title, description, link, linkText } = item;

				return link && <div key={index} className='helpInfoItem bPlDashboardCard'>
					{image && <figure>
						<img src={image} alt={__('Support Thumb')} />
					</figure>}

					<h4>{title} {titleIcon}</h4>

					<p>{description}</p>

					<Button href={link} target='_blank' rel='noopener noreferrer'>{linkText}</Button>
				</div>
			})}
		</div>
	</div>
}
export default withSelect((select) => {
	const { getSite } = select('core');

	return {
		site: getSite?.()
	}
})(Overview);