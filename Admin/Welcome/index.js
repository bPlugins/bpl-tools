import './style.scss';

import Overview from './Overview';
import GettingStarted from './GettingStarted';
import Changelog from './Changelog';
import Info from './Info';

/**
 * Welcome page: the Free Plan overview, getting started, the changelog and the help cards.
 *
 *	<Welcome {...props} {...welcomeInfo(adminUrl)} />
 */
const Welcome = (props) => {
	const { gettingStarted, pages, changelogsLimit, changelogsReadMoreLabel } = props;
	const hasTabs = gettingStarted?.tabs?.length > 0;

	return <div className='bPlDashboardWelcome'>
		<div className={`heroRow ${hasTabs ? '' : 'singleCol'}`}>
			<Overview {...props} />

			{hasTabs && <GettingStarted {...gettingStarted} pages={pages} />}
		</div>

		<div className='contentRow'>
			<Changelog {...props} limit={changelogsLimit} loadMoreLabel={changelogsReadMoreLabel} />

			<Info {...props} />
		</div>
	</div>;
};
export default Welcome;
export { Overview, GettingStarted, Changelog, Info };
