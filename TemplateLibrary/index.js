import { useState, useEffect, useMemo } from 'react';
import { __ } from '@wordpress/i18n';

import './style.scss';
import Modal from './Components/Modal';
import Portal from './Components/Portal';
import useTemplatesMain from './hooks/useTemplatesMain';
import useTemplates from './hooks/useTemplates';
import useAccessCounts from './hooks/useAccessCounts';
import useFavorites from './hooks/useFavorites';
import useFavoriteTemplates from './hooks/useFavoriteTemplates';

/**
 * TemplateLibrary — Generic template library modal system for block plugins.
 *
 * Spread both `buttonConfig` and `ajaxConfig` as props:
 *	<TemplateLibrary {...buttonConfig} {...ajaxConfig} />
 *
 * @param {object}		props
 * @param {string}		props.prefix				- Plugin prefix — names the favorites AJAX action ({prefix}_template_favorites)
 * @param {ReactNode}	props.logo					- Logo to display in sevaral areas
 * @param {string}		props.buttonLabel			- Button text label
 * @param {string}		props.modalTitle			- Modal header title (e.g. "Templates Library")
 * @param {string}		props.nonce					- WordPress nonce for AJAX
 * @param {Function}		props.canImport				- (template) => boolean: whether the template can be imported. Default: the plugin's PHP sent its content (original_content). Otherwise its button links to pricingUrl
 * @param {object|false}	props.consent				- Connection to the template server: { granted, canGrant, ajaxAction, host, termsUrl, privacyUrl, tracking }. Nothing is requested until `granted` is true or an administrator connects on the Connect screen. `tracking: false` hides the "Templates you import or favorite" row of the Connect screen, for a plugin that never reports them. `ajaxAction` receives { _wpnonce, allow: '1'|'0' } and answers { granted }. A missing prop means "not connected": the Connect screen shows and nothing is requested. Only `consent={false}` loads without asking, which a WordPress.org plugin must never pass (Plugin Directory guideline 7)
 * @param {object}		props.textDomain			- i18n text domain
 * @param {string}		props.ajaxActionMain		- AJAX action for categories (default: 'prefix_templates_main')
 * @param {string}		props.ajaxActionTemplates	- AJAX action for templates (default: 'prefix_templates')
 * @param {string}		props.ajaxActionImport		- AJAX action for import (default: 'prefix_template_import')
 * @param {string}		props.ajaxActionCounts		- AJAX action for counts (default: 'prefix_template_counts')
 * @param {boolean}		props.sendContent			- Whether the import request carries the template's markup (default: true). Set false when the plugin's PHP only reports the import: it then answers without markup and the copy in the browser is inserted
 * @param {string}		props.pricingUrl			- URL for "Get Access" button
 * @param {string}		props.importButtonLabel		- Button text for import (default: 'Import')
 * @param {array}		props.types			- Array of tab names to display (default: ['patterns', 'pages'])
 */
const TemplateLibrary = ({
	prefix = 'prefix',
	logo,
	buttonLabel,
	modalTitle = __('Templates Library'),
	nonce,
	canImport,
	consent,
	ajaxActionMain = 'prefix_templates_main',
	ajaxActionTemplates = 'prefix_templates',
	ajaxActionImport = 'prefix_template_import',
	ajaxActionCounts = 'prefix_template_counts',
	sendContent = true,
	pricingUrl = 'https://bplugins.com/pricing/',
	types = ['patterns', 'pages'],
	perPage = 9
}) => {
	const [show, setShow] = useState(false);
	const [type, setType] = useState('patterns');
	const [category, setCategory] = useState('all');
	const [access, setAccess] = useState('all');
	const [pageNumber, setPageNumber] = useState(1);
	const [search, setSearch] = useState('');
	const [templates, setTemplates] = useState([]);

	// Nothing is fetched until the site is connected to the template server. A missing `consent`
	// is "not connected" (the Connect screen, no request); only `consent={false}` loads without asking.
	const askConsent = false !== consent;
	const consentSettings = askConsent ? (consent && 'object' === typeof consent ? consent : {}) : null;

	const [granted, setGranted] = useState(!askConsent || !!consentSettings.granted);
	const [consentBusy, setConsentBusy] = useState(false);
	const [consentError, setConsentError] = useState('');

	const active = show && granted;

	const isFavorites = 'favorites' === type;

	const effectiveCategory = 'all' !== category ? category : ('pro' === access ? 'pro' : 'all');

	const { main, isLoading: mainLoading, error: mainError, retry: retryMain } = useTemplatesMain(nonce, type, ajaxActionMain, active);
	const { templates: fTemplates, totalCount, refetchTemplates, retry: retryList, isLoading: templatesLoading, error: listError } = useTemplates(nonce, type, effectiveCategory, pageNumber, search, ajaxActionTemplates, perPage, active && !isFavorites);

	const accessCounts = useAccessCounts(nonce, type, active && !isFavorites, ajaxActionCounts);

	const { favorites, toggleFavorite, favoritesReady, favoritesError, retryFavorites } = useFavorites(nonce, prefix, active);
	const { favTemplates, isLoading: favLoading, error: favError, retry: retryFavTemplates } = useFavoriteTemplates(nonce, ajaxActionTemplates, favorites, active && isFavorites);

	// Connects or disconnects the library. The plugin's PHP stores the choice and answers { granted }.
	const onConsent = (allow) => {
		if (!consentSettings?.ajaxAction || consentBusy) return;

		// Without the wp-util script there is no wp.ajax: say so, and leave the button usable
		if (!window.wp?.ajax) {
			setConsentError(__('Could not save your choice. Please try again.'));
			return;
		}

		setConsentBusy(true);
		setConsentError('');

		wp.ajax
			.post(consentSettings.ajaxAction, { _wpnonce: nonce, allow: allow ? '1' : '0' })
			.done((res) => {
				setConsentBusy(false);
				setGranted(!!res?.granted);

				if (!res?.granted) {
					setTemplates([]);
					setPageNumber(1);
				}
			})
			.fail((err) => {
				setConsentBusy(false);
				setConsentError('string' === typeof err && err ? err : __('Could not save your choice. Please try again.'));
			});
	};

	// Favorites tab is filtered client-side (category & search); the access
	// filter is applied in the Templates component like everywhere else.
	const favVisible = useMemo(() => favTemplates.filter((item) => {
		if ('all' !== category && 'pro' !== category && !(item.category || []).includes(category)) return false;

		if (search) {
			const q = search.toLowerCase();
			const matches = (item.title || '').toLowerCase().includes(q)
				|| (item.category || []).some((c) => c.toLowerCase().includes(q))
				|| (item.keywords || []).some((k) => k.toLowerCase().includes(q));
			if (!matches) return false;
		}

		return true;
	}), [favTemplates, category, search]);

	// Sidebar counts for the favorites tab, computed from the favorite items.
	const favCounts = useMemo(() => {
		const counts = { all: 0, free: 0, pro: 0, categories: {} };

		favTemplates.forEach((item) => {
			const cats = item.category || [];
			const inProCategory = cats.includes('pro');

			counts.all++;
			counts[inProCategory ? 'pro' : 'free']++;

			cats.forEach((cat) => {
				if ('free' === cat || 'pro' === cat) return;
				counts.categories[cat] = counts.categories[cat] || { total: 0, free: 0, pro: 0 };
				counts.categories[cat].total++;
				counts.categories[cat][inProCategory ? 'pro' : 'free']++;
			});
		});

		return counts;
	}, [favTemplates]);

	// Category list for the favorites sidebar, derived from the favorite items
	// (so it isn't polluted with categories that have no favorites). Labels are
	// reused from the real taxonomy when available, else fall back to the slug.
	const favMain = useMemo(() => {
		const labelOf = {};
		['patterns-category', 'pages-category'].forEach((key) => {
			(main?.[key] || []).forEach((c) => { labelOf[c.name] = c.label; });
		});

		return {
			'patterns-category': Object.keys(favCounts.categories).map((name) => ({
				name,
				label: labelOf[name] || name,
				count: favCounts.categories[name].total
			}))
		};
	}, [favCounts, main]);

	// useTemplates fetches on open by itself; closing resets the filters.
	useEffect(() => {
		if (!show) {
			// Reset all filter state when the modal closes so the next open is clean
			setTemplates([]);
			setPageNumber(1);
			setType(types[0] || 'patterns');
			setCategory('all');
			setAccess('all');
			setSearch('');
			setConsentError('');
		}
	}, [show]);

	useEffect(() => {
		if (pageNumber === 1) {
			setTemplates(fTemplates);
		} else if (fTemplates.length > 0) {
			setTemplates(prev => [...prev, ...fTemplates]);
		}
	}, [fTemplates]);

	return <>
		<button className='bPlTemplatesButton' onClick={() => setShow(true)}>
			{logo}
			{buttonLabel}
		</button>

		<Portal show={show}>
			<Modal {...{
				canImport,
				consent: consentSettings,
				granted,
				onConsent,
				consentBusy,
				consentError,
				logo,
				show,
				setShow,
				main: isFavorites ? favMain : main,
				mainLoading: isFavorites ? false : mainLoading,
				templates: isFavorites ? favVisible : templates,
				setTemplates,
				totalCount,
				// Favorites are loading until the saved favorites have loaded too (not "No Templates Found!!")
				templatesLoading: isFavorites ? (favLoading || (!favoritesReady && !favoritesError)) : templatesLoading,
				templatesError: isFavorites ? (favoritesError || favError) : listError,
				// "Try again" asks for what failed: the saved favorites, the favorite templates, or the
				// list (the same page, for Load More).
				retryTemplates: isFavorites ? (favoritesError ? retryFavorites : retryFavTemplates) : retryList,
				// The categories failing leaves the list and Load More alone: the sidebar says so.
				mainError: isFavorites ? '' : mainError,
				retryMain,
				types,
				type,
				refetchTemplates,
				setType,
				category,
				setCategory,
				access,
				setAccess,
				accessCounts: isFavorites ? favCounts : accessCounts,
				pageNumber,
				setPageNumber,
				search,
				setSearch,
				nonce,
				modalTitle,
				ajaxActionImport,
				sendContent,
				pricingUrl,
				perPage,
				favorites,
				toggleFavorite,
				favoritesReady,
				favoritesError,
				retryFavorites
			}} />
		</Portal>
	</>;
};
export default TemplateLibrary;