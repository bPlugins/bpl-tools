import './style.scss';

import FreeOverview from './Overview/Free';
import GettingStarted from './GettingStarted';
import Changelog from './Changelog';
import Info from './Info';

/**
 * Welcome page for a free plugin, with the same props as ./index except the plan flag: the Free Plan
 * overview, getting started, the changelog and the help cards. It has no Pro ad panel and no Pro
 * plan code, so a free plugin's bundle ships neither (WordPress.org guideline 5). See "Free
 * dashboard variants" in the bpl-tools developer guide.
 *
 *	<FreeWelcome {...props} {...welcomeInfo(adminUrl)} />
 */
const FreeWelcome = (props) => {
	const { gettingStarted, pages, changelogsLimit, changelogsReadMoreLabel } = props;
	const hasTabs = gettingStarted?.tabs?.length > 0;

	return <div className='bPlDashboardWelcome'>
		<div className={`heroRow ${hasTabs ? '' : 'singleCol'}`}>
			<FreeOverview {...props} />

			{hasTabs && <GettingStarted {...gettingStarted} pages={pages} />}
		</div>

		<div className='contentRow'>
			<Changelog {...props} limit={changelogsLimit} loadMoreLabel={changelogsReadMoreLabel} />

			<Info {...props} />
		</div>
	</div>;
};
export default FreeWelcome;
