/**
	* Animation Component
	*
	* @props animation (required): source object providing type, duration and delay (Object)
	* @props onChange (required): handler called with updated animation data (Function)
	* @props id (required): DOM id of the target element (String)
	*/

import { __ } from '@wordpress/i18n';
import { PanelBody, SelectControl, RangeControl } from '@wordpress/components';

import { updateData } from '../utils/functions';
import { animationTypes } from '../utils/options';

const Animation = ({ animation, onChange, id }) => {
	// 0.4 s is what plays when no duration is saved (generateCSS, useAnimation)
	const { type = '', duration = 0.4, delay = 0 } = animation || {};

	// const element = document.getElementById(id);
	// useEffect(() => {
	// 	if (element) {
	// 		element.classList.remove('aos-init');
	// 		element.classList.remove('aos-animate');
	// 		// element.setAttribute('data-aos', type);
	// 		// element.setAttribute('data-aos-duration', duration);
	// 		// element.setAttribute('data-aos-delay', delay);

	// 		setTimeout(() => {
	// 			element.classList.add('aos-init');
	// 			element.classList.add('aos-animate');
	// 		}, 500);
	// 	}
	// }, [type, duration, delay]);

	return <PanelBody className='bPlPanelBody' title={__('Animation')} initialOpen={false}>
		<SelectControl label={__('Type')} labelPosition='left' value={type} onChange={val => onChange(updateData(animation, val, 'type'))} options={animationTypes} />

		<RangeControl className='bPlMT20' label={__('Duration (s)')} value={duration} onChange={val => onChange(updateData(animation, val, 'duration'))} min={0} max={3} step={0.05} />

		<RangeControl className='bPlMT20' label={__('Delay (s)')} value={delay} onChange={val => onChange(updateData(animation, val, 'delay'))} min={0} max={3} step={0.05} />
	</PanelBody>
}
export default Animation;