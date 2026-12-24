import { useState, useEffect, useMemo } from 'react';
import { __ } from '@wordpress/i18n';

/**
 * Resolves the full template objects for the favorited IDs.
 *
 * The catalog endpoint has no by-ID lookup, so each type is fetched once (up
 * to 100 items) and matched against the favorite IDs. Results are cached, so:
 *	- un-favoriting drops an item instantly (client-side filter, no request)
 *	- re-favoriting a previously seen item is free (cache hit)
 *	- a request only fires when a favorite ID hasn't been fetched yet
 *
 * Each item is tagged with `__type` so mixed patterns/pages render correctly.
 */
const useFavoriteTemplates = (nonce, ajaxAction, favorites, enabled) => {
	const [cache, setCache] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');
	const [attempt, setAttempt] = useState(0);

	useEffect(() => {
		if (!enabled || !nonce) return undefined;

		const have = new Set(cache.map((i) => `${i.__type}-${i.ID}`));
		const missing = ['patterns', 'pages'].some((t) =>
			(favorites[t] || []).some((id) => !have.has(`${t}-${id}`)));

		// Nothing to fetch (every favorite is cached, or none is left): no error either
		if (!missing) {
			setIsLoading(false);
			setError('');
			return undefined;
		}

		const types = ['patterns', 'pages'].filter((t) => favorites[t]?.length);

		let cancelled = false;
		let failed = false;
		setIsLoading(true);
		setError('');

		Promise.all(types.map((t) => new Promise((resolve) => {
			wp.ajax
				.post(ajaxAction, { _wpnonce: nonce, type: t, category: 'all', pageNumber: 1, perPage: 100, search: '' })
				.done((res) => resolve((res?.patterns || []).map((item) => ({ ...item, __type: t }))))
				.fail(() => {
					failed = true;
					resolve([]);
				});
		}))).then((lists) => {
			if (cancelled) return;

			// A failed request is an error, not "no favorites": the tab says so and offers a retry.
			if (failed) {
				setError(__('Your favorite templates could not be loaded. Please try again.'));
			}

			setCache((prev) => {
				const seen = new Set(prev.map((i) => `${i.__type}-${i.ID}`));
				const merged = [...prev];
				lists.flat().forEach((i) => {
					const key = `${i.__type}-${i.ID}`;
					if (!seen.has(key)) {
						seen.add(key);
						merged.push(i);
					}
				});
				return merged;
			});
			setIsLoading(false);
		});

		return () => { cancelled = true; };
	}, [enabled, nonce, favorites, attempt]);

	// Expose only the currently-favorited items (drops unfavorited ones instantly)
	const favTemplates = useMemo(
		() => cache.filter((i) => (favorites[i.__type] || []).includes(i.ID)),
		[cache, favorites]
	);

	return { favTemplates, isLoading, error, retry: () => setAttempt((n) => n + 1) };
};
export default useFavoriteTemplates;
