/**
 * The plugin's colour panel: where an administrator edits the palette.
 * Everyone else sees it read-only.
 *
 * A plugin's Pro edition adds its own sections through the extension it passes to
 * enableGlobalColors() (see Pro/index.js). A free build has no such sections and no code for them.
 */
import { __ } from '@wordpress/i18n';
import { useDispatch, useSelect } from '@wordpress/data';
import { Button, Notice } from '@wordpress/components';

import { ROLES, getConfig, getStore } from './config';
import Swatch from './Swatch';
import './style.scss';

const GlobalColorsPanel = () => {
	const { palette, isDirty, isSaved, isSaving, error, canEdit } = useSelect(select => {
		const store = select(getStore());
		return {
			palette: store.getPalette(),
			isDirty: store.isDirty(),
			isSaved: store.isSaved(),
			isSaving: store.isSaving(),
			error: store.getError(),
			canEdit: store.canEdit()
		};
	}, []);
	const { setPalette, save, discard } = useDispatch(getStore());

	const { colors } = palette;
	const { extension, upgradeUrl } = getConfig();
	const Sections = extension?.Sections;

	const setColor = (slug, color) => setPalette({ ...palette, colors: { ...colors, [slug]: color } });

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

		{Sections && <Sections palette={palette} setPalette={setPalette} canEdit={canEdit} />}

		{!Sections && upgradeUrl && <p className='bPlGCHelp'>
			{__('Ready-made palettes, saved palettes and custom colors are part of the Pro plugin.')} <a href={upgradeUrl} target='_blank' rel='noopener noreferrer'>{__('Learn more')}</a>
		</p>}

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
