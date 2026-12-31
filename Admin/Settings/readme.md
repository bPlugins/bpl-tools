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
| `deleteDataOnUninstall` | boolean | yes | The saved option from PHP, passed through `dashboardInfo`. It is only read when the page loads: left out, the page says "Your data is protected" after a reload even when deletion is on |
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

### 1. Pass the saved option from PHP

In the `data-info` array of the dashboard's root element:

```php
'deleteDataOnUninstall' => (bool) get_option( 'my_plugin_delete_data_on_uninstall', false ),
'uninstallNonce' => wp_create_nonce( 'myPluginSaveUninstallOption' ),	// one nonce for this action only
```

`dashboardInfo()` in `data.js` returns both, so `{...props}` on the route hands them to `<Settings>`:

```js
export const dashboardInfo = (info) => {
	const { deleteDataOnUninstall = false, uninstallNonce } = info;

	return {
		// ... name, version, media and the rest
		deleteDataOnUninstall,
		uninstallNonce
	};
}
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

### 3. Read the option on uninstall

The cleanup reads the same option and does nothing while it is off. In a free plugin it is `uninstall.php`:

```php
<?php
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

if ( ! get_option( 'my_plugin_delete_data_on_uninstall', false ) ) {
	return;
}

$my_plugin_posts = get_posts( [
	'post_type'			=> 'myplugin',
	'post_status'		=> [ 'any', 'trash', 'auto-draft' ], // 'any' alone leaves out trashed posts
	'posts_per_page'	=> -1,
	'fields'			=> 'ids',
] );
foreach ( $my_plugin_posts as $my_plugin_post_id ) {
	wp_delete_post( $my_plugin_post_id, true );
}

delete_option( 'my_plugin_options' );
delete_option( 'my_plugin_delete_data_on_uninstall' );
```

A Pro plugin with the full Freemius SDK has no `uninstall.php`: WordPress would run that file instead of the SDK's own uninstall hook. Put the same code in a function and add it to the SDK's `after_uninstall` action.

## Default `cleanupItems`

When `cleanupItems` is not provided:

- All plugin posts and custom post types
- Plugin settings and options
- Layout configuration and meta data
- Taxonomy terms and associations

Pass `cleanupItems` when the plugin's uninstall removes something else or less: the list should name only what it really deletes.
