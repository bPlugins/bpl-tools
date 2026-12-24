/**
	* Blocks Component
	*
	* The block manager: search, groups and Activate/Deactivate All.
	*
	* @props allBlocks (required): block definitions; a block with `children` is a group (Array)
	* @props disabledBlocks (required): names of currently disabled blocks (Array)
	* @props onChange (required): called with the updated disabled-block names (Function)
	* @props status (required): 'loading' | 'success' | 'error' save status (String)
	* @props pageTitle (optional): 'All Blocks' (String)
	*/

import { useState } from 'react';
import { __ } from '@wordpress/i18n';

import './style.scss';

import Button from '../../Components/Button/Button';
import { closeIcon, searchIcon } from '../../utils/icons';

import Block from './Block';
import Toast from './Toast';
import useBlockToggles from './useBlockToggles';

const isPublished = b => 'published' === b.status || !b.status;

const Blocks = ({ disabledBlocks, onChange, allBlocks = [], status, pageTitle = __('All Blocks') }) => {
	const publishedBlocks = allBlocks.filter(isPublished);

	const [searchTerm, setSearchTerm] = useState('');
	const { disableBlockName, isSaving, toast, setNames, toggle } = useBlockToggles(disabledBlocks, status, onChange);

	const isGroup = b => Array.isArray(b.children);

	// Required blocks are never deactivated.
	const handleDeactivateAll = () => setNames(publishedBlocks.flatMap(b => isGroup(b) ?
		b.children.filter(child => !child.required).map(child => child.name) :
		(b.required ? [] : b.name)
	));

	const term = searchTerm.toLowerCase();
	const matches = b => b.title?.toLowerCase().includes(term) || (isGroup(b) && b.children.some(child => child.title?.toLowerCase().includes(term)));

	const groupedBlocks = publishedBlocks.filter(b => isGroup(b) && matches(b));
	const individualBlocks = publishedBlocks.filter(b => !isGroup(b) && matches(b));

	const renderBlock = block => <Block key={block.name} block={block} disableBlockName={disableBlockName} handleCheckboxChange={toggle} isSaving={isSaving} />;

	return <div className='bPlDashboardBlocks'>
		{toast && <Toast message={toast.message} type={toast.type} />}

		<div className='blocksTop'>
			<h2>{pageTitle}</h2>

			<div className='blocksSearch'>
				{searchIcon}

				<input type='text' placeholder={__('Search...')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className='search-input' />

				{searchTerm && <span onClick={() => setSearchTerm('')}>{closeIcon}</span>}
			</div>

			<Button className='bBlocksDashboardBtn actionBtn activeAllBtn' onClick={() => setNames([])}>
				{__('Activate All')}
			</Button>

			<Button className='bBlocksDashboardBtn actionBtn deActiveAllBtn' onClick={handleDeactivateAll}>
				{__('Deactivate All')}
			</Button>
		</div>

		{!groupedBlocks.length && !individualBlocks.length ?
			<h3 className='noBlocksFound'>
				{__('No blocks found matching your search...')}
			</h3> :
			<div className='blocksContent'>
				{groupedBlocks.map(group => <div key={group.title} className='blocksGroup'>
					<h3 className='groupTitle'>{group.title}</h3>

					<div className='dashboardBlocks'>
						{group.children.filter(isPublished).map(renderBlock)}
					</div>
				</div>)}

				{individualBlocks.length > 0 && <div className='dashboardBlocks'>
					{individualBlocks.map(renderBlock)}
				</div>}
			</div>}
	</div>
};
export default Blocks;
