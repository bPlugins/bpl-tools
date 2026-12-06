# bpl-tools

> Shared utility library powering the Gutenberg block plugins published by **bPlugins**.

`bpl-tools` is **not a standalone WordPress plugin**. It is a set of reusable React components, hooks, SCSS partials, and JavaScript utilities that are consumed (via relative imports) by the individual block plugins maintained by bPlugins. It exists so every block plugin we ship has the same admin dashboard, the same Gutenberg controls, the same responsive device switcher, and the same look-and-feel — without copy-pasting code across dozens of repositories.

If you are a user of any bPlugins block (Advanced Post Block, B Blocks, Content Slider, Countdown Time, Chart Block, 3D Viewer, etc.), this repository is the source of the admin dashboard and editor controls you see inside those plugins.

---

## Table of Contents

- [Why this repository is public](#why-this-repository-is-public)
- [License](#license)
- [Requirements](#requirements)
- [Repository Layout](#repository-layout)
- [Installation](#installation)
- [Usage](#usage)
	- [Building an Admin Dashboard](#building-an-admin-dashboard)
	- [Using Gutenberg Editor Controls](#using-gutenberg-editor-controls)
	- [Hooks and Utilities](#hooks-and-utilities)
- [External Requests & Why They Are Made](#external-requests--why-they-are-made)
- [Privacy](#privacy)
- [Third-Party Libraries](#third-party-libraries)
- [Changelog](#changelog)
- [Contributing](#contributing)
- [Support](#support)

---

## Why this repository is public

The WordPress.org Plugin Review Team requires that **any minified or compiled JavaScript shipped inside a `.zip` on the plugin directory has its human-readable source available to reviewers and to the community**. Because the bundled `build/*.js` files inside our plugins are produced from this library, the source has been published here so that:

1. The plugin review team can audit what is actually being executed in the browser.
2. The WordPress community can inspect, modify, and learn from the code.
3. Downstream developers can re-use the components in compliance with the GPL.

This repository is the **canonical source** for the bundled admin/editor scripts shipped by our plugins.

### Versions and the exact source of a release

bpl-tools is versioned from 1.1.0 on: each version is a `vX.Y.Z` tag here, listed in [CHANGELOG.md](./CHANGELOG.md). `main` keeps moving, so plugins build only from a released version and name it:

- Each plugin's `readme.txt`, under **Source Code**, links the version: "bpl-tools, version [1.1.0](https://github.com/bPlugins/bpl-tools/tree/v1.1.0)".
- The plugin's release scripts refuse to build while bpl-tools has uncommitted changes or is not checked out at a released version.

To rebuild a plugin release, check out both side by side, bpl-tools at the version the plugin's readme names, and build the plugin:

```bash
git -C bpl-tools checkout v1.1.0
git -C advanced-post-block checkout 2.6.1
(cd bpl-tools && npm install)
cd advanced-post-block && npm install && npm run build
```

Both folders need their own `node_modules`, because files in `bpl-tools/` resolve their imports from there. Neither repo commits a `package-lock.json` yet, so the source is exact but npm may install newer patch versions of the dependencies.

### Branches

bpl-tools has two branches and no others:

- **`main`**: the shared line every plugin builds from. Every `vX.Y.Z` tag is on `main`, and releases can only be made from it.
- **`muradwahid`**: Murad Wahid's working branch. Its changes reach plugins only once they are merged into `main` and released.

Don't push other branches. Short-lived work goes on `main` (or `muradwahid` for Murad), and an unmerged branch never ships, because plugins only build from tagged versions.

### Releasing a version

On `main`, clean and pushed, with the changes listed under **Unreleased** in the changelog:

```bash
npm run release:patch   # fixes and styling                         1.1.0 → 1.1.1
npm run release:minor   # a new component, prop or hook             1.1.0 → 1.2.0
npm run release:major   # an existing component or prop changes     1.1.0 → 2.0.0
```

[`bin/release.sh`](./bin/release.sh) bumps `version` in `package.json`, turns **Unreleased** into `## x.y.z — date`, commits, tags `vx.y.z` with those notes and pushes the commit and tag together. With the `gh` CLI logged in it also publishes a GitHub Release. `bash bin/release.sh minor --dry-run` shows the next version and its notes without changing anything.

[`bin/source-ref.sh`](./bin/source-ref.sh) is the plugin side, run from each plugin's release scripts: `check` (clean and at a released version), `stamp` (record it in the plugin's `.bpl-tools-ref` and `readme.txt`), `verify` (before pushing the testing branch) and `confirm` (at release, the tag is on GitHub). Advanced Post Block free and Pro run these from `npm run ship`, `bin/push-testing.sh` and `bin/release.sh`.

---

## License

This project is licensed under the **GNU General Public License v2.0 (or later)** — see the [LICENSE.md](./LICENSE.md) file for the full notice and the URL to the complete license text. GPLv2-or-later is the same license used by WordPress core, which keeps this library fully compatible with every WordPress plugin and theme.

You are free to:

- Use this code in your own GPL-compatible WordPress plugins.
- Modify and redistribute it.
- Use it commercially.

Provided that:

- Any redistributed derivative work is also licensed under GPLv2 (or any later version).
- You preserve the copyright notice.

---

## Requirements

| Environment | Minimum |
|---|---|
| WordPress | 6.5 |
| PHP (host plugin) | 7.1 |
| Node.js (for building) | 18.x |
| `@wordpress/scripts` | 30.x |
| React (provided by WordPress) | 18.x |

This library does **not** ship a PHP file of its own — it is purely a frontend (admin + editor) toolkit. The host plugin owns the PHP entry point.

---

## Repository Layout

```
bpl-tools/
├── Admin/			# Dashboard React components (Header, Blocks, Demos, Pricing, Activation, FeatureCompare, OurPlugins, etc.)
├── Advanced/		# Advanced block controls (Background, Transform, BorderShadow, Animation, Mask, Visibility, ...)
├── Components/		# Gutenberg editor controls (Dimension, Device, ColorControl, Typography, BoxControl, Badge, ...)
├── ProControls/	# Premium-only controls (gated behind license checks)
├── TemplateLibrary/# Template picker shown inside the editor and the dashboard
├── hooks/			# Reusable React hooks
├── utils/			# Pure helpers (icons, formatters, data transforms)
├── includes/		# PHP helpers reserved for future shared logic
├── package.json
├── webpack.config.js
├── CHANGELOG.md
└── LICENSE.md
```

Each top-level folder contains its own `readme.md` with implementation
details for the components inside it.

---

## Installation

`bpl-tools` is consumed by **relative import** from a sibling plugin folder, not via npm. Clone it next to the plugin that consumes it:

```
wp-content/plugins/
├── bpl-tools/				← this repository
├── advanced-post-block/	← consumer plugin
├── b-blocks/
├── countdown-time/
└── ...
```

Then install Node dependencies inside the *consumer* plugin (each plugin has its own `package.json`). Most consumer plugins symlink `bpl-tools/node_modules` to share a single install:

```bash
cd wp-content/plugins/bpl-tools
npm install
```

You can verify a clean build by running:

```bash
npm run lint
```

---

## Usage

### Building an Admin Dashboard

A consumer plugin renders an empty DOM node from PHP and mounts a React app into it. The React app composes pages from `bpl-tools/Admin/*`. A minimal example (full walkthrough lives in [Admin/readme.md](./Admin/readme.md)):

```jsx
// dashboard.js — entry point in the consumer plugin
import { createRoot } from 'react-dom/client';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';

import Header from '../../../../bpl-tools/Admin/Header';
import Overview from '../../../../bpl-tools/Admin/Overview';
import Blocks from '../../../../bpl-tools/Admin/Blocks';
import Demos from '../../../../bpl-tools/Admin/Demos';
import Pricing from '../../../../bpl-tools/Admin/Pricing';
import Activation from '../../../../bpl-tools/Admin/Activation';

document.addEventListener('DOMContentLoaded', () => {
	const el = document.getElementById('myPluginDashboard');
	const info = JSON.parse(el.dataset.info);

	createRoot(el).render(
		<Router>
			<Routes>
				<Route path="/" element={<Overview {...info} />} />
				<Route path="/blocks" element={<Blocks {...info} />} />
				<Route path="/demos" element={<Demos {...info} />} />
				<Route path="/pricing" element={<Pricing {...info} />} />
				<Route path="/activation" element={<Activation {...info} />} />
			</Routes>
		</Router>
	);
});
```

The matching PHP side simply enqueues the compiled bundle and prints the host node — see [Admin/readme.md](./Admin/readme.md) for the full pattern.

### Using Gutenberg Editor Controls

Inside a block's `edit.js`, import controls just like any other module:

```jsx
import Dimension from '../../../bpl-tools/Components/Dimension';
import ColorControl from '../../../bpl-tools/Components/ColorControl';
import Device from '../../../bpl-tools/Components/Device';
import BoxControl from '../../../bpl-tools/Components/BoxControl';

export default function Edit({ attributes, setAttributes }) {
	const { padding, color } = attributes;

	return <>
		<Device />

		<Dimension
			label="Padding"
			value={padding}
			onChange={value => setAttributes({ padding: value })}
		/>

		<ColorControl
			label="Text Color"
			value={color}
			onChange={value => setAttributes({ color: value })}
		/>
	</>
}
```

Each control is a thin wrapper around `@wordpress/components` that adds responsive (desktop / tablet / mobile) handling and a consistent visual style across all bPlugins blocks.

### Hooks and Utilities

```js
import { useDeviceType } from '../../../bpl-tools/hooks/useDeviceType';
import { getDeviceValue } from '../../../bpl-tools/utils/getDeviceValue';
```

Browse [hooks/](./hooks/) and [utils/](./utils/) for the full surface — each file is self-documenting with JSDoc.

---

## External Requests & Why They Are Made

Transparency about network activity is important — both for plugin reviewers and for end users. Requests 1–5 below are made **only from inside the WordPress admin area**, and only when the user actually opens the page that needs the data. Requests 6 and 7 come from the block editor, and Google Fonts also from the public site. Both are off until an administrator turns them on.

### 1. `GET https://api.bplugins.com/wp-json/bpl/v1/products/{pluginId}`

- **Used by:** [`Admin/Pricing/index.js`](./Admin/Pricing/index.js#L32), [`Admin/FeatureCompare/index.js`](./Admin/FeatureCompare/index.js#L27)
- **When:** Fired in a `useEffect` the first time the user opens the **Pricing** or **Feature Comparison** tab of the dashboard, and re-fired only if the `pluginId` prop changes.
- **What is sent:** Only the public `pluginId` in the URL path. No site URL, no admin email, no user identifier, no nonce, no request body.
- **What is received:** A JSON document describing the product's plans, license tiers, monthly / annual / lifetime pricing, and the feature list for each plan.
- **Why this exists:**
	1. Pricing and feature lists change frequently (promos, new tiers, regional discounts). Hard-coding them inside every plugin would require us to ship a new release of every plugin every time a price changes — and to leave users on outdated information until they update.
	2. Keeping the source of truth on `api.bplugins.com` lets the dashboard always show the **current** prices and feature list without the user having to update the plugin.
	3. The dashboard is admin-only, so this request never runs for site visitors and has no performance impact on the public site.
- **Endpoint type:** Public, read-only WordPress REST route. No authentication required. Returns JSON.
- **Failure behavior:** If the request fails the component renders nothing — the rest of the dashboard keeps working normally. The error is logged to the browser console for the site owner; nothing is sent back to our servers.

### 2. `GET https://api.wordpress.org/plugins/info/1.2/?action=query_plugins&request[author]=bplugins&...`

- **Used by:** [`Admin/OurPlugins/index.js`](./Admin/OurPlugins/index.js#L117)
- **When:** Fired when the user opens the **Our Plugins** tab of the dashboard.
- **What is sent:** A fixed query for plugins authored by `bplugins` on the official WordPress.org plugin directory. No site information is transmitted.
- **What is received:** The list of bPlugins products published on WordPress.org with their icons, names, short descriptions, ratings, and install counts.
- **Why this exists:** The "Our Plugins" tab cross-promotes the rest of our free plugins. Fetching the list live from WordPress.org ensures the displayed install counts, ratings, and version numbers are always up-to-date and that newly published plugins automatically appear without us having to ship an update of every other plugin.
- **Endpoint type:** Public, unauthenticated WordPress.org Plugin Directory API. Returns JSON.

### 3. Freemius hosted checkout — `https://checkout.freemius.com`

- **Used by:** the buy buttons in `Admin/Pricing`, `Admin/MultiPlanPricing`, `Admin/FeatureCompare`, `Admin/DealPage` and `Admin/FSCheckoutButton`, all built with [`Admin/utils/checkout.js`](./Admin/utils/checkout.js).
- **When:** **Only when the user clicks a buy button.** Each one is a plain link (`target="_blank"`) to `https://checkout.freemius.com/product/{productId}/plan/{planId}/?billing_cycle=…&licenses=…`. No Freemius script ships in bpl-tools and nothing loads in the dashboard before that click.
- **What it does:** Opens Freemius's checkout page in a new tab. The payment form, processing and receipt are all on Freemius's site; `bpl-tools` never sees or stores payment data. The link carries the plan, licence count, billing cycle and any coupon; it carries no site address, logo or user data.
- **Why this exists:** Freemius is the licensing and payment provider used by the premium versions of our plugins.
- **Removable:** Plugins that do not offer a premium upgrade simply do not render these components.

### 4. License activation — `https://api.freemius.com/*`

- **Used by:** The `Activation` page, via the Freemius SDK that is loaded by the **host plugin** (not by `bpl-tools` itself).
- **When:** Only when the user clicks **Activate** / **Deactivate** for a license they already purchased.
- **What is sent:** The license key the user entered, plus the data Freemius needs to validate it (site URL, plugin version). This is governed entirely by the Freemius SDK in the host plugin.
- **Why this exists:** It validates the user's premium license against Freemius's servers and unlocks the pro features locally.

### 5. Static images and demo iframes

| Resource | Loaded by | Purpose |
|---|---|---|
| `https://bplugins.com/wp-content/themes/b-technologies/assets/images/products/*.png` | `Demos`, `OurPlugins`, `Pricing`, `Welcome` | Product thumbnails and screenshots shown on the dashboard. |
| `https://ps.w.org/<plugin-slug>/assets/*` | `Header`, `Overview` | The plugin's official WordPress.org icon and banner image (served from the WP.org CDN). |
| `https://*.bplugins.com/demo/*` | `Demos` tab | Live demo pages embedded inside an `<iframe>` so the user can preview the block before installing it. Loaded only after the user clicks a specific demo. |
| `https://www.youtube.com/embed/*` | `Welcome` / `Overview` | Embeds the plugin's intro video, **only** if the consumer plugin sets `media.video` in its `dashboardInfo`. Standard YouTube embed. |

### 6. Google Fonts — `https://fonts.googleapis.com`, `https://fonts.gstatic.com`

- **Used by:** [`utils/getCSS.js`](./utils/getCSS.js) (`getTypoCSS().googleFontLink`), printed by the consumer plugin's block styles for a font chosen in [`Components/Typography`](./Components/Typography/readme.md).
- **When:** **Never by default.** `getTypoCSS()` builds the `@import` only after the consumer plugin calls `setGoogleFonts()` ([`utils/googleFonts.js`](./utils/googleFonts.js)), and only for a font other than Default. Plugins on WordPress.org call it with their "Load Google Fonts" setting, which an administrator has to turn on. While it is off, Typography shows a note instead of the "Load Google Font" toggle.
- **What is sent:** The browser of whoever views the page requests the font file, so Google receives their IP address, browser details and the font name. Nothing from the site is sent.
- **Why this exists:** It lets the block use any of the fonts in the Typography list without the site hosting the font files.
- **Removable:** Leave the setting off (or never call `setGoogleFonts()`). The chosen `font-family` still applies, using the font if the theme or the visitor's device has it.
- **Setup for plugin developers:** [Google Fonts off until an administrator turns them on](./Components/Typography/readme.md#google-fonts-off-until-an-administrator-turns-them-on).

### 7. Template Library — `https://templates.bplugins.com`

- **Used by:** [`TemplateLibrary/`](./TemplateLibrary/README.md), in the block editor and the dashboard.
- **When:** Only after an administrator clicks **Connect** on the library's Connect screen. Until then the library makes no request at all; the Connect screen's icons are inline. Disconnect is at the bottom of the library's sidebar.
- **What is sent:** The plugin's name and version, the template type, category and results page, and search keywords. Template imports and favorites are reported only if the site also allows usage tracking. Thumbnails load in the browser without a referrer, so the server sees the IP address but not the site address.
- **Why this exists:** The templates are kept on one server so every plugin shows the current set without a plugin update.
- **Details:** [Consent](./TemplateLibrary/README.md#consent-required-for-a-wordpressorg-plugin) and [Analytics](./TemplateLibrary/README.md#analytics) in the Template Library readme.

### What this library does NOT do

- It does **not** make any unsolicited tracking, telemetry, or analytics requests.
- It does **not** phone home on plugin activation, deactivation, or page load on the public site.
- It does **not** transmit the site URL, admin email, posts, pages, comments, or any user content anywhere.
- It does **not** insert HTML from these responses into the page. Text from them is rendered with [`SafeHTML`](./Components/SafeHTML/readme.md) as React elements (simple inline formatting only), and their URLs must be `http(s)`.
- It does **not** fetch or execute remote JavaScript at runtime, and bundles no third-party checkout script: buy buttons are plain links to the Freemius hosted checkout.
- None of the API requests above run on the public-facing site. Requests 1–5 fire only inside the WordPress admin dashboard, on the tab that needs the data, and the Template Library only in the editor and dashboard after Connect. The one exception is a Google Font, after an administrator turns Google Fonts on (6).

Any usage tracking that exists in a consumer plugin (e.g. the Freemius opt-in dialog in Advanced Post Block) is implemented in **that plugin**, not here, and is always opt-in.

---

## Privacy

`bpl-tools` itself stores nothing in the database and sets no cookies. The only data it touches is the props passed into its components by the consumer plugin (plugin name, version, license status, etc.). When a control writes data it does so via the standard Gutenberg `setAttributes` API into the post the user is editing — exactly the same as any other Gutenberg block control.

---

## Third-Party Libraries

This project re-uses the following open-source packages (see [package.json](./package.json) for exact versions). All are MIT-licensed unless otherwise stated.

- `@wordpress/components`, `@wordpress/scripts` — GPLv2+
- `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/modifiers`, `@dnd-kit/utilities`
- `react-router-dom`
- `react-sortable-hoc`
- `react-ace`
- `dompurify`
- `immer`
- `select-pure`
- `slick-carousel`

Each library's own license file is preserved inside `node_modules/` after `npm install`.

---

## Changelog

Changes are listed by version in [CHANGELOG.md](./CHANGELOG.md), from 1.1.0 on; earlier entries are listed by date. Each plugin's readme names the bpl-tools version its build uses, and if a component or prop is missing from your clone, look up the version that added it and check out that tag or newer. See [Versions and the exact source of a release](#versions-and-the-exact-source-of-a-release).

Recent highlights:

| Date | Change |
|---|---|
| 2026-12-06 | `GoogleFontsProvider`: Typography follows a plugin's "Load Google Fonts" setting |
| 2026-12-05 | Setting cards in `Admin/Settings`; `openInNewTab` for `Admin/Demos` |
| 2026-12-04 | Template Library Connect screen (consent); GlobalColors Pro extension |
| 2026-07-29 | `defaultValue` prop on `BtnGroup` and `BButtonGroup` |
| 2026-07-15 | Template Library (`TemplateLibrary/`) |
| 2026-06-24 | Multi-plan pricing on the dashboard |
| 2026-06-10 | Generated CSS is sanitised before injection |
| 2026-05-22 | Rebuilt modern dashboard (`ModernAdmin/`) |
| 2026-05-04 | `PremiumPanel` and `PremiumBadge` |
| 2026-04-28 | `Notice` and `Badge` components |
| 2026-02-24 | `HelpTooltip` component |
| 2025-09-06 | Lucide icon library |

---

## Contributing

Issues and pull requests are welcome. Because this library is consumed by many plugins simultaneously, please keep the following in mind:

1. **Backwards compatibility matters.** A breaking change here can break every bPlugins product at once. If you must change a component's API, add a new component or a new prop rather than modifying existing behavior.
2. **No new dependencies without discussion.** Every byte added here ships inside every consumer plugin.
3. **Keep components presentational.** Business logic belongs in the consumer plugin, not in `bpl-tools`.
4. **Keep modules free of import-time side effects.** `package.json` marks only stylesheets and the `Components` and `ProControls` barrels as having side effects, so webpack drops any other bpl-tools file a plugin doesn't use by name. If a file has to do work when it is imported, add it to `sideEffects`. If a barrel `index.js` imports a stylesheet, add the barrel.
5. **Never put content from another server into `dangerouslySetInnerHTML`.** Feature names, plugin descriptions, template labels and anything else fetched at runtime are rendered with [`SafeHTML`](./Components/SafeHTML/readme.md), which builds React elements instead of injecting HTML. URLs from another server go through `sanitizeURL()` before they reach an `href` or `src`. `dangerouslySetInnerHTML` is only for markup bundled in the plugin's build.
6. **Every SVG string goes through `sanitizeSVG()` before `dangerouslySetInnerHTML`.** This applies to saved block attributes, plugin data, the bundled icon sets and the plugin's own constants. Write `dangerouslySetInnerHTML={{ __html: sanitizeSVG(svg) }}`, never `{{ __html: svg }}`, so nobody has to work out where a string came from. All 4,354 icons in `Components/IconLibrary/icons/` survive it unchanged. Icons written as JSX (`<svg>…</svg>`) need nothing.
7. **Run `npm run lint` before submitting.**
8. **Add an entry under Unreleased in [CHANGELOG.md](./CHANGELOG.md).** It becomes the notes of the next version when someone runs `npm run release:patch`, `release:minor` or `release:major`. A plugin can only ship from a released version, so release one when a plugin needs your change.

---

## Support

- Product pages: <https://bplugins.com>
- Documentation: <https://bplugins.com/docs/>
- Issue tracker for individual plugins: each plugin's own WordPress.org support forum
- Email: support@bplugins.com

---

Built with care by the **bPlugins** team.
