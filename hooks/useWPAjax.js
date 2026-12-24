import { useState, useEffect, useRef } from 'react';

const useWPAjax = (action, params = {}, set = true) => {
	const [isLoading, setIsLoading] = useState(false);
	const [isError, setIsError] = useState(false);
	const [error, setError] = useState(null);
	const [data, setData] = useState(null);

	// Only the latest request may set the state: an older reply that arrives later is dropped,
	// so a slow first page cannot replace the results of a newer search.
	const latest = useRef(0);

	if (!wp.ajax) {
		// eslint-disable-next-line no-console
		console.error('Please use wp-util as a dependency');
		return;
	}

	// Returns the wp.ajax promise, so a caller can also wait for the reply
	const sendRequest = (payload = {}) => {
		const id = ++latest.current;

		setIsLoading(true);
		setIsError(false);
		setError(null);

		return wp.ajax
			.post(action, { ...params, ...payload })
			.done((res) => {
				if (id !== latest.current) return;
				setIsLoading(false);
				setData(res);
			})
			.fail((error) => {
				if (id !== latest.current) return;
				setIsLoading(false);
				setIsError(true);
				setError(error);
			});
	}

	const request = (payload = {}) => sendRequest(payload);

	useEffect(() => {
		if (set) {
			sendRequest(params);
		}
	}, []);

	return { data, saveData: request, refetch: request, isLoading, isError, error }
}
export default useWPAjax;