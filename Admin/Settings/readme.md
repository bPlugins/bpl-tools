# Settings

The dashboard's Settings page. It always has the uninstall-data toggle (the Danger Zone), which turns permanent data deletion on uninstall on or off and needs a PHP AJAX handler to save it. Plugins can add their own setting cards above it as `children`.

## Import

```js
// Named export from the Admin index
import { Settings } from 'bpl-tools/Admin';
// or
import Settings from 'bpl-tools/Admin/Settings';
```

## Usage

```js
import { Settings } from '../../../../bpl-tools/Admin';
import { settingsInfo } from '../utils/data';

<Route path='settings' element={<Settings {...props} {...settingsInfo} />} />
```

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | Plugin name — shown in danger zone description text |
| `version` | string | — | Plugin version shown in the status strip |
| `deleteDataOnUninstall` | boolean | yes | Current value — from PHP option, passed through `dashboardInfo` |
| `uninstallNonce` | string | yes | WP nonce for the AJAX call — pass `uninstallNonce` from PHP |
| `ajaxAction` | string | yes | WP Ajax action name (e.g. `'apbSaveUninstallOption'`) |
| `cleanupItems` | string[] | — | Overrides the default list of items that will be deleted on uninstall |
| `cleanupTexts` | object | — | `{ status?, description?, confirm? }`: overrides the sentences that say what uninstall removes, for a plugin that removes less than "all data". `status`: the status strip while deletion is on; `description`: under the Danger Zone heading; `confirm`: the confirm dialog. Each part left out keeps the default sentence |
| `children` | ReactNode | — | Your own setting cards, shown between the status strip and the Danger Zone. See [Adding setting cards](#adding-setting-cards) |

## Adding setting cards

Pass cards as children to put the plugin's own settings on the same page:

```jsx
<Route path='settings' element={<Settings {...props} {...settingsInfo}>
	<GoogleFontsSetting {...props} />
</Settings>} />
```

A card that uses the page's classes needs no CSS of its own and looks like the Danger Zone without the red:

```jsx
<section className='settingsCard'>
	<header className='settingsCardHead'>
		<div>
			<h2>{__('Load Google Fonts', 'text-domain')}</h2>
			<p>{__('What turning this on does, and what it sends where.', 'text-domain')}</p>
		</div>
	</header>

	<footer className='settingsCardFoot'>
		<div className='toggleRow'>
			<label className='settingsToggle'>
				<input type='checkbox' checked={enabled} onChange={toggle} disabled={isLoading} aria-label={__('Load Google Fonts', 'text-domain')} />
				<span className='toggleSlider' />
			</label>

			<div className='toggleLabel'>
				<strong>{enabled ? __('On', 'text-domain') : __('Off', 'text-domain')}</strong>
				<span>{notice}</span>
			</div>
		</div>

		{isLoading && <span className='settingsSaving'>{__('Saving…', 'text-domain')}</span>}
	</footer>
</section>
```

Save each card through its own AJAX action, checking a nonce and `manage_options`, the same way as the uninstall toggle below. Add a `settingsCardBody` div between header and footer for longer content.

Advanced Post Block's `src/admin/Components/GoogleFontsSetting.js` is a complete card. The [Typography readme](../../Components/Typography/readme.md#google-fonts-off-until-an-administrator-turns-them-on) shows the PHP behind it and how the editor follows the setting.

## `settingsInfo` in `data.js`

```js
export const settingsInfo = {
	ajaxAction: 'myPluginSaveUninstallOption',
	cleanupItems: [
		__('All shortcode posts (myplugin post type)', 'my-plugin'),
		__('Plugin settings and options', 'my-plugin'),
	]
}
```

## PHP Requirements

### 1. Pass the initial state from PHP

```php
'deleteDataOnUninstall' => (bool) get_option( 'my_plugin_delete_data_on_uninstall', false ),
'uninstallNonce' => wp_create_nonce( 'myPluginSaveUninstallOption' ),	// one nonce for this action only
```

### 2. Register the AJAX handler

The action name must match `settingsInfo.ajaxAction`. `<Settings>` sends `uninstallNonce` as `nonce`. The handler checks that nonce (made for this action only, never a nonce shared with another action such as the licence one) and that the user may manage options.

```php
add_action( 'wp_ajax_myPluginSaveUninstallOption', [ $this, 'saveUninstallOption' ] );

public function saveUninstallOption() {
	// Dies with 403 when the nonce is missing or wrong
	check_ajax_referer( 'myPluginSaveUninstallOption', 'nonce' );

	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( __( 'You are not allowed to change this setting.', 'my-plugin' ), 403 );
	}

	$enabled = isset( $_POST['enabled'] ) && 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ) );
	update_option( 'my_plugin_delete_data_on_uninstall', $enabled );

	wp_send_json_success( [
		'enabled' => $enabled,
		'message' => $enabled
			? __( 'Data deletion enabled.', 'my-plugin' )
			: __( 'Data will be preserved on uninstall.', 'my-plugin' ),
	] );
}
```

## Default `cleanupItems`

When `cleanupItems` is not provided:

- All plugin posts and custom post types
- Plugin settings and options
- Layout configuration and meta data
- Taxonomy terms and associations
- All tracking and analytics data
