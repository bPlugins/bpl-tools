/**
	* BlockFree Component
	*
	* One block row for free builds: a toggle, links and badges, with no premium state.
	*
	* @props block (required): single block data object (Object)
	* @props disableBlockName (required): names of currently disabled blocks (Array)
	* @props handleCheckboxChange (required): toggle handler called with (name, checked) (Function)
	* @props isSaving (required): whether a save is in progress (Boolean)
	* @props isLinks (optional): true (Boolean)
	*/

import { __ } from '@wordpress/i18n';

import { demoIcon, docsIcon } from '../../utils/icons';

const BlockFree = ({ block, disableBlockName, handleCheckboxChange, isSaving, isLinks = true }) => {
	const { name, title, icon, demo, docs, badge = '', required = false } = block;
	const isActive = !disableBlockName.includes(name);
	const isRequired = true === required;

	return <div className={`block ${isActive ? '' : 'disabled'}`}>
		<div className='icon'>{icon}</div>

		<div className='name'>
			<p className='blockTitle'>{title}</p>
		</div>

		{isLinks && <>
			{demo && <a className='actionBtn' href={demo} target='_blank' rel='noopener noreferrer'>
				{demoIcon}
			</a>}

			{docs && <a className='actionBtn' href={docs} target='_blank' rel='noopener noreferrer'>
				{docsIcon}
			</a>}
		</>}

		{badge && <p className='blockBadge'>{badge}</p>}

		{isRequired && <p className='blockBadge blockRequiredBadge'>{__('Required')}</p>}

		<label className='toggleSwitch'>
			<input
				type='checkbox'
				checked={isActive}
				{...(isRequired ? {} : { onChange: (e) => handleCheckboxChange(name, e.target.checked) })}
				disabled={isSaving || isRequired}
			/>
			<span className='slider'></span>
		</label>
	</div>;
};
export default BlockFree;
