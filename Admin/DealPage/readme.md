# DealPage

A sale page for a plugin's admin area, shown under its own submenu while a sale runs. Rounded cards, a violet accent and a deep indigo hero.

Sections, top to bottom:

1. Plugin bar: logo, name, version, links to the dashboard and to support
2. Hero: label, title, description, live countdown, two buttons and the discount artwork (a bundled image for 45% and "up to 60%", else a 3D number drawn in CSS)
3. Three highlight cards
4. Best-value spotlight: what is included on the left, a price panel with a buy button on the right
5. Free vs Pro table: Pro-only features, with the features Free already has behind a button
6. Plan prices in one strip, with a billing-cycle switch
7. Footer line

When the end time has passed, the page shows a short "sale has ended" message instead.

Plan prices and the feature list are read live from `https://api.bplugins.com/wp-json/bpl/v1/products/{product_id}`. The sale price is the live price less `deal.discount`, rounded to cents. The buy buttons open the Freemius checkout with `deal.coupon` applied.

## Import

```js
import DealPage from 'bpl-tools/Admin/DealPage';
// or
import { DealPage } from 'bpl-tools/Admin';
```

The component brings its own wrapper (`.bPlDashboard.bPlDealPage`), so mount it directly in the page container. The entry's stylesheet must import `bpl-tools/Admin/style.scss`, as the dashboard does.

## Usage

```js
<DealPage
	name='My Plugin'
	version='1.0.0'
	media={{ logo: 'https://ps.w.org/my-plugin/assets/icon-256x256.png' }}
	freemius={{ product_id: 12345, plan_id: 67890, public_key: 'pk_...' }}
	deal={{
		endTime: 1796687999000,
		discount: 45,
		coupon: 'BFCM2026',
		licenses: [1, 3, null],
		featured: 'unlimited',
		spotlight: {
			licenses: null,
			cycle: 'lifetime',
			items: [{ title: 'Infinite Scroll', description: 'With a trigger offset and spinner' }]
		}
	}}
/>
```

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | Plugin name, without "Pro" |
| `version` | string | no | Shown next to the name |
| `media` | object | no | `{logo?}` plugin logo URL |
| `freemius` | object | yes | `{product_id, plan_id, public_key}` |
| `deal` | object | yes | Sale config, see below |

### deal

| Field | Type | Required | Description |
|---|---|---|---|
| `endTime` | number | yes | Last moment of the sale, as a millisecond timestamp. Drives the countdowns and the ended state |
| `discount` | number | yes | Percentage taken off every price. Also the number in the hero art |
| `upTo` | number | no | A bigger discount for lifetime plans, e.g. `60`. When it is above `discount`, the page reads "Up to 60%": the hero, the highlight cards, the menu art (`save-60.png`) and the lifetime prices use it, and yearly and monthly keep `discount`. Default `0` (off) |
| `coupon` | string | no | Coupon code. Shown in the hero art and on a highlight card, and passed to the checkout |
| `label` | string | no | Name of the sale. Default "Black Friday · Cyber Monday" |
| `licenses` | array | no | Which licence tiers to show, e.g. `[1, 3, null]` (`null` is unlimited). Default: all |
| `featured` | number \| `'unlimited'` | no | Licence tier to mark "Best Value" in the plan strip |
| `cycles` | string[] | no | Billing cycles to offer. Default `['monthly', 'annual', 'lifetime']` |
| `hero` | object | no | `{eyebrow?, title?, description?}` overrides for the hero text. The plugin name with "Pro" follows the title |
| `highlights` | array | no | The three cards under the hero, each `{title, meta, value, note, isLive?}`. Default: built from the discount, the coupon and the end date |
| `spotlight` | object | no | The best-value block, see below |
| `boldWords` | string[] | no | A comparison row whose feature name contains one of these words is set in bold. Default `['template']` |
| `artImage` | string | no | Image URL shown in the hero. Default: the bundled artwork for the headline percentage (`assets/save-45.png` for 45, `assets/save-60.png` for "up to 60"); for any other percentage the hero draws the number in CSS |
| `secondaryBtn` | object \| false | no | The hero's second button, `{ label, link }`. Default "Compare Plans", which scrolls to the comparison table. A `link` starting with `#` scrolls to that id on the page. A link on the same site (another admin page, or a relative address) opens in the same tab; a link to another site (a live demo, say) opens in a new tab. Either key can be left out to keep its default; `false` hides the button |
| `pricingUrl` | string | no | Fallback link when prices cannot be loaded, and on the ended state |
| `supportUrl` | string | no | "Get Support" in the top bar and "Ask our support team" in the footer |
| `dashboardUrl` | string | no | "Help & Demos" link in the top bar |
| `terms` | string | no | Small print at the bottom right |

### deal.spotlight

| Field | Type | Required | Description |
|---|---|---|---|
| `licenses` | number \| null | no | Licence tier to spotlight (`null` is unlimited). Default: the `featured` tier, else the largest visible one |
| `cycle` | string | no | Billing cycle to price it on. Default: lifetime, then annual, then monthly, whichever the plan has |
| `tag` | string | no | The yellow label above the list. Default "Best Value Deal" |
| `items` | array | no | What is included, each `{title, description?}`. Default: the first six Pro-only features from the product API |

## Colours

The accent and the other colours are CSS variables on `.bPlDealPage` (`--deal-accent`, `--deal-accent-dark`, `--deal-accent-soft`, `--deal-night`). Override them in the plugin's dashboard stylesheet to restyle the page.

## Add it to another plugin

This section is everything needed to add the page to a plugin, using only this folder. The examples use a made-up plugin, **My Plugin** (`my-plugin`); swap in your own values.

There are four pieces, all in the plugin, none in bpl-tools:

| File | What it holds |
|---|---|
| `includes/admin/Deal.php` | The sale facts (end date, discount, coupon), the submenu and the page container |
| `src/admin/utils/data.js` | `dealPageInfo()`: the plugin's text for the page |
| `src/admin/dashboard.js` | Mounts the page next to the dashboard |
| The plugin's existing Black Friday promotions | Pointed at the page and at the same sale facts |

### Before you start

The plugin needs the usual bpl-tools dashboard already:

- a `src/admin/dashboard.js` entry that reads JSON from a `<div data-info='...'>` and mounts a React app
- a `dashboardInfo()` in `src/admin/utils/data.js` that returns `media.logo` and `freemius: {product_id, plan_id, public_key}`
- a Freemius or freemius-lite function, such as `mpl_fs()`
- `src/admin/dashboard.scss` importing `bpl-tools/Admin/style.scss`

If it has those, nothing new is needed in webpack or `package.json`.

Collect these values first:

| Placeholder | Meaning | My Plugin |
|---|---|---|
| `{Namespace}` | The plugin's PHP namespace for admin classes | `MPL\Admin` |
| `{prefix}` | Short prefix used in element ids | `mpl` |
| `{fs}` | The Freemius function | `mpl_fs` |
| `{VERSION}` | The version constant | `MPL_VERSION` |
| `{DIR_PATH}` | The plugin-folder path constant | `MPL_DIR_PATH` |
| `{text-domain}` | The text domain | `my-plugin` |
| `{Plugin Name}` | The plugin's name, without "Pro" | `My Plugin` |
| `{parent}` | Slug of the plugin's admin menu, the first argument its other `add_submenu_page()` calls use | `my-plugin` (a top-level menu), or e.g. `edit.php?post_type=mpl` (a post-type menu) |
| `{slug}-deal` | Slug of the new page | `my-plugin-deal` |
| `{dashboard}` | Address of the plugin's dashboard, relative to `wp-admin/` | `admin.php?page=my-plugin#/welcome` |

**The page slug decides whether the page works.** The plugin loads its dashboard script only on pages whose hook matches a check in its `admin_enqueue_scripts` callback, usually `strpos( $hook, '<some text>' )`. Find that text and make sure the page slug contains it, or the page will stay blank. The text is not always the full plugin slug: a plugin may check for a shorter part of it. Test that the page loads.

### 1. PHP: the Deal class

Create `includes/admin/Deal.php`. Every fact about the sale lives here, so the submenu, the page, the banners and the plugins-page link all start and end together.

```php
<?php
namespace {Namespace};

if ( ! defined( 'ABSPATH' ) ) {
	exit; }

/**
 * Deal class
 * Holds the current sale and adds its page under the plugin menu while the sale runs.
 *
 * @package {Namespace}
 */
class Deal {
	/**
	 * Admin page slug. Must contain the text the plugin's admin_enqueue_scripts check looks for.
	 */
	const SLUG = '{slug}-deal';

	/**
	 * Parent menu of the sale page.
	 */
	const PARENT = '{parent}';

	/**
	 * Last second of the sale.
	 */
	const END = '2026-12-07 23:59:59 UTC';

	/**
	 * Discount percentage.
	 */
	const DISCOUNT = 45;

	/**
	 * Bigger discount for lifetime plans, for the "up to" version of the sale; 0 turns it off.
	 * Set it to 60 and the sale reads "Up to 60%": lifetime plans get 60% off, yearly and monthly keep DISCOUNT.
	 */
	const UP_TO = 0;

	/**
	 * Coupon passed to the checkout.
	 */
	const COUPON = 'BFCM2026';

	/**
	 * Constructor.
	 * Registers the menu after the plugin's other submenus.
	 */
	public function __construct() {
		add_action( 'admin_menu', [ $this, 'adminMenu' ], 20 );
	}

	/**
	 * Unix timestamp of the end of the sale.
	 *
	 * @return int
	 */
	public static function endTime() {
		return (int) strtotime( self::END );
	}

	/**
	 * Whether the sale should be shown: it has not ended and the site is not on Pro.
	 *
	 * @return bool
	 */
	public static function isActive() {
		if ( time() > self::endTime() ) {
			return false;
		}

		return ! ( function_exists( '{fs}' ) && {fs}()->can_use_premium_code() );
	}

	/**
	 * Whether the "up to" version of the sale is on.
	 *
	 * @return bool
	 */
	public static function isUpTo() {
		return self::UP_TO > self::DISCOUNT;
	}

	/**
	 * The discount as it reads inside a sentence: "45%" or "up to 60%".
	 *
	 * @return string
	 */
	public static function offText() {
		return self::isUpTo()
			/* translators: %d: Lifetime discount percentage. */
			? sprintf( __( 'up to %d%%', '{text-domain}' ), self::UP_TO )
			/* translators: %d: Discount percentage. */
			: sprintf( __( '%d%%', '{text-domain}' ), self::DISCOUNT );
	}

	/**
	 * Address of the sale page in the admin area.
	 * A top-level menu gives admin.php?page=..., a .php parent gives e.g. edit.php?post_type=...&page=...
	 *
	 * @return string
	 */
	public static function url() {
		$base = false === strpos( self::PARENT, '.php' ) ? 'admin.php' : self::PARENT;

		return add_query_arg( 'page', self::SLUG, admin_url( $base ) );
	}

	/**
	 * Adds the sale submenu page.
	 *
	 * @return void
	 */
	public function adminMenu() {
		if ( ! self::isActive() ) {
			return;
		}

		$badge = self::isUpTo()
			/* translators: %d: Lifetime discount percentage. */
			? sprintf( __( 'UP TO %d%%', '{text-domain}' ), self::UP_TO )
			/* translators: %d: Discount percentage. */
			: sprintf( __( '%d%% OFF', '{text-domain}' ), self::DISCOUNT );

		add_submenu_page(
			self::PARENT,
			__( 'Black Friday Deal', '{text-domain}' ),
			esc_html__( 'Black Friday', '{text-domain}' ) . ' <span style="display:inline-block;margin-left:2px;padding:0 5px;border-radius:9px;background:#7047eb;color:#fff;font-size:9px;font-weight:700;line-height:17px;vertical-align:1px;">' . esc_html( $badge ) . '</span>',
			'manage_options',
			self::SLUG,
			[ $this, 'renderPage' ]
		);
	}

	/**
	 * Renders the container for the sale page React app.
	 *
	 * @return void
	 */
	public function renderPage() {
		$info = [
			'version'		=> {VERSION},
			'endTime'		=> self::endTime() * 1000,
			'discount'		=> self::DISCOUNT,
			'upTo'			=> self::isUpTo() ? self::UP_TO : 0,
			'coupon'		=> self::COUPON,
			'dashboardUrl'	=> admin_url( '{dashboard}' ),
		];
		?>
		<div id='{prefix}Deal' data-info='<?php echo esc_attr( wp_json_encode( $info ) ); ?>'></div>
		<?php
	}
}
new Deal();
```

Load it from the plugin's main file, next to its other admin files:

```php
require_once {DIR_PATH} . 'includes/admin/Deal.php';
```

If the plugin's admin menu is unusual and `url()` builds the wrong address, open the page from the menu, copy its address, and return that from `url()` instead.

### 2. JS: the page data

Add `dealPageInfo()` to `src/admin/utils/data.js`. It turns the values from PHP into the component's props and adds the plugin's own text. It reuses `dashboardInfo()` for the logo and the Freemius ids, so nothing is typed twice.

```js
import { __, sprintf } from '@wordpress/i18n';

// Sale page (the "Black Friday" submenu). Dates, discount and coupon come from PHP ({Namespace}\Deal).
export const dealPageInfo = (info) => {
	const { version, endTime = 0, discount = 0, upTo = 0, coupon = '', dashboardUrl = '' } = info;
	const { media, freemius } = dashboardInfo({ version });
	const utm = 'utm_source=admin&utm_medium=deal-page&utm_campaign=bfcm2026';

	const endDate = new Date(endTime).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

	return {
		name: '{Plugin Name}',
		version,
		media,
		freemius,
		deal: {
			endTime,
			discount,
			upTo,
			coupon,
			label: __('Black Friday · Cyber Monday', '{text-domain}'),
			licenses: [1, 3, null],
			featured: 'unlimited',
			hero: {
				description: __('You are on the free version. Upgrade at our lowest price of the year and unlock ...', '{text-domain}')
			},
			spotlight: {
				licenses: 1,
				cycle: 'lifetime',
				items: [
					{ title: __('...', '{text-domain}'), description: __('...', '{text-domain}') }
					// Six items reads best. Take them from the plugin's pricing page on bplugins.com.
				]
			},
			// Optional: swap the hero's "Compare Plans" button for a demo link. Leave it out to keep "Compare Plans".
			// secondaryBtn: { label: __('View Live Demo', '{text-domain}'), link: `https://bplugins.com/products/{slug}/#demos` },
			pricingUrl: `https://bplugins.com/products/{slug}/pricing/?${utm}`,
			supportUrl: 'https://bplugins.com/support/',
			dashboardUrl,
			terms: sprintf(
				/* translators: %s: Last day of the sale. */
				__('Sale ends %s. Prices are in USD.', '{text-domain}'),
				endDate
			)
		}
	};
};
```

Notes:

- `dashboardInfo({ version })` must return `media` and `freemius` from the version alone. If the plugin's `dashboardInfo()` needs more to build those, pass the extra values through `info`.
- `licenses` lists the licence tiers to show; `null` is unlimited. Use the same list as the plugin's Pricing page if it has one.
- Drop `spotlight.items` to fall back to the first six Pro-only features from the product API. Drop `spotlight` altogether to spotlight the `featured` tier on its longest billing cycle.
- The page text uses the `bpl-tools` strings for everything except what `dealPageInfo()` passes in, so the plugin's i18n step must include bpl-tools, as it already does for the dashboard.

### 3. JS: mount the page

In `src/admin/dashboard.js`, mount the page into `#{prefix}Deal` the same way the dashboard is mounted into its own container. A small helper lets both share the JSON parsing:

```js
import { createRoot } from 'react-dom/client';

import DealPage from '../../../bpl-tools/Admin/DealPage';

import './dashboard.scss';
import App from './Components/App';
import { dashboardInfo, dealPageInfo } from './utils/data';

// Reads the JSON printed on the container, renders into it, then removes the attribute
const mount = (id, render) => {
	const el = document.getElementById(id);

	// Freemius opt-in/licence screens render on these pages in place of the container
	if (!el) {
		return;
	}

	let info = {};
	try {
		const raw = el.dataset.info;
		if (raw && raw !== 'undefined' && raw !== '') {
			info = JSON.parse(raw);
		}
	} catch (e) {
		// eslint-disable-next-line no-console
		console.warn('{Plugin Name}: Invalid data JSON', e);
	}

	createRoot(el).render(render(info));

	el.removeAttribute('data-info');
};

document.addEventListener('DOMContentLoaded', () => {
	mount('{prefix}Dashboard', info => <App {...dashboardInfo(info)} />);

	// The sale page, shown under its own submenu while a sale runs
	mount('{prefix}Deal', info => <DealPage {...dealPageInfo(info)} />);
});
```

Keep the plugin's existing dashboard container id in the first `mount()`. The page's stylesheet and its hero images (`assets/save-45.png`, `assets/save-60.png`) come in with the component; webpack copies the images to the plugin's `build/images/`.

### 4. Point the existing promotions at the page

Every Black Friday promotion the plugin already shows should read the sale facts from `Deal` and open the page in the same tab. To find them, search the plugin for the old end date, `45%`, `bfcm` and `BFCM`.

- **Plugins-page link** (in the plugin's `plugin_action_links` filter):

	```php
	if ( \{Namespace}\Deal::isActive() ) {
		$links['bfcm-deal'] = sprintf(
			'<a href="%s" style="%s">%s</a>',
			esc_url( \{Namespace}\Deal::url() ),
			'color: #dc2626; font-weight: 700;',
			sprintf(
				/* translators: %s: The discount, e.g. "45%" or "up to 60%". */
				__( 'Get Pro Now and Save %s in this BFCM!', '{text-domain}' ),
				\{Namespace}\Deal::offText()
			)
		);
	}
	```

- **PHP notices** (for example a banner on one of the plugin's admin screens): replace any hard-coded end date and Pro check with `if ( ! Deal::isActive() ) { return; }`, set the button's `href` to `Deal::url()` without `target="_blank"`, and replace "45%" in the text with `Deal::offText()`, e.g. `sprintf( __( 'Save %s', '{text-domain}' ), Deal::offText() )`.

- **The dashboard's `BFCMBanner`** (`bpl-tools/Admin/BFCMBanner`): add the sale facts to the dashboard's own `data-info` array in PHP:

	```php
	'dealEndTime'	=> \{Namespace}\Deal::endTime() * 1000,
	'dealUrl'		=> \{Namespace}\Deal::url(),
	'dealOffText'	=> \{Namespace}\Deal::offText(),
	```

	then read `dealEndTime`, `dealUrl` and `dealOffText` in `dashboardInfo()` and override the banner config with them:

	```js
	bfcmBanner: {
		...bfcmBannerInfo,
		...(dealEndTime ? { endDate: new Date(dealEndTime).toISOString() } : {}),
		...(dealUrl ? { ctaUrl: dealUrl, ctaNewTab: false } : {}),
		...(dealOffText ? {
			badgeText: sprintf(__('Save %s', '{text-domain}'), dealOffText),
			description: sprintf(__('Get %s off on {Plugin Name} Pro this Black Friday!<br />...', '{text-domain}'), dealOffText)
		} : {})
	},
	```

	`ctaNewTab: false` keeps the button in the same tab, since the page is inside the admin. The banner's own default is a new tab.

### 5. Build and test

1. `npm run build`, then lint (`npx eslint src/admin`).
2. Regenerate translations. The new strings are in both PHP and JS.
3. Test on a site where the plugin has **no** Pro licence. The page, the submenu and every promotion hide themselves on a licensed site, so a Pro site shows nothing.
4. Check, at desktop width and at phone width:
	- the submenu shows with its "45% OFF" pill, and the page loads with no console errors
	- the prices match the plugin's pricing page less the discount, for yearly, monthly and lifetime
	- a Buy button opens the Freemius checkout with the coupon (the checkout request contains `coupon=BFCM2026`)
	- "Claim My Deal" and "Compare Plans" scroll to their sections (or, with `secondaryBtn` set to an address, the second button opens it: in the same tab on this site, in a new tab on another site)
	- the plugins-page link, the notices and the dashboard banner all open the page
5. Check the end date: set `END` a minute ahead, wait, reload, and confirm the submenu and every promotion are gone; opening the page's address directly shows WordPress's "not allowed" screen. Put `END` back afterwards. PHP may serve the old file for a few seconds after an edit, so wait before reloading.

### The "up to 60%" version

Set `const UP_TO = 60;` in `Deal.php`. Lifetime plans then get 60% off, yearly and monthly keep `DISCOUNT`, and the hero, the cards, the prices, the menu pill, the plugins-page link and the banners all switch to "up to 60%". Before turning it on, make sure the coupon gives 60% on lifetime plans in Freemius: the page only shows prices, Freemius decides what the buyer pays.

### Starting the next sale

Change `END`, `DISCOUNT`, `UP_TO` and `COUPON` in `Deal.php`, and the `utm_campaign` in `dealPageInfo()`. The hero image only exists for 45 and "up to 60"; for any other percentage the hero draws the number in CSS, or add a `save-{n}.png` to `assets/` and to the `artImages` list in `index.js`.

### Pro plugins

Add the files to the free plugin. If the Pro plugin is built from the same files, nothing else is needed: the page hides itself on any site with a working licence, because `isActive()` checks `can_use_premium_code()`.
