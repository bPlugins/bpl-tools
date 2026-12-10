import { __ } from '@wordpress/i18n';

import icon3DViewer from './icons/3d-viewer.webp';
import html5VideoPlayerIcon from './icons/html5-video-player.webp';
import pdfPosterIcon from './icons/pdf-poster.webp';
import documentEmberdderIcon from './icons/document-emberdder.webp';
import advanceCustomHtmlIcon from './icons/advance-custom-html.webp';
import bCarouselBlockIcon from './icons/b-carousel-block.webp';
import embedLottiePlayerIcon from './icons/embed-lottie-player.webp';

/**
 * The bPlugins plugins the Our Plugins page lists, bundled so the page requests nothing from
 * WordPress.org or anywhere else. Copied from the WordPress.org Plugin Directory on 10 Dec 2026:
 * name, short description, rating (0-100), downloads and active installs; icons are 96px WebP copies
 * of each plugin's directory icon.
 *
 * Only plugins open on WordPress.org are listed, because each card links to WordPress's install
 * screen for its slug. html5-audio-player, advanced-post-block, b-blocks and b-slider were closed on
 * 10 Dec 2026: add them back here (with an icon in ./icons) once they are open again.
 */
export const PLUGINS = [
	{
		slug: '3d-viewer',
		name: '3D Viewer',
		description: __('WooCommerce 3D product viewer and 3D model viewer with free AR. Rotate, zoom, place in room. GLB, glTF, OBJ, STL. Block, Elementor, shortcode.'),
		icon: icon3DViewer,
		rating: 94,
		downloaded: 234743,
		activeInstalls: 9000
	},
	{
		slug: 'html5-video-player',
		name: 'HTML5 Video Player',
		description: __('Responsive HTML5 video player for WordPress. Embed MP4, WebM, OGG, YouTube & Vimeo with shortcodes or blocks – customizable, fast, SEO-friendly.'),
		icon: html5VideoPlayerIcon,
		rating: 92,
		downloaded: 1000602,
		activeInstalls: 20000
	},
	{
		slug: 'pdf-poster',
		name: 'PDF Poster',
		description: __('Embed PDF files in WordPress with a responsive PDF viewer, flipbook, shortcode and Gutenberg block, plus print, download and view analytics.'),
		icon: pdfPosterIcon,
		rating: 90,
		downloaded: 887347,
		activeInstalls: 20000
	},
	{
		slug: 'document-emberdder',
		name: 'Document Embedder',
		description: __('Embed PDF, Word, Excel & PowerPoint in WordPress. PDF viewer, 3D flipbook and document library with Gutenberg block & Elementor widget.'),
		icon: documentEmberdderIcon,
		rating: 98,
		downloaded: 299786,
		activeInstalls: 9000
	},
	{
		slug: 'advance-custom-html',
		name: 'Advance Custom HTML',
		description: __('Advance Custom HTML lets you write and display HTML, CSS, PHP, and other code snippets on WordPress with live preview and syntax highlighting.'),
		icon: advanceCustomHtmlIcon,
		rating: 50,
		downloaded: 199137,
		activeInstalls: 10000
	},
	{
		slug: 'b-carousel-block',
		name: 'Carousel Block',
		description: __('Create responsive image and content carousels in Gutenberg. Captions, autoplay, effects, navigation – build elegant sliders with no code.'),
		icon: bCarouselBlockIcon,
		rating: 100,
		downloaded: 106949,
		activeInstalls: 7000
	},
	{
		slug: 'embed-lottie-player',
		name: 'Embed Lottie Player',
		description: __('Lottie Player lets you embed any type of LottieFiles animations into WordPress Gutenberg blocks. Enhances your website with dynamic motion graphics.'),
		icon: embedLottiePlayerIcon,
		rating: 100,
		downloaded: 104575,
		activeInstalls: 4000
	}
];
