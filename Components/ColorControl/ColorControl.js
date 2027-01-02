/**
 * @props className (optional): 'bPlMT20' (String)
 * @props label: 'Color' (String)
 * @props value: value of color (String)
 * @props defaultColor: default color for reset color
 * @props fallback (optional): the colour an empty value renders, e.g. var(--apb-color-primary, #146EF5). Reset then empties the value.
 * @props onChange: (Function)
 * @props disableAlpha: Disable alpha of color (Boolean)
 * @props palette (optional): false keeps the classic picker, without Global Colors (Boolean)
 * @return color (String)
 */

import { Button, ColorPicker, Dropdown, PanelRow, Tooltip } from '@wordpress/components';
import { useSelect, withSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';

import Label from '../Label/Label';
import './ColorControl.scss';
import { forwardRef, useState } from 'react';
import { getStore, isGlobalColorsEnabled, openGlobalColors, getConfig } from '../../GlobalColors/config';
import { parseRef, paletteColors, resolveColor, toVar, toThemeVar, isSafeThemeSlug } from '../../GlobalColors/utils';

const ThemeColors = withSelect((select) => {
	return {
		themeColors: select('core/block-editor')?.getSettings()?.colors
	}
})(({ isOpen, onClose, onChange, themeColors }) => {
	// A theme without colours gives none (undefined), not []
	return themeColors?.length ? <div className='bPlThemeColors'>
		{themeColors.map(({ color }) => <div key={color} className='bPlColorButtonContainer'>
			<button type='button' className='bPlColorButton' aria-expanded={isOpen} style={{ backgroundColor: color || 'transparent' }} onClick={() => { onChange(color); onClose(); }} />
		</div>)}
	</div> : null;
});

const EMPTY = [];

// The picker opens above its button, or below it when only that fits. On a screen too short for both it opens
// beside the button and moves to stay on screen: above, its top was cut off.
const PICKER_HEIGHT = 530; // with room for the admin bar
const usePickerPlacement = () => {
	const [isBeside, setIsBeside] = useState(false);

	const place = button => {
		const { top, bottom } = button.getBoundingClientRect();
		setIsBeside(window.innerWidth >= 782 && top < PICKER_HEIGHT && window.innerHeight - bottom < PICKER_HEIGHT);
	};

	return [isBeside ? { placement: 'left', shift: true } : { placement: 'top-end' }, place];
};

const Swatches = ({ label, action, colors, onPick }) => colors.length ? <div className='bPlColorGroup'>
	<div className='bPlColorGroupHead'>
		<span>{label}</span>
		{action}
	</div>

	<div className='bPlThemeColors'>
		{colors.map(({ slug, name, color, saved, active }) => <Tooltip key={slug} text={name || slug}>
			<div className={`bPlColorButtonContainer ${active ? 'bPlColorActive' : ''}`}>
				<button type='button' className='bPlColorButton' aria-label={name || slug} aria-pressed={active} style={{ backgroundColor: color }} onClick={() => onPick(saved)} />
			</div>
		</Tooltip>)}
	</div>
</div> : null;

// Palette + Custom tabs. A palette or theme swatch saves a reference; the Custom tab saves a plain colour.
const PaletteContent = ({ value, resolved, palette, themeColors, onChange, onClose, disableAlpha }) => {
	const ref = parseRef(value);
	const [tab, setTab] = useState(ref || !value ? 'palette' : 'custom');

	// The fallback saved with a reference is the colour at the time it was picked, so the active swatch is matched by slug.
	const global = paletteColors(palette).map(c => ({ ...c, saved: toVar(c.slug, c.color), active: 'global' === ref?.type && ref.slug === c.slug }));
	// A theme colour whose slug WordPress would rewrite is saved as a plain colour, as before.
	const theme = themeColors.map(c => isSafeThemeSlug(c.slug) ?
		{ ...c, saved: toThemeVar(c.slug, c.color), active: 'theme' === ref?.type && ref.slug === c.slug } :
		{ ...c, saved: c.color, active: !ref && value === c.color });
	const pick = saved => { onChange(saved); onClose(); };

	return <div className='bPlColorPalette'>
		<div className='bPlColorTabs' role='tablist'>
			<button type='button' role='tab' aria-selected={'palette' === tab} className={'palette' === tab ? 'active' : ''} onClick={() => setTab('palette')}>{__('Palette')}</button>
			<button type='button' role='tab' aria-selected={'custom' === tab} className={'custom' === tab ? 'active' : ''} onClick={() => setTab('custom')}>{__('Custom')}</button>
		</div>

		{'palette' === tab ? <>
			<Swatches label={getConfig().title || __('Global Colors')} colors={global} onPick={pick}
				action={getConfig().hasSidebar ? <button type='button' className='bPlColorCustomize' onClick={() => { onClose(); openGlobalColors(); }}>{__('Customize')}</button> : null}
			/>
			<Swatches label={__('Theme Colors')} colors={theme} onPick={pick} />
		</> : <ColorPicker color={resolved || ''} disableAlpha={disableAlpha} onChangeComplete={(c) => onChange(`rgba(${c.rgb.r}, ${c.rgb.g}, ${c.rgb.b}, ${c.rgb.a})`)} />}
	</div>;
};

// With a fallback, an empty value is the default: Reset empties it. Otherwise Reset sets defaultColor.
const ColorControlLayout = forwardRef(({ className, label, value, display, onChange, defaultColor, fallback, renderContent }, ref) => {
	const [popoverProps, place] = usePickerPlacement();

	return <PanelRow ref={ref} className={className}>
		<Label className=''>{label}</Label>

		<Dropdown className='bPlDropdownContainer bPlColor' contentClassName='bPlDropdownPopover' popoverProps={popoverProps}
			renderToggle={({ isOpen, onToggle }) => {
				return <>
					<div className='bPlColorButtonContainer'>
						<button type='button' className='bPlColorButton' onClick={e => { place(e.currentTarget); onToggle(); }} aria-expanded={isOpen} style={{ backgroundColor: display || 'transparent' }} />
					</div>

					{fallback ?
						(value && <Button className='bPlResetVal' icon='image-rotate' label={__('Reset')} onClick={() => onChange('')} />) :
						(defaultColor && defaultColor != value && <Button className='bPlResetVal' icon='image-rotate' label={__('Reset')} onClick={() => onChange(defaultColor)} />)}
				</>;
			}}

			renderContent={renderContent}
		/>
	</PanelRow>;
});

// The swatch can show a fallback reference as it is: the browser resolves the variable like the block does.
const ClassicColorControl = forwardRef(({ value, onChange, disableAlpha, ...rest }, ref) => <ColorControlLayout ref={ref} {...rest} value={value} display={value || rest.fallback} onChange={onChange}
	renderContent={({ isOpen, onClose }) => <>
		<ColorPicker color={value || (parseRef(rest.fallback)?.fallback ?? rest.fallback) || ''} disableAlpha={disableAlpha} onChangeComplete={(c) => onChange(`rgba(${c.rgb.r}, ${c.rgb.g}, ${c.rgb.b}, ${c.rgb.a})`)} />

		<ThemeColors {...{ isOpen, onClose, onChange }} />
	</>}
/>);

const PaletteColorControl = forwardRef(({ value, onChange, disableAlpha, ...rest }, ref) => {
	const { palette, isActive, themeColors } = useSelect(select => ({
		palette: select(getStore())?.getPalette(),
		isActive: select(getStore())?.isActive(),
		themeColors: select('core/block-editor')?.getSettings()?.colors || EMPTY
	}), []);
	// The picker and the preview dot need the real colour, not the reference. An empty value shows the
	// fallback it renders, and a reference resolves to the palette only while the variables are printed.
	const effective = value || rest.fallback || '';
	const resolved = resolveColor(effective, isActive ? palette : null, themeColors);

	return <ColorControlLayout ref={ref} {...rest} value={value} display={resolved} onChange={onChange}
		renderContent={({ onClose }) => <PaletteContent {...{ value: effective, resolved, palette, themeColors, onChange, onClose, disableAlpha }} />}
	/>;
});

/**
 * ColorControl Component - A color picker component that supports RGBA color format
 * @component
 * @param {Object} props
 * @param {string} [props.className=''] - Additional CSS class for styling
 * @param {string} [props.label='Color:'] - Label text for the color control
 * @param {string} [props.value=''] - Current color value: RGBA, or a palette reference such as var(--apb-color-primary, #3b4bdb)
 * @param {Function} props.onChange - Callback function when color changes, receives color string as parameter
 * @param {string} [props.defaultColor] - Default color value for reset functionality
 * @param {string} [props.fallback=''] - The colour an empty value renders (often a palette reference). The control shows it
 *                                        for an empty value, and Reset empties the value instead of setting defaultColor.
 * @param {boolean} [props.disableAlpha=false] - Whether to disable alpha channel in color picker
 * @param {boolean} [props.palette=true] - Offer Global Colors when the plugin has enabled them. Pass false where the
 *                                          colour is handed to a script (chart, canvas, animation) that cannot read a CSS variable.
 * @returns {JSX.Element} ColorControl component with color picker and theme colors
 */
export const ColorControl = forwardRef((props, ref) => {
	const { className = '', label = __('Color:'), value = '', onChange, defaultColor, fallback = '', disableAlpha = false, palette = true } = props;
	const Control = palette && isGlobalColorsEnabled() ? PaletteColorControl : ClassicColorControl;

	return <Control ref={ref} {...{ className, label, value, onChange, defaultColor, fallback, disableAlpha }} />;
})


export const HexColorControl = props => {
	const { className = '', label = __('Color:'), value, onChange, defaultColor, disableAlpha } = props;
	const [popoverProps, place] = usePickerPlacement();

	return <PanelRow className={className}>
		<Label className=''>{label}</Label>

		<Dropdown className='bPlDropdownContainer bPlColor' contentClassName='bPlDropdownPopover' popoverProps={popoverProps}
			renderToggle={({ isOpen, onToggle }) => <>
				<div className='bPlColorButtonContainer'>
					<button type='button' className='bPlColorButton' onClick={e => { place(e.currentTarget); onToggle(); }} aria-expanded={isOpen} style={{ backgroundColor: value || 'transparent' }} />
				</div>

				{defaultColor && defaultColor != value && <Button className='bPlResetVal' icon='image-rotate' label={__('Reset')} onClick={() => onChange(defaultColor)} />}
			</>}

			renderContent={({ isOpen, onClose }) => <>
				<ColorPicker className='bPlColorControl' color={value || ''} onChangeComplete={c => {
					const alphaToHex = disableAlpha ? '' : ('0' + Math.round(c.rgb.a * 255).toString(16)).slice(-2);
					// hex already ends in the alpha (#rrggbbaa) when it is below 1: only its first 7 characters are the colour
					onChange(c.hex.slice(0, 7) + alphaToHex)
				}} disableAlpha={disableAlpha} />

				<ThemeColors {...{ isOpen, onClose, onChange }} />
			</>}
		/>
	</PanelRow>
}