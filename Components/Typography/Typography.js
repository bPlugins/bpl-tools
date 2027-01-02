/**
 * @props className (optional): 'bPlMT20' (String)
 * @props label (optional): 'Typography' (String)
 * @props typography (required): {fontFamily, fontWeight, fontSize, fontStyle, textTransform, textDecoration, lineHeight, letterSpace} (Object)
 * @props onChange (required): (Function)
 * @props defaults (optional): { fontFamily, fontWeight, fontSize, fontStyle, textTransform, textDecoration, lineHeight, letterSpace } (Object)
 * @props googleFontsNote (optional): overrides the note shown while Google Fonts are off (String|ReactNode)
 *
 * Plugins that keep Google Fonts off until an administrator turns them on wrap their controls in
 * <GoogleFontsProvider> (./GoogleFonts.js) instead of passing anything here.
 */

import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Button, Dropdown, PanelRow, SelectControl, __experimentalUnitControl as UnitControl, ToggleControl, Flex } from '@wordpress/components';
import { produce } from 'immer';

import './Typography.scss';
import Label from '../Label/Label';
import BtnGroup from '../BtnGroup/BtnGroup';
import BDevice from '../Deprecated/BDevice/BDevice';
import { pxUnit, perUnit, emUnit, remUnit, vwUnit } from '../../utils/options';
import fontLists from './fontLists';
import FontSelect from './FontSelect';
import { fontStyles, textTransforms, textDecorations } from './options';
import { useGoogleFonts, GoogleFontsNote } from './GoogleFonts';

const Typography = props => {
	const { className = '', label = __('Typography:'), value, onChange, defaults = {}, isFamily = true, googleFontsNote = '' } = props;

	const defaultVal = { fontFamily: 'Default', fontCategory: 'sans-serif', fontWeight: null, isUploadFont: true, fontSize: { desktop: null, tablet: null, mobile: null }, fontStyle: null, textTransform: null, textDecoration: null, lineHeight: null, letterSpace: null }

	const getDefault = property => defaults?.[property] || defaultVal[property];
	const setDefault = property => onChange({ ...value, [property]: getDefault(property) });

	const getValue = property => undefined === value?.[property] ? getDefault(property) : value?.[property];
	// const setValue = (property, val) => onChange({ ...value, [property]: val });
	// The note is about loading the chosen font, so it shows only once a font is chosen.
	const hasFontFamily = !!getValue('fontFamily') && 'Default' !== getValue('fontFamily');

	// The plugin's setGoogleFonts() switch (or a <GoogleFontsProvider>): while it is off, a note replaces the "Load Google Font" toggle.
	// isUploadFont defaults to true, the same as in getTypoCSS(), so the toggle shows what the CSS does.
	const googleFonts = useGoogleFonts();
	const fontNote = googleFontsNote || (googleFonts && !googleFonts.enabled ? <GoogleFontsNote settingsUrl={googleFonts.settingsUrl} /> : '');
	const resetValue = property => value?.[property] && value?.[property] !== getDefault(property) && <Button icon='image-rotate' className='bPlResetVal' onClick={() => setDefault(property)} />

	const [device, setDevice] = useState('desktop');

	// The weight the text has, as an option value. fontWeight is what the CSS prints; fontVariant says
	// the same with italic (700i), so it is shown only while both agree, or when it is the only one.
	const shownWeight = () => {
		const names = { normal: '400', bold: '700' };
		const saved = String(getValue('fontWeight') || '');
		const weight = names[saved] || saved;
		const variant = isFamily ? String(getValue('fontVariant') || '') : '';

		return variant && (!weight || parseInt(variant) === parseInt(weight)) ? variant : weight;
	}

	// A newly chosen font keeps the weight the text has. A font without that weight gets its closest one.
	const chooseFont = font => {
		const variants = (font?.variants || [400]).map(String);
		const shown = shownWeight() || '400';
		const distance = variant => Math.abs(parseInt(variant) - (parseInt(shown) || 400)) + (variant.endsWith('i') === shown.endsWith('i') ? 0 : 0.5);
		const variant = variants.reduce((best, item) => (distance(item) < distance(best) ? item : best));

		onChange({ ...value, ['fontFamily']: font?.family, ['fontCategory']: font?.category || 'sans-serif', ['fontWeight']: parseInt(variant), ['fontVariant']: '400' === variant ? 400 : variant });
	};

	// Get Font weights
	const fontWeights = () => {
		const variants = fontLists.find(font => font.family === getValue('fontFamily'))?.variants || [400];
		const shown = shownWeight();
		// A saved weight the font doesn't list is still shown: without its option the browser shows the first one
		const weights = !shown || variants.some(weight => String(weight) === shown) ? variants : [...variants, shown];

		return [{ label: __('Default'), value: '' }, ...weights.map(weight => ({ label: String(weight), value: String(weight) }))];
	}

	// The size shown for a device: its own, else the one it inherits (tablet from desktop, mobile from
	// tablet), as getTypoCSS() prints it. A size saved as text or a number is the size of every device.
	const deviceSize = () => {
		const size = getValue('fontSize');
		if (!size || 'object' !== typeof size) {
			return size;
		}
		const order = ['desktop', 'tablet', 'mobile'];

		return order.slice(0, order.indexOf(device) + 1).reverse().map(key => size[key]).find(Boolean) ?? '';
	};

	const setValue = (property, val, otherProperty) => {
		// A block.json default of {} reaches the editor as [] (PHP sends an empty object as an empty
		// list), and Immer can't set a named key on a list. An empty or missing value starts as {}.
		const typo = value && 'object' === typeof value && !Array.isArray(value) ? value : {};

		const newTypo = produce(typo, draft => {
			if (otherProperty) {
				// A size saved as text or a number (20px) stays the desktop size, which the other devices
				// inherit; spread as it is, it became { 0: '2', 1: '0', 2: 'p', 3: 'x' }.
				const saved = draft[property];
				const perDevice = saved && 'object' === typeof saved && !Array.isArray(saved) ? saved : (saved || 0 === saved ? { desktop: saved } : {});
				draft[property] = { ...perDevice, [otherProperty]: val };
			} else {
				draft[property] = val;
			}
		});
		onChange(newTypo);
	}

	return <PanelRow className={`bPlDropdown ${className}`}>
		<Label className=''>{label}</Label>

		<Dropdown className='bPlDropdownContainer' contentClassName='bPlDropdownPopover' popoverProps={{ placement: 'bottom-end' }}
			renderToggle={({ isOpen, onToggle }) => <Button icon='admin-customizer' onClick={onToggle} aria-expanded={isOpen} />}
			renderContent={() => <>
				{/* Font Family & Weight */}
				{isFamily ? <>
					<PanelRow className='bPlTypoFontTitle'>
						<Label className=''>{__('Font Family:')}</Label>
						<Label className=''>{__('Weight:')}</Label>
					</PanelRow>
					<PanelRow className='bPlTypoFont'>
						<FontSelect value={getValue('fontFamily')} onChange={chooseFont} />

						<SelectControl aria-label={__('Weight:')} value={shownWeight()} onChange={val => onChange({ ...value, ['fontWeight']: val ? parseInt(val) : null, ['fontVariant']: val || null })} options={fontWeights()} />
					</PanelRow>

					{fontNote
						? hasFontFamily && <p className='bPlMT10 bPlTypoFontNote'>{fontNote}</p>
						: <ToggleControl className='bPlMT10' label={__('Load Google Font')} checked={getValue('isUploadFont')} onChange={val => setValue('isUploadFont', val)} __nextHasNoMarginBottom />}
				</> : <PanelRow>
					<Label className=''>{__('Weight:')}</Label>
					<SelectControl aria-label={__('Weight:')} value={shownWeight()} onChange={val => setValue('fontWeight', val || null)} options={fontWeights()} />
				</PanelRow>}


				{/* Font Size */}
				<Flex className='bPlMT20'>
					<Label className=''>{__('Font Size:')}</Label>

					<BDevice device={device} onChange={val => setDevice(val)} />

					<UnitControl value={deviceSize()} onChange={val => setValue('fontSize', val, device)} units={[pxUnit(16), remUnit(1), emUnit(1), vwUnit(0.85)]} style={{ width: '100px' }} />
				</Flex>

				{/* Font Style */}
				<PanelRow className='bPlMT20'>
					<Label className=''>{__('Font Style:')}</Label>
					<SelectControl value={getValue('fontStyle') || ''} onChange={val => setValue('fontStyle', val)} options={fontStyles} />
					{resetValue('fontStyle')}
				</PanelRow>

				{/* Text Transform */}
				<PanelRow className='bPlMT20'>
					<Label className='bPlMT5'>{__('Text Transform:')}</Label>
					<BtnGroup value={getValue('textTransform')} defaultValue='' onChange={val => setValue('textTransform', val)} options={textTransforms} isTextIcon={true} />
				</PanelRow>

				{/* Text Decoration */}
				<PanelRow className='bPlMT20'>
					<Label className=''>{__('Text Decoration:')}</Label>
					<SelectControl value={getValue('textDecoration') || ''} onChange={val => setValue('textDecoration', val)} options={textDecorations} />
					{resetValue('textDecoration')}
				</PanelRow>

				{/* Line Height */}
				<PanelRow className='bPlMT20'>
					<UnitControl label={__('Line Height:')} labelPosition='left' value={getValue('lineHeight')} onChange={val => setValue('lineHeight', val)} units={[pxUnit(24), perUnit(135), emUnit(2), remUnit(2)]} isResetValueOnUnitChange={true} />
					{resetValue('lineHeight')}
				</PanelRow>

				{/* Letter Spacing */}
				<PanelRow className='bPlMT20'>
					<UnitControl label={__('Letter Spacing:')} labelPosition='left' value={getValue('letterSpace')} onChange={val => setValue('letterSpace', val)} units={[pxUnit(), emUnit(), remUnit()]} />
					{resetValue('letterSpace')}
				</PanelRow>
			</>}
		/>
	</PanelRow>
}
export default Typography;