/**
 * @props className (optional): 'bPlMT20' (String)
 * @props label (optional): 'Space' (String)
 * @props space (required): {side, vertical, horizontal, top, right, bottom, left} (Object)
 * @props onChange (required): (Function)
 * @props defaults (optional): { side, vertical, horizontal, top, right, bottom, left } (Object)
 */

import { __ } from '@wordpress/i18n';
import { PanelRow, __experimentalUnitControl as UnitControl, Button, Dashicon, __experimentalToggleGroupControl as ToggleGroupControl, __experimentalToggleGroupControlOption as ToggleGroupControlOption } from '@wordpress/components';

import './SpaceControl.scss';
import Label from '../../Label/Label';
import { pxUnit, perUnit, emUnit, remUnit } from '../../../utils/options';
import { scrollIcon } from '../../../utils/icons';

const SpaceControl = props => {
	const { className = '', label = __('Space:'), value, onChange, defaults = {} } = props;

	const defaultVal = { side: 2, vertical: '0px', horizontal: '0px', top: '0px', right: '0px', bottom: '0px', left: '0px' }

	const getDefault = property => defaults?.[property] || defaultVal[property];

	const getValue = property => value?.[property] || getDefault(property);
	const setValue = (property, val) => onChange({ ...value, [property]: val });

	// 4 sides to 2: the average of two sides when they share a unit, else the first one as it is
	const parseSize = v => {
		const m = String(v ?? '').trim().match(/^(-?\d*\.?\d+)([a-z%]*)$/i);
		return m ? { num: parseFloat(m[1]), unit: m[2] || 'px' } : { num: 0, unit: 'px' };
	}
	const average = (a, b) => {
		const [x, y] = [parseSize(getValue(a)), parseSize(getValue(b))];
		return x.unit === y.unit ? `${Math.round((x.num + y.num) / 2 * 100) / 100}${x.unit}` : getValue(a);
	}
	const onSideChange = val => {
		const side = Number(val);
		if (undefined === val || side === Number(getValue('side'))) return; // The active mode was clicked

		2 === side ? onChange({ ...value, side: 2, vertical: average('top', 'bottom'), horizontal: average('left', 'right') }) :
			4 === side ? onChange({ ...value, side: 4, top: getValue('vertical'), right: getValue('horizontal'), bottom: getValue('vertical'), left: getValue('horizontal') }) : null;
	}

	// Check if space property and value are equals to defaults or defaultVal
	const isObject = object => object != null && typeof object === 'object';
	const triCompare = (main, defaults, defaultVal) => {
		const mainAllKeys = Object.keys(main || {});
		const mainKeys = mainAllKeys.filter(arr => arr !== 'styles');

		const equalSpecific = (main, defaults) => {
			const mainKeys = Object.keys(main);

			for (const key of mainKeys) {
				const mainVal = main[key];
				const defaultVal = defaults[key];
				const areObjects = isObject(mainVal) && isObject(defaultVal);

				if (areObjects && !equalSpecific(mainVal, defaultVal) || !areObjects && mainVal !== defaultVal) {
					return false;
				}
			}

			return true;
		}

		for (const key of mainKeys) {
			const mainSingle = main[key];
			const defaultsSingle = defaults[key];
			const defaultValSingle = defaultVal[key];

			const areObjects1 = isObject(mainSingle) && isObject(defaultsSingle);
			const areObjects2 = isObject(mainSingle) && isObject(defaultValSingle);

			if (!defaultsSingle) {
				if (areObjects2 && !equalSpecific(mainSingle, defaultValSingle) || !areObjects2 && mainSingle !== defaultValSingle) {
					return false;
				}
			} else {
				if (areObjects1 && !equalSpecific(mainSingle, defaultsSingle) || !areObjects1 && mainSingle !== defaultsSingle) {
					return false;
				}
			}
		}

		return true;
	}

	return <div className={`bPlSpaceControl ${className}`}>
		<PanelRow>
			<Label className=''>{label}</Label>

			<ToggleGroupControl className='bPlBtnGroup' label={__('Sides')} hideLabelFromVision value={getValue('side')} onChange={onSideChange} __next40pxDefaultSize __nextHasNoMarginBottom>
				<ToggleGroupControlOption className='side2' value={2} aria-label={__('Vertical, Horizontal')} showTooltip label={<>
					<span className='scrollIcon'>{scrollIcon}</span>
					<span className='sideScrollIcon'>{scrollIcon}</span>
				</>} />
				<ToggleGroupControlOption value={4} aria-label={__('Top, Right, Bottom, Left')} showTooltip label={<>
					<Dashicon icon='arrow-up-alt' />
					<Dashicon icon='arrow-right-alt' />
					<Dashicon icon='arrow-down-alt' />
					<Dashicon icon='arrow-left-alt' />
				</>} />
			</ToggleGroupControl>

			{!triCompare(value, defaults, defaultVal) && <Button icon='image-rotate' className='bPlResetVal' onClick={() => {
				const obj = { side: getDefault('side'), vertical: getDefault('vertical'), horizontal: getDefault('horizontal'), top: getDefault('top'), right: getDefault('right'), bottom: getDefault('bottom'), left: getDefault('left') }
				onChange({ ...value, ...obj });
			}} />}
		</PanelRow>

		{2 === getValue('side') && <PanelRow className='twoColumn'>
			<UnitControl label={__('Top Bottom:')} labelPosition='top' value={getValue('vertical')} onChange={val => setValue('vertical', val)} units={[pxUnit(), perUnit(), emUnit(), remUnit()]} />

			<UnitControl label={__('Left Right:')} labelPosition='top' value={getValue('horizontal')} onChange={val => setValue('horizontal', val)} units={[pxUnit(), perUnit(), emUnit(), remUnit()]} />
		</PanelRow>}

		{4 === getValue('side') && <PanelRow className='fourColumn'>
			<UnitControl label={__('Top:')} labelPosition='top' value={getValue('top')} onChange={val => setValue('top', val)} units={[pxUnit(), perUnit(), emUnit(), remUnit()]} />

			<UnitControl label={__('Right:')} labelPosition='top' value={getValue('right')} onChange={val => setValue('right', val)} units={[pxUnit(), perUnit(), emUnit(), remUnit()]} />

			<UnitControl label={__('Bottom:')} labelPosition='top' value={getValue('bottom')} onChange={val => setValue('bottom', val)} units={[pxUnit(), perUnit(), emUnit(), remUnit()]} />

			<UnitControl label={__('Left:')} labelPosition='top' value={getValue('left')} onChange={val => setValue('left', val)} units={[pxUnit(), perUnit(), emUnit(), remUnit()]} />
		</PanelRow>}
	</div>
};
export default SpaceControl;