/**
	* BBlocksAds Component
	* Renders a promotional line linking to the bBlocks website (WordPress.org closed the plugin's page on 4 Dec 2026).
	*/

import { __ } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';

const BBlocksAds = () => {
	return <span>{createInterpolateElement(__('Need more block like this? Checkout the bundle ➡ <a>bBlocks</a>'), {
		a: <a href='https://bblockswp.com/' target='_blank' rel='noopener noreferrer' />
	})}</span>;
}
export default BBlocksAds;