/**
	* BlocksCard Component
	*
	* The overview card of the block manager.
	*
	* @props allBlocks (required): blocks to list; groups are not expanded here (Array)
	* @props disabledBlocks (required): names of currently disabled blocks (Array)
	* @props onChange (required): called with the updated disabled-block names (Function)
	* @props status (required): 'loading' | 'success' | 'error' save status (String)
	* @props cardTitle (optional): 'Blocks' (String)
	* @props seeAllLink (optional): '#blocks' (String)
	* @props visibleCount (optional): 9 - how many blocks the card shows (Number)
	*/

import { __ } from '@wordpress/i18n';

import './card.scss';

import Block from './Block';
import Toast from './Toast';
import useBlockToggles from './useBlockToggles';

const BlocksCard = ({ disabledBlocks, onChange, allBlocks = [], status, cardTitle = __('Blocks'), seeAllLink = '#blocks', visibleCount = 9 }) => {
	const publishedBlocks = allBlocks.filter(b => 'published' === b.status || !b.status);

	const { disableBlockName, isSaving, toast, toggle } = useBlockToggles(disabledBlocks, status, onChange);

	if (!publishedBlocks.length) {
		return null;
	}

	return <div className='bPlDashboardBlocksCard bPlDashboardCard'>
		{toast && <Toast message={toast.message} type={toast.type} />}

		<div className='blocksCardHeader'>
			<h3>{cardTitle}</h3>

			<a href={seeAllLink}>{__('View All')}</a>
		</div>

		<div className='dashboardBlocks'>
			{publishedBlocks.slice(0, visibleCount).map(block => <Block
				key={block.name}
				block={block}
				disableBlockName={disableBlockName}
				handleCheckboxChange={toggle}
				isSaving={isSaving}
				isLinks={false}
			/>)}
		</div>
	</div>
};
export default BlocksCard;
