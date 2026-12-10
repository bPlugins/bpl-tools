# OurPlugins

Displays a grid of other bPlugins products. Each card links to WordPress's own screens to install or activate the plugin; the component itself never installs or activates anything (WordPress.org guideline: a plugin must not change which plugins are active). Fetches plugin data from the WordPress.org API and checks locally installed plugins via the WP core data store.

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
| `slugs` | string[] | — | Specific plugin slugs to display. Defaults to the full bPlugins catalog |
| `installedPlugins` | object[] | — | Injected by `withSelect` — the list of locally installed plugins. Do not pass manually. |

## Default plugin list

When `slugs` is not provided, the component shows (excluding the current plugin):

`3d-viewer`, `html5-video-player`, `html5-audio-player`, `pdf-poster`, `document-emberdder`, `advanced-post-block`, `advance-custom-html`, `b-carousel-block`, `b-blocks`, `embed-lottie-player`, `b-slider`

## Card button

| Status | Button | Opens |
|---|---|---|
| `notfound` | View & Install | `plugin-install.php?tab=plugin-information&plugin={slug}`, WordPress's plugin details screen with its own Install Now button |
| `installed` | Activate in Plugins | `plugins.php?plugin_status=inactive`, where the user activates it |
| `activated` | Active (no link) | — |

The links are relative, so they resolve inside `wp-admin/` from any dashboard page. WordPress checks the user's `install_plugins` and `activate_plugins` capabilities on those screens.
