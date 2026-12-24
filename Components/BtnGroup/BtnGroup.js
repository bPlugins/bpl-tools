/**
 * Button Group Component: a ToggleGroupControl (WordPress's ButtonGroup is deprecated)
 * @param {Object} props
 * @param {string} [props.className] - Additional CSS class for styling (e.g. 'bPlMT20')
 * @param {string} [props.label=''] - Label text to display beside or above the button group
 * @param {string} [props.labelPosition='left'] - Layout position of the label
 * @param {string} props.value - Currently selected button value
 * @param {string} [props.defaultValue] - Given: clicking the selected button again passes it to onChange (clears the choice). Not given: that click does nothing
 * @param {Function} props.onChange - Callback function when button selection changes
 * Receives (value, default) as parameters
 * @param {Object[]} props.options - Array of button options
 * @param {string} props.options[].value - Unique value for the button
 * @param {string} props.options[].label - Display text for the button (the tooltip of icon buttons)
 * @param {string} [props.options[].icon] - Icon for the button (when isIcon is true): a dashicon name or an SVG element
 * @param {string} [props.options[].def] - Default value passed to onChange
 * @param {boolean} [props.isIcon=false] - Whether to show icons instead of text
 * @param {boolean} [props.isTextIcon=false] - Whether to show icon as text
 * @param {string} [props.size] - Ignored: kept so older calls still work
 * @returns {JSX.Element} Button Group component
 */

import { __ } from '@wordpress/i18n';
import { PanelRow, __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOption as ToggleGroupControlOption, __experimentalToggleGroupControlOptionIcon as ToggleGroupControlOptionIcon } from '@wordpress/components';

import Label from '../Label/Label';

const BtnGroup = props => {
	const { className, label = '', labelPosition = 'left', value, defaultValue = '', onChange = () => { }, options, isIcon = false, isTextIcon = false } = props;
	const items = Object.values(options || {});

	// Clicking the selected option again gives undefined: that clears to defaultValue.
	// Only a control given a defaultValue can be cleared, so a click on the active option
	// never saves an empty value by accident.
	const isDeselectable = undefined !== props.defaultValue;
	const onToggle = val => {
		const option = items.find(o => o.value === (undefined === val ? value : val));

		onChange(undefined === val ? defaultValue : val, option?.def && option.def);
	}

	const buttons = (className = '') => <ToggleGroupControl
		className={`bPlBtnGroup ${className || ''}`}
		label={label || __('Options')}
		hideLabelFromVision
		value={value}
		onChange={onToggle}
		isBlock={!isIcon}
		isDeselectable={isDeselectable}
		__next40pxDefaultSize
		__nextHasNoMarginBottom
	>
		{items.map(({ value: val, icon = '', label = '' }) => isIcon ?
			<ToggleGroupControlOptionIcon key={val} value={val} label={label} icon={icon} /> :
			<ToggleGroupControlOption key={val} value={val} label={isTextIcon ? icon : label} aria-label={label} showTooltip={isTextIcon} />
		)}
	</ToggleGroupControl>

	return label ?
		('left' === labelPosition ? <PanelRow className={className}>
			<Label className=''>{label}</Label>

			{buttons()}
		</PanelRow> : <>
			<Label>{label}</Label>

			{buttons(className)}
		</>) :
		buttons(className);
}
export default BtnGroup;
