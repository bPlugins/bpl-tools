/**
	* OurPlugins Component
	*
	* @props slug (required): current plugin slug, excluded from the list (String)
	* @props slugs (optional): only these slugs from the bundled list, see ./data.js (Array)
	* @props adminUrl (optional): admin_url() from dashboardInfo; base of the WordPress screens the cards link to (String)
	* @props installedPlugins (optional): which of the listed plugins are installed, if the plugin knows it (Object|Array)
	*	{ 'pdf-poster': 'active', 'b-slider': 'inactive' } (slug → 'active' or 'network-active', anything else = installed),
	*	or a list like [{ plugin: 'pdf-poster/pdf-poster.php', status: 'active' }]. Without it the list comes from
	*	this site's own WordPress (the core store's getPlugins(), GET /wp/v2/plugins, read-only). When that can't
	*	be read, every card says "View & Install".
	*
	* The list, its stats and icons are bundled (./data.js, ./icons), so the page requests nothing
	* from WordPress.org or any other server.
	*/

import { useMemo, useState } from 'react';
import { withSelect } from '@wordpress/data';
import { __, _n, sprintf } from '@wordpress/i18n';
import { createInterpolateElement } from '@wordpress/element';

import Button from '../../Components/Button/Button';
import { PLUGINS } from './data';
import './style.scss';

const formatCount = (num) => {
	if (num === undefined || num === null) return '0';
	const abs = Math.abs(num);
	if (abs >= 1e9) return (num / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
	if (abs >= 1e6) return (num / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
	if (abs >= 1e3) return (num / 1e3).toFixed(1).replace(/\.0$/, '') + 'k';
	return String(num);
};

const StarRow = ({ rating = 0 }) => {
	const stars = Math.round(rating / 20);
	return <span className='ourPlugStars' aria-label={sprintf(
		/* translators: %s: Plugin rating, e.g. 4.5. */
		__('%s out of 5'),
		(rating / 20).toFixed(1)
	)}>
		{[1, 2, 3, 4, 5].map((i) => (
			<svg key={i} viewBox='0 0 24 24' width={13} height={13} fill={i <= stars ? '#fbbf24' : '#e5e7eb'}>
				<path d='M12 2l2.39 6.95L22 9.27l-5.45 4.73L18.18 22 12 17.77 5.82 22l1.63-7.99L2 9.27l7.61-.32L12 2z' />
			</svg>
		))}
	</span>;
};

// Only an http(s) URL or a root-relative path ('/wp-admin/'), never javascript:, data:, '//host' or
// '/\host' (the browser reads \ as /). No backslash at all: an address WordPress prints has none.
const isSafeBase = (url) => 'string' === typeof url && /^(https?:\/\/[^\s\\]+|\/(?![/\\])[^\s\\]*)$/i.test(url.trim());

/**
 * The wp-admin URL, ending with '/': the adminUrl prop (admin_url()), else derived from window.ajaxurl,
 * which WordPress prints on every admin screen. '' (links relative to the current screen) if neither is usable.
 *
 * @param {string} [adminUrl]
 * @return {string}
 */
const getAdminBase = (adminUrl) => {
	const ajaxUrl = 'undefined' !== typeof window && 'string' === typeof window.ajaxurl ? window.ajaxurl.replace(/admin-ajax\.php.*$/, '') : '';
	const base = [adminUrl, ajaxUrl].find(isSafeBase);
	if (!base) return '';
	const trimmed = base.trim();
	return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
};

/**
 * WordPress's own screens for a plugin. The card only links to them: WordPress installs and activates
 * the plugin when the user asks it to there, so this component never installs or activates anything.
 */
const getPluginLink = (slug, status, base = '') => 'installed' === status ?
	`${base}plugins.php?plugin_status=inactive` :
	`${base}plugin-install.php?tab=plugin-information&plugin=${encodeURIComponent(slug)}`;

/**
 * A plugin's status from installedPlugins: 'activated', 'installed' or 'notfound'.
 * The folder name must match exactly: 'pdf-poster' must not match 'pdf-poster-pro/…'.
 *
 * @param {Object|Array} installedPlugins
 * @param {string}       slug
 * @return {string}
 */
const getStatus = (installedPlugins, slug) => {
	let status;

	if (Array.isArray(installedPlugins)) {
		const installed = installedPlugins.find((i) => 'string' === typeof i?.plugin && i.plugin.split('/')[0] === slug);
		status = installed ? (installed.status || 'inactive') : undefined;
	} else if (installedPlugins && 'object' === typeof installedPlugins && Object.prototype.hasOwnProperty.call(installedPlugins, slug)) {
		status = installedPlugins[slug];
	}

	if (!status) return 'notfound';

	// 'network-active': active on every site of a multisite network
	return ['active', 'network-active'].includes(status) ? 'activated' : 'installed';
};

/**
 * Single plugin card.
 *
 * @param {object} props
 * @param {object} props.plugin	- One entry of PLUGINS (./data.js)
 * @param {string} props.status	- 'notfound' | 'installed' | 'activated'
 * @param {string} props.adminBase	- wp-admin URL ending with '/', see getAdminBase()
 */
const PluginCard = ({ plugin, status, adminBase }) => {
	const { name, slug, icon, description } = plugin;

	const label = (() => {
		switch (status) {
			case 'activated': return __('Active');
			case 'installed': return __('Activate in Plugins');
			default: return __('View & Install');
		}
	})();

	const isDone = status === 'activated';

	return <article className='ourPlugCard'>
		<div className='ourPlugCardTop'>
			<img className='ourPlugIcon' src={icon} alt='' />

			<div className='ourPlugCardId'>
				<h3>{name}</h3>
				{undefined !== plugin.activeInstalls && <span className='ourPlugInstalls'>
					<svg viewBox='0 0 24 24' width={13} height={13} fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' strokeLinejoin='round'>
						<path d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' />
						<circle cx='9' cy='7' r='4' />
						<path d='M23 21v-2a4 4 0 0 0-3-3.87' />
						<path d='M16 3.13a4 4 0 0 1 0 7.75' />
					</svg>
					{sprintf(
						/* translators: %s: Number of active installations, e.g. 20k. */
						__('%s+ active installs'),
						formatCount(plugin.activeInstalls)
					)}
				</span>}
			</div>

			{isDone && <span className='ourPlugActive'>
				<svg viewBox='0 0 24 24' width={12} height={12} fill='none' stroke='currentColor' strokeWidth={3} strokeLinecap='round' strokeLinejoin='round'>
					<polyline points='20 6 9 17 4 12' />
				</svg>
				{__('Active')}
			</span>}
		</div>

		<p className='ourPlugDesc'>{description}</p>

		{undefined !== plugin.rating && <div className='ourPlugStats'>
			<span className='ourPlugStat'>
				<StarRow rating={plugin.rating} />
				<strong>{((plugin.rating || 0) / 20).toFixed(1)}</strong>
			</span>
		</div>}

		{isDone ?
			<Button className={`ourPlugCta status-${status}`} disabled={true}>{label}</Button> :
			<Button className={`ourPlugCta status-${status}`} href={getPluginLink(slug, status, adminBase)}>{label}</Button>}
	</article>;
};

/**
 * Displays other bPlugins products (bundled in ./data.js) with search and sort. Each card links to WordPress's own
 * install or Plugins screen.
 *
 * @param {string}		props.slug				- Current plugin slug — excluded from the list
 * @param {string[]}	[props.slugs]			- Only these slugs from the bundled list
 * @param {string}		[props.adminUrl]		- admin_url(); defaults to the wp-admin URL in window.ajaxurl
 * @param {Object|Array}	[props.installedPlugins]	- Which plugins are installed; read from the core store when not passed, see the top of this file
 */
const OurPlugins = ({ slug, slugs, adminUrl, installedPlugins }) => {
	const adminBase = useMemo(() => getAdminBase(adminUrl), [adminUrl]);
	const [search, setSearch] = useState('');
	const [sort, setSort] = useState('popular');

	const plugins = useMemo(() => PLUGINS.filter((p) => p.slug !== slug && (!slugs?.length || slugs.includes(p.slug))), [slug, JSON.stringify(slugs)]);

	const filteredSorted = useMemo(() => {
		const q = search.trim().toLowerCase();
		let list = plugins.filter((p) => !q || p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
		if (sort === 'popular') list.sort((a, b) => (b.activeInstalls || 0) - (a.activeInstalls || 0));
		if (sort === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
		if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
		return list;
	}, [plugins, search, sort]);

	return <div className='bPlDashboardOurPlugins'>
		<header className='ourPlugHero'>
			<span className='ourPlugEyebrow'>{__('Made by bPlugins')}</span>
			<h1>{__('Discover more plugins from our team')}</h1>
			<p>{__("Hand-crafted WordPress plugins built with the same care and quality. Each one opens on WordPress's own install screen.")}</p>
		</header>

		<div className='ourPlugToolbar'>
			<div className='ourPlugSearch'>
				<svg viewBox='0 0 24 24' width={18} height={18} fill='none' stroke='currentColor' strokeWidth={2} strokeLinecap='round' strokeLinejoin='round'>
					<circle cx='11' cy='11' r='7' />
					<line x1='21' y1='21' x2='16.65' y2='16.65' />
				</svg>
				<input
					type='text'
					placeholder={__('Search plugins…')}
					value={search}
					onChange={(e) => setSearch(e.target.value)}
				/>
				{search && <button onClick={() => setSearch('')} aria-label={__('Clear search')}>×</button>}
			</div>

			<div className='ourPlugSortLabel'>{__('Sort by')}</div>

			<div className='ourPlugSort' role='tablist'>
				{[
					{ key: 'popular', label: __('Popular') },
					{ key: 'rating', label: __('Top Rated') },
					{ key: 'name', label: __('A–Z') }
				].map((opt) => (
					<button
						key={opt.key}
						type='button'
						role='tab'
						aria-selected={sort === opt.key}
						className={sort === opt.key ? 'isActive' : ''}
						onClick={() => setSort(opt.key)}
					>
						{opt.label}
					</button>
				))}
			</div>
		</div>

		<p className='ourPlugCount'>
			{createInterpolateElement(
				search
					? sprintf(
						/* translators: %d: Number of plugins. <search /> is replaced with the search term. */
						_n('<strong>%d</strong> plugin matching "<search />"', '<strong>%d</strong> plugins matching "<search />"', filteredSorted.length),
						filteredSorted.length
					)
					: sprintf(
						/* translators: %d: Number of plugins. */
						_n('<strong>%d</strong> plugin', '<strong>%d</strong> plugins', filteredSorted.length),
						filteredSorted.length
					),
				{ strong: <strong />, search: <>{search}</> }
			)}
		</p>

		{filteredSorted.length === 0
			? <div className='ourPlugEmpty'>
				<svg viewBox='0 0 24 24' width={36} height={36} fill='none' stroke='currentColor' strokeWidth={1.6} strokeLinecap='round' strokeLinejoin='round'>
					<circle cx='11' cy='11' r='7' />
					<line x1='21' y1='21' x2='16.65' y2='16.65' />
				</svg>
				<h3>{__('No plugins match')}</h3>
				<p>{__('Try a different keyword.')}</p>
			</div>
			: <div className='ourPlugGrid'>
				{filteredSorted.map((plugin) => <PluginCard key={plugin.slug} plugin={plugin} status={getStatus(installedPlugins, plugin.slug)} adminBase={adminBase} />)}
			</div>
		}
	</div>;
};

export default withSelect((select, { installedPlugins }) => {
	// The plugin passed the list: nothing is requested, and no key is returned that would replace the prop
	if (undefined !== installedPlugins && null !== installedPlugins) return {};

	// Read only. The core store may not be registered on this screen, and a user without the
	// activate_plugins capability gets an error from WordPress: then no plugin counts as installed.
	// core-data creates getPlugins when it runs, so a search of its source doesn't find it.
	const { getPlugins } = select('core') || {};
	return {
		installedPlugins: getPlugins?.({ per_page: -1 })
	};
})(OurPlugins);