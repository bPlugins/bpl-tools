# Changelog

Notable changes to `bpl-tools`, newest first.

bpl-tools is versioned from **1.1.0** on. Each version is a `vX.Y.Z` tag on GitHub, and every plugin release names the version its `build/` was compiled from (readme → Source Code), so any release can be rebuilt from the public source.

Versions follow semantic versioning:

- **Major:** an existing component, prop or hook changes or goes away. Plugins may need edits before they build again.
- **Minor:** something new (a component, prop or hook). Existing code keeps working.
- **Patch:** fixes and styling.

**Adding an entry:** put it under **Unreleased** at the top. `npm run release:patch`, `release:minor` or `release:major` turns that section into the next version with today's date, tags it and pushes it (see `bin/release.sh`).

Entries before 1.1.0 are listed by the date the change was committed, because bpl-tools had no versions then. Entries before 2025 are grouped by month.

---

## Unreleased

## 3.2.1 — 2026-12-30

### Security

- `sanitizeSVG` keeps only elements and text. XML comments, processing instructions and CDATA (now plain text) can no longer turn into live HTML once the SVG is injected (`<!--><img onerror=…>-->`). Styles and url-valued attributes are checked with `cssLoadsResource` after removing comments, so `image-set()`, escaped `u\72l()` / `@\69mport` and comment-split names are caught; `url(#gradient)` still works. **Behaviour change:** a style that would load anything is dropped whole, and XML comments are gone from the output.
- `escapeHTML` reads tag names the way the browser does (`<a_ onfocus=…>` is shown as text), and a tag or `<!--` left open at the end is shown as text, so it can't take its `>` from the markup printed after it.
- `escapeHTML` decodes links with the browser's attribute rules again: `?a=1&section=2&copy=3` keeps its URL instead of becoming `§ion` / `©` (broken in 3.2.0). Encoded `javascript:` is still caught.
- New `sanitizeCustomCSS()` (`utils/common.js`), used by `Advanced/generateCSS.js` on Custom CSS: removes `@import` (escaped forms too), `expression()`, `behavior:`, `-moz-binding:`, `javascript:`, comments, `</style`, `<!--` and `-->`. Selectors, media queries and `url()` backgrounds stay. Who may save Custom CSS (`unfiltered_html`) is still for each plugin's PHP to check.
- `Advanced/style.js` builds CSS only for elements with a plain id and writes it with `textContent`.
- `utils/getCSS.js` cleans every background-image option, the icon gradient and `getBoxCSS()` values (`isValidCSS` / `sanitizeCSSValue`), so a saved value can't end its rule. Normal values give the same CSS; empty options print nothing instead of `background-position: ;`.
- `SolidBackground` and `ColorsControl` clean the colours they print in the editor.
- Getting Started step texts, changelog items, Onboarding bullets, features, tips and help texts go through `sanitizeHTML`. Bold, italic, code, links and line breaks stay; other HTML keeps only its text.
- `sanitizeHTML` and `SafeHTML` clean a parsed `<template>` and read each node's type and name with the browser's own getters, so a form field named `nodeType`, `tagName` or `remove` can no longer stop the cleaning and let an `onerror` through (since 3.2.0).
- `sanitizeSVG` removes prefixed elements and elements outside the SVG namespace, and `<title>` / `<desc>` (any letter case) keep only their text, so an empty `<style/>` in one can't style the page. An element with more than 200 attributes is removed. `overscroll-behavior` and `scroll-behavior` are no longer mistaken for `behavior:`.
- `sanitizeCSSValue` drops a value with an unclosed quote, bracket or parenthesis: one saved value (`0 '`, `calc(`) could turn the CSS after it, such as an image URL or another block's rules, into page-wide rules. `safeCSSUrl` also percent-encodes `< > { } ;`.
- `sanitizeCustomCSS` removes a Google Fonts `@import` whole (its address holds `;`), reads `\r\n` as one line break so `@\69\r\nmport` is caught, and drops text that keeps forming new removals after 10 passes.
- `escapeHTML` and the Custom CSS `@import` scan stay fast on long unclosed tags, strings and `url(` (100 KB took seconds).
- The colour palette CSS cleans every colour with `sanitizeCSSValue`.
- `sanitizeSVG` limits an icon's `<style>` to that icon: every rule matches only the icon (`:where(.bPlSvg-<hash>)`, no added weight), `@keyframes` get a name per icon, `@media` / `@supports` stay and other @-rules go. **Behaviour change:** an icon can no longer style the page. Gradient names with accents (`url(#Dégradé_sans_nom)`) and a gradient's `href="#id"` to another gradient of the icon now work.
- **Behaviour change:** Advanced custom CSS is limited to its own block (`Advanced/scopeCSS.js`): rules for `body`, the theme or other blocks no longer apply, `@font-face`, `@layer` and other page-wide rules are dropped, `@keyframes` get a name per block. Each block gets its own `<style>`, so an unclosed `{` or quote can't remove the next block's CSS.
- **Behaviour change:** `Advanced/style.js` no longer reads custom CSS from `data-bblocks-advanced`, which any Contributor can type. It reads it from a `<script type="application/json" data-bblocks-css>` tag inside that element, which the plugin's PHP prints only for CSS a trusted user wrote (readme → Custom CSS). Without the tag, the block's custom CSS is not applied on the page.
- The Template Library refuses template markup with a script, an `on…` attribute or a `javascript:` address, in the preview and on import. Thumbnails set `referrerPolicy` before `src`, so a reopened library no longer sends the site address.
- `Advanced/style.js` marks each element it styles with a random `data-bpl-adv-scope`, and the panel CSS, custom CSS, keyframes and animation match `#id` plus that marker: a typed `id="page"` can no longer style the theme's element. `generateCSS(id, …)` called without a scope prints the same CSS as before.
- On an admin screen the editor CSS from `generateCSS` matches only inside the editor canvas (`:where(.editor-styles-wrapper)`, no added weight), and its output never contains `</`, so CSS text can't close a `<style>`.
- The Template Library refuses a script address (`javascript:`, `vbscript:`, `data:text/html`) in any attribute that is not text, entity and whitespace tricks included. It also refuses a tag that is never closed (`<img src=x onerror=…`) in a block attribute, which the block's own markup could close, and an iframe whose `srcdoc` or an element whose `on…` attribute is set with `data-wp-bind--`.

### WordPress.org

- Pricing shows a shield for "Secure checkout" instead of a padlock.
- `AdvertiseCard` says "See what the Pro plan adds to the free version." instead of "unlock premium features"; its badge class is `bPlAdvertiseCardBadge` (was `badge`).
- The Onboarding wizard no longer hides admin notices (`.notice`, `.update-nag`, `.fs-notice`).
- **Behaviour change:** the Template Library counts a missing `consent` prop as "not connected" (Connect screen, no request). Only `consent={false}` loads without asking. Every current plugin already passes `consent`.
- Readmes: dashboard images are the plugin's own bundled files (no `ps.w.org` / `bplugins.com` URLs, no Pricing `logo`); the PHP samples check a nonce made for each action and clean posted data; the library list drops unused packages, adds `ace-builds` and credits the icon sets (Font Awesome Free CC BY 4.0, Bootstrap Icons MIT, Lucide ISC), which plugins shipping the icon library credit in readme.txt.
- `OurPlugins` builds its links to the Plugins and install screens from the new `adminUrl` prop (or `ajaxurl`), so they work on sites in a sub-folder; only `http(s)` or root-relative values are used.
- The Global Colors upgrade note names only what free lacks: "Extra named colors, ready-made palettes and saved palettes are part of the Pro plugin."
- The `Settings` default cleanup list no longer mentions tracking and analytics data.
- `.github/workflows/lint.yml` runs `npm ci --legacy-peer-deps` and `npm run lint` on each push to `main` and on pull requests.
- Feature Compare no longer offers "future updates" as a Pro benefit: free plugins get them from WordPress.org.
- The readme's library list names the packages that come with others (`diff-match-patch` Apache-2.0, `fast-equals`, `prop-types`, `@dnd-kit/accessibility`).

### Fixes

- `updateData` and `OverlayControl` start from `{}` when the saved value is `[]` (a block.json `{}` sent by PHP), `null` or missing, so the setting is saved instead of throwing or being lost on reload.
- `CustomCodeEditor` shows typed CSS during its 600 ms delay and saves it with the latest `onChange`, so a setting changed meanwhile is kept; text typed just before closing is saved.
- `TinyEditor` saves Code-tab button changes and doesn't crash on close without TinyMCE.
- `Gradient` and `PanelSelectControl` no longer call `onChange` on load (the post was marked changed). `PanelSelectControl` follows `value`.
- `BButtonGroup` highlights `0` and `''`, goes back to the first button when the value is removed, and doesn't crash without options.
- No crash without the `core/editor` / `core` store (Widgets, Customizer): `Dimension`, `Visibility`, `AdvBackground`, `FrontShortCode`, `OurPlugins`; without theme gradients: `Background`, `ColorsControl`, `IconControl`, `SolidBackground`; with a missing option in `MultiSelectControl`, a numeric font weight, or a product without a free plan / plan features in Pricing and Feature Compare.
- `getTypoCSS` keeps text sizes in other units (`pt`, `ch`, `vmin`…) and `clamp()`, `calc()`, `var()`; `'16'` becomes `16px`.
- Template Library: the magnifier no longer empties the list; with the Free/Pro filter a page without a match keeps Load More; Load More uses the server's total; Favorites finds favorites past the first 100; Import can be reached with the keyboard.
- Onboarding leaves after a save that returns no data, shows a message when a save fails, and a second Exit after a failed save leaves without saving.
- Settings shows a failed save as a warning (it showed a green tick). New optional `cleanupTexts` prop says what a plugin's uninstall really removes.
- Our Plugins matches installed plugins by exact folder name, so a Pro folder no longer marks the free plugin as active.
- **Behaviour change:** `Button` with `disabled` is really disabled (`onClick` doesn't run). `ItemsPanel` honours `minItem` in the 'single' and 'all' designs too.
- `ItemsPanel` (sortable) and `SortableControl` can be sorted with the keyboard (focusable handle, Space, arrow keys).
- `FrontShortCode` copies the whole shortcode (it cut it at 30 characters). `BDevice` no longer adds a click listener on every render. The changelog card no longer prints "0". `useWPOptionQuery` no longer reports an error for an option that was never saved. `MediaPlaceholder` no longer warns.
- Dashboard colour fallbacks like `rgba(var(--…-rgb, #6155F5), .1)` were invalid CSS; they are now RGB numbers.
- `SolidBackground` class names are `bPlSolidBgDropdown` / `bPlSolidBgPopover` (were `my-container-class-name` / `my-popover-content-classname`).
- `Device` sends the editor the English device name ("Tablet") and shows the translated one, so a translation no longer breaks the canvas resize and responsive values.
- `useWPAjax` runs every hook without `wp-util` (it returned early) and reports each failed try, so Settings shows its warning every time.
- Onboarding clears its save-failed message when a field changes. Getting Started slides the right way in right-to-left languages, and hidden tab panels are skipped by the keyboard.
- `Button` with `disabled` looks disabled. `BButtonGroup` buttons are `type="button"` with `aria-pressed`. The Template Library consent note uses an info icon, with a warning style.
- `getGradientCSS`, `getTypoCSS` and `getBorderCSS` no longer throw on malformed saved values (colours not an array, a number as font family or side).
- `CustomCodeEditor` no longer imports the CSS worker it never used (`useWorker: false`).
- `getTypoCSS` keeps font names with an apostrophe or brackets (`L'Oswald`, `Avenir Image (Pro)`) and encodes them in the Google Fonts address; an empty category falls back to `sans-serif`. A font size of many digits no longer freezes the page.
- In spacing, shadow and border values a part that is not valid becomes `0`, so the other parts keep their place.
- `HexColorControl` adds the transparency once (`#ff000080`, was `#ff00008080`); `ColorControl` works without theme colours.
- `BoxControl` can edit two named sides, accepts an empty value and its buttons have a type and a label. `Typography` keeps a size saved as text as the desktop size. `MediaArea` encodes SVG previews and refuses unsafe addresses.
- `CustomCodeEditor` also saves when it loses focus, so text can't move to the next item in a shared editor. Pricing shows a dash for an empty price and only the periods that have one. A failed Blocks switch goes back. The Onboarding error clears after an edit. Global Colors keeps a colour changed during a save.
- The Template Library shows an error instead of crashing without `wp-util`; its close button reacts to Enter and Space, and Preview / Favourite show with the keyboard and on touch screens.
- `/*#__PURE__*/` on the shared `svgSanitizer`, so a build that doesn't use it drops the SVG cleaner (and its `fetch`).
- `normalize-js-pot.js` keeps strings from any library folder next to the plugin (`../bpl-tools-pro/` too), not from `node_modules`. `release.sh` / `source-ref.sh` say why when the tags can't be fetched, and tag notes keep their `###` headings.
- Favourites requests no longer post `prefix`.
- Feature Compare ticks a free feature in the paid columns too.
- `OurPlugins` takes an optional `installedPlugins` (map or array) and then makes no request. Without it, it still reads the site's own plugin list from WordPress (`GET /wp/v2/plugins`, read-only) to show "Active" or "Activate in Plugins". A plugin active on the whole network now shows "Active".
- The Template Library's Connect button shows an error and stays usable without `wp-util`.
- The Advanced animation preview only looks for the block inside the editor canvas on admin screens, so a block id like `wpwrap` no longer animates a wp-admin element.
- Feature Compare counts and tags as Pro only what the Pro plan has and the free one doesn't, also with more than one paid plan; then each paid column shows its plan's name. An empty price gets no tab, and a paid plan without prices shows a dash, not $0, with no billing period.
- Template Library: a failed Disconnect now shows its error under the button, until the library is closed. Without `consent.ajaxAction` there is no Disconnect button, as it could do nothing.
- Getting Started links to another site get `rel="noopener noreferrer"`. The Welcome video caption is the `videoCaption` prop.
- Unused Pricing, Feature Compare, Demos and dashboard CSS classes removed.
- Shadow: the Blur field stops at 0, and a saved negative blur is used as 0. The browser dropped every shadow of the block for one negative blur. An emptied field is 0 too: the next value took its place, which could also drop the shadow.
- Shadow: "Add New Shadow" opens the new shadow for editing; the one open before stayed selected.
- Typography: fonts can be chosen with the keyboard (type or use the arrow keys, Enter chooses, Escape closes the list).
- Typography: choosing a font keeps the weight (or takes the font's closest one) instead of going back to 400. A text with no saved weight still gets 400.
- Colour picker: on a short screen it opens beside its button, so its top is no longer cut off.
- `BBlocksAds` links to bblockswp.com: WordPress.org closed the plugin's page.
- Typography: the Weight box has a "Default" option and shows the weight the text has. With no weight saved it showed 100, and 100 couldn't be chosen.
- The data deletion dialog in Settings closes with Escape, keeps the focus inside and gives it back afterwards (`useDialogKeyboard` in `hooks`).
- A saved number 0 for Line Height, Letter Spacing or a border radius is left out again, as before 3.2.0: blocks saved it to mean "not set", and `line-height: 0` drew the lines of a text on top of each other. A 0 chosen in the control is saved as text (`0px`) and still printed. The PHP samples in the Typography and BorderControl readmes do the same (`notZero()`): a plugin that copied them needs this change too.

### Translations

- Colour role names, palette messages, `useWPOptionQuery` errors and the `Device` labels go through `__()`.
- `i18n/babel-plugin-text-domain.js` finds library files by real path, by a folder named `bpl-tools` / `bpl-tools-pro`, or by `package.json` name, and warns once about other outside files. A plugin built with the Pro copy now also adds its domain in `bpl-tools/` files.
- `BoxControl` side names, `BDevice` titles and the `Badge` default "NEW" are translatable.

### Package

- **Breaking for plugins that import it:** `SelectPureControl` and the `select-pure` package are removed. Use `MultiSelectControl`, which takes the same `value`, `options` and `onChange` (it allows 10 choices unless you pass `limit`).
- Immer updated to 11.2.26 (was 11.2.14).
- **Breaking for plugins that import it:** `crownIcon` is renamed `trendIcon` in `utils/icons.js` and `Admin/utils/icons.js`, and draws a rising arrow instead of a crown (the Welcome link's icon is filled). `Notice`, the Template Library and the Welcome page use the new name.
- `dompurify` and `react-router-dom` removed (nothing in the library imports them). Unused `Components/IconControl/iconss.js` and `advancedSchema.json` deleted. `Advanced/style.js` added to `sideEffects`; `npm run lint` lints the real folders; `bin/release.sh` writes and commits the lock file too; `.vscode/` is no longer tracked; the dead `.css-wdf2ti-Wrapper` rule is removed.
- Unused `Admin/assets/image/support.png` deleted.
- `ace-builds` ^1.45.2 is a direct dependency (1.44.0 came through `react-ace`).

### Docs

- PHP samples: `GetCSS::cssValue()` mirrors `sanitizeCSSValue()`, with no `extract()`; `wp_safe_remote_get`; `edit_pages` / `manage_options` checks answer 403; `is_scalar` checks; translatable messages.
- Requirements: Node 22.19 for the library's own `npm ci`; `@wordpress/scripts` 27.9 in the plugin. Folder tree and rebuild steps updated.
- Onboarding readme: the nonce matches the handler, the sample reads back the saved options, `trendIcon` replaces the padlock, and the redirect runs once and not during AJAX. Template Library readme: `prefix` in the Quick Start, `wp_kses_post()` for template content, imported images and the referrer. The main readme's control sample builds. "Never shared" is now "Not shared while you browse".
- Readme PHP samples pass `JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT` to `wp_json_encode`; `${adminUrl}post-new.php` without a double slash; the start button sample encodes `title` and `content`; Template Library docs describe favourites per user (user meta); `OurPlugins` `adminUrl` documented.
- Onboarding: the AJAX dispatcher looks `model` and `method` up in a fixed list. Install steps use `npm ci` in each folder. Samples use a namespace, real props and valid ids; links to private repositories are gone.
- Readmes: the dashboard sample passes the saved `deleteDataOnUninstall` option, so Settings shows the real state after a reload, and an uninstall sample reads the same option. The icon credits name every set found, with a readme.txt block to copy. The Privacy section lists what is saved and where. Fixed the i18n, `SolidBackground`, `BtnGroup`, `Background`, `ColorsControl`, `BDevice` and `BorderControl` samples. The Google Fonts section says that the site's address is sent as the referrer. The PHP samples keep font names like `L'Oswald`, don't repeat background images by default and refuse a block list that is not text.

### Corrections to the 3.2.0 notes

- `escapeHTML` in 3.2.0 damaged links with `&section`, `&copy` etc. (fixed above). There is no `bPlGap30` class. Clicking the selected `BButtonGroup` option clears it only when the control gets a `defaultValue`.
- `sanitizeHTML` also keeps a space at the start of a text (2.3.1 removed it), so a unit such as `" kg"` now shows with its space.
- `isValidCSS` prints a numeric 0, but not for Line Height, Letter Spacing or a border radius (see Fixes).

## 3.2.0 — 2026-12-24

- `Components/style.scss`: the button groups (`BtnGroup`, `BtnGroupPro`, `SpaceControl`), now `ToggleGroupControl`s, get the old BtnGroup look again in panels and popups: the selected option is blue with white text or icon, the others are dark, and hovering one turns it orange with white text. The old `.components-button` rules stay for plugins that still build their own button group.
- `BtnGroup`, `BButtonGroup`: clicking the selected option no longer saves an empty value. The click clears the choice only when the control is given a `defaultValue` (it then sets that value); without one it does nothing. `Typography`'s text transform passes `defaultValue=''`, so it can still be cleared. Plugins that rely on click-to-clear elsewhere should pass `defaultValue`.
- `Deprecated/SpaceControl`: going from 4 sides to 2 keeps the units (1em and 3em give 2em; with different units the first side is kept). A click on the active side mode changes nothing.
- `Advanced` → Hide on Tablet now hides only between 641px and 1024px, so a block shown on mobile stays shown there. New `tabOnlyBreakpoint` in `utils/data`.
- 0 is now a value: a background or border transition of 0, overlay opacity 0, and overlay saturation, brightness, contrast or z-index 0 are printed instead of falling back to the defaults.
- `AdvBackground` image position: Top Right, Bottom Center and Bottom Left gave the wrong positions; they are now `right top`, `center bottom` and `left bottom`. A saved `right center` shows as Center Right.
- `Gradient`: the angle control starts at 0, the angle the CSS uses when none is saved (it showed 90).
- `Background`: the Attachment reset button works (it reset a field that does not exist).
- Background image URLs keep brackets, quotes and spaces (percent-encoded), so `photo(1).jpg` loads; they were removed before.
- `sanitizeHTML` keeps `mark`, `code`, `sub`, `sup`, `s`, `u`, `del`, `ins`, `small`, `kbd` and `abbr`, and unwraps other tags so their text stays (it deleted them with their text). `script`, `style`, `iframe`, `svg`, form fields and similar are still removed with their content.
- `ItemsPanel`: the single and all designs pass extra props on to `ItemSettings`, as the sortable design already did.
- `ItemsPanel` sortable: after a drag the open item stays open at its new place (`setActiveIndex` gets the new index).
- `TinyEditor`: edits keep the latest `onChange` and value (before, the first ones were used, so other fields saved since the editor opened were lost), and typing in the Code tab is saved.
- `useWPAjax`: a reply that arrives after a newer request is ignored; `saveData` / `refetch` return the request.
- Template Library: a failed template list shows its error instead of "No Templates Found!!", and a failed import shows a message under the template's button.
- Template Library: the All/Free/Pro filter shows only when the catalog has Pro templates, so a free plugin whose server leaves them out no longer offers an empty "Pro" list.
- `escapeHTML`: kept tags are written again from their allowed attributes, so unquoted or slash-separated event attributes (`<a onclick=…>`, `<b/onmouseover=…>`) no longer get through; `href` must be a safe URL, `style` must not load anything, and `target="_blank"` links get `rel="noopener noreferrer"`.
- `sanitizeHTML` drops a `style` attribute that would load something (`url()`, `image-set()`, CSS escapes…). New `cssLoadsResource()` in `utils/common`; `sanitizeCSSValue` uses it and now also refuses `src()`.
- Dashboard header: "Upgrade Pro" uses an arrow icon instead of a padlock.
- Removed unused CSS: the video modal (`.bPlVideoModal*` and its two keyframes; dashboard videos open on YouTube) and `.bPlInspectorInfo .onSale`.
- `package-lock.json` is committed (it was ignored), so `npm ci` installs the dependency versions this release was built with.
- `Typography`: changing a setting no longer throws when the saved value is `[]` (a block.json default of `{}` reaches the editor as `[]`).
- Template Library favorites: the hearts stay disabled until the saved favorites have loaded, saves run one after another from the full list, and a failed load shows an error with Try again (before, a click while loading or after a failure could overwrite the saved favorites).
- Template Library: a failed Load More keeps the templates already shown and offers Try again under the list; the Favorites tab shows its loading error with Try again instead of "No Templates Found!!", shows a spinner while the saved favorites load, and clears the error once no favorite is left to load.
- Template Library: when only the categories fail, the sidebar shows the error with Try again, and the templates and Load More stay. The Modal and Sidebar take `mainError` and `retryMain`.
- Animations: duration and delay are converted from seconds to milliseconds (`1` was 1 ms), a missing duration is 400 ms, and the Animation panel's default duration is 0.4 s. New `secondsToMs()` in `utils/common`.
- Animation preview in the editor finds the block inside the editor iframe, plays it while any part of it is on the screen (so a block taller than the canvas shows), and plays it again only when the animation settings change. A setting that rewrites the block's classes (Columns, Layout) no longer hides it, and Animation "None" removes the preview. New `getEditorDocuments()` and `queryEditorElement()` in `utils/common`.
- A border width or separator height below 1 (`0.5px`, `0.3em`) is printed; it was read as 0 and left out.
- `isValidCSS` prints a numeric 0 (opacity 0, z-index 0) instead of nothing. Z-index 0 also gets `position: relative`, so it works.
- `getIconCSS`: an icon size of 0 prints `font-size: 0px` (it kept the inherited size); an empty size prints none.
- `useWPOptionQuery`: a failed load (403, network) ends loading and sets `isError` with the server's message; it waited forever before.
- `ItemsPanel`: Duplicate places the copy right after the original and opens it, in every design. A text `id` or `_key` gets a new value with the original as its prefix; a number `id` is copied unchanged, because Document Library and Image Gallery keep the file's Media Library id there.
- `ItemsPanel`: removing an item keeps the open item open. In the sortable and single designs, removing the open item opens the one before it, and a list whose items are all closed stays closed. In `design='all'` the open panels move with their items, and removing one opens no other.
- `BorderShadow`, `Advanced` background: a transition of 0 shows 0 in the slider (it showed 0.4).
- `IconControl`: a size or other value of 0 shows 0 instead of the default.
- `AdvBackground`: drawing the tabs no longer saves; only choosing a different tab does.
- `MediaControl`: typing an image address no longer warns about a controlled/uncontrolled input.
- `Background`: a saved Attachment, Repeat or Size of Default (`''`) shows Default, not the block's default.

- `Components/BtnGroup` and `Components/Deprecated/SpaceControl` are now WordPress `ToggleGroupControl`s, because `ButtonGroup` is deprecated. Text options use `ToggleGroupControlOption` and icon options use `ToggleGroupControlOptionIcon`. BtnGroup keeps its props and its `(value, def)` onChange; clicking the selected option again still gives `defaultValue`. Its `size` prop no longer has an effect: the group is 40px high. The old `.bPlBtnGroup .components-button` styles stay for plugins that still build their own button group.
- `Components/AdvBackground`: no Video tab: video backgrounds are Pro only, and bpl-tools-pro keeps them. The `isVideo` prop and the `video` value are gone, and `getAdvBGCSS` no longer adds a `<video>` element for `type: 'video'`. A block saved with a video background shows no background, and its settings open on the Color tab. No plugin built on bpl-tools showed the tab, because `Advanced` always passed `isVideo={false}`.
- **Breaking — free code only.** bpl-tools now holds only what a WordPress.org (free) plugin may ship. Pro plugins move to **bpl-tools-pro** (`../bpl-tools-pro`), which keeps everything, with this repo's history.
- Removed (Pro only, now in bpl-tools-pro): `ProControls` (`AboutProModal`, `BControlPro`, `BtnGroupPro`, `SelectControlPro`, `RadioControlPro`, `PremiumPanel`, `PremiumBadge`, `ProAds`, `ProModal`), `hooks/usePremium`, `hooks/usePremiumInEditor`, `GlobalColors/Pro` and the `extension` option of `enableGlobalColors`, `Admin/Activation`, `Admin/DealPage`, `Admin/BFCMBanner`, `Admin/MultiPlanPricing`, `Admin/FSCheckoutButton`, `Admin/FSCheckoutForm`, `Admin/Overview`, `Admin/Welcome/ProAds`, the components `AdvMotionEffects`, `AdvFloating`, `AdvPosition`, `AdvTransform` and `Mask`, and `getTransformCSS` / `getMaskCSS` in `utils/getCSS`. `Advanced` no longer prints position, floating, motion-effect, transform or mask CSS.
- No more `Free` / `Base` variants: the free version of each module is now the module itself, with no `isPremium` prop. `Admin/Blocks` (`index`, `Card`, `Block`), `Admin/Header`, `Admin/Welcome`, `Admin/Welcome/Overview` and `Advanced` were the `Free` files. `Admin/Pricing` and `Admin/FeatureCompare` were the `Base` files: they take the plan data as `product` and request nothing; the versions that fetched from api.bplugins.com and the `PricingBase` / `FeatureCompareBase` exports are gone. A plugin changes `Header/Free` → `Header`, `Welcome/Free` → `Welcome`, `Welcome/Overview/Free` → `Welcome/Overview`, `Blocks/Free` → `Blocks`, `Blocks/CardFree` → `Blocks/Card`, `Advanced/Free` → `Advanced`, `Pricing/Base` → `Pricing`, `FeatureCompare/Base` → `FeatureCompare`.
- Moved: `ProControls/FrontShortCode` → `Components/FrontShortCode`, `ProControls/AdvertiseCard` → `Components/AdvertiseCard` (the "Go for Pro Plan" card only; its `isPremium` "Get Support" variant is gone).
- `Components/ItemsPanel`: no `premiumProps`. `Notice` keeps its `premium` status for "available in the Premium version" notes.
- **Breaking:** the spacing helpers in `Components/style.scss` are prefixed: `gap*` → `bPlGap*`, `mt*` → `bPlMT*`, `mb*` → `bPlMB*`, `ml*` → `bPlML*`, `mr*` → `bPlMR*` (same values: 0, 3, 5, 10, 15, 20, 30, 35). Every bpl-tools component uses the new names. A plugin that writes `className='mt20'` in its own code loses that spacing until it switches to `bPlMT20`.
- `Components/style.scss`: removed the editor-wide rules `.edit-post-visual-editor .editor-styles-wrapper { max-width: inherit }`, `.wp-block[data-align='full'] { max-width: 100% }` and `.components-button.has-icon .dashicon { margin: 0 }`. They changed every block and icon button in the editor, not only ours.
- Generic class names are scoped or prefixed (camelCase): `Admin/Blocks` `.dashboardBlocks` now sits under `:where(.bPlDashboardBlocks, .bPlDashboardBlocksCard)` (same specificity); `PanelSelectControl` `anchor-list-admin-panel` → `bPlAnchorListAdminPanel`, `anchor-admin-panel-list(-plus-icon)` → `anchorAdminPanelList(PlusIcon)`, `popover-anchor-admin-panel` → `bPlPopoverAnchorAdminPanel`; `SolidBackground` `panel-custom-color-control-container` → `bPlPanelCustomColorControlContainer`; deprecated `ImageControl` `editImageHolder` → `bPlEditImageHolder`; `RadioControlPro` `radioControlRadioControlPro` → `bPlRadioControlPro`, label classes → `radioControlLabelContainer`, `radioControlLabelPro`, `radioControlOpacity75/50`.
- **Breaking:** `BControlPro`'s Pro tag class `labelPro` → `bPlLabelPro`. Its styles no longer reach every core token-field label: only `.bPlLabelPro` and `.bplOpacity75` inside `.components-form-token-field__label` are styled, and the input/toggle dimming applies inside `.bplProIdentifier` only. A plugin that prints its own `<span className='labelPro'>` and relies on our pill style must switch to `bPlLabelPro`.
- `Admin/DealPage`: keyframes `dealFloat` → `bPlDealFloat`.
- Removed `docs/` (`dashboard-implementation-guide.html`, `migration-guide.html`); the component readmes and this changelog are the documentation.

## 3.1.2 — 2026-12-20

- `package.json`: removed `react-sortable-hoc`. Nothing imports it, and its React 16/17 peer range made a plain `npm install` fail with ERESOLVE, so a plugin readme's build steps can now be followed word for word.
- `utils/getCSS.js`: `getShadowCSS`, `getMultiShadowCSS`, `getSeparatorCSS`, `getMaskCSS` and `getOverlayCSS` clean every saved value with `sanitizeCSSValue`, so a value can no longer end its declaration or rule and restyle the page. Mask `size.type` and `repeat` and the overlay `filter` property only take their listed values; the overlay's filter amounts and `zIndex` must be numbers. An unknown mask shape prints no mask instead of throwing, and a mask with no shape type uses Circle, as the control shows. Valid saved values give the same CSS as before.
- `Advanced/generateCSS.js`: `overflow` takes only `auto`, `hidden`, `visible`, `scroll` or `clip`, and the background, border and transform transition times must be numbers (otherwise their defaults).
- `Advanced/style.js`: starts AOS only when it is loaded, instead of throwing a TypeError on pages without it.
- The Pro badge style of the block list (`.blockProBadge`) moved to `Admin/Blocks/pro.scss`, which only the Pro `Block.js` imports, so free builds that use `Admin/Blocks/Free` don't ship it. Removed the unused `.templateProBadge` rules from `TemplateLibrary/style.scss`.
- Prefixed animation names: `toastSlideInUp` → `bPlToastSlideInUp` (Admin/Blocks), `slideUp` → `bPlTemplatesSlideUp` (TemplateLibrary), `open` → `bPlIconLibraryOpen` (IconLibrary).

## 3.1.1 — 2026-12-19

- `.bPlTabPanel` (Components/style.scss): a hovered or focused tab button no longer gets the `::before` background that WordPress components add, so the tabs keep only their own highlight.

## 3.1.0 — 2026-12-19

- New `Advanced/Free` (`AdvancedFree`): the Advanced panel for WordPress.org free builds. It takes the same props as `Advanced` except `isPremium`, and leaves out Motion, Floating, Position, Transform, Mask and the video background, so a free bundle has no premium flag and no hidden Pro panel code (guideline 5). Saved values of those sections are untouched, and `generateCSS` / `style.js` still apply them. b-blocks 2.2.1 uses it.
- New `Admin/Blocks/Free` (`BlocksFree`) and `Admin/Blocks/CardFree` (`BlocksCardFree`): the block manager and its overview card without `isPremium`, the Pro badge, the "Get Pro" link or `ProModal`. Same props as `Blocks` / `BlocksCard` otherwise; `CardFree` also takes `visibleCount` (default 9). They share the new `Admin/Blocks/useBlockToggles` hook and `Admin/Blocks/BlockFree` row.
- `Advanced` (`index.js`), `Admin/Blocks` (`index.js`), `Card.js` and `Block.js` are unchanged, so Pro builds and other plugins build as before.

## 3.0.1 — 2026-12-17

- `TemplateLibrary`: `consent` takes `tracking` (default `true`). `tracking: false` hides the "Templates you import or favorite" row of the Connect screen, for a plugin that never reports imports or favorites (b-blocks 2.2.0 passes it). Existing plugins are unchanged.

## 3.0.0 — 2026-12-13

- **Breaking:** `Admin/Onboarding` feature rows no longer take `locked`. A row now takes `icon` (default: tick) and `muted` (grey icon and a filled badge; classes `isMuted` / `isFilled` instead of `locked` / `isPro`). The component no longer bundles a padlock, so a WordPress.org build that never passes one ships no lock UI (guideline 5). Pro builds pass `muted: true, icon: lockIcon` (from `Admin/utils/icons`) for the rows they used to mark `locked`.

## 2.3.1 — 2026-12-10

- `Admin/FeatureCompare/Base`: the default CTA title is now "Want the Pro features?" and the default hero line "See what Pro adds to the free plugin." instead of "Ready to unlock everything?" and "See exactly what unlocks when you upgrade.". WordPress.org reviewers read "unlock" in a free plugin's bundle as locked features (guideline 5), and the defaults stay in the bundle even when a plugin passes its own `hero` and `ctaBanner`.

## 2.3.0 — 2026-12-10

- `Admin/OurPlugins` no longer loads anything from WordPress.org. The plugin list, its stats and the icons are bundled (`Admin/OurPlugins/data.js`, and SVG icons in `Admin/OurPlugins/icons/` that the build inlines), so the page makes no request to another server. Each card shows its active installs under the name, where the version number was, and no longer shows downloads or a version. The list has the seven bPlugins plugins open on WordPress.org plus `b-slider`, `advanced-post-block`, `html5-audio-player` and `b-blocks` (closed for review, listed without stats: `rating` and `activeInstalls` are optional and a card hides what it lacks); `slugs` now picks from that list instead of the old default slug list.

## 2.2.0 — 2026-12-10

- New `Admin/Pricing/Base` (`PricingBase`) and `Admin/FeatureCompare/Base` (`FeatureCompareBase`): the same pages for plan data the plugin passes in as `product`. They make no request, so a WordPress.org free build that imports them has no `api.bplugins.com` call, which reviewers flag as phoning home. `Pricing` and `FeatureCompare` work as before: they fetch the data when the page opens and render the Base component.
- `Admin/OurPlugins` no longer installs or activates plugins. It called the core `/wp/v2/plugins` REST route, which WordPress.org reviewers flag under "Changing Active Plugins". A card's button now links to WordPress's own screens: **View & Install** opens the plugin's details screen (`plugin-install.php?tab=plugin-information`), where WordPress installs it, and **Activate in Plugins** opens the inactive plugins list. The `installing`, `activating`, `success` and `error` states and the `@wordpress/api-fetch` import are gone.

## 2.1.1 — 2026-12-09

- Immer 11.2.14 (was 11.1.21).
- TemplateLibrary: the button on a Pro template reads "Get Access" (was "Get Pro"), and the Pro colour (that button, the Pro filter, the Pro badge style) is blue `#2563eb` (was orange). These rules are one class stronger, so another plugin's older copy of the library styles on the same page no longer turns them orange.

## 2.1.0 — 2026-12-09

- Free variants of the dashboard, for WordPress.org builds: `Admin/Welcome/Free`, `Admin/Welcome/Overview/Free` and `Admin/Header/Free` take the same props without `isPremium`. They show the Free Plan badge, the "Upgrade to Pro" / "Upgrade Pro" links and the help cards, and have no ProAds panel. A free plugin that imports them ships no plan flag and no Pro ad panel. `Admin/Welcome/Overview/Base` (props `planBadge`, `upgradeLink`) and `Admin/Header/Base` (prop `buttons`) are the same components without a plan. The existing `Welcome`, `Overview` and `Header` work as before; the Pro Plan badge styles moved to `Overview/pro.scss`, which only `Overview/index.js` loads.
- `TemplateLibrary`: a template's button that links to the pricing page has the class `toPricing` instead of `isPro`.
- `Admin/FeatureCompare`: plan cards have the classes `fcPlanFree` and `fcPlanPro` instead of `isFree` and `isPro`.
- `Admin/Demos` no longer reads the unused `isPremium` prop.
- `TemplateLibrary`: new `sendContent` prop (default `true`). With `false` the import request carries only the template's id and type, and the template is inserted from the copy already in the browser. When the plugin's PHP answers the import without markup, that copy is used too. For a plugin whose PHP only reports the import, so it never has to read block markup from the request.
- Security: `getBorderBoxCSS()` cleaned only a border given as one value. A border given per side (`top`, `right`, `bottom`, `left`) was written into the stylesheet as saved, so a contributor could add their own CSS rules through a block's border setting. Every width, style and color now goes through `sanitizeCSSValue()`.

## 2.0.2 — 2026-12-08

- The dashboards no longer play videos inside the page. The Welcome banner, the Getting Started "Watch Tutorial" button, the older `Admin/Overview` banner and the Onboarding step video are now links that open the video in a new tab (`target="_blank" rel="noopener noreferrer"`) over the plugin's own thumbnail. No YouTube player loads, so nothing is requested from YouTube until the user follows the link. Onboarding also stops using YouTube's thumbnail (`i.ytimg.com`) when a step has no poster; it shows the plain brand-coloured background instead. YouTube embed, share and Shorts URLs all open the normal watch page. New helpers in `Admin/utils/video.js`: `getYoutubeId()` and `getVideoLink()`. `media.isYoutube` is no longer needed but is still accepted.
- Welcome page Pro card: the heading reads "Go {plugin} Pro & Unlock Everything!" instead of "…Unlock More!".

## 2.0.1 — 2026-12-08

- `Admin/style.scss` no longer hides admin notices. It hid every `.notice` and Freemius notice (`.fs-notice` and the rest) on any screen that loads the dashboard styles, including WordPress's own notices and other plugins' notices. They show normally again.

- The `.labelPro` alignment rule (which pushes the "Pro" tag to the end of a control's label) moved from `Components/style.scss` to `ProControls/BControlPro/BControlPro.scss`. A plugin that doesn't use `BControlPro` no longer ships any Pro-tag CSS; Advanced Post Block free's editor CSS has none now. Plugins that use `BControlPro` look the same. A plugin that writes `<span className='labelPro'>` itself without importing `BControlPro` loses the alignment and should add the rule to its own stylesheet.

## 2.0.0 — 2026-12-06

- **Breaking: Google Fonts are off by default.** `getTypoCSS()` returns an empty `googleFontLink` until the plugin calls `setGoogleFonts({ enabled, settingsUrl })` or `setGoogleFonts(true)` (new `utils/googleFonts.js`), and `<Typography />` shows the "Google Fonts are off" note instead of the "Load Google Font" toggle while it is off. Each plugin bundles its own bpl-tools, so the switch is per plugin; call it in the editor and the view script. **Plugins that print `googleFontLink` load no Google Font after updating until they call it.** A free plugin should tie it to an administrator setting; see "Google Fonts off until an administrator turns them on" in `Components/Typography/readme.md`. `GoogleFontsProvider` still works, but only for the note. Advanced Post Block free follows its setting; Pro calls `setGoogleFonts(true)`. Release this as a major version.
- `Admin/BFCMBanner`: the "Upgrade to %s Pro" string has a translator comment, so make-pot no longer warns about it.
- **Breaking: removed `Admin/lib/fs.js`**, the bundled, minified Freemius Checkout script. Every buy button (`Admin/Pricing`, `MultiPlanPricing`, `FeatureCompare`, `DealPage`, `FSCheckoutButton`) is now a link that opens the Freemius hosted checkout in a new tab, built by the new `Admin/utils/checkout.js` (`getCheckoutUrl`, `checkoutLinkProps`). No third-party script ships in a plugin, and nothing loads before the click. `options` callbacks, objects and `image` are ignored, since they can't travel in a URL; `public_key` and `logo` are no longer needed. Plugins that imported `Admin/lib/fs` themselves must switch to `checkoutLinkProps`: done in Countdown Time, Content Slider Block and their Pro versions. b-blocks and b-blocks-hayat ship their own copy.
- **Security:** content from other servers is no longer rendered with `dangerouslySetInnerHTML`, not even after cleaning. Feature names from api.bplugins.com (`Admin/Pricing`, `Admin/MultiPlanPricing`, `Admin/FeatureCompare`), plugin names and descriptions from api.wordpress.org (`Admin/OurPlugins`) and category labels from the template server (`TemplateLibrary` sidebar, which wasn't cleaned before) now go through the new `SafeHTML` component. A script, event handler, iframe or `javascript:` link in that data can't run.
- Added `SafeHTML` (`Components/SafeHTML`, exported from `Components` with `htmlToReact`). It parses an HTML string in an inert `DOMParser` document and builds React elements from it: only `b`, `strong`, `i`, `em`, `span`, `a` and `br` (or the `tags` you pass), with `class`, a safe `href` and `target="_blank"` (which always gets `rel="noopener noreferrer"`). Text in other elements is kept; `script`, `style`, `iframe`, `svg` and form fields are dropped with their content. See `Components/SafeHTML/readme.md`.
- `TemplateLibrary`: template preview links and thumbnails, and `Admin/OurPlugins` plugin icons, must be `http(s)` URLs. Anything else, such as `javascript:` or `data:`, is ignored.
- Every SVG string is run through `sanitizeSVG()` before it is injected. `IconLibrary`'s selected-icon preview needed it most: the saved `value` is a block attribute, so anyone who can edit the post could otherwise put a script in the editor of whoever opens the post next. The icon grid (bundled icons, each cleaned once and cached) and `Admin/Demos` category icons now go through it too. Rule for new code: see Contributing in the readme.
- `sanitizeHTML(input, { style: false })` also drops `style` attributes, and links that open a new tab always get `rel="noopener noreferrer"`. Without the option it keeps `style` as before, so existing callers are unchanged.
## 1.1.0 — 2026-12-06

- **Removed `ModernAdmin/` and `LagacyAdmin/`.** Use `Admin/`. b-blocks and b-blocks-hayat still import from `ModernAdmin/` in `src/admin/Dashboard/Dashboard.js` and must move to `Admin/` before their next build.
- `Admin/BFCMBanner` strings no longer pass the `'bpl-tools'` text domain, so they take the plugin's domain at build time like every other bpl-tools string.
- **bpl-tools now has versions, starting with this one.** `npm run release:patch`, `release:minor` or `release:major` (`bin/release.sh`) bumps `package.json`, turns this Unreleased section into the version's notes, tags `vX.Y.Z` and pushes. Add new entries under Unreleased.
- Added `bin/source-ref.sh`, so a plugin release can be rebuilt from GitHub. Run from a plugin's release scripts, it refuses to build unless bpl-tools is clean and checked out at a released version (`check`), records that version in the plugin's `.bpl-tools-ref` and readme Source Code line (`stamp`), confirms the record before the testing branch is pushed (`verify`) and checks that the version's tag is on GitHub at release (`confirm`). Advanced Post Block free and Pro use it.
- `package.json` now declares `sideEffects`, so webpack leaves out bpl-tools modules a plugin doesn't use, together with their SCSS. Before, importing one control from the `Components` or `ProControls` barrel pulled every control into the build. Advanced Post Block's editor bundle went from 1.2 MB to 382 KB, mostly Ace from the unused `CustomCodeEditor`, and its editor CSS from 84 KB to 53 KB. Only stylesheets, the two barrels (they import shared SCSS) and `Admin/lib/fs.js` (imported only for the Freemius checkout) are marked as having side effects. **A new file that does work when imported (registers something, sets a global, or is imported without names) must be added to that list**, or webpack drops it.
- Added `GoogleFontsProvider` (`Components/Typography/GoogleFonts.js`, exported from `Components`). A plugin that keeps Google Fonts off until an administrator turns them on reads its consts once in `Edit.js` (`{ enabled: Boolean(prefixgooglefonts ?? false), settingsUrl: prefixgooglefontsurl ?? '' }`) and wraps its settings in the provider. While `enabled` is false, every `<Typography />` inside shows a note instead of the "Load Google Font" toggle: a "Turn on Google Fonts" link for administrators, "ask an administrator" for everyone else. Without a provider nothing changes. Setup, including the PHP and the settings card: **Google Fonts off until an administrator turns them on** in `Components/Typography/readme.md`.
- `Typography`: the Google Fonts note shows only once a font other than Default is chosen, and is styled as a notice. `googleFontsNote` now accepts a React element and overrides the provider's note.
- `TemplateLibrary`: redesigned Connect screen. It lists what is shared while browsing, notes that imports and favorites are reported only with usage tracking, and says what is never shared. Thumbnails now load with `referrerPolicy='no-referrer'`, so the template server no longer receives the site address.
- `TemplateLibrary/README.md`: the Quick Start now includes the Connect step (wrapper props, PHP state, `has_consent()` gate) with a checklist.
- `Admin/Settings/readme.md` documents `children` setting cards; the main readme lists Google Fonts and the Template Library under External Requests.

## 2026-12-05

- `sanitizeCSSValue` (`utils/common.js`): a value can no longer end its declaration (`;`), use CSS escapes (`\`), open a comment, or load anything (`url()`, `image-set()`, `@import`, …). `isValidCSS` prints nothing when nothing is left of the value.
- `CustomCodeEditor`: dropped Ace's unused HTML worker and snippets. The snippets carried cdnjs html5shiv URLs that WordPress.org reviewers flag as remote files.
- `Typography`: optional `googleFontsNote` prop replaces the "Load Google Font" toggle when a plugin keeps Google Fonts off. Superseded by `GoogleFontsProvider` on 2026-12-06.
- `Admin/Settings`: optional `children`, shown as extra setting cards above the Danger Zone.
- `Admin/Demos`: `demoInfo.openInNewTab` opens each demo on its own site in a new tab instead of a preview frame, so the dashboard loads nothing from the demo site.

## 2026-12-04

- `GlobalColors`: ready-made palettes, My palettes and custom colors moved to `GlobalColors/Pro` and are reached only through `enableGlobalColors({ extension })`, so a free build contains no Pro code. See `GlobalColors/readme.md`.
- `TemplateLibrary`: a Connect screen (consent) blocks every request to the template server until an administrator agrees. `canImport` replaces `isPremium`.
- Admin: no web font import; product data requests are sent without credentials.

## 2026-09-30

- bpl-tools strings can now be translated in the plugin that uses them. Add `i18n/babel-plugin-text-domain` to the plugin's `babel.config.js`: while the plugin builds, it gives every `__()` call under bpl-tools the plugin's text domain. Until now these calls had no domain, so only WordPress core's translations applied to them. See `i18n/readme.md` for the setup.
- Added `i18n/normalize-js-pot.js`, a shared replacement for the `bin/normalize-js-pot.js` copy each plugin had. It now keeps bpl-tools strings in the plugin's JS POT instead of dropping them, and it takes the editor bundle path, so plugins whose editor script isn't `build/index.js` can use it.
- `Admin/Settings`, `Components/MediaControl`, `Components/ItemsPanel` and the `ProControls/ProModal` default description no longer pass template literals to `__()`. The POT extractor skipped those strings; they now use `sprintf()`. `ItemsPanel`'s default `itemLabel` ("Item") is translatable too.

## 2026-09-29

- `TemplateLibrary` imports now send the pattern `id` and `type` along with `original_content`, so the plugin's import handler can report the import to the pattern library as a download. See the new **Analytics** section in `TemplateLibrary/README.md` for the server-side ping.
- `TemplateLibrary` no longer fetches templates when the editor loads. Templates load when the modal opens, and every filter change while it is open fetches as before. This stops two catalog requests per editor load, which the pattern library now counts as someone browsing templates. `useTemplates` takes a new trailing `enabled` argument (default `true`).

## 2026-08-15

- `Admin/Welcome/GettingStarted` accepts a `docs` URL per tab. When the active tab defines one, the bottom documentation link points at it and the heading becomes "Read the *{tab label}* Documentation" (the generic blurb is hidden); tabs without `docs` fall back to `pages.docs` and the original heading.
- Added a **Read Documentation** button beside the start button in `Admin/Overview` and `Admin/Welcome/Overview`. It renders only when `pages.docs` is set.
- `Components/Badge` gained `icon` and `size` (`'small' | 'regular' | 'medium'`) props, plus a restyle: square corners, lighter weight, and tighter padding on the default size.
- Switched the admin stylesheets from `@import` to `@use ... as *` for `__variables`, which silences the Dart Sass `@import` deprecation warnings.

## 2026-07-29

- Added a `defaultValue` prop to `Components/BtnGroup` and `Components/BButtonGroup`. Clicking the already-selected button now emits `defaultValue` (default `''`) instead of re-emitting its own value, which makes a button group deselectable.
- Added this changelog.

## 2026-07-28

- Added a tutorial button to each Getting Started and Onboarding card.

## 2026-07-22

- Updated the dashboard Pricing page and the Template Library.

## 2026-07-21

- Added favourites to templates.

## 2026-07-18

- Extended the template set.

## 2026-07-15

- Added the **Template Library** (`TemplateLibrary/`).
- Fixed the missing component header in the Template Library.

## 2026-07-12

- Style refresh across admin components.

## 2026-06-25

- Updated the border control.

## 2026-06-24

- Added **multi-plan pricing** to the dashboard Pricing page, with styling to match.

## 2026-06-11

- Components can now be imported from a single entry per component folder.

## 2026-06-10

- Generated CSS is sanitised before being injected.
- Updated the toggle style.

## 2026-06-07

- Corrected admin margin styles.

## 2026-05-23

- Added the guide page to the dashboard.
- Fixed admin dashboard layout issues.

## 2026-05-22

- Added the rebuilt **modern dashboard** (`ModernAdmin/`). `LagacyAdmin/` is kept for plugins still on the older layout — do not use it for new plugins.
- Updated the Blocks and Plugins admin pages.

## 2026-05-19

- Restored the previous admin entry points alongside the new dashboard.

## 2026-05-13

- Added `LICENSE.md` (GPLv2-or-later) and the public `readme.md`.

## 2026-05-09

- Added an `image` prop to the support card and bundled the support image locally.

## 2026-05-06

- Added the community card.
- Styling for deprecated controls.

## 2026-05-05

- Replaced deprecated `@wordpress/components` API usage across controls.

## 2026-05-04

- Added the `PremiumPanel` and `PremiumBadge` components for gating pro-only controls.

## 2026-05-03

- Added SVG icon support to the media control.

## 2026-04-28

- Added the `Notice` and `Badge` components (`Notice` refined 2026-04-29).

## 2026-04-23

- Added the advertise card.

## 2026-03-29

- Fixed label rendering.

## 2026-03-04

- Fixed the B Blocks product name in the dashboard.

## 2026-02-28

- Added a loading state to the Demos tab.

## 2026-02-24

- Added the `HelpTooltip` component.
- Added title props to the Blocks page.

## 2026-02-23

- Reworked license activation in the admin dashboard.

## 2026-02-18

- **Security:** added a nonce to the Overview "Start Now" prefill link.
- Hide the "Buy Now" button when the premium version is active.

## 2026-02-17

- Added the admin dashboard pages.
- Added the pro upsell modal.

## 2026-02-10

- Added the license hook backing the Activation page.
- Design pass over the new dashboard.

## 2026-02-09

- Updated `ItemsPanel`.

## 2025-12-23

- Added new icons; admin updates.

## 2025-11-23

- Fixed the active colour on the Demos tab.

## 2025-09-24

- Updated the feature-comparison and pricing components.
- Updated `Admin/readme.md`.

## 2025-09-11

- Updated `ItemsPanel`.

## 2025-09-06

- Added the **Lucide icon library** alongside the existing icon set.

## 2025-09-03

- Added the pricing check icon to the dashboard.

## 2025-08-20

- Added the dashboard.
- Updated the about-pro modal.
- Fixed the colour button.

## 2025-08-13

- Added flex utility classes.

## 2025-07-23

- Fixed `ItemsPanel`.

## 2025-07-21

- Changed how advanced controls generate their CSS selector.
- Fixed box-shadow CSS output.

## 2025-07-20

- Updated dashboard colours and theme.

## 2025-06-28

- Fixed the solid background label.

## 2025-06-23

- Removed the text domain from shared strings — translation belongs to the host plugin.

## 2025-05-26

- Added font-size unit selection to the Typography control.

## 2025-05-19

- `ItemsPanel` sets the active index when an item is opened.

## 2025-04-20

- Changed the tablet breakpoint value in `utils/data.js`.

## 2025-04-16

- Added `sanitizeHTML`.

## 2025-04-15

- Rearranged generated CSS output.

## 2025-04-08

- Changed the `isExist` directory handling.

## 2025-03-12

- Added the `BplBlockPreview` component.

## 2025-03-06

- Updated the media upload control.

## 2025-02-27

- Fixed button hover colour.

## 2025-02-22

- Added HTML escaping to rendered markup.

## 2025-02-20

- Added the first admin components.

## 2025-02-19

- Added `utils/common.js`.

## 2025-02-17

- Added `escapeHTML`.

## 2025-02-15

- Added `advTransform`.

## 2025-02-12

- Updated the animation function and the transform readme.

## 2025-02-10

- Updated `BoxControl`.
- Restored the transition default value.

## 2025-02-09

- Added the `tinyeditor` and `dynamictag` components.
- Completed the mask component.
- Added premium props.
- Fixed animation issues.

## 2025-02-08

- Added the transition component.
- Added the mask component.
- Transform panel now starts collapsed.

## 2025-02-02

- Added `maxFontSize` to the Typography control.

## 2025-01-15

- Added Google Font loading.

## 2024-12

- Added `getBoxCSS` and a value check to CSS generation.
- Added the parent element option.
- Added icons and the ads component.
- Added a `className` prop to `BButtonGroup`.
- Animation work.

## 2024-11

- Fixed animation.

## 2024-10

- Added the `Advanced/` controls, starting with Background.
- Added the icon library.
- Added responsive handling, `zIndex`, and colour options.
- Switched components to default exports.

## 2024-08

- Initial version of the shared library: the `Components/` Gutenberg editor controls and the shared SCSS and utility helpers.
