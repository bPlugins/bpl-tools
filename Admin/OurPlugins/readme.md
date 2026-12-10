# OurPlugins

Displays a grid of other bPlugins products with search and sort. The list (name, short description, rating, active installs) and the icons are bundled in `data.js` and `icons/`, so the page requests nothing from WordPress.org or any other server. Each card links to WordPress's own screens to install or activate the plugin; the component itself never installs or activates anything (WordPress.org guideline: a plugin must not change which plugins are active).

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
| `installedPlugins` | object[] | — | Injected by `withSelect` — the list of locally installed plugins. Do not pass manually. |

## The bundled list

`data.js` holds the plugins that are open on WordPress.org (copied from the Plugin Directory on 10 Dec 2026): `3d-viewer`, `html5-video-player`, `pdf-poster`, `document-emberdder`, `advance-custom-html`, `b-carousel-block`, `embed-lottie-player`, `b-slider`, `advanced-post-block`. The current plugin is left out. `html5-audio-player` and `b-blocks` were closed then; add them back (with a 96px WebP icon in `icons/`) once they reopen, since each card links to WordPress's install screen for its slug. `b-slider` and `advanced-post-block` are listed although they were closed too; `rating` and `activeInstalls` are optional, and a card hides the ones it doesn't have.

To refresh the stats, copy `rating` and `active_installs` from `https://api.wordpress.org/plugins/info/1.2/?action=query_plugins&request[author]=bplugins` into `data.js`.

## Card button

| Status | Button | Opens |
|---|---|---|
| `notfound` | View & Install | `plugin-install.php?tab=plugin-information&plugin={slug}`, WordPress's plugin details screen with its own Install Now button |
| `installed` | Activate in Plugins | `plugins.php?plugin_status=inactive`, where the user activates it |
| `activated` | Active (no link) | — |

The links are relative, so they resolve inside `wp-admin/` from any dashboard page. WordPress checks the user's `install_plugins` and `activate_plugins` capabilities on those screens.
