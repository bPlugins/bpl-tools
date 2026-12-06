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
'uninstallNonce' => wp_create_nonce( 'bPlLicenseActivation' ),
```

### 2. Register the AJAX handler

The action name must match `settingsInfo.ajaxAction`.

```php
add_action( 'wp_ajax_myPluginSaveUninstallOption', [ $this, 'saveUninstallOption' ] );

public function saveUninstallOption() {
	$nonce = isset( $_POST['nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['nonce'] ) ) : '';
	if ( ! wp_verify_nonce( $nonce, 'bPlLicenseActivation' ) ) {
		wp_send_json_error( 'Invalid nonce' );
	}

	$enabled = isset( $_POST['enabled'] ) && 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ) );
	update_option( 'my_plugin_delete_data_on_uninstall', $enabled );

	wp_send_json_success( [
		'enabled' => $enabled,
		'message' => $enabled
			? 'Data deletion enabled.'
			: 'Data will be preserved on uninstall.'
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
