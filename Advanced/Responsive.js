/**
	* Responsive Component
	*
	* @props responsive (required): object with desktop, tablet and mobile visibility flags (Object)
	* @props onChange (required): handler called with updated responsive data (Function)
	*/

import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';

import { updateData } from '../utils/functions';

const Responsive = ({ responsive, onChange }) => {
	const { desktop = false, tablet = false, mobile = false } = responsive || {};

	return <PanelBody className='bPlPanelBody' title={__('Responsive Control')} initialOpen={false}>
		<ToggleControl label={__('Hide on Desktop')} checked={desktop} onChange={val => onChange(updateData(responsive, val, 'desktop'))} __nextHasNoMarginBottom />

		<ToggleControl className='bPlMT15' label={__('Hide on Tablet')} checked={tablet} onChange={val => onChange(updateData(responsive, val, 'tablet'))} __nextHasNoMarginBottom />

		<ToggleControl className='bPlMT15' label={__('Hide on Mobile')} checked={mobile} onChange={val => onChange(updateData(responsive, val, 'mobile'))} __nextHasNoMarginBottom />
	</PanelBody>
}
export default Responsive;