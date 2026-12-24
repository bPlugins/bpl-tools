import { useEffect } from 'react';

import { secondsToMs } from '../utils/common';

const useAnimation = (element, animation) => {
	const { type, duration, delay } = animation || {};

	useEffect(() => {
		window['AOS']?.init();
	}, []);

	useEffect(() => {
		if (element && type) {
			element.setAttribute('data-aos', type);
			// The Animation control saves seconds; AOS reads milliseconds (default 0.4 s)
			element.setAttribute('data-aos-duration', secondsToMs(duration, 400));
			element.setAttribute('data-aos-delay', secondsToMs(delay, 0));

			element.classList.remove('aos-init');
			element.classList.remove('aos-animate');

			setTimeout(() => {
				element.classList.add('aos-init');
				element.classList.add('aos-animate');
			}, 500);
		}
	}, [element, type, duration, delay]);
}
export default useAnimation;