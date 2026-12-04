/**
 * A round colour button that opens a colour picker.
 */
import { ColorPicker, Dropdown } from '@wordpress/components';

const toColor = c => c.rgb.a < 1 ? `rgba(${c.rgb.r},${c.rgb.g},${c.rgb.b},${c.rgb.a})` : c.hex;

const Swatch = ({ color, label, disabled, onChange }) => <Dropdown className='bPlGCSwatchWrap' contentClassName='bPlDropdownPopover' popoverProps={{ placement: 'left-start' }}
	renderToggle={({ isOpen, onToggle }) => <button type='button' className='bPlGCSwatch' style={{ backgroundColor: color }} aria-label={label} aria-expanded={isOpen} disabled={disabled} onClick={onToggle} />}
	renderContent={() => <ColorPicker color={color} onChangeComplete={c => onChange(toColor(c))} />}
/>;
export default Swatch;
