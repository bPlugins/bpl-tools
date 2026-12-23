/**
 * @props className (optional): 'bPlMT20' (String)
 * @props value (String)
 * @props onChange: (Function)
 * @return Value (String)
 */

import { PanelRow, Button } from '@wordpress/components';

import './BtnGroupPro.scss';
import Label from '../../Components/Label/Label';

const BtnGroupPro = props => {
	const { className, label, value, onChange, options, isIcon = false, isTextIcon = false, size = 'compact', isPremium = false, setIsProModalOpen = () => { }, proValues } = props;
	const newOptions = options.map(o => ({ ...o, className: (proValues?.includes(o.value) && !isPremium) ? 'bplProGroupBtn' : '' }));

	const Buttons = ({ className = '' }) => <div role='group' className={`components-button-group bPlBtnGroup ${className || ''}`}>
		{newOptions?.map(obj => {
			const { className = '', value: val, icon = '', label = '', def = '' } = obj;
			const isActive = value === val;

			return <Button
				key={val}
				className={className}
				label={label}
				showTooltip={true}
				tooltipPosition='top'
				icon={isIcon ? icon : null}
				variant={isActive ? 'primary' : ''}
				aria-pressed={isActive}
				size={size}
				onClick={() => isPremium ? onChange(val, def && def) : (proValues?.includes(val) ? setIsProModalOpen(true) : onChange(val, def && def))}
			>{isTextIcon ? icon : isIcon ? '' : label}</Button>
		})}
	</div>

	return label ?
		<PanelRow className={className}>
			<Label className=''>{label}</Label>

			<Buttons />
		</PanelRow> :
		<Buttons className={className} />
}
export default BtnGroupPro;