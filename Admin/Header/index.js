import { __ } from '@wordpress/i18n';

import HeaderBase from './Base';
import FreeHeader from './Free';
import Button from '../../Components/Button/Button';
import { ourPluginsIcon } from '../utils/icons';

/**
 * Dashboard page header: ./Base with the buttons chosen by isPremium. A free plugin imports
 * ./Free instead, which needs no flag.
 *
 * @param {object}	props						- See ./Base, plus:
 * @param {boolean}	props.isPremium			- Hides "Upgrade Pro" button; switches Our Plugins to Button
 * @param {boolean}	[props.displayOurPlugins]	- Shows the "Our Plugins" button when true
 */
const Header = ({ isPremium, ...props }) => isPremium ? <HeaderBase {...props} buttons={props.displayOurPlugins && <Button href='#our-plugins'>
	{ourPluginsIcon}
	{__('Our Plugins')}
</Button>} /> : <FreeHeader {...props} />;
export default Header;
