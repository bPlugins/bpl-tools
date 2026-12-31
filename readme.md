# bpl-tools

> Shared utility library powering the Gutenberg block plugins published by **bPlugins**.

`bpl-tools` is **not a standalone WordPress plugin**. It is a set of reusable React components, hooks, SCSS partials, and JavaScript utilities that are consumed (via relative imports) by the individual block plugins maintained by bPlugins. It exists so every block plugin we ship has the same admin dashboard, the same Gutenberg controls, the same responsive device switcher, and the same look-and-feel — without copy-pasting code across dozens of repositories.

If you are a user of any bPlugins block (Advanced Post Block, B Blocks, Content Slider, Countdown Time, Chart Block, 3D Viewer, etc.), this repository is the source of the admin dashboard and editor controls you see inside those plugins.

This repository holds only the code of the free (WordPress.org) plugins: no Pro controls, no licence checks and no `isPremium` branches. The Pro plugins use a separate project, `bpl-tools-pro`.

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
# vX.Y.Z: the bpl-tools version under "Source Code" in the plugin's readme.txt. X.Y.Z: the plugin's version.
git -C bpl-tools checkout vX.Y.Z
git -C my-plugin checkout X.Y.Z
(cd bpl-tools && npm ci)
# In the plugin: npm ci when it has a package-lock.json, otherwise npm install, with any flags its own readme names (e.g. --legacy-peer-deps)
cd my-plugin && npm ci && npm run build
```

Both folders need their own `node_modules`, because files in `bpl-tools/` resolve their imports from there. `bpl-tools` commits its `package-lock.json` from 3.2.0, so `npm ci` installs the same dependency versions the release was built with; use it in the plugin too when the plugin commits a lock file. `npm install` is only for a repo without a lock file, such as a `bpl-tools` version before 3.2.0, and npm may then install newer patch versions.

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
| Node.js (for building) | 22.19 for the library's own `npm ci` (older Node prints engine warnings for test-only packages; lint alone runs on 20.19); a plugin follows its own `@wordpress/scripts` |
| `@wordpress/scripts` | 27.9 in the plugin that builds it (the library itself is linted with 35.x) |
| React (provided by WordPress) | 18.x |

This library does **not** ship a PHP file of its own — it is purely a frontend (admin + editor) toolkit. The host plugin owns the PHP entry point.

---

## Repository Layout

```
bpl-tools/
├── Admin/			# Dashboard React components (Header, Welcome, Blocks, Demos, Pricing, FeatureCompare, OurPlugins, etc.)
├── Advanced/		# Advanced panel (BorderShadow, Animation, Visibility, Responsive, CustomCSS; its background control is Components/AdvBackground)
├── Components/		# Gutenberg editor controls (Dimension, Device, ColorControl, Typography, BoxControl, Badge, ...)
├── GlobalColors/	# Per-plugin colour palette (store, sidebar panel, colour references)
├── TemplateLibrary/# Template picker shown inside the editor and the dashboard
├── hooks/			# Reusable React hooks
├── utils/			# Pure helpers (icons, formatters, data transforms)
├── i18n/			# Build helpers: text-domain Babel plugin, JS POT normaliser
├── bin/			# release.sh (versions and tags), source-ref.sh (run from plugins)
├── package.json
├── package-lock.json
├── webpack.config.js
├── CHANGELOG.md
└── LICENSE.md
```

`Admin/`, `GlobalColors/`, `TemplateLibrary/` and `i18n/` each have a `readme.md`. `Advanced/readme.md` is not text: it holds only the default value of the `advanced` attribute, as JSON; in `Components/` the larger components have their own, next to the component.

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

Then install the Node dependencies in **both** folders, each from its own `package.json` and lock file, as in [Versions and the exact source of a release](#versions-and-the-exact-source-of-a-release). Don't link one folder's `node_modules` to the other's:

```bash
cd wp-content/plugins/bpl-tools
npm ci
npm run lint   # checks the library's own code

cd ../my-plugin
npm ci         # npm install if the plugin has no package-lock.json
npm run build
```

---

## Usage

### Building an Admin Dashboard

A consumer plugin renders an empty DOM node from PHP and mounts a React app into it. The React app composes pages from `bpl-tools/Admin/*`. A minimal example (full walkthrough lives in [Admin/readme.md](./Admin/readme.md)):

```jsx
// dashboard.js — entry point in the consumer plugin
import { createRoot } from 'react-dom/client';
import { HashRouter as Router, Routes, Route } from 'react-router-dom'; // the plugin's own dependency: bpl-tools doesn't ship it

import Welcome from '../../../../bpl-tools/Admin/Welcome';
import Blocks from '../../../../bpl-tools/Admin/Blocks';
import Demos from '../../../../bpl-tools/Admin/Demos';
import Pricing from '../../../../bpl-tools/Admin/Pricing';
import { pricingInfo, productInfo } from './utils/data';

document.addEventListener('DOMContentLoaded', () => {
	const el = document.getElementById('myPluginDashboard');
	const info = JSON.parse(el.dataset.info);

	createRoot(el).render(
		<Router>
			<Routes>
				<Route path="/" element={<Welcome {...info} />} />
				<Route path="/blocks" element={<Blocks {...info} />} />
				<Route path="/demos" element={<Demos {...info} />} />
				<Route path="/pricing" element={<Pricing {...info} pricingInfo={pricingInfo} product={productInfo} />} />
			</Routes>
		</Router>
	);
});
```

The matching PHP side simply enqueues the compiled bundle and prints the host node — see [Admin/readme.md](./Admin/readme.md) for the full pattern.

### Using Gutenberg Editor Controls

Inside a block's `edit.js` (here `src/my-block/edit.js`), import each control from its own file. Most component folders have no `index.js`, so name the file; `ColorControl` is a named export. `Components/style.scss` holds the shared spacing classes the controls use (`Components/index.js` loads it for you):

```jsx
import '../../../bpl-tools/Components/style.scss';
import BoxControl from '../../../bpl-tools/Components/BoxControl/BoxControl';
import { ColorControl } from '../../../bpl-tools/Components/ColorControl/ColorControl';
import Device from '../../../bpl-tools/Components/Device/Device';

export default function Edit({ attributes, setAttributes }) {
	const { padding, color } = attributes;

	return <>
		<Device />

		<BoxControl
			label="Padding"
			values={padding}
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

### Custom CSS: Only for Trusted Users

The Advanced panel's custom CSS is cleaned (no `@import`, no script) and limited to its own block: `Advanced/generateCSS.js` has the browser read it and prints every rule again so that it matches only the element that carried the settings and what is inside it. `.title { color: red }` becomes `:where(#id) :is(.title), :where(#id):is(.title)`, so the selector keeps its own weight and `#id .title` or `#id:hover` still work. `@media`, `@supports` and `@container` stay, and `@keyframes` get a name for the block alone (on the page `spin` becomes `spin-<id>-<scope>`, with the runtime marker described below, and in the editor `spin-<id>`; the block's `animation` follows). Rules that act on the whole page are dropped: `@font-face`, `@import`, `@layer`, `@property`, `@page`, `@scope`, `@starting-style`, `@counter-style`, `@namespace`. Rules nested more than 10 levels deep are dropped, and CSS with more than 20 levels of `{` or 64 levels of brackets is dropped completely. Without a DOM (a server or a build step) the custom part is left out. The output never contains `</`: it is written as the CSS escape `\3c /`, which displays the same, so no text in it can close a `<style>` element, even if a plugin prints it into HTML.

On the page the id alone is not trusted: a hand-typed `id="page"` would otherwise match the theme's `#page`. `Advanced/style.js` sets a runtime marker on each element it reads (`data-bpl-adv-scope`, random per page view) and passes it as the fifth parameter, `scope`, of `generateCSS(id, advanced, isBackend, isFirstChild, scope)` (here `generateCSS(id, advanced, false, true, scope)`), so the panel CSS (`#id:where([data-bpl-adv-scope="…"])>div`), the custom CSS and the animation match only that element. `:where()` adds no weight. A plugin that calls `generateCSS(id, …)` itself, without a scope, gets `#id` as before and should pass an id of its own (`wp_unique_id()`).

In the editor (`isBackend` true, on an admin screen) there is no marker: the CSS is limited to the editor canvas instead (`.editor-styles-wrapper`, the editor iframe's body or the canvas element), so a block's id such as `wpwrap` can't style the wp-admin screen around the editor. The panel CSS becomes `:where(.editor-styles-wrapper) #id>div>div…` and the custom CSS `:where(.editor-styles-wrapper #id) …`; `:where()` adds no weight. A block that passes `isBackend` on the page keeps its plain `#id` CSS there.

What the limit can't stop: the CSS can still load images from other hosts with `url()` (`background: url(https://…)`), and a block can still cover the page with `position: fixed`. So custom CSS is for trusted users only, and `Advanced/style.js` never takes it from `data-bblocks-advanced`: WordPress lets a Contributor type `data-*` attributes on any element. The other settings are still read from that attribute, and their values are checked.

Custom CSS comes from a `<script type="application/json" data-bblocks-css>` tag that is a **direct child** of the element with the attribute. The tag holds the CSS as a JSON string:

```html
<script type="application/json" data-bblocks-css>".title{color:red}"</script>
```

If the block's view script fills this element (React's `createRoot( element )`, `innerHTML`), do that on `DOMContentLoaded` or later, or in a child element. Otherwise the tag can be gone before `Advanced/style.js` reads it.

WordPress removes `<script>` from what a user without `unfiltered_html` saves, so they can't write the tag themselves. The library does not decide whose CSS is trusted: the plugin's PHP does, and it is checked with that plugin. It must follow these rules:

- Print the tag only for CSS your plugin knows a trusted user (one with `unfiltered_html`) wrote. The post's author is not enough to know that: a block can be shown inside another user's content (synced patterns, Query Loop, templates, widgets), and on multisite a user without `unfiltered_html` can edit other people's posts.
- Encode the CSS with `wp_json_encode( $css, JSON_HEX_TAG | JSON_HEX_AMP )`, so it can't close the tag.
- Leave `css` out of `data-bblocks-advanced` and every other data attribute.
- A block whose markup comes from `save()` can't decide this when it is saved: add the tag with a `render_block` filter. Changing what `save()` prints needs a `deprecated` entry, or saved blocks become invalid. A `css` already saved in the attribute is ignored.
- Never pass `css` from a data attribute to `generateCSS()` on the page yourself: that trusts whoever typed the attribute.

`Advanced/style.js` prints one `<style>` per block, so CSS that the browser can't read in one block (an unclosed `{` or quote) can't affect the next block.

**Upgrade note:** `Advanced/style.js` no longer reads `css` from `data-bblocks-advanced`, so a plugin that loads it must print the tag described above, or its blocks lose their custom CSS on the page. A plugin that added a filter to remove the attribute can delete that filter.

Also, custom CSS that styled something outside its block on purpose no longer does. Examples: `body { … }`, `.site-header { … }`, another block's `#id`, `#id + .next`, `.wp-block-group:has(#id)`, a `@font-face` for a custom font. Move such CSS to the theme (Appearance › Customize › Additional CSS), or into the block it styles.

### Hooks and Utilities

```js
import { useDeviceWidth } from '../../../bpl-tools/hooks';
import { tabBreakpoint } from '../../../bpl-tools/utils/data';
import { getBoxValue } from '../../../bpl-tools/utils/functions';

// 'desktop' | 'tablet' | 'mobile', from the window width (breakpoints 1024px and 640px)
const { device } = useDeviceWidth();
const padding = attributes.padding[device]; // a responsive attribute's value for this screen

// The same breakpoints for the block's CSS
const css = `${tabBreakpoint} { .myBlock { padding: ${getBoxValue(attributes.padding.tablet)}; } }`;
```

Browse [hooks/](./hooks/) and [utils/](./utils/) for the full surface — each file is self-documenting with JSDoc.

---

## External Requests & Why They Are Made

Transparency about network activity is important — both for plugin reviewers and for end users. `bpl-tools` makes no request to another server when a dashboard page opens: the plugin bundles its plan data, and the "Our Plugins" list and icons are bundled in `Admin/OurPlugins`. To show which of them are installed, that page reads the site's own plugin list from WordPress (`GET /wp/v2/plugins`, read-only), unless the plugin passes `installedPlugins`. A buy button opens the Freemius checkout only when it is clicked (1). Images the plugin passes in are loaded by the browser (2). Google Fonts (3) and the Template Library (4) are off until an administrator turns them on.

### 1. Freemius hosted checkout — `https://checkout.freemius.com`

- **Used by:** the buy buttons in `Admin/Pricing` and `Admin/FeatureCompare`, built with [`Admin/utils/checkout.js`](./Admin/utils/checkout.js).
- **When:** **Only when the user clicks a buy button.** Each one is a plain link (`target="_blank"`) to `https://checkout.freemius.com/product/{productId}/plan/{planId}/?billing_cycle=…&licenses=…`. No Freemius script ships in bpl-tools and nothing loads in the dashboard before that click.
- **What it does:** Opens Freemius's checkout page in a new tab. The payment form, processing and receipt are all on Freemius's site; `bpl-tools` never sees or stores payment data. The link carries the plan, licence count, billing cycle and any coupon; it carries no site address, logo or user data.
- **Why this exists:** Freemius is the payment provider for the Pro versions of our plugins.
- **Removable:** Plugins that do not offer a Pro upgrade simply do not render these components.

### 2. Static images

| Resource | Loaded by | Purpose |
|---|---|---|
| The plugin's own images (`media.logo`, `media.banner`, `media.thumbnail`), bundled in its build | `Header`, `Welcome` | The plugin's icon, banner and screenshot on the dashboard. |

No library code builds an image URL of its own. A WordPress.org plugin passes its own files (imported from its `src/`, see [Admin/readme.md](./Admin/readme.md)), never a remote image: no `ps.w.org` icon or banner and no `bplugins.com` product picture, which the browser would load from another server as soon as the dashboard opens.

### 3. Google Fonts — `https://fonts.googleapis.com`, `https://fonts.gstatic.com`

- **Used by:** [`utils/getCSS.js`](./utils/getCSS.js) (`getTypoCSS().googleFontLink`), printed by the consumer plugin's block styles for a font chosen in [`Components/Typography`](./Components/Typography/readme.md).
- **When:** **Never by default.** `getTypoCSS()` builds the `@import` only after the consumer plugin calls `setGoogleFonts()` ([`utils/googleFonts.js`](./utils/googleFonts.js)), and only for a font other than Default. Plugins on WordPress.org call it with their "Load Google Fonts" setting, which an administrator has to turn on. While it is off, Typography shows a note instead of the "Load Google Font" toggle.
- **What is sent:** The browser of whoever views the page requests the font file, so Google receives their IP address, browser details and the font name. The browser also sends the site's address as the referrer (the domain only, not the page).
- **Why this exists:** It lets the block use any of the fonts in the Typography list without the site hosting the font files.
- **Removable:** Leave the setting off (or never call `setGoogleFonts()`). The chosen `font-family` still applies, using the font if the theme or the visitor's device has it.
- **Setup for plugin developers:** [Google Fonts off until an administrator turns them on](./Components/Typography/readme.md#google-fonts-off-until-an-administrator-turns-them-on).

### 4. Template Library — `https://templates.bplugins.com`

- **Used by:** [`TemplateLibrary/`](./TemplateLibrary/README.md), in the block editor and the dashboard.
- **When:** Only after an administrator clicks **Connect** on the library's Connect screen. Until then the library makes no request at all; the Connect screen's icons are inline. Disconnect is at the bottom of the library's sidebar.
- **What is sent:** The plugin's name and version, the template type, category and results page, and search keywords. Template imports and favorites are reported only if the site also allows usage tracking. Thumbnails load in the browser without a referrer, so the server sees the IP address but not the site address. Images of an imported template that the plugin does not copy to the media library load from this server on the published page, and the visitor's browser then sends the site address.
- **Why this exists:** The templates are kept on one server so every plugin shows the current set without a plugin update.
- **Details:** [Consent](./TemplateLibrary/README.md#consent-required-for-a-wordpressorg-plugin) and [Analytics](./TemplateLibrary/README.md#analytics) in the Template Library readme.

### What this library does NOT do

- It does **not** make any unsolicited tracking, telemetry, or analytics requests.
- It does **not** phone home on plugin activation, deactivation, or page load on the public site.
- It does **not** send the site URL (except as the referrer of a Google Font (3) and of the template images named in 4), admin email, posts, pages, comments, or any user content anywhere.
- It does **not** insert HTML from these responses into the page, apart from the Template Library's **Import**: text from them is rendered with [`SafeHTML`](./Components/SafeHTML/readme.md) as React elements (simple inline formatting only), and their URLs must be `http(s)`. Import inserts the chosen template's block markup into the editor as blocks, only after the markup check described in the [Template Library readme](./TemplateLibrary/README.md).
- It does **not** fetch or execute remote JavaScript at runtime, and bundles no third-party checkout script: buy buttons are plain links to the Freemius hosted checkout.
- None of the requests above run on the public-facing site. The checkout opens only from a buy button in the dashboard, and the Template Library runs only in the editor and dashboard after Connect. The exceptions are a Google Font, after an administrator turns Google Fonts on (3), and the images of an imported template that the plugin did not copy to the media library (4).

Any usage tracking that exists in a consumer plugin (e.g. the Freemius opt-in dialog in Advanced Post Block) is implemented in **that plugin**, not here, and is always opt-in.

---

## Privacy

`bpl-tools` sets no cookies and has no PHP of its own. What its components save stays on the site, in its own database:

| What | Saved by | Where |
|---|---|---|
| Block settings | The editor controls, through Gutenberg's `setAttributes` | In the post being edited |
| The Global Colors palette | [`GlobalColors/store.js`](./GlobalColors/store.js), when an administrator clicks Save, through WordPress's own `/wp/v2/settings` | A site option: one of its own, or a key in the plugin's options |
| "Delete plugin data on uninstall" | [`Admin/Settings`](./Admin/Settings/readme.md), posted to the plugin's own PHP | The plugin's option |
| Setup wizard answers | [`Admin/Onboarding`](./Admin/Onboarding/readme.md), posted to the plugin's own PHP | Where the plugin's handler saves them, normally its options |
| Which blocks are turned off | [`Admin/Blocks`](./Admin/Blocks/readme.md) hands the list to the plugin (`onChange`) | Where the plugin saves it, normally its options |
| The Template Library connection (consent) | [`TemplateLibrary/`](./TemplateLibrary/README.md), posted to the plugin's own PHP | A flag in the plugin's options, for the whole site |
| Favorite templates | [`TemplateLibrary/`](./TemplateLibrary/README.md), posted to the plugin's own PHP | The user's own user meta |

None of this is sent to bPlugins or anyone else, with one exception: a favorited or imported template is reported to the template server if the site is connected and also allows usage tracking (see 4 above).

---

## Third-Party Libraries

This project re-uses the following open-source packages (see [package.json](./package.json) and [package-lock.json](./package-lock.json) for exact versions). All are MIT-licensed unless otherwise stated.

- `@wordpress/components`, `@wordpress/scripts` — GPLv2+. Plugin builds load `@wordpress/*` and React from WordPress instead of bundling them.
- `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/modifiers`, `@dnd-kit/utilities`, used by the sortable lists (`Components/ItemsPanel`, `Components/SortableControl`). They also bundle `@dnd-kit/accessibility` (MIT). `tslib` (0BSD) is installed with them; their ES module build, which webpack uses, doesn't import it.
- `react-ace`, with `ace-builds` (BSD-3-Clause), used by `Components/CustomCodeEditor`. It also bundles `diff-match-patch` 1.0.5 (**Apache-2.0**), `fast-equals` (MIT) and `prop-types` (MIT).
- `immer`

A plugin that ships `CustomCodeEditor` (it imports it, or a control built on it such as the Advanced panel's custom CSS) credits these in its readme.txt, for example under "Credits": "react-ace (MIT), Ace (BSD-3-Clause), diff-match-patch (Apache-2.0), fast-equals (MIT), prop-types (MIT)".

Each library's own license file is preserved inside `node_modules/` after `npm ci`.

### Icon sets

`Components/IconLibrary/icons/` bundles SVG icons from three sets:

- [Font Awesome Free](https://fontawesome.com/license/free) (`font-awesome.json`: solid, regular and brands) — icons CC BY 4.0. Brand icons are trademarks of their owners.
- [Bootstrap Icons](https://github.com/twbs/icons/blob/main/LICENSE) (`bootstrap.json`) — MIT
- [Lucide](https://lucide.dev/license) (`lucidicons.json`) — ISC

Icons from these and four more sets are also written straight into the components, so a plugin can ship them without the icon library:

| Set | License | Files with its icons |
|---|---|---|
| [Font Awesome Free](https://fontawesome.com/license/free) | CC BY 4.0 | `utils/icons.js`, `Admin/utils/icons.js`, `Components/HelpTooltip`, `Components/MediaControl`, `Components/SelectTokenField`, `Components/IconLibrary/utils/icons.js`, `TemplateLibrary/Components/Templates.js` |
| [Feather](https://github.com/feathericons/feather/blob/main/LICENSE) | MIT | `Admin/utils/icons.js`, `Admin/OurPlugins`, `Components/Notice`, `TemplateLibrary/Components/Consent.js` |
| [Material Icons](https://github.com/google/material-design-icons/blob/master/LICENSE) | Apache-2.0 | `Admin/utils/icons.js` (play, pause, volume, full screen), `Components/MediaControl` (upload) |
| [Material Symbols](https://github.com/google/material-design-icons/blob/master/LICENSE) | Apache-2.0 | `utils/icons.js` (close, check), `Admin/utils/icons.js` (check) |
| [Heroicons](https://github.com/tailwindlabs/heroicons/blob/master/LICENSE) | MIT | `Components/PanelSelectControl`, `Components/IconLibrary/utils/icons.js` (the cross) |
| [Bootstrap Icons](https://github.com/twbs/icons/blob/main/LICENSE) | MIT | `Components/PanelSelectControl` (the plus) |
| [Lucide](https://lucide.dev/license) | ISC | `TemplateLibrary/Components/Consent.js` (image) |

The table lists the icons whose shapes match the set's own files. A few small icons (e.g. the device, scroll, gear and search icons in `utils/icons.js`) match none of the sets checked, so their source is not recorded.

**Every plugin that bundles any of these files credits the sets in its readme.txt**, not only one that ships the icon library. CC BY 4.0 requires the credit for Font Awesome. Webpack leaves out the icons a plugin doesn't use, so search the plugin's `build/` when unsure. Ready to copy, under "Credits" (leave out a set the plugin doesn't ship):

```
= Icons =
Some icons in the dashboard and the editor controls come from these sets, compiled into the JavaScript in `build/`. Some were recoloured or resized.

* Font Awesome Free, by Fonticons, Inc. Icons: CC BY 4.0. https://fontawesome.com/license/free
* Feather, by Cole Bemis. MIT. https://github.com/feathericons/feather
* Material Icons and Material Symbols, by Google. Apache-2.0. https://github.com/google/material-design-icons
* Heroicons, by Tailwind Labs. MIT. https://github.com/tailwindlabs/heroicons
* Bootstrap Icons, by The Bootstrap Authors. MIT. https://github.com/twbs/icons
* Lucide, by Lucide Icons and Contributors. ISC. https://lucide.dev/license
```

---

## Changelog

Changes are listed by version in [CHANGELOG.md](./CHANGELOG.md), from 1.1.0 on; earlier entries are listed by date. Each plugin's readme names the bpl-tools version its build uses, and if a component or prop is missing from your clone, look up the version that added it and check out that tag or newer. See [Versions and the exact source of a release](#versions-and-the-exact-source-of-a-release).

Recent highlights in this repository (the full history, including what moved to `bpl-tools-pro` in 3.2.0, is in [CHANGELOG.md](./CHANGELOG.md)):

| Date | Change |
|---|---|
| 2026-12-06 | `GoogleFontsProvider`: Typography follows a plugin's "Load Google Fonts" setting |
| 2026-12-05 | Setting cards in `Admin/Settings`; `Admin/Demos` opens each demo in a new tab |
| 2026-12-04 | Template Library Connect screen (consent) |
| 2026-07-29 | `defaultValue` prop on `BtnGroup` and `BButtonGroup` |
| 2026-07-15 | Template Library (`TemplateLibrary/`) |
| 2026-06-10 | Generated CSS is sanitised before injection |
| 2026-04-28 | `Notice` and `Badge` components |
| 2026-02-24 | `HelpTooltip` component |
| 2025-09-06 | Lucide icon library |

---

## Contributing

Issues and pull requests are welcome. Because this library is consumed by many plugins simultaneously, please keep the following in mind:

1. **Backwards compatibility matters.** A breaking change here can break every bPlugins product at once. If you must change a component's API, add a new component or a new prop rather than modifying existing behavior.
2. **No new dependencies without discussion.** Every byte added here ships inside every consumer plugin.
3. **Keep components presentational.** Business logic belongs in the consumer plugin, not in `bpl-tools`.
4. **Keep modules free of import-time side effects.** `package.json` marks only stylesheets, the `Components` barrel and `Advanced/style.js` (it styles blocks on the page when imported) as having side effects, so webpack drops any other bpl-tools file a plugin doesn't use by name. If a file has to do work when it is imported, add it to `sideEffects`. If a barrel `index.js` imports a stylesheet, add the barrel.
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
