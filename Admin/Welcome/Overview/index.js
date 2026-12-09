/**
	* Overview Component: ./Base with the plan badge and upgrade link chosen by isPremium.
	*
	* @props isPremium (required): whether the plugin is premium (Boolean)
	* Every other prop: see ./Base. A free plugin imports ./Free instead, which needs no flag.
	*/

import { __ } from '@wordpress/i18n';

import OverviewBase from './Base';
import FreeOverview from './Free';
import { crownIcon } from '../../utils/icons';

import './pro.scss';

const Overview = ({ isPremium, ...props }) => isPremium ? <OverviewBase
	{...props}
	planBadge={<span className='planBadge isPro'>
		{crownIcon}
		{__('Pro Plan')}
	</span>}
/> : <FreeOverview {...props} />;
export default Overview;
