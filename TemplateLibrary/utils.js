import { __ } from '@wordpress/i18n';

// wp.ajax rejects with the data of wp_send_json_error() (often a message string), or with the
// jqXHR when the request itself failed.
export const ajaxErrorText = (error, fallback = __('The templates could not be loaded. Please try again.')) => {
	if ('string' === typeof error && error.trim()) return error;
	if (error?.message && 'string' === typeof error.message) return error.message;
	if (Array.isArray(error) && 'string' === typeof error[0]?.message) return error[0].message;

	return fallback;
};
