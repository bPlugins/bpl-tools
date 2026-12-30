/**
 * Background Component
 * 
 * @props className (optional): '' (String)
 * @props label (optional): __('Background') (String|Node)
 * @props value (required): { type, color, gradient, image, position, attachment, repeat, size, overlayColor } (Object)
 * @props onChange (required): (Function)
 * @props defaults (optional): { type, color, gradient, image, position, attachment, repeat, size, overlayColor } (Object)
 * @props isSolid (optional): true (Boolean)
 * @props isGradient (optional): true (Boolean)
 * @props isImage (optional): true (Boolean)
 * @props gradients (optional): Array of gradients (Array)
 */

import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { __experimentalGradientPicker, __experimentalAlignmentMatrixControl as AlignmentMatrixControl, Button, Dropdown, Flex, GradientPicker, PanelRow, SelectControl } from '@wordpress/components';
const Gradient = __experimentalGradientPicker || GradientPicker;

import Label from '../Label/Label';
import BtnGroup from '../BtnGroup/BtnGroup';
import { ColorControl } from '../ColorControl/ColorControl';
import { InlineDetailMediaUpload } from '../MediaControl/MediaControl';
import { attachments, bgTypes, repeats, sizes } from './options';
import { gradient } from '../../utils/data';

const Background = props => {
	const { className = '', label = __('Background'), value = {}, onChange, defaults = {}, isSolid = true, isGradient = true, isImage = true, gradients } = props;

	const defaultVal = { type: 'solid', color: '', gradient, image: {}, position: 'center center', attachment: '', repeat: '', size: '', overlayColor: '' }

	const getDefault = property => defaults?.[property] || defaultVal[property];
	const setDefault = property => onChange({ ...value, [property]: getDefault(property) });

	// Attachment, Repeat and Size "Default" are saved as '': a choice, not a missing value, so only a
	// missing one falls back.
	const getValue = property => ['attachment', 'repeat', 'size'].includes(property) && 'string' === typeof value?.[property] ? value[property] : value?.[property] || getDefault(property);
	const setValue = (property, val) => onChange({ ...value, [property]: val });

	const resetValue = property => value?.[property] && value?.[property] !== getDefault(property) ? <Button icon='image-rotate' className='bPlResetVal' onClick={() => setDefault(property)} /> : null

	const clearImageSettings = () => {
		onChange({
			...value,
			type: 'image',
			image: getDefault('image'),
			position: getDefault('position'),
			attachment: getDefault('attachment'),
			repeat: getDefault('repeat'),
			size: getDefault('size'),
			overlayColor: getDefault('overlayColor')
		});
	};

	return <PanelRow className={`bPlDropdown ${className}`}>
		<Label className='bPlMB5'>{label}</Label>

		<Dropdown className='bPlDropdownContainer' contentClassName='bPlDropdownPopover' popoverProps={{ placement: 'bottom-end' }}
			renderToggle={({ isOpen, onToggle }) => <Button icon='edit' onClick={onToggle} aria-expanded={isOpen} />}
			renderContent={() => <>
				{/* Type */}
				<PanelRow>
					<Label className=''>{__('Type:')}</Label>
					<BtnGroup value={getValue('type')} onChange={val => setValue('type', val)} options={bgTypes.filter(bgType => {
						switch (bgType.value) {
							case 'solid':
								return isSolid;
							case 'gradient':
								return isGradient;
							case 'image':
								return isImage;
							default:
								return true;
						}
					})} />
				</PanelRow>

				{'solid' === getValue('type') && isSolid && <>
					<ColorControl className='bPlMT20' label={__('Color:')} value={getValue('color')} onChange={val => setValue('color', val)} defaultColor={getDefault('color')} />
					<Flex justify='flex-end' className='bPlMT10'><Button variant='tertiary' onClick={() => setDefault('color')}>{__('Clear')}</Button></Flex>
				</>}

				{'gradient' === getValue('type') && isGradient && <Gradient className='bPlMT20' value={getValue('gradient')} onChange={val => setValue('gradient', val)} gradients={gradients} />}

				{'image' === getValue('type') && isImage && <>
					<Label className='bPlMB5'>{__('Image')}</Label>
					<InlineDetailMediaUpload types={['image']} value={getValue('image')} onChange={val => setValue('image', val)} />

					<PanelRow>
						<Label className=''>{__('Position')}</Label>
						<AlignmentMatrixControl value={getValue('position')} onChange={val => setValue('position', val)} />
						{resetValue('position')}
					</PanelRow>

					<PanelRow>
						<Label className=''>{__('Attachment:')}</Label>
						<SelectControl value={getValue('attachment')} onChange={val => setValue('attachment', val)} options={attachments} />
						{resetValue('attachment')}
					</PanelRow>

					<PanelRow>
						<Label className=''>{__('Repeat:')}</Label>
						<SelectControl value={getValue('repeat')} onChange={val => setValue('repeat', val)} options={repeats} />
						{resetValue('repeat')}
					</PanelRow>

					<PanelRow>
						<Label className=''>{__('Size:')}</Label>
						<SelectControl value={getValue('size')} onChange={val => setValue('size', val)} options={sizes} />
						{resetValue('size')}
					</PanelRow>

					<ColorControl className='bPlMT20' label={__('Overlay Color:')} value={getValue('overlayColor')} onChange={val => setValue('overlayColor', val)} defaultColor={getDefault('overlayColor')} />

					<Flex justify='flex-end' className='bPlMT10'><Button variant='tertiary' onClick={clearImageSettings}>{__('Clear')}</Button></Flex>
				</>}
			</>}
		/>
	</PanelRow>
}
// An editor without theme gradients (or without the setting) gets none, not a crash
const noGradients = [];

export default withSelect((select) => {
	const { gradients } = select('core/block-editor')?.getSettings?.() || {};

	return {
		gradients: !Array.isArray(gradients) ? noGradients : gradients.length > 12 ? gradients.slice(0, 12) : gradients
	};
})(Background);