import { __ } from '@wordpress/i18n';

import OverviewBase from './Base';
import { crownIcon, arrowRightIcon } from '../../utils/icons';

/**
 * Overview for a free plugin: the Free Plan badge and a link to the dashboard's Pricing tab.
 * Takes the same props as ./Base, without a plan. A free plugin imports this file (or
 * Welcome/Free), so its bundle holds no Pro plan code.
 */
const FreeOverview = (props) => <OverviewBase
	{...props}
	planBadge={<span className='planBadge isFree'>{__('Free Plan')}</span>}
	upgradeLink={<a className='ghostBtn' href='#pricing'>
		{crownIcon}
		{__('Upgrade to Pro')}
		{arrowRightIcon}
	</a>}
/>;
export default FreeOverview;
