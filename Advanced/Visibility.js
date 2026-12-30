/**
	* Visibility Component
	*
	* @props visibility (required): object providing zIndex (per device) and overflow (Object)
	* @props onChange (required): handler called with updated visibility data (Function)
	* @props enabled (required): list of enabled features e.g. zIndex, overflow (Array)
	* @props device (injected via withSelect): current editor device type, lowercased (String)
	*/

import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { PanelBody, PanelRow, SelectControl, __experimentalNumberControl as NumberControl } from '@wordpress/components';

import Label from '../Components/Label/Label';
import Device from '../Components/Device/Device';
import { updateData } from '../utils/functions';
import { overflows } from '../utils/options';

const Visibility = ({ visibility, onChange, enabled, device }) => {
	const { zIndex = {}, overflow = '' } = visibility || {};

	const isEnabled = (which) => enabled.includes(which);

	return <PanelBody className='bPlPanelBody' title={__('Visibility')} initialOpen={false}>
		{isEnabled('zIndex') && <>
			<PanelRow className='bPlMB5'>
				<Label className=''>{__('Z Index')}</Label>
				<Device />
			</PanelRow>
			<NumberControl value={zIndex[device]} onChange={val => onChange(updateData(visibility, val, 'zIndex', device))} />
		</>}

		{isEnabled('overflow') && <SelectControl className='bPlMT20' label={__('Overflow')} labelPosition='left' value={overflow} onChange={val => onChange(updateData(visibility, val, 'overflow'))} options={overflows} />}
	</PanelBody>
}
export default withSelect((select) => {
	// No core/editor store in the Widgets editor or the Customizer
	const { getDeviceType } = select('core/editor') || {};

	return {
		device: getDeviceType?.()?.toLowerCase() || 'desktop'
	}
})(Visibility);