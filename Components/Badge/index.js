/**
 * Badge Component
 * 
 * @props className (optional): '' (String)
 * @props label (optional): 'NEW' (String)
 * @props icon (optional): null (Element)
 * @props size (optional): 'small' | 'regular' | 'medium' (String)
 * @props color (optional): '#ff7a00' (String)
 * @props background (optional): '#ff7a0020' (String)
 * @props borderColor (optional): '#ff7a0030' (String)
 */

import { __ } from '@wordpress/i18n';

import './style.scss';

export const Badge = ({ className = '', label = __('NEW'), icon = null, size = 'small', color = '#ff7a00', background = '#ff7a0020', borderColor = '#ff7a0030' }) => {
	return <span className={`bPlBadge ${className} ${size}`} style={{ color, background, borderColor }}>{icon} {label}</span>
};
export default Badge;