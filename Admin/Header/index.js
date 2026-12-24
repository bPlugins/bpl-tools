import { __ } from '@wordpress/i18n';

import HeaderBase from './Base';
import Button from '../../Components/Button/Button';
import { upgradeProIcon } from '../utils/icons';

/**
 * Dashboard page header: an "Our Plugins" link (with displayOurPlugins) and an
 * "Upgrade Pro" button to the Pricing tab. Same props as ./Base without `buttons`.
 */
const Header = (props) => <HeaderBase {...props} buttons={<>
	{props.displayOurPlugins && <a className='linkButton' href='#our-plugins'>{__('Our Plugins')}</a>}

	<Button className='upgrade' href='#pricing'>
		{upgradeProIcon}
		{__('Upgrade Pro')}
	</Button>
</>} />;
export default Header;
