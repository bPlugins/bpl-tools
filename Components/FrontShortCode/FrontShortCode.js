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
import Label from '../Label/Label';

const FrontShortCode = ({ postType, shortCode, currentPostType }) => {
	const tooltip = useRef(null);

	const showTooltip = text => {
		if (tooltip.current) tooltip.current.textContent = text;
	}

	const handleCopyShortCode = e => {
		// The whole shortcode, however long it is
		const input = e.target;
		input.select();
		input.setSelectionRange?.(0, input.value.length);

		const copied = () => {
			showTooltip(__('Copied Successfully!'));
			setTimeout(() => showTooltip(__('Copy To Clipboard')), 1500);
		}
		const copyBySelection = () => {
			try {
				document.execCommand('copy') && copied();
			} catch {
				// The text stays selected, ready to copy by hand
			}
		}

		if (window.navigator?.clipboard?.writeText) {
			window.navigator.clipboard.writeText(input.value).then(copied, copyBySelection);
		} else {
			copyBySelection();
		}
	}

	return postType === currentPostType && <div className='bPlFrontShortCode'>
		<Label className='bPlMB5'>{__('Copy the shortcode and use it anywhere.')}</Label>

		<div className='bPlFrontShortCodeInput'>
			<input onClick={handleCopyShortCode} value={shortCode} readOnly />
			<span ref={tooltip} className='tooltip'>
				{__('Copy To Clipboard')}
			</span>
		</div>
	</div>
}
export default withSelect((select) => {
	return {
		// No core/editor store in the Widgets editor or the Customizer
		currentPostType: select('core/editor')?.getCurrentPostType?.()
	}
})(FrontShortCode);