import { __, sprintf } from '@wordpress/i18n';

import { playFillIcon } from '../utils/icons';
import { getVideoLink, getYoutubeId } from '../utils/video';

/**
 * Extract a YouTube video id from the common URL shapes.
 *
 * @param {string} url
 * @return {string} The id, or '' when the URL is not recognised.
 */
export const youtubeId = getYoutubeId;

/**
 * Resolve a step's video against the plugin-wide `media` fallback.
 *
 * A step may declare its own `video` — usually a short "how it works" clip that
 * is a different asset from the marketing video on the Welcome page.
 *
 * The fallback is **opt-in**, because a wizard normally wants the video on the
 * welcome step only. Falling back whenever a step omitted `video` would put the
 * same clip on every screen.
 *
 *   video: {url: '…'}  → that clip
 *   video: true        → fall back to media.video
 *   video: {poster:'…'}→ fall back to media.video, with these overrides
 *   (omitted)          → no video on this step
 *
 * @param {object|boolean} [stepVideo] - {url?, isYoutube?, poster?, title?} or true
 * @param {object}         [media]     - {video?, isYoutube?, thumbnail?}
 * @return {object|null} Normalised video descriptor, or null when there is none.
 */
export const resolveVideo = (stepVideo, media) => {
	if (!stepVideo) {
		return null;
	}

	const overrides = true === stepVideo ? {} : stepVideo;

	if (overrides.url) {
		return { poster: media?.thumbnail || '', ...overrides };
	}

	if (media?.video) {
		return {
			url: media.video,
			isYoutube: !!media.isYoutube,
			poster: media.thumbnail || '',
			title: '',
			...overrides
		};
	}

	return null;
};

/**
 * Step media block: a local poster that links to the clip in a new tab.
 *
 * Nothing is embedded and nothing loads from YouTube (not even its thumbnail images): the user
 * watches the clip on YouTube, or wherever the URL points, only after following the link. A step
 * with no poster shows a brand-tinted surface behind the play button.
 *
 * @param {object} props
 * @param {object} props.video  - {url, isYoutube?, poster?, title?}
 * @param {string} [props.name] - Plugin name, used for the label
 */
const Video = ({ video, name = '' }) => {
	const link = getVideoLink(video?.url);

	// An unrecognised YouTube URL would lead nowhere useful, so the media block is dropped.
	if (!link || (video.isYoutube && !getYoutubeId(video.url))) {
		return null;
	}

	const { poster, title } = video;
	const label = title || (name ? sprintf(
		/* translators: %s: Plugin name. */
		__('%s — video tutorial'),
		name
	) : __('Video tutorial'));

	return <div className='bPlOnboardingVideo'>
		<a
			className={`videoFacade ${poster ? '' : 'noPoster'}`}
			href={link}
			target='_blank'
			rel='noopener noreferrer'
			aria-label={sprintf(
				/* translators: %s: Video title. */
				__('%s — watch video (opens in a new tab)'),
				label
			)}
		>
			{poster && <img src={poster} alt='' loading='lazy' />}
			<span className='videoPlay' aria-hidden='true'>{playFillIcon}</span>
		</a>
	</div>;
};
export default Video;
