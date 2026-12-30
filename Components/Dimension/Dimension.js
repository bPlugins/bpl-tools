/**
	* Dimension Component
	*
	* @props dimension (required): The dimension values (Object)
	* @props onChange (required): (Function)
	* @props title (optional): __('Dimension') (String)
	* @props enabled (optional): Enabled sides (Array|Object)
	* @props device (optional): The device type (String)
	*/

import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { Flex, PanelBody, PanelRow, __experimentalUnitControl as UnitControl } from '@wordpress/components';

import Label from '../Label/Label';
import BoxControl from '../BoxControl/BoxControl';
import Device from '../Device/Device';
import { updateData } from '../../utils/functions';

const Dimension = ({ dimension, onChange, title = __('Dimension'), enabled, device }) => {
	const { padding = {}, margin = {}, width = {}, height = {} } = dimension || {};

	const isEnabled = (which) => enabled.includes(which);
	// const isAlignShow = enabled.includes('width') || enabled.includes('minWidth') || enabled.includes('maxWidth');

	return <PanelBody className='bPlPanelBody' title={title}>
		{isEnabled('width') && <Flex className='bPlMB5' gap='20px'>
			<Flex className='flex1' gap='2px'> <Label className=''>{__('Width')}</Label> <Device /> </Flex>
			<UnitControl className='flex1' label="" labelPosition='edge' value={width?.width?.[device]} onChange={val => onChange(updateData(dimension, val, 'width', 'width', device))} />
		</Flex>}

		{isEnabled('minWidth') && <Flex className='bPlMB5' gap='20px'>
			<Flex className='flex1'> <Label className=''>{__('Min Width')}</Label> <Device style={{ marginLeft: "auto" }} /> </Flex>
			<UnitControl className='flex1' label="" labelPosition='edge' value={width?.min?.[device]} onChange={val => onChange(updateData(dimension, val, 'width', 'min', device))} />
		</Flex>}

		{isEnabled('maxWidth') && <Flex className='bPlMB15' gap='20px'>
			<Flex className='flex1'> <Label className=''>{__('Max Width')}</Label> <Device /> </Flex>
			<UnitControl className='flex1' label="" labelPosition='edge' value={width?.max?.[device]} onChange={val => onChange(updateData(dimension, val, 'width', 'max', device))} />
		</Flex>}

		{isEnabled('height') && <Flex className='bPlMB5' gap='20px'>
			<Flex className='flex1'> <Label className=''>{__('Height')}</Label> <Device /> </Flex>
			<UnitControl className='flex1' label="" labelPosition='edge' value={height?.height?.[device]} onChange={val => onChange(updateData(dimension, val, 'height', 'height', device))} />
		</Flex>}

		{isEnabled('minHeight') && <Flex className='bPlMB5' gap='20px'>
			<Flex className='flex1'> <Label className=''>{__('Min Height')}</Label> <Device /> </Flex>
			<UnitControl className='flex1' label="" labelPosition='edge' value={height?.min?.[device]} onChange={val => onChange(updateData(dimension, val, 'height', 'min', device))} />
		</Flex>}

		{isEnabled('maxHeight') && <Flex gap='20px'>
			<Flex className='flex1'> <Label className=''>{__('Max Height')}</Label> <Device /> </Flex>
			<UnitControl className='flex1' label="" labelPosition='edge' value={height?.max?.[device]} onChange={val => onChange(updateData(dimension, val, 'height', 'max', device))} />
		</Flex>}

		{isEnabled('padding') && <>
			<PanelRow className='bPlMB5'> <Label className=''>{__('Padding')}</Label> <Device /> </PanelRow>
			<BoxControl values={padding[device]} onChange={val => onChange(updateData(dimension, val, 'padding', device))} />
		</>}

		{isEnabled('margin') && <>
			<PanelRow className='bPlMT20 bPlMB5'> <Label className=''>{__('Margin')}</Label> <Device /> </PanelRow>
			<BoxControl values={margin[device]} onChange={val => onChange(updateData(dimension, val, 'margin', device))} />
		</>}
	</PanelBody>
}
export default withSelect((select) => {
	// No core/editor store in the Widgets editor or the Customizer
	const { getDeviceType } = select('core/editor') || {};

	return {
		device: getDeviceType?.()?.toLowerCase() || 'desktop'
	}
})(Dimension);