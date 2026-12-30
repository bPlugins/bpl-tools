import { useState, useEffect, useMemo, useRef } from 'react';
import { __ } from '@wordpress/i18n';

/**
 * Resolves the full template objects for the favorited IDs.
 *
 * The catalog endpoint has no by-ID lookup, so each type with a missing favorite is read page by
 * page (100 items a page, at most 10 pages) and matched against the favorite IDs. Paging stops
 * once every favorite of that type is found, the catalog ends, or a page adds nothing new.
 * Results are cached, so:
 *	- un-favoriting drops an item instantly (client-side filter, no request)
 *	- re-favoriting a previously seen item is free (cache hit)
 *	- a request only fires when a favorite ID hasn't been fetched yet
 *
 * Each item is tagged with `__type` so mixed patterns/pages render correctly.
 */
const PER_PAGE = 100;
const MAX_PAGES = 10;

const useFavoriteTemplates = (nonce, ajaxAction, favorites, enabled) => {
	const [cache, setCache] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');
	const [attempt, setAttempt] = useState(0);

	// Favorites a full read of the catalog did not find (a template since removed): not looked
	// for again on every visit to the tab. "Try again" looks for them once more.
	const notFound = useRef(new Set());

	useEffect(() => {
		if (!enabled || !nonce) return undefined;

		const have = new Set([...cache.map((i) => `${i.__type}-${i.ID}`), ...notFound.current]);
		const missing = ['patterns', 'pages'].some((t) =>
			(favorites[t] || []).some((id) => !have.has(`${t}-${id}`)));

		// Nothing to fetch (every favorite is cached, or none is left): no error either
		if (!missing) {
			setIsLoading(false);
			setError('');
			return undefined;
		}

		// Only the types with a favorite that isn't cached yet
		const types = ['patterns', 'pages'].filter((t) => (favorites[t] || []).some((id) => !have.has(`${t}-${id}`)));

		let cancelled = false;
		let failed = false;
		setIsLoading(true);
		setError('');

		const fetchPage = (t, pageNumber) => new Promise((resolve, reject) => {
			wp.ajax
				.post(ajaxAction, { _wpnonce: nonce, type: t, category: 'all', pageNumber, perPage: PER_PAGE, search: '' })
				.done((res) => resolve(res))
				.fail(reject);
		});

		// Reads one type's catalog page by page until its favorites are all found
		const fetchType = async (t) => {
			const wanted = new Set((favorites[t] || []).filter((id) => !have.has(`${t}-${id}`)));
			const seen = new Set();
			const found = [];
			let typeFailed = false;

			for (let pageNumber = 1; pageNumber <= MAX_PAGES && wanted.size; pageNumber++) {
				let res;
				try {
					res = await fetchPage(t, pageNumber);
				} catch {
					failed = true;
					typeFailed = true;
					break;
				}

				if (cancelled) break;

				const items = Array.isArray(res?.patterns) ? res.patterns : [];
				let added = 0;

				items.forEach((item) => {
					if (!item || seen.has(item.ID)) return;
					seen.add(item.ID);
					added++;
					found.push({ ...item, __type: t });
					wanted.delete(item.ID);
				});

				// The catalog ends: a page with nothing new, or the server's total reached. Without a
				// total, a short page ends it (with one, a page can be short because the plugin's PHP
				// left an unsafe template out).
				const total = parseInt(res?.count);
				const ended = Number.isFinite(total) ? pageNumber * PER_PAGE >= total : items.length < PER_PAGE;

				if (!added || ended) break;
			}

			if (!typeFailed && !cancelled) {
				wanted.forEach((id) => notFound.current.add(`${t}-${id}`));
			}

			return found;
		};

		Promise.all(types.map(fetchType)).then((lists) => {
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

	const retry = () => {
		notFound.current.clear();
		setAttempt((n) => n + 1);
	};

	return { favTemplates, isLoading, error, retry };
};
export default useFavoriteTemplates;
