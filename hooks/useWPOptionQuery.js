import { useState, useEffect } from 'react';
import { __ } from '@wordpress/i18n';

const useWPOptionQuery = (key) => {
	const [isLoading, setIsLoading] = useState(true);
	const [isError, setIsError] = useState(false);
	const [error, setError] = useState(null);
	const [data, setData] = useState(null);

	useEffect(() => {
		setIsError(false);
		setError(null);
		// /wp/v2/settings is for users who can manage options: for anyone else (an Editor) it answers
		// 403. Loading then ends with an error instead of waiting forever.
		const fail = (reason) => {
			setIsLoading(false);
			setIsError(true);
			setError(reason?.responseJSON?.message || reason?.statusText || reason?.message || __('The settings could not be loaded.'));
		};

		wp.api.loadPromise.then(() => {
			const settings = new wp.api.models.Settings();
			settings.fetch().then((response) => {
				setData(prepareData(response?.[key]));
				setIsLoading(false);
			}, fail);
		}, fail);
	}, []);

	// Options saved as JSON text are parsed. A value that isn't text (never saved: null; or already an
	// array, object or number) or is empty is returned as it is. Text that isn't JSON is an error.
	const prepareData = (data) => {
		if ('string' !== typeof data || '' === data.trim()) {
			return data;
		}

		let newData = data;
		try {
			newData = JSON.parse(data);
		} catch (error) {
			setIsError(true);
			setError(error.message);
		}

		return newData;
	}

	return { data, isLoading, isError, error }
}
export default useWPOptionQuery;