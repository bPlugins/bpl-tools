/**
 * ColorsControl Component
 * 
 * @props className (optional): '' (String)
 * @props label (optional): __('Colors:') (String|Node)
 * @props labelPosition (optional): 'left' (String)
 * @props value (required): { color, bgType, bg, gradient } (Object)
 * @props onChange (required): (Function)
 * @props defaults (optional): { color, bgType, bg, gradient } (Object)
 * @props fallbacks (optional): { color, bg } the colours an empty value renders, e.g. var(--apb-color-primary, #146EF5).
 *                               A property with a fallback stays empty until picked, and Reset empties it again.
 * @props gradients (optional): Array of gradient objects (Array)
 */

import { __ } from '@wordpress/i18n';
import { withSelect } from '@wordpress/data';
import { Button, PanelRow, Dropdown, __experimentalGradientPicker, GradientPicker, ColorIndicator } from '@wordpress/components';
const Gradient = __experimentalGradientPicker || GradientPicker;

import Label from '../Label/Label';
import BtnGroup from '../BtnGroup/BtnGroup';
import { ColorControl } from '../ColorControl/ColorControl';
import { bgTypes } from '../../utils/options';
import { gradient } from '../../utils/data';
import { sanitizeCSSValue } from '../../utils/common';

const ColorsControl = props => {
	const { className = '', label = __('Colors:'), labelPosition = 'left', value, onChange, defaults = {}, fallbacks = {}, gradients } = props;

	const defaultVal = { color: '#333', bgType: 'solid', bg: '', gradient }

	const getDefault = property => defaults?.[property] || defaultVal[property];
	const getFallback = property => fallbacks?.[property] || '';

	// A property with a fallback keeps its empty value; the fallback is only what it shows.
	const getValue = property => value?.[property] || (getFallback(property) ? '' : getDefault(property));
	// What the swatch shows is one CSS value that loads nothing (sanitizeCSSValue)
	const getShown = property => sanitizeCSSValue(getValue(property) || getFallback(property));
	const setValue = (property, val) => onChange({ ...value, [property]: val });

	const finalLabel = <>
		{label} <ColorIndicator colorValue={getShown('color')} /> <ColorIndicator colorValue={getShown('gradient' === getValue('bgType') ? 'gradient' : 'bg')} />
	</>

	return 'left' === labelPosition ?
		<PanelRow className={`bPlDropdown ${className}`}>
			<Label className=''>{finalLabel}</Label>

			<ColorDropdown {...{ getValue, setValue, getDefault, getFallback, gradients, bgTypes }} />
		</PanelRow> : <>
			<Label>{finalLabel}</Label>

			<ColorDropdown {...{ getValue, setValue, getDefault, getFallback, gradients, bgTypes }} />
		</>
}
// An editor without theme gradients (or without the setting) gets none, not a crash
const noGradients = [];

export default withSelect((select) => {
	const { gradients } = select('core/block-editor')?.getSettings?.() || {};

	return {
		gradients: !Array.isArray(gradients) ? noGradients : gradients.length > 12 ? gradients.slice(0, 12) : gradients
	};
})(ColorsControl);


const ColorDropdown = ({ getValue, setValue, getDefault, getFallback, gradients, bgTypes }) => <Dropdown className='bPlDropdownContainer' contentClassName='bPlDropdownPopover' popoverProps={{ placement: 'bottom-end' }}
	renderToggle={({ isOpen, onToggle }) => <Button icon='edit' onClick={onToggle} aria-expanded={isOpen} />}
	renderContent={() => <>
		<ColorControl label={__('Color:')} value={getValue('color')} onChange={val => setValue('color', val)} defaultColor={getDefault('color')} fallback={getFallback('color')} />

		<PanelRow className='bPlMT20'>
			<Label className=''>{__('Background:')}</Label>
			<BtnGroup value={getValue('bgType')} onChange={val => setValue('bgType', val)} options={bgTypes} size='small' />
		</PanelRow>

		{'gradient' === getValue('bgType') ? <Gradient value={getValue('gradient')} onChange={val => setValue('gradient', val)} gradients={gradients} /> : <ColorControl label={__('Background Color:')} value={getValue('bg')} onChange={val => setValue('bg', val)} defaultColor={getDefault('bg')} fallback={getFallback('bg')} />}
	</>}
/>