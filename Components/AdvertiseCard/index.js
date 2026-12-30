/**
	* AdvertiseCard Component: a "Go for Pro Plan" card that links to the plan page.
	*
	* @props className (optional): '' (String)
	* @props planLink (optional): 'https://bplugins.com/pricing/' (String)
	*/

import { __ } from '@wordpress/i18n';

import Button from '../Button/Button';

import './style.scss';

export const AdvertiseCard = ({ className = '', planLink = 'https://bplugins.com/pricing/' }) => <div className={`bPlAdvertiseCard ${className} getPro`}>
	<div className='bPlAdvertiseCardBadge'>{__('Recommended')}</div>

	<h4>{__('Go for Pro Plan')}</h4>
	<p>{__('See what the Pro plan adds to the free version.')}</p>

	<Button variant='primary' href={planLink} target='_blank' rel='noopener noreferrer'>
		{__('Get Pro Access')}
	</Button>
</div>;
export default AdvertiseCard;
