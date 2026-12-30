/**
	* BoxControl Component
	*
	* @props className (optional): '' (String)
	* @props label (optional): (String)
	* @props values (optional): { top, right, bottom, left } (Object)
	* @props onChange (optional): (Function)
	* @props resetValues (optional): Values used when resetting (Object)
	* @props units (optional): Available units (Array)
	* @props sides (optional): Sides to display (Array)
	* @props style (optional): Inline style object (Object)
	* @props disableUnits (optional): false (Boolean)
	*/

import { __experimentalUnitControl as UnitControl } from '@wordpress/components';
import { useState } from 'react';
import { __ } from '@wordpress/i18n';

import Label from '../Label/Label';
import './BoxControl.scss';

const BoxControl = (props) => {
	const { label, onChange = () => { }, resetValues, units, sides, style, className = '', disableUnits = false } = props;
	// A saved null (or anything but an object) is no value: a default parameter covers only undefined
	const values = props.values && 'object' === typeof props.values ? props.values : {};
	const [link, setLink] = useState(false);

	const sideLabels = { top: __('top'), right: __('right'), bottom: __('bottom'), left: __('left'), horizontal: __('horizontal'), vertical: __('vertical') };
	// horizontal shows right, vertical shows top; any other side (top, bottom…) its own value
	const sideValue = { horizontal: values.right, vertical: values.top, ...values };

	const unitSides = sides || ['top', 'right', 'bottom', 'left'];

	const resetOption = resetValues && Object.keys(resetValues).map((key) => {
		let isReset = false;
		if (Object.keys(values) && resetValues[key] !== values[key]) {
			isReset = false;
		} else {
			isReset = true;
		}
		return isReset
	});

	const isReset = resetValues && resetOption.includes(false) && Object.keys(values)?.length > 0;
	const defaultUnits = [
		{ label: 'px', value: 'px' },
		{ label: '%', value: '%' },
		{ label: 'em', value: 'em' },
		{ label: 'rem', value: 'rem' },
		{ label: 'vw', value: 'vw' },
		{ label: 'vh', value: 'vh' },
	];

	const handleChange = (val, dimension) => {
		if (link) {
			onChange({ top: val, right: val, bottom: val, left: val });
		} else {
			// horizontal sets right and left, vertical top and bottom, a named side itself (sides={['top', 'bottom']} was not editable)
			const keys = { horizontal: ['right', 'left'], vertical: ['top', 'bottom'] }[dimension] || [dimension];
			onChange({ ...values, ...Object.fromEntries(keys.map(key => [key, val])) });
		}
	}

	return <div style={{ ...style }} className={`bPlBoxControl ${className}`}>
		{label && <Label className='bPlMB5'>{label}</Label>}

		<div className={`sides ${sides && ['horizontal', 'vertical'].some(side => sides.includes(side)) ? 'gap' : ''}`}>
			{unitSides.map((val, i) => <div className='bplUnitControlWrapper' key={i}>
				<UnitControl
					onChange={(v) => handleChange(v, val)}
					value={sideValue[val]}
					units={units || defaultUnits}
					disableUnits={disableUnits}
				/>
				<div className='sideLabel'>{sideLabels[val] || val}</div>
			</div>)}

			{!sides && <button type='button' aria-pressed={link} aria-label={__('Link sides')} className={`bplBoxControlLinkButton ${link ? 'activeLink' : ''}`} onClick={() => setLink(!link)}>
				{link ? <span className='dashicons dashicons-admin-links'></span> : <span className='dashicons dashicons-editor-unlink'></span>}
			</button>}

			{isReset && <button type='button' aria-label={__('Reset')} className='bplBoxControlLinkButton' onClick={() => onChange(resetValues)}>
				<span className='dashicons dashicons-image-rotate'></span>
			</button>}
		</div>
	</div>
}
export default BoxControl;