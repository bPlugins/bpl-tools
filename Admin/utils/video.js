/**
 * The YouTube video id in a watch, share (youtu.be), embed or Shorts URL.
 *
 * @param {string} url
 * @return {string} The id, or '' when the URL is not a YouTube video URL.
 */
export const getYoutubeId = (url = '') => {
	const patterns = [
		/youtu\.be\/([\w-]{11})/i,
		/youtube(?:-nocookie)?\.com\/watch\?(?:.*&)?v=([\w-]{11})/i,
		/youtube(?:-nocookie)?\.com\/(?:embed|shorts|v)\/([\w-]{11})/i
	];

	for (const pattern of patterns) {
		const match = String(url || '').match(pattern);
		if (match) {
			return match[1];
		}
	}

	return '';
};

/**
 * Where a dashboard video link points. The dashboards never embed a video: they show a local
 * thumbnail that opens the video in a new tab, so nothing loads from YouTube until the user
 * goes there. A YouTube URL of any shape becomes its watch page (an embed URL opened in a tab
 * shows a bare player), keeping a start time given as t=; any other URL is used as given.
 *
 * @param {string} url
 * @return {string} The URL to link to, or '' when there is none.
 */
export const getVideoLink = (url = '') => {
	const id = getYoutubeId(url);
	if (!id) {
		return url || '';
	}

	const start = String(url).match(/[?&#](?:t|start)=(\d+)s?\b/);

	return `https://www.youtube.com/watch?v=${id}${start ? `&t=${start[1]}s` : ''}`;
};

/**
 * Build a YouTube embed URL from any YouTube share/watch/short URL.
 * Returns the original url untouched when no video id can be found.
 *
 * Kept for plugins that still import it; the bpl-tools dashboards link to videos instead.
 *
 * @param {string}	url
 * @param {object}	[options]
 * @param {boolean}	[options.autoplay=true]
 * @return {string}
 */
export const getYoutubeEmbedSrc = (url, { autoplay = true } = {}) => {
	const id = getYoutubeId(url);
	return id ? `https://www.youtube.com/embed/${id}?autoplay=${autoplay ? 1 : 0}&rel=0&modestbranding=1` : url;
};
