/**
 * The plugin's colour panel: where an administrator edits the palette.
 * Everyone else sees it read-only. Ready-made palettes, saved palettes and custom colours are Pro.
 */
import { useState } from 'react';
import { __ } from '@wordpress/i18n';
import { useDispatch, useSelect } from '@wordpress/data';
import { Button, ColorPicker, Dropdown, Notice, TextControl, Tooltip } from '@wordpress/components';

import { ROLES, PRESETS, MAX_PALETTES, PREVIEW_ROLES, presetColors, isSamePalette, getConfig, getStore } from './config';
import { uniqueSlug, slugify } from './utils';
import './style.scss';

const toColor = c => c.rgb.a < 1 ? `rgba(${c.rgb.r},${c.rgb.g},${c.rgb.b},${c.rgb.a})` : c.hex;

const Swatch = ({ color, label, disabled, onChange }) => <Dropdown className='bPlGCSwatchWrap' contentClassName='bPlDropdownPopover' popoverProps={{ placement: 'left-start' }}
	renderToggle={({ isOpen, onToggle }) => <button type='button' className='bPlGCSwatch' style={{ backgroundColor: color }} aria-label={label} aria-expanded={isOpen} disabled={disabled} onClick={onToggle} />}
	renderContent={() => <ColorPicker color={color} onChangeComplete={c => onChange(toColor(c))} />}
/>;

const roleColors = colors => Object.fromEntries(ROLES.map(({ slug }) => [slug, colors[slug]]));

// One palette: its preview dots and name. Applies the palette's colours when clicked.
const PaletteButton = ({ name, colors, isCurrent, disabled, onClick }) => <button type='button' className='bPlGCPreset' aria-pressed={isCurrent} disabled={disabled} onClick={onClick}>
	<span className='bPlGCPresetDots'>
		{PREVIEW_ROLES.map(role => <i key={role} style={{ backgroundColor: colors[role] }} />)}
	</span>
	{name}
</button>;

const ProTag = () => {
	const { upgradeUrl } = getConfig();

	return upgradeUrl ?
		<a className='bPlGCPro' href={upgradeUrl} target='_blank' rel='noopener noreferrer'>{__('Pro')}</a> :
		<span className='bPlGCPro'>{__('Pro')}</span>;
};

const GlobalColorsPanel = () => {
	const { palette, isDirty, isSaved, isSaving, error, canEdit, isPremium } = useSelect(select => {
		const store = select(getStore());
		return {
			palette: store.getPalette(),
			isDirty: store.isDirty(),
			isSaved: store.isSaved(),
			isSaving: store.isSaving(),
			error: store.getError(),
			canEdit: store.canEdit(),
			isPremium: store.isPremium()
		};
	}, []);
	const { setPalette, save, discard } = useDispatch(getStore());

	const { colors, custom = [], palettes = [] } = palette;
	const canCustom = canEdit && isPremium;

	// The name being typed for a new palette; null while the field is closed.
	const [newName, setNewName] = useState(null);

	const setColor = (slug, color) => setPalette({ ...palette, colors: { ...colors, [slug]: color } });
	const setCustom = (index, values) => setPalette({ ...palette, custom: custom.map((item, i) => i === index ? { ...item, ...values } : item) });
	const addCustom = () => {
		const name = `${__('Custom')} ${custom.length + 1}`;
		setPalette({ ...palette, custom: [...custom, { slug: uniqueSlug(name, palette), name, color: colors.primary }] });
	};
	const removeCustom = index => setPalette({ ...palette, custom: custom.filter((item, i) => i !== index) });

	const applyColors = paletteColors => setPalette({ ...palette, colors: { ...colors, ...roleColors(paletteColors) } });
	const addPalette = () => {
		const name = (newName || '').trim() || `${__('My palette')} ${palettes.length + 1}`;
		const taken = palettes.map(({ slug }) => slug);
		const base = slugify(name) || 'palette';
		let slug = base;
		for (let i = 2; taken.includes(slug); i++) {
			slug = `${base}-${i}`;
		}
		setPalette({ ...palette, palettes: [...palettes, { slug, name, colors: roleColors(colors) }] });
		setNewName(null);
	};
	const removePalette = slug => setPalette({ ...palette, palettes: palettes.filter(item => item.slug !== slug) });
	const isNewPalette = !palettes.some(item => isSamePalette(item.colors, colors));

	return <div className='bPlGlobalColors'>
		{!canEdit && <Notice status='info' isDismissible={false}>{__('Only an administrator can change these colors. You can use them in any color option.')}</Notice>}

		<p className='bPlGCHelp'>{__('Blocks that use these colors follow every change you make here.')}</p>

		{!isSaved && <Notice status='info' isDismissible={false}>{__('No palette is saved yet, so blocks keep their own default colors. Once you save, every default color you have not changed follows these colors.')}</Notice>}

		<div className='bPlGCSection'>
			<h3>{__('Colors')}</h3>

			<div className='bPlGCRoles'>
				{ROLES.map(({ slug, name, use }) => <div key={slug} className='bPlGCRole'>
					<Swatch color={colors[slug]} label={name} disabled={!canEdit} onChange={color => setColor(slug, color)} />

					<div className='bPlGCRoleText'>
						<strong>{name}</strong>
						<span>{use}</span>
					</div>
				</div>)}
			</div>
		</div>

		<div className='bPlGCSection'>
			<h3>{__('My palettes')} {!isPremium && <ProTag />}</h3>

			{palettes.length ? <div className='bPlGCPresets'>
				{palettes.map(item => <span key={item.slug} className='bPlGCSavedPalette'>
					<PaletteButton name={item.name} colors={item.colors} isCurrent={isSamePalette(item.colors, colors)} disabled={!canCustom} onClick={() => applyColors(item.colors)} />

					{canCustom && <Button className='bPlGCSavedPaletteDelete' icon='no-alt' size='small' label={`${__('Delete palette')}: ${item.name}`} showTooltip onClick={() => removePalette(item.slug)} />}
				</span>)}
			</div> : <p className='bPlGCHelp'>{__('Save the colors above as a palette of your own, to switch back to it any time.')}</p>}

			{canCustom && (null === newName ?
				<Button className='bPlGCAddPalette' variant='secondary' size='small' icon='plus-alt2' disabled={palettes.length >= MAX_PALETTES || !isNewPalette} onClick={() => setNewName('')}>
					{isNewPalette ? __('Save current colors as a palette') : __('These colors are already saved')}
				</Button> :
				<form className='bPlGCNewPalette' onSubmit={e => { e.preventDefault(); addPalette(); }}>
					<TextControl __nextHasNoMarginBottom label={__('Palette name')} placeholder={`${__('My palette')} ${palettes.length + 1}`} value={newName} onChange={setNewName} autoFocus />

					<div className='bPlGCActions'>
						<Button variant='secondary' size='small' type='submit'>{__('Add palette')}</Button>
						<Button variant='tertiary' size='small' onClick={() => setNewName(null)}>{__('Cancel')}</Button>
					</div>
				</form>)}
		</div>

		<div className='bPlGCSection'>
			<h3>{__('Ready-made palettes')} {!isPremium && <ProTag />}</h3>

			<div className='bPlGCPresets'>
				{PRESETS.map(preset => {
					const presetColorsMap = presetColors(preset);

					return <PaletteButton key={preset.name} name={preset.name} colors={presetColorsMap} isCurrent={isSamePalette(presetColorsMap, colors)} disabled={!canCustom} onClick={() => applyColors(presetColorsMap)} />;
				})}
			</div>
		</div>

		<div className='bPlGCSection'>
			<h3>{__('Custom colors')} {!isPremium && <ProTag />}</h3>

			{custom.map(({ slug, name, color }, index) => <div key={slug} className='bPlGCCustom'>
				<Swatch color={color} label={name} disabled={!canCustom} onChange={val => setCustom(index, { color: val })} />

				<TextControl __nextHasNoMarginBottom className='bPlGCCustomName' aria-label={__('Color name')} value={name} disabled={!canCustom} onChange={val => setCustom(index, { name: val })} />

				{canCustom && <Tooltip text={__('Delete')}>
					<Button icon='trash' size='small' label={__('Delete')} onClick={() => removeCustom(index)} />
				</Tooltip>}
			</div>)}

			{canCustom && <Button variant='secondary' size='small' icon='plus-alt2' onClick={addCustom}>{__('Add color')}</Button>}

			{!custom.length && !canCustom && <p className='bPlGCHelp'>{__('Add your own brand colors next to the fixed ones.')}</p>}
		</div>

		{canEdit && <div className='bPlGCFooter'>
			{error && <Notice status='error' isDismissible={false}>{error}</Notice>}

			<div className='bPlGCActions'>
				{/* A site without a saved palette can adopt the colors as they are. */}
				<Button variant='primary' isBusy={isSaving} disabled={(isSaved && !isDirty) || isSaving} onClick={() => save()}>{isSaved && !isDirty ? __('Saved') : __('Save colors')}</Button>

				{isDirty && <Button variant='tertiary' disabled={isSaving} onClick={() => discard()}>{__('Discard')}</Button>}
			</div>
		</div>}
	</div>;
};
export default GlobalColorsPanel;
