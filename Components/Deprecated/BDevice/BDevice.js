/**
 * @props device: 'desktop' (String)
 * @props onChange: (Function)
 * @props style: {} (Object)
 * @return Selected device
 */

import { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';

import './BDevice.scss';
import { desktopIcon, tabletIcon, mobileIcon } from '../../../utils/icons';

const BDevice = ({ device = 'desktop', onChange, className = 'iconButton', style }) => {
	const [show, setShow] = useState(false);

	const titles = { desktop: __('Desktop'), tablet: __('Tablet'), mobile: __('Mobile') };

	// One listener while mounted (it closes the popup on a click elsewhere)
	useEffect(() => {
		const hide = () => setShow(false);
		window.addEventListener('click', hide);
		return () => window.removeEventListener('click', hide);
	}, []);

	return <div className={'bDevice'} style={style}>
		{!show && <button className={className} type='button' title={titles[device] || device} onClick={(event) => {
			setShow(true);
			event.stopPropagation();
		}}>
			{device == 'desktop' ? desktopIcon : device == 'tablet' ? tabletIcon : mobileIcon}
		</button>}

		{show && <div className={'bDevicePopup'}>
			{[
				{ value: 'desktop', icon: desktopIcon },
				{ value: 'tablet', icon: tabletIcon },
				{ value: 'mobile', icon: mobileIcon }
			].map(({ icon, value }) => <button key={value} className={className} type='button' title={titles[value]} onClick={() => {
				onChange(value);
				setShow(false);
			}}>{icon}</button>)}
		</div>}
	</div>
}
export default BDevice;