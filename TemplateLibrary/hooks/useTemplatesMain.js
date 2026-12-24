import { useState, useEffect } from 'react';
import { useWPAjax } from '../../hooks';
import { ajaxErrorText } from '../utils';

/**
 * The library's categories for the current tab.
 *
 * Nothing is fetched until `enabled` is true (the modal is open and, where the plugin asks for
 * consent, the library is connected): every fetch is a request to the pattern library.
 */
const useTemplatesMain = (nonce, type, ajaxAction, enabled = true) => {
	const { data = null, saveData, isLoading, isError, error } = useWPAjax(ajaxAction, { _wpnonce: nonce }, false);

	useEffect(() => {
		if (enabled && nonce && 'favorites' !== type) {
			saveData({ type })
		}
	}, [enabled, nonce, type]);

	const [main, setMain] = useState([]);

	useEffect(() => {
		if (data) {
			setMain(data);
		}
	}, [data]);

	return { main, isLoading, retry: () => saveData({ type }), error: isError ? ajaxErrorText(error) : '' };
};
export default useTemplatesMain;
