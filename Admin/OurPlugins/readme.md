# OurPlugins

Displays a grid of other bPlugins products with search and sort. The list (name, short description, rating, active installs) and the icons are bundled in `data.js` and `icons/`, so the page requests nothing from WordPress.org or any other server. To show which of them are already installed or active, it reads the site's own plugin list from WordPress (see [Installed plugins](#installed-plugins)). Each card links to WordPress's own screens to install or activate the plugin; the component itself never installs or activates anything (WordPress.org guideline: a plugin must not change which plugins are active).

## Import

```js
import OurPlugins from 'bpl-tools/Admin/OurPlugins';
```

## Usage

```js
import OurPlugins from '../../../../bpl-tools/Admin/OurPlugins';

<Route path='our-plugins' element={<OurPlugins {...props} />} />
```

Pass `displayOurPlugins: true` in `dashboardInfo` to show the "Our Plugins" button in the Header.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `slug` | string | yes | Current plugin's slug — excluded from the displayed list |
| `slugs` | string[] | — | Show only these slugs from the bundled list. Defaults to all of it |
| `adminUrl` | string | — | `admin_url()`, the base of the WordPress screens the cards link to. Comes with `{...props}` when `dashboardInfo` has `adminUrl` (see [Admin/readme.md](../readme.md)). Without it, the wp-admin URL is taken from `window.ajaxurl`. Only an `http(s)` URL or a root-relative path (`/wp-admin/`) without backslashes is used; anything else, such as `javascript:` or `/\host`, is ignored and the wp-admin URL in `window.ajaxurl` is used, then relative links |
| `installedPlugins` | object \| object[] | — | Optional: which of the listed plugins are installed, if your plugin knows it. Either `{ 'pdf-poster': 'active', 'b-slider': 'inactive' }` or a list like `[{ plugin: 'pdf-poster/pdf-poster.php', status: 'active' }]`. `'active'` and `'network-active'` show Active; any other status shows "Activate in Plugins"; a plugin that is not in it shows "View & Install". When it is passed, also as `{}` or `[]`, the component makes no request. Without it, the list is read from WordPress, see [Installed plugins](#installed-plugins) |

## Installed plugins

By default the component reads the installed plugins with WordPress's own `core` store: `select('core').getPlugins({ per_page: -1 })`, a `GET` request to `/wp/v2/plugins` on the same site (before it, the store may ask the site for its settings schema, `OPTIONS /wp/v2/settings`). It only reads: it never installs, activates, deactivates or deletes a plugin, and nothing is sent to another server.

- The `core` store must be on the page: add `wp-core-data` to the dashboard script's dependencies (nothing in the component imports it, so the build doesn't add it).
- WordPress answers only users who can manage plugins (`activate_plugins`).
- While the list loads, without the `core` store, or when WordPress answers with an error, every card shows "View & Install". The install screen it opens shows whether the plugin is already there.

To avoid the request, pass `installedPlugins`; `{}` shows "View & Install" on every card.

## The bundled list

`data.js` holds bPlugins' WordPress.org plugins (copied from the Plugin Directory on 10 Dec 2026): `3d-viewer`, `html5-video-player`, `pdf-poster`, `document-emberdder`, `advance-custom-html`, `b-carousel-block`, `embed-lottie-player`, `b-slider`, `advanced-post-block`, `html5-audio-player`, `b-blocks`. The current plugin is left out. Each card links to WordPress's install screen for its slug. `b-slider`, `advanced-post-block`, `html5-audio-player` and `b-blocks` were closed for review then; their stats are the last ones the directory showed. `rating` and `activeInstalls` are optional, and a card hides the ones it doesn't have.

To refresh the stats, copy `rating` and `active_installs` from `https://api.wordpress.org/plugins/info/1.2/?action=query_plugins&request[author]=bplugins` into `data.js`.

## Card button

The status comes from `installedPlugins`, or from WordPress's plugin list when that isn't passed. The plugin's folder name must match the slug exactly.

| Status | WordPress status | Button | Opens |
|---|---|---|---|
| `notfound` | not in the list, or no list | View & Install | `{adminUrl}plugin-install.php?tab=plugin-information&plugin={slug}`, WordPress's plugin details screen with its own Install Now button |
| `installed` | `inactive`, or any other | Activate in Plugins | `{adminUrl}plugins.php?plugin_status=inactive`, where the user activates it |
| `activated` | `active`, `network-active` | Active (no link) | — |

The links are absolute: `adminUrl` (or the wp-admin URL in `window.ajaxurl`) with a trailing `/`, so they open the right screen from any dashboard page. Only when neither is available are they relative to the current screen. WordPress checks the user's `install_plugins` and `activate_plugins` capabilities on those screens.
