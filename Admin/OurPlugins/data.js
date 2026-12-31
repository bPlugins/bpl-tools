import { __ } from '@wordpress/i18n';

import icon3DViewer from './icons/3d-viewer.svg';
import html5VideoPlayerIcon from './icons/html5-video-player.svg';
import pdfPosterIcon from './icons/pdf-poster.svg';
import documentEmberdderIcon from './icons/document-emberdder.svg';
import advanceCustomHtmlIcon from './icons/advance-custom-html.svg';
import bCarouselBlockIcon from './icons/b-carousel-block.svg';
import embedLottiePlayerIcon from './icons/embed-lottie-player.svg';
import bSliderIcon from './icons/b-slider.svg';
import advancedPostBlockIcon from './icons/advanced-post-block.svg';
import html5AudioPlayerIcon from './icons/html5-audio-player.svg';
import bBlocksIcon from './icons/b-blocks.svg';

/**
 * The bPlugins plugins the Our Plugins page lists, bundled so the page requests nothing from
 * WordPress.org or anywhere else. Copied from the WordPress.org Plugin Directory on 10 Dec 2026:
 * name, short description, rating (0-100) and active installs; icons are SVG copies
 * of each plugin's directory icon.
 *
 * Each card links to WordPress's install screen for its slug. b-slider, advanced-post-block,
 * html5-audio-player and b-blocks were closed on WordPress.org for review on 10 Dec 2026; their
 * stats here are the last ones the directory showed before that. `rating` and `activeInstalls` are
 * optional all the same: a card hides what is missing.
 */
export const PLUGINS = [
	{
		slug: '3d-viewer',
		name: '3D Viewer',
		description: __('WooCommerce 3D product viewer and 3D model viewer with free AR. Rotate, zoom, place in room. GLB, glTF, OBJ, STL. Block, Elementor, shortcode.'),
		icon: icon3DViewer,
		rating: 94,
		activeInstalls: 9000
	},
	{
		slug: 'html5-video-player',
		name: 'HTML5 Video Player',
		description: __('Responsive HTML5 video player for WordPress. Embed MP4, WebM, OGG, YouTube & Vimeo with shortcodes or blocks – customizable, fast, SEO-friendly.'),
		icon: html5VideoPlayerIcon,
		rating: 92,
		activeInstalls: 20000
	},
	{
		slug: 'pdf-poster',
		name: 'PDF Poster',
		description: __('Embed PDF files in WordPress with a responsive PDF viewer, flipbook, shortcode and Gutenberg block, plus print, download and view analytics.'),
		icon: pdfPosterIcon,
		rating: 90,
		activeInstalls: 20000
	},
	{
		slug: 'advanced-post-block',
		name: 'Advanced Post Block',
		description: __('Advanced Post Block lets you add dynamic post grids, lists, sliders, and tickers. Filter content by category, tag, author, or custom post type.'),
		icon: advancedPostBlockIcon,
		rating: 84,
		activeInstalls: 10000
	},
	{
		slug: 'html5-audio-player',
		name: 'HTML5 Audio Player',
		description: __('Maximize your WordPress site\'s potential with our versatile HTML5 Audio Player plugin. Seamlessly play .mp3, .wav, .ogg, and more audio files.'),
		icon: html5AudioPlayerIcon,
		rating: 92,
		activeInstalls: 10000
	},
	{
		slug: 'advance-custom-html',
		name: 'Advance Custom HTML',
		description: __('Advance Custom HTML lets you write and display HTML, CSS, PHP, and other code snippets on WordPress with live preview and syntax highlighting.'),
		icon: advanceCustomHtmlIcon,
		rating: 50,
		activeInstalls: 10000
	},
	{
		slug: 'document-emberdder',
		name: 'Document Embedder',
		description: __('Embed PDF, Word, Excel & PowerPoint in WordPress. PDF viewer, 3D flipbook and document library with Gutenberg block & Elementor widget.'),
		icon: documentEmberdderIcon,
		rating: 98,
		activeInstalls: 9000
	},
	{
		slug: 'b-carousel-block',
		name: 'Carousel Block',
		description: __('Create responsive image and content carousels in Gutenberg. Captions, autoplay, effects, navigation – build elegant sliders with no code.'),
		icon: bCarouselBlockIcon,
		rating: 100,
		activeInstalls: 7000
	},
	{
		slug: 'b-slider',
		name: 'bSlider',
		description: __('Responsive sliders from images, posts, WooCommerce, videos, feeds or blocks — 50+ templates and AI styling. Block editor & shortcode.'),
		icon: bSliderIcon,
		rating: 80,
		activeInstalls: 5000
	},
	{
		slug: 'embed-lottie-player',
		name: 'Embed Lottie Player',
		description: __('Lottie Player lets you embed any type of LottieFiles animations into WordPress Gutenberg blocks. Enhances your website with dynamic motion graphics.'),
		icon: embedLottiePlayerIcon,
		rating: 100,
		activeInstalls: 4000
	},
	{
		slug: 'b-blocks',
		name: 'bBlocks',
		description: __('bBlocks enhances the Gutenberg editor with over 60 custom blocks for layout, content, and design, turning it into a powerful WordPress page builder.'),
		icon: bBlocksIcon,
		rating: 100,
		activeInstalls: 800
	}
];
