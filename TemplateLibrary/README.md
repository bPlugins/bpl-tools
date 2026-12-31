# TemplateLibrary

Shared, reusable template library modal component for WordPress block plugins.

## Quick Start

> **The "Connect" step is required for every plugin hosted on WordPress.org.** WordPress.org does
> not allow a plugin to contact an outside server until the user agrees (Plugin Directory
> guideline 7). The library therefore shows a **Connect** screen first and sends nothing until an
> administrator clicks it. Follow all four steps below. Without the `consent` prop the library
> stays on the Connect screen and sends nothing; skipping step 4 leaves your PHP contacting
> templates.bplugins.com without consent, which got Advanced Post Block closed.

### 1. Create plugin wrapper (src/template-library/TemplateLibrary.js)

```jsx
import { __ } from '@wordpress/i18n';
import BPLTemplateLibrary from '../../../bpl-tools/TemplateLibrary';
import { pluginIcon } from '../utils/icons';

const TemplateLibrary = () => {
	// Printed by PHP in step 3
	const { nonce, consent = {} } = window.yourTemplateLibrary || {};

	return <BPLTemplateLibrary
		// Branding
		logo={pluginIcon}
		buttonLabel={__('Template Library', 'textdomain')}

		// Modal
		modalTitle={__('Templates Library', 'textdomain')}
		types={['patterns', 'pages']}
		perPage={9}

		// Pricing URL
		pricingUrl='https://bplugins.com/products/your-plugin/'

		// Favorites: the action your_template_favorites (its handler keeps each user's list in user meta)
		prefix='your'

		// AJAX endpoints (customize if your plugin uses different action names)
		ajaxActionMain='your_templates_main'
		ajaxActionTemplates='your_templates'
		ajaxActionImport='your_template_import'
		ajaxActionCounts='your_template_counts'

		// Auth
		nonce={nonce}

		// Connect screen: nothing is requested until an administrator connects
		consent={{
			granted: !!consent.granted,
			canGrant: !!consent.canGrant,
			ajaxAction: 'your_template_consent',
			host: 'templates.bplugins.com',
			termsUrl: 'https://bplugins.com/terms-of-service/',
			privacyUrl: 'https://bplugins.com/privacy-policy/'
		}}
	/>;
};

export default TemplateLibrary;
```

### 2. Mount in editor (src/template-library/index.js)

```jsx
import { subscribe } from '@wordpress/data';
import domReady from '@wordpress/dom-ready';
import { createRoot } from 'react-dom/client';
import TemplateLibrary from './TemplateLibrary';

const mountTemplateLibrary = () => {
	const templateLibraryWrap = document.createElement('div');
	templateLibraryWrap.classList.add('bPlTemplateLibraryWrap');
	createRoot(templateLibraryWrap).render(<TemplateLibrary />);

	subscribe(() => {
		setTimeout(() => {
			const toolbar = document.querySelector('.edit-post-header-toolbar');
			if (toolbar && !toolbar.querySelector('.bPlTemplateLibraryWrap')) {
				toolbar.appendChild(templateLibraryWrap);
			}
		}, 1);
	});
};

domReady(mountTemplateLibrary);
```

### 3. Print the nonce and the connection state (PHP, where you enqueue the script)

```php
wp_add_inline_script(
	'your-template-library-script',
	'window.yourTemplateLibrary = ' . wp_json_encode(
		[
			'nonce'		=> wp_create_nonce( 'your_template' ),
			'consent'	=> [
				'granted'	=> \YourPlugin\Templates::has_consent(),	// connected?
				'canGrant'	=> current_user_can( 'manage_options' ),	// may this user connect?
			],
		],
		JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
	) . ';',
	'before'
);
```

### 4. Store the connection and enforce it (PHP, your Templates.php)

The connection is **one site-wide flag, `template_consent`, inside the options array your plugin
already has** (Advanced Post Block: `apb_options['template_consent']`). Don't add a new option.

```php
const OPTIONS_KEY = 'your_options';	// your plugin's existing options array

public function __construct() {
	add_action( 'wp_ajax_your_template_consent', [ $this, 'template_consent' ] );
	// ... the other wp_ajax_your_template* actions, your_template_favorites included.
	// Write the user meta key out in PHP (e.g. your_favorite_templates). The library posts only `_wpnonce`
	// and `favorites`; never build a meta or option key from anything posted, or anyone who can post the
	// nonce could write any key.
}

// Connect (allow=1) or disconnect (allow=0). Administrators only.
public function template_consent() {
	check_ajax_referer( 'your_template', '_wpnonce' );

	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( __( 'Insufficient Permissions', 'your-textdomain' ), 403 );
	}

	$options = (array) get_option( self::OPTIONS_KEY, [] );
	$options['template_consent'] = '1' === sanitize_text_field( wp_unslash( $_POST['allow'] ?? '' ) );
	update_option( self::OPTIONS_KEY, $options );

	wp_send_json_success( [ 'granted' => self::has_consent() ] );
}

// A missing key means "not connected".
public static function has_consent() {
	return ! empty( ( (array) get_option( self::OPTIONS_KEY, [] ) )['template_consent'] );
}

// Every request to the template server goes through here.
private static function request( $route, $query = [] ) {
	if ( ! self::has_consent() ) {
		return null;
	}

	$url = add_query_arg( array_map( 'rawurlencode', array_map( 'strval', $query ) ), 'https://templates.bplugins.com/wp-json/gutenberg-templates/v1/' . $route );

	// WordPress puts the site URL in its default User-Agent; this one does not.
	$response = wp_safe_remote_get( $url, [ 'timeout' => 15, 'user-agent' => 'YourPlugin/' . YOUR_VERSION ] );

	return 200 === wp_remote_retrieve_response_code( $response ) ? json_decode( wp_remote_retrieve_body( $response ) ) : null;
}
```

The answer comes from another server, so clean the markup before you pass it on. In
`your_templates` and `your_template_import`, for every template:
`$template->original_content = wp_kses_post( $template->original_content );`. It also removes HTML
from the values in the block comments, but leaves a plain `javascript:` value there (checked in
WordPress 7.2). It removes inline SVG, form fields and iframes, so use your own allowed list when your
templates hold them, and check that real templates still import as valid blocks afterwards. The
library itself refuses markup with a script, an `on…` attribute (also set with `data-wp-bind--`) or a script address (`javascript:`,
`vbscript:`, `data:text/html`, also hidden with HTML entities or whitespace). In the block comments
it refuses a script address in any attribute value except text attributes (the key `name`, and keys containing `quote`, `tagline`, `title`,
`label`, `text`, `content`, `alt`, `desc`, `caption`, `heading`, `placeholder`, `excerpt`,
`question`, `answer`, `message` or `tooltip`), where "JavaScript: the basics" is only words. Under an
address key (`url`, `href`, `link`, `src`, `action`, `uri`) it is refused even in a text key
(`link: { title }`). Such a template gets no preview, and Import shows an error.

In each handler that reads templates (`your_templates_main`, `your_templates`,
`your_template_counts`), answer with an error before doing anything else when `has_consent()` is
false. Then:

- Delete the options array in `uninstall.php` when your plugin deletes its data.
- Add the template server to the **External services** section of your readme.txt (what is sent,
  when, terms and privacy links). Copy Advanced Post Block's entry and change the slug.
- Copy `advanced-post-block/includes/Templates/Templates.php` for the full handlers, including
  `track_event()` and `can_track()` for usage events.

### Check it works

1. Open the library on a fresh site: you see the Connect screen, and the browser's Network tab and
   your server make no request to templates.bplugins.com.
2. Log in as an editor: the screen says only an administrator can connect.
3. Connect as an administrator: templates load, and `template_consent` is `true` in your options.
4. Click **Disconnect** at the bottom of the sidebar: the Connect screen comes back and requests stop.

## Configuration Props

### Identity (Required)
- **prefix** (string): Plugin prefix (e.g. `'apb'`) — names the Favorites AJAX action (`{prefix}_template_favorites`); your PHP handler chooses where the list is stored

### Branding (Required)
- **logo** (ReactNode): Plugin logo to display in modal
- **buttonLabel** (string): Text for the template library button

### Modal
- **modalTitle** (string): Modal header text (default: 'Templates Library')
- **types** (array): Tab types to display - ['patterns'], ['pages'], or ['patterns', 'pages'] (default: ['patterns', 'pages'])
	- If only one type, tab header is hidden
	- Tab names are fixed: 'Patterns' and 'Pages'
- **perPage** (number): Templates per page for pagination (default: 9)

### URLs
- **pricingUrl** (string): Link for "Get Access" button (required if supporting pro templates)

### AJAX Endpoints (Required)
- **ajaxActionMain** (string): Categories endpoint (default: 'prefix_templates_main')
- **ajaxActionTemplates** (string): Templates endpoint (default: 'prefix_templates')
- **ajaxActionImport** (string): Import endpoint (default: 'prefix_template_import')
- **ajaxActionCounts** (string): Counts endpoint (default: 'prefix_template_counts')

### Authentication (Required)
- **nonce** (string): WordPress AJAX nonce for security

### Which templates can be imported
- **canImport** (function): `(template) => boolean`. Default: the template can be imported when the
  plugin's PHP sent its content (`original_content`). A template without access shows **Get Access**
  and links to `pricingUrl`.

There is no premium flag in this component. A plugin hosted on WordPress.org must not hold a
template's content and wait for a licence to release it (Plugin Directory guideline 5), so the free
plugin's PHP removes `original_content` from templates tagged `pro` before answering, and the
default rule does the rest. A Pro plugin, where the licence decides, passes its own rule:

```jsx
canImport={(item) => isPremium || !item.category?.includes('pro')}
```

### What the import request sends
- **sendContent** (boolean, default `true`): the import request carries the template's markup, for a
  plugin whose PHP works on it (for example copies its images to the media library) and answers with
  the result. Set `false` when the PHP only reports the import: the request then carries the id and
  type, the PHP answers without markup, and the copy already in the browser is inserted.

### Consent (required for a WordPress.org plugin)
- **consent** (object | `false`): `{ granted, canGrant, ajaxAction, host, termsUrl, privacyUrl, tracking }`.
  The modal shows a "Connect" screen and **no request is made** until the site is connected:
  every hook waits for it. `ajaxAction` receives `{ _wpnonce, allow: '1' | '0' }` and must answer
  `{ granted }`; the sidebar gets a "Disconnect" link for users with `canGrant`. Without
  `ajaxAction` the Connect button is not offered.
  - **Missing prop** (since 3.2.1): "not connected". The Connect screen shows and nothing is
    requested. (Before 3.2.1 a missing prop loaded the library without asking.)
  - **`consent={false}`**: loads as soon as the library opens, without asking. Only for a plugin
    that is not hosted on WordPress.org; a WordPress.org plugin must never pass it.

The plugin's PHP must enforce the same thing: every handler that contacts the template server
refuses until consent is stored, and the requests set their own `user-agent` so the site URL is
not sent (WordPress adds it to the default one). See Advanced Post Block's
`includes/Templates/Templates.php`.

**Where the connection is stored:** one site-wide flag, `template_consent`, inside the plugin's
existing options array (Advanced Post Block: `apb_options['template_consent']`, default `false`).
The code to save, read and print it is in [Quick Start](#quick-start) steps 3 and 4. Connect sends
`allow=1`; the sidebar's Disconnect link sends `allow=0`.

- **Who it applies to:** only administrators can connect or disconnect. Once connected, every user
  who can edit posts uses the library; until then, the others see "Only an administrator can connect".
- **Lifetime:** it survives deactivation and is removed with the options on uninstall, when the
  plugin deletes its data.
- **Multisite:** each site connects separately.

**What the Connect screen tells the user** (`Components/Consent.js`): the host and that nothing is
sent before connecting; what is shared while browsing (plugin name and version, template type,
category and results page, search keywords, imported or favorited templates only with usage
tracking on, thumbnails loaded in the browser); what is not shared while browsing (site address, content);
the Terms and Privacy links; and how to disconnect. A plugin that never reports imports or
favorites (no usage tracking at all) passes `tracking: false` in `consent`, which hides that row.
Keep it in step with the plugin's PHP and
with the "External services" section of its readme.txt. Its icons are inline SVG, so the screen
itself loads nothing from outside.

**Thumbnails** load straight from the template server in the user's browser. They use
`referrerPolicy='no-referrer'`, because wp-admin's `strict-origin-when-cross-origin` policy would
otherwise send the site's address as the Referer. The prop comes before `src`: an image the page has
already loaded is requested again as soon as `src` is set, before a later prop applies. A template
without a thumbnail falls back to a live `BlockPreview` of its content; WordPress shows that in a
`blob:` frame, which sends no Referer (checked in WordPress 7.2).

**Imported images are different.** When your PHP does not copy a template's images to the media
library (`sendContent={false}`, or a user without `upload_files`), the published page loads them from
the template server, and visitors' browsers then send the site's address. Copy the images, or name
this in the "External services" section of your readme.txt.

## Analytics

The pattern library at templates.bplugins.com counts template imports and
favourites, but only when your plugin tells it. It also counts catalog
requests automatically, from the `plugin`, `type` and `category` parameters of
every listing call that asks for template content.

Your plugin's PHP handlers send the events. Each one is a non-blocking POST,
so the user never waits for it. Send an event only when the library is connected
**and** the site owner opted in to usage tracking (Freemius
`is_tracking_allowed()`, or the freemius-lite accounts option; see
`can_track()`):

```
POST https://templates.bplugins.com/wp-json/gutenberg-templates/v1/track
event=download|favorite|unfavorite  id=<pattern ID>  plugin=<your plugin slug>
```

- **`{ajaxActionImport}`** now receives `id` (the pattern ID) and `type`
  (`patterns` or `pages`) alongside `original_content`. After a successful
  import, send `event=download` with that `id`.
- **`{prefix}_template_favorites`** receives the full favourites list. Compare
  it with the user's stored list before saving, then send `event=favorite` for each
  ID that was added and `event=unfavorite` for each ID that was removed.

Unpublished or unknown pattern IDs get a 404 and are not counted. The library
throttles each IP to 120 events a minute.

`advanced-post-block/includes/Templates/Templates.php` is the reference
implementation: see `track_event()` and `api_base()`. `api_base()` reads a
filter, so a local copy of the library can be used while developing.

## Theming

All colors are exposed as `--bpl-template-*` CSS variables with built-in defaults. Override them from any stylesheet loaded in the editor — e.g. your plugin's template-library entry (`src/template-library/style.scss`):

```scss
:root {
	--bpl-template-primary-color: #0B81EE;
	--bpl-template-primary-color-rgb: 11, 129, 238;
	--bpl-template-primary-dark-color: #0967be;
}
```

| Variable | Default | Used for |
|---|---|---|
| `--bpl-template-primary-color` | `#146ef5` | Brand accent — buttons, active states, focus rings |
| `--bpl-template-primary-color-rgb` | `20, 110, 245` | RGB triplet of primary, for `rgba()` tints |
| `--bpl-template-primary-dark-color` | `#0b53c7` | Darker primary — gradients, active text |

Notes:
- Every variable is optional — anything not overridden falls back to the defaults above.
- Always keep the `-rgb` triplets in sync with their hex counterparts (they drive the `rgba()` tints).
- The Free (green) and Pro (blue `#2563eb`) status colors are intentionally fixed for consistency across plugins. The Pro colour rules carry one extra class, so an older copy of these styles loaded by another plugin on the same page can't turn them back to orange.

## Hardcoded Labels

The following are **not configurable** (standardized for consistency):

- Modal tabs: "Patterns", "Pages"
- Sidebar: "Categories", "All", "Free", "Pro"
- Search: "Search templates…"
- Actions: "Import", "Get Access", "Load More", "No Templates Found!!"

## Features

- ✅ **Reusable** — Share one component across all plugins
- ✅ **Configurable** — Essential props passed by plugin wrapper
- ✅ **Standardized UI** — Consistent labels and styling across plugins
- ✅ **Smart Tab Display** — Hides tab header when only one type configured
- ✅ **Plugin-Specific Filtering** — Only shows templates for that plugin
- ✅ **Free/Pro Access** — Accurate count badges and access controls
- ✅ **Multi-Field Search** — Title, category, and keywords
- ✅ **Responsive Layout** — Flexbox grid with 350px minimum width
- ✅ **Modal Portal** — Appends to body, removes on close
- ✅ **Load More** — Pages through the server's results for the request (category, or `pro` for All + Pro, and the search); the Free filter only hides Pro templates in the browser, so a loaded page where none match keeps Load More
- ✅ **Preview Support** — Supports custom preview_url meta field
- ✅ **Favorites** — Heart toggle on each card; saved per user (in user meta, by your handler) and shown in a dedicated Favorites tab (patterns and pages mixed, filtered client-side). The tab reads the catalog 100 templates a page (at most 10 pages) until every favorite is found

## Backend Requirements

Your plugin needs one backend file — copy it from the reference implementation, the free Advanced Post Block, and rename the prefix (`apb_`) to your plugin's:

**[advanced-post-block/includes/Templates](https://github.com/bPlugins/advanced-post-block/tree/main/includes/Templates)**

- **Templates.php** — Registers the `wp_ajax_*` endpoints the component calls:
	- `{prefix}_template_consent` — Connects (`allow=1`) or disconnects (`allow=0`) the library; administrators only. Saves the `template_consent` flag in the plugin's options and answers `{ granted }` (see [Consent](#consent-required-for-a-wordpressorg-plugin))
	- `{prefix}_template_favorites` — Reads (and saves, when a `favorites` JSON payload is posted) the current user's favorite template IDs in user meta (for example `{prefix}_favorite_templates`) as `{ patterns: [...ids], pages: [...ids] }`. A plugin that used the older site-wide `{prefix}FavoritesTemplates` option reads it as the fallback until the user saves their own list
	- `{prefix}_templates_main` — Fetches categories for the sidebar (filtered to categories that have templates for this plugin)
	- `{prefix}_templates` — Fetches the paginated template list; accepts `type`, `category`, `pageNumber`, `perPage`, and `search`, and proxies them to the templates server (`https://templates.bplugins.com`) as `start={pageNumber-1}&end={pageNumber}&limit={perPage}` with the `plugin` taxonomy filter. Answers `{ patterns, count }`: `count` is the server's total for that request (category and search), and Load More uses it
	- `{prefix}_template_import` — Called on Import. In the reference it only counts the download (the editor already holds the markup and inserts it). A plugin that copies the template's images into the media library does it here and returns the rewritten block markup (see Image.php below)
	- `{prefix}_template_counts` — Returns All/Free/Pro counts overall and per category for the sidebar badges
- **Image.php** (optional, not in the free reference) — An image importer for the import endpoint: it sideloads every remote image found in the template content into the local media library and swaps the URLs/IDs in the block markup, deduplicating already-imported images. Without it the images stay on the template server, as the [main readme](../readme.md#external-requests--why-they-are-made) says

All endpoints must verify the nonce (`{prefix}_template`) — the same nonce you pass to the component's `nonce` prop. A nonce is not a permission, so each one also checks a capability: `manage_options` for `_template_consent`, and `edit_posts` for the rest. `_template_import` only downloads the template's images into the media library when the user also has `upload_files`; otherwise it returns the content unchanged. The ones that contact the template server (`_templates_main`, `_templates`, `_template_counts`) must also refuse until the library is connected.

The remote API these endpoints call is served by `includes/Rest/PatternsController.php` of bPlugins' templates server (the `bblocks-sites` plugin, not public), which handles the `plugin` taxonomy filter, `start`/`end`/`limit` pagination, and search across title, category, and keywords.

## File Structure

```
bpl-tools/TemplateLibrary/
├── index.js					(Main component - fully generic)
├── style.scss					(Shared styles)
├── utils.js					(AJAX error text, template markup check)
├── Components/
│	├── Consent.js				(Connect screen)
│	├── Modal.js				(Modal header & tabs)
│	├── Portal.js				(React Portal wrapper)
│	├── Sidebar.js				(Filters & search)
│	└── Templates.js			(Template grid & import)
└── hooks/
	├── useTemplates.js			(Fetch & paginate templates)
	├── useTemplatesMain.js		(Fetch categories)
	├── useAccessCounts.js		(Fetch Free/Pro counts)
	├── useFavorites.js			(Saved favorite IDs)
	└── useFavoriteTemplates.js	(Favorite templates for the Favorites tab)
```
