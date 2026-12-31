### AJAX handler for enabling/disabling blocks

Add this to your plugin's main class to handle block status persistence. The action has its own
nonce (named after the action) and only administrators may change the list. The list arrives as
JSON: the handler keeps only strings that are valid block names (`namespace/name`).

```php
add_action( 'wp_ajax_myPluginSaveDisabledBlocks', [ $this, 'saveDisabledBlocks' ] );

public function saveDisabledBlocks() {
	// Dies with 403 when the nonce is missing or wrong
	check_ajax_referer( 'myPluginSaveDisabledBlocks', '_wpnonce' );

	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( __( 'You are not allowed to change the blocks.', 'my-plugin' ), 403 );
	}

	// Without data: answer with the saved list
	if ( ! isset( $_POST['data'] ) ) {
		wp_send_json_success( (array) get_option( 'my_plugin_disabled_blocks', [] ) );
	}

	// phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- JSON; every name is checked below
	$data = is_string( $_POST['data'] ) ? json_decode( wp_unslash( $_POST['data'] ), true ) : null;

	if ( ! is_array( $data ) ) {
		wp_send_json_error( __( 'Invalid block list.', 'my-plugin' ), 400 );
	}

	$names = [];
	foreach ( $data as $name ) {
		if ( is_string( $name ) && preg_match( '/^[a-z0-9-]+\/[a-z0-9-]+$/', $name ) ) {
			$names[] = $name;
		}
	}
	$names = array_values( array_unique( $names ) );

	update_option( 'my_plugin_disabled_blocks', $names );
	wp_send_json_success( $names );
}
```

Print the saved list and the nonce with the dashboard's data (`data-info`, see [Admin/readme.md](../readme.md)):

```php
'disabledBlocks'	=> (array) get_option( 'my_plugin_disabled_blocks', [] ),
'blocksNonce'		=> wp_create_nonce( 'myPluginSaveDisabledBlocks' ),
```

and save from the dashboard with the same action and nonce:

```js
const [disabledBlocks, setDisabledBlocks] = useState(info.disabledBlocks || []);
const [savingStatus, setSavingStatus] = useState('');

const handleBlocksChange = (names) => {
	setSavingStatus('loading');

	wp.ajax.post('myPluginSaveDisabledBlocks', { _wpnonce: info.blocksNonce, data: JSON.stringify(names) })
		.done((saved) => {
			setDisabledBlocks(saved);
			setSavingStatus('success');
		})
		.fail(() => setSavingStatus('error'));
};
```

### Data Configuration (`blocks.js`)

Define your blocks in an array. You can group them by including a `children` property.

```js
import { containerIcon, rowIcon, teamMembersIcon, tDViewerIcon, ... } from './blocksIcon';

const pluginSlug = 'b-blocks';
const siteURL = 'https://bblockswp.com';
const demoLink = `${siteURL}/demo`;
const docsURL = `${siteURL}/docs`;

export default [
	{
		title: 'Grid',
		children: [
			{
				name: `${pluginSlug}/container`,
				title: 'Container',
				icon: containerIcon,
				demo: ``,
				docs: ``,
				status: 'published',
				required: true
			},
			{
				name: `${pluginSlug}/row`,
				title: 'Row',
				icon: rowIcon,
				demo: `${demoLink}/row/`,
				docs: `${docsURL}/row-block/`,
				status: 'published',
				required: true
			}
		]
	},
	{
		name: `${pluginSlug}/td-viewer`,
		title: '3D Viewer',
		icon: tDViewerIcon,
		demo: `${demoLink}/3d-viewer/`,
		docs: `${docsURL}/3d-viewer-block/`,
		status: 'published'
	},
	{
		name: `${pluginSlug}/content-ticker`,
		title: 'Content Ticker',
		status: 'published'
	}
];
```

### Component Usage

```js
import Blocks from 'bpl-tools/Admin/Blocks';
import blocks from './utils/blocks';

<Route 
	path='blocks' 
	element={
		<Blocks 
			{...props} 
			allBlocks={blocks} 
			disabledBlocks={disabledBlocks}
			onChange={handleBlocksChange}
			status={savingStatus}
		/>
	} 
/>
```

### Overview card (`Card`)

`BlocksCard` shows the first blocks on the dashboard overview, with a link to the full list. It takes the same props as `Blocks`, plus `cardTitle`, `seeAllLink` and `visibleCount` (default 9). List only blocks the plugin has: there is no Pro badge or "Get Pro" link.

```js
import Blocks from 'bpl-tools/Admin/Blocks';
import BlocksCard from 'bpl-tools/Admin/Blocks/Card';

<BlocksCard allBlocks={overviewBlocks} seeAllLink='#/blocks' visibleCount={9} disabledBlocks={disabledBlocks} status={savingStatus} onChange={handleBlocksChange} />

<Blocks pageTitle='All Blocks' allBlocks={blocks} disabledBlocks={disabledBlocks} status={savingStatus} onChange={handleBlocksChange} />
```
