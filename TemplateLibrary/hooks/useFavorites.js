import { useState, useEffect, useRef } from 'react';
import { __ } from '@wordpress/i18n';

/**
 * Favorite template IDs, saved per user (user meta) through
 * the `{prefix}_template_favorites` AJAX endpoint. The request carries `_wpnonce` and, to save,
 * `favorites` (a JSON string). The prefix only names the action: it is not posted, so the PHP
 * handler writes its own option or meta name out.
 *
 * Shape: { patterns: [...ids], pages: [...ids] }
 */
const useFavorites = (nonce, prefix, enabled) => {
	const [favorites, setFavorites] = useState({ patterns: [], pages: [] });
	// 'idle' → 'loading' → 'loaded' or 'error'
	const [status, setStatus] = useState('idle');
	const [attempt, setAttempt] = useState(0);

	// The list the next save starts from: the plugin's PHP replaces the stored list with the one it is
	// sent, so a save must always carry every favorite, and quick clicks must build on each other.
	const latest = useRef(favorites);
	// Saves go out one after another, so an older list can't arrive last and win.
	const queue = useRef(Promise.resolve());

	const ajaxAction = `${prefix}_template_favorites`;

	useEffect(() => {
		if (!enabled || !nonce || !prefix || 'loaded' === status) return undefined;

		// Without wp-util there is nothing to load with: the normal error, not a crash
		if (!window.wp?.ajax) {
			setStatus('error');
			return undefined;
		}

		let cancelled = false;
		setStatus('loading');

		wp.ajax
			.post(ajaxAction, { _wpnonce: nonce })
			.done((res) => {
				if (cancelled) return;
				const loaded = { patterns: res?.patterns || [], pages: res?.pages || [] };
				latest.current = loaded;
				setFavorites(loaded);
				setStatus('loaded');
			})
			.fail(() => {
				if (!cancelled) setStatus('error');
			});

		return () => { cancelled = true; };
	}, [enabled, nonce, prefix, attempt]);

	// Until the saved favorites are known, a click would save a list without them, so it does nothing.
	const toggleFavorite = (type, id) => {
		if ('loaded' !== status) return;

		const current = latest.current;
		const list = current[type] || [];
		const next = {
			...current,
			[type]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
		};

		latest.current = next;
		setFavorites(next);

		queue.current = queue.current.then(() => new Promise((resolve) => {
			wp.ajax
				.post(ajaxAction, { _wpnonce: nonce, favorites: JSON.stringify(latest.current) })
				// eslint-disable-next-line no-console
				.fail((err) => console.error(err))
				.always(resolve);
		}));
	};

	const retryFavorites = () => setAttempt((n) => n + 1);

	return {
		favorites,
		toggleFavorite,
		favoritesReady: 'loaded' === status,
		favoritesError: 'error' === status ? __('Your favorites could not be loaded. Please try again.') : '',
		retryFavorites
	};
};
export default useFavorites;
