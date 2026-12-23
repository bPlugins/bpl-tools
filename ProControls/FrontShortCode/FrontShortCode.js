/**
	* FrontShortCode Component
	*
	* @props postType (required): Post type this shortcode belongs to (String)
	* @props shortCode (required): Shortcode string to display and copy (String)
	* @props currentPostType (required): Current editor post type, injected via withSelect (String)
	*/

import { useRef } from 'react';
import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';

import './FrontShortCode.scss';
import Label from '../../Components/Label/Label';

const FrontShortCode = ({ postType, shortCode, currentPostType }) => {
	const tooltip = useRef(null);

	const handleCopyShortCode = e => {
		const input = e.target;
		input.select();
		input.setSelectionRange(0, 30);
		document.execCommand('copy');
		tooltip.current.innerHTML = __('Copied Successfully!');
		setTimeout(() => {
			tooltip.current.innerHTML = __('Copy To Clipboard');
		}, 1500);
	}

	return postType === currentPostType && <div className='bPlFrontShortCode'>
		<Label className='bPlMB5'>{__('Copy the shortcode and use it anywhere.')}</Label>

		<div className='bPlFrontShortCodeInput'>
			<input onClick={handleCopyShortCode} value={shortCode} />
			<span ref={tooltip} className='tooltip'>
				{__('Copy To Clipboard')}
			</span>
		</div>
	</div>
}
export default withSelect((select) => {
	return {
		currentPostType: select('core/editor').getCurrentPostType()
	}
})(FrontShortCode);