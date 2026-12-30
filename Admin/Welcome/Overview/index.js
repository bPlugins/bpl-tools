import { __ } from '@wordpress/i18n';

import OverviewBase from './Base';
import { trendIcon, arrowRightIcon } from '../../utils/icons';

/**
 * Overview: the Free Plan badge and a link to the dashboard's Pricing tab.
 * Takes the same props as ./Base, without the slots.
 */
const Overview = (props) => <OverviewBase
	{...props}
	planBadge={<span className='planBadge isFree'>{__('Free Plan')}</span>}
	upgradeLink={<a className='ghostBtn' href='#pricing'>
		{trendIcon}
		{__('Upgrade to Pro')}
		{arrowRightIcon}
	</a>}
/>;
export default Overview;
