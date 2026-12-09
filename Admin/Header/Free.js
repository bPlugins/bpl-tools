import { __ } from '@wordpress/i18n';

import HeaderBase from './Base';
import Button from '../../Components/Button/Button';
import { upgradeProIcon } from '../utils/icons';

/**
 * Dashboard header for a free plugin: an "Our Plugins" link (with displayOurPlugins) and an
 * "Upgrade Pro" button to the Pricing tab. Same props as ./Base without `buttons`.
 */
const FreeHeader = (props) => <HeaderBase {...props} buttons={<>
	{props.displayOurPlugins && <a className='linkButton' href='#our-plugins'>{__('Our Plugins')}</a>}

	<Button className='upgrade' href='#pricing'>
		{upgradeProIcon}
		{__('Upgrade Pro')}
	</Button>
</>} />;
export default FreeHeader;
