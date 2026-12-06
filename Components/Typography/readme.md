# Typography

A dropdown control for an element's typography: font family, font weight, font size (per device), font style, text transform, text decoration, line height and letter spacing.

Font families come from a bundled Google Fonts list (`fontLists.js`), so choosing a font never makes a request. A chosen font loads from Google only when your styles print the `@import` that `getTypoCSS()` returns. Plugins on WordPress.org should keep that off until an administrator turns it on. See [Google Fonts off until an administrator turns them on](#google-fonts-off-until-an-administrator-turns-them-on).


## Table of contents

1. [Usage](#usage)
2. [Google Fonts off until an administrator turns them on](#google-fonts-off-until-an-administrator-turns-them-on)
3. [Options](#options)

<br />

## Usage

### block.json
Add an attribute in `block.json` file.

```json
"typography": {
	"type": "object",
	"default": {
		"fontSize": {
			"desktop": "16px"
		}
	}
}
```

<br />

### Settings.js

```jsx
import { Typography } from '../../../../bpl-tools/Components';

const { typography } = attributes;

return <Typography label={__('Label', 'text-domain')} value={typography} onChange={val => setAttributes({ typography: val })} defaults={{ fontSize: 16 }} />
```

More props in [Options](#options).

<br />

### Style.js
```jsx
import { getTypoCSS } from '../../../../bpl-tools/utils/getCSS';

const { typography } = attributes;

<style dangerouslySetInnerHTML={{
__html: `
	${getTypoCSS('', typography)?.googleFontLink}
	${getTypoCSS('selector', typography)?.styles}
`
}}/>
```

`googleFontLink` is an `@import` from `fonts.googleapis.com`. It is empty when no font is chosen or when the block's "Load Google Font" toggle (`isUploadFont`) is off. A free plugin on WordPress.org must not print it until an administrator agrees: see [step 5](#5-skip-the-import-while-google-fonts-are-off).

<br />

### style.php
In order to use typography object in `php`. You have to create a function like `getTypoCSS`.

```php
function isValidCSS( $property, $value ) {
	if ( empty( $value ) && $value !== '0' && $value !== 0 ) {
		return '';
	}
	return "$property: $value;";
}
function checkUnit( $size ) {
	$value = (string) $size;
	$units = [ 'px', 'em', 'rem', '%', 'vh', 'vw' ];

	foreach ( $units as $unit ) {
		if ( substr( $value, -strlen( $unit ) ) === $unit ) {
			return $value;
		}
	}

	if ( is_numeric( $size ) ) {
		return $value . 'px';
	}

	return '';
}

function getTypoCSS( $selector, $typo, $isFamily = true ) {
	extract( $typo );
	$fontFamily = $fontFamily ?? 'Default';
	$fontCategory = $fontCategory ?? 'sans-serif';
	$fontVariant = $fontVariant ?? 400;
	$fontWeight = $fontWeight ?? '';
	$isUploadFont = $isUploadFont ?? true;
	$fontSize = $fontSize ?? [ 'desktop' => null, 'tablet' => null, 'mobile' => null ];
	$fontStyle = $fontStyle ?? '';
	$textTransform = $textTransform ?? '';
	$textDecoration = $textDecoration ?? '';
	$lineHeight = $lineHeight ?? '';
	$letterSpace = $letterSpace ?? '';

	$isEmptyFamily = ! $isFamily || ! $fontFamily || 'Default' === $fontFamily;
	$desktopFontSize = $fontSize['desktop'] ?? $fontSize;
	$tabletFontSize = $fontSize['tablet'] ?? $desktopFontSize;
	$mobileFontSize = $fontSize['mobile'] ?? $tabletFontSize;

	$tabBreakpoint = '@media only screen and (max-width: 1024px)';
	$mobileBreakpoint = '@media only screen and (max-width: 640px)';

	$styles =
		( $isEmptyFamily ? '' : "font-family: '$fontFamily', $fontCategory;" ) .
		isValidCSS( 'font-weight', $fontWeight ) .
		isValidCSS( 'font-size', checkUnit( $desktopFontSize ) ) .
		isValidCSS( 'font-style', $fontStyle ) .
		isValidCSS( 'text-transform', $textTransform ) .
		isValidCSS( 'text-decoration', $textDecoration ) .
		isValidCSS( 'line-height', $lineHeight ) .
		isValidCSS( 'letter-spacing', $letterSpace );

	// Google font link
	if ( ! $fontVariant || $fontVariant === 400 ) {
		$linkQuery = '';
	} elseif ( $fontVariant === '400i' ) {
		$linkQuery = ':ital@1';
	} elseif ( strpos( $fontVariant, '00i' ) !== false ) {
		$linkQuery = ':ital,wght@1,' . str_replace( '00i', '00', $fontVariant );
	} else {
		$linkQuery = ":wght@$fontVariant";
	}

	$link = $isEmptyFamily ? '' : 'https://fonts.googleapis.com/css2?family=' . str_replace( ' ', '+', $fontFamily ) . $linkQuery . '&display=swap';

	return [
		'googleFontLink' => ( ! $isUploadFont || $isEmptyFamily ) ? '' : "@import url($link);",
		'styles' => preg_replace( '/\s+/', ' ', trim( "
			$selector { $styles }
			$tabBreakpoint {
				$selector { " . isValidCSS( 'font-size', checkUnit( $tabletFontSize ) ) . " }
			}
			$mobileBreakpoint {
				$selector { " . isValidCSS( 'font-size', checkUnit( $mobileFontSize ) ) . " }
			}
		" ) )
	];
}
```

And use in a style tag in `php`.
```php
<?php
extract( $attributes ?? [] );

ob_start(); ?>
<style>
	<?php
		// Only when the site allows Google Fonts (see step 5 below).
		if ( prefix_google_fonts_on() ) {
			echo GetCSS::getTypoCSS( '', $typography )['googleFontLink'];
		}
		echo GetCSS::getTypoCSS( "selector", $typography )['styles'];
	?>
</style>
<?php return ob_get_clean();
```

<br />

## Google Fonts off until an administrator turns them on

### Why

A font loaded from Google is fetched by the browser of everyone who views the page, so Google receives their IP address. WordPress.org treats that as contacting an outside service, which a plugin may do only with the site owner's agreement (guideline 7). Advanced Post Block was closed partly for requests like this.

So a free plugin keeps Google Fonts **off by default**, offers a setting to turn them on, and while they are off:

- prints no `@import` from `fonts.googleapis.com`, in the editor or on the site;
- still applies the chosen `font-family`, so the font shows if the theme or the visitor's device has it;
- tells the person choosing a font why it may not show, and who can change that.

`<Typography />` handles the last point through `GoogleFontsProvider`. Steps 1, 2, 3 and 5 are in the plugin.

### How it fits together

```
apb_options['google_fonts']        saved by the settings card (steps 1–2)
        │
        ▼  plugin.php prints, before the scripts (step 3)
const prefixgooglefonts = false;   const prefixgooglefontsurl = '…#/settings';
        │                                   │
        ├── Edit.js → <GoogleFontsProvider value={{ enabled, settingsUrl }}> (step 4)
        │       └── every <Typography /> inside: note instead of the "Load Google Font" toggle
        │
        └── Style.js / render.php: skip googleFontLink while off (step 5)
```

What `<Typography />` shows:

| Provider value | In the Typography popover |
| --- | --- |
| No provider | The "Load Google Font" toggle, as before. Plugins that don't gate Google Fonts need nothing. |
| `enabled: true` | The "Load Google Font" toggle. |
| `enabled: false`, `settingsUrl` set | Once a font is chosen: "**Google Fonts are off.** This font shows only if your theme or the visitor's device has it. Turn on Google Fonts ↗", linking to `settingsUrl` in a new tab. |
| `enabled: false`, no `settingsUrl` | Once a font is chosen: the same note, ending "Ask an administrator to turn on Google Fonts." |

With the font left at Default there is nothing to load, so neither the note nor the toggle shows. The note's strings are translated with your plugin's text domain, like the rest of bpl-tools (see [i18n/readme.md](../../i18n/readme.md)).

<br />

### 1. Save the setting

Keep it in your plugin's options array, `false` by default, and save it through an AJAX action that checks a nonce and `manage_options`:

```php
// In your options defaults.
'google_fonts' => false,

public static function googleFonts() {
	return (bool) ( get_option( 'prefix_options', [] )['google_fonts'] ?? false );
}

add_action( 'wp_ajax_prefixSaveGoogleFonts', function () {
	check_ajax_referer( 'prefixSaveGoogleFonts', 'nonce' );

	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( __( 'Permission denied.', 'text-domain' ) );
	}

	$enabled = isset( $_POST['enabled'] ) && 'true' === sanitize_text_field( wp_unslash( $_POST['enabled'] ) );

	$options = get_option( 'prefix_options', [] );
	$options['google_fonts'] = $enabled;
	update_option( 'prefix_options', $options );

	wp_send_json_success( [
		'enabled' => $enabled,
		'message' => $enabled
			? __( 'Google Fonts are on. Fonts chosen in the blocks now load from Google.', 'text-domain' )
			: __( 'Google Fonts are off. Nothing is loaded from Google.', 'text-domain' ),
	] );
} );
```

Pass the current value and a nonce to the dashboard with the rest of its data:

```php
'googleFonts'      => Options::googleFonts(),
'googleFontsNonce' => wp_create_nonce( 'prefixSaveGoogleFonts' ),
```

### 2. Add the settings card

[`Admin/Settings`](../../Admin/Settings/readme.md) shows its `children` above the Danger Zone, so the card sits on the dashboard's Settings page:

```jsx
<Route path='settings' element={<Settings {...props} {...settingsInfo}>
	<GoogleFontsSetting {...props} />
</Settings>} />
```

The card uses the Settings page's own classes, so it needs no CSS. Advanced Post Block's card is a ready copy: `src/admin/Components/GoogleFontsSetting.js`. Change the AJAX action and the text domain. Its description says what turning it on means for visitors, which reviewers look for.

The URL of that page is the `settingsUrl` in step 3, e.g. `edit.php?post_type=apb&page=advanced-post-block#/settings`: the menu page's slug, then the router path.

### 3. Print the consts

Print them the same way as `prefixpipecheck` and `prefixpricingurl`, before the editor script. The settings URL is for administrators only, since only they can change the setting:

```php
add_action( 'enqueue_block_editor_assets', function () {
	$google_fonts = Options::googleFonts();

	wp_add_inline_script(
		'prefix-editor-script',
		sprintf(
			'const prefixgooglefonts = %s; const prefixgooglefontsurl = %s;',
			wp_json_encode( $google_fonts ),
			wp_json_encode( ! $google_fonts && current_user_can( 'manage_options' ) ? admin_url( 'admin.php?page=prefix#/settings' ) : '' )
		),
		'before'
	);
} );

// If the frontend script builds the same styles, it needs the flag too (never the URL).
add_action( 'init', function () {
	register_block_type( __DIR__ . '/build' );

	wp_add_inline_script( 'prefix-view-script', sprintf( 'const prefixgooglefonts = %s;', wp_json_encode( Options::googleFonts() ) ), 'before' );
} );
```

- **Always print the consts, `true` or `false`.** `prefixgooglefonts ?? false` does not guard a name that was never declared; it throws a `ReferenceError` and the block fails to load.
- **Print each const once per page.** A second `const` with the same name throws. The editor script and the view script never load on the same page, so each gets its own.
- **Add both names to `globals` in `.eslintrc.js`** (`prefixgooglefonts: 'readonly'`), as for `prefixpricingurl`, or the build fails on `no-undef`.

### 4. Wrap the controls in Edit.js

Read the consts where `isPremium` is read, and wrap the block's settings once:

```jsx
import { GoogleFontsProvider } from '../../../../bpl-tools/Components';

const Edit = props => {
	const { attributes, setAttributes } = props;

	const googleFonts = { enabled: Boolean(prefixgooglefonts ?? false), settingsUrl: prefixgooglefontsurl ?? '' };

	return <>
		<GoogleFontsProvider value={googleFonts}>
			<Settings {...{ attributes, setAttributes }} />
		</GoogleFontsProvider>

		{/* block preview */}
	</>;
};
```

Every `<Typography />` inside follows it, however deep, including those inside `InspectorControls`. Nothing changes in the files that render `<Typography />`.

### 5. Skip the import while Google Fonts are off

The provider only changes the controls. The styles decide what loads, so guard `googleFontLink` everywhere it is printed. In JS, guard with `typeof`, since the same style code may run where the const isn't printed:

```jsx
// utils/functions.js
export const isGoogleFontsOn = () => 'undefined' !== typeof prefixgooglefonts && true === prefixgooglefonts;
export const googleFontLink = typo => isGoogleFontsOn() ? getTypoCSS('', typo)?.googleFontLink || '' : '';
```

```jsx
// Style.js: googleFontLink() instead of getTypoCSS(...).googleFontLink
${googleFontLink(typography)}
${getTypoCSS('selector', typography)?.styles}
```

In PHP, wrap the `echo` of `googleFontLink` as in [style.php](#stylephp) above.

### 6. Say it in readme.txt

List Google Fonts under `== External services ==`: what is sent (the visitor's IP address and the font requested), when (only after an administrator turns on the setting) and links to Google's terms and privacy policy.

### Check it works

With the setting off:

- [ ] Choose a font in the editor. The note shows, and no request goes to `fonts.googleapis.com` or `fonts.gstatic.com` (browser Network tab).
- [ ] As an administrator the note links to the Settings page. As an editor it says to ask an administrator.
- [ ] The page with the block makes no request to Google, and its `<style>` has no `@import`.

With the setting on, the "Load Google Font" toggle is back and the font loads, in the editor and on the site.

Advanced Post Block is the reference: `plugin.php` (the consts), `includes/Options.php` (the option and AJAX action), `src/admin/Components/GoogleFontsSetting.js` (the card), `src/Components/Backend/Edit.js` (the provider) and `src/utils/functions.js` (`isGoogleFontsOn`, `googleFontLink`).

<br />

## Options
### Props
Set this options as props of `<Typography />` component that used in `Settings.js`.

<br />

### className

Use it to set any `className`.

- Type: `String`
- Required: No

<br />

### label

A custom label. Default `Typography:`.

- Type: `String`
- Required: No

<br />

### value

The current typography: `{ fontFamily, fontCategory, fontVariant, fontWeight, isUploadFont, fontSize: { desktop, tablet, mobile }, fontStyle, textTransform, textDecoration, lineHeight, letterSpace }`.

- Type: `Object`
- Required: Yes

<br />

### onChange

A function that receives the new value. The value will be an object.

- Type: `function`
- Required: Yes

<br />

### defaults

Values the reset buttons go back to.

- Type: `Object`
- Required: No

<br />

### isFamily

If don't want to use font family, set it to `false`.

**Note**: if set `false`, also use in `getTypoCSS` function like `getTypoCSS(selector, typography, false)?.styles`.

- Type: `Boolean`
- Required: No

<br />

### googleFontsNote

Overrides the note shown while Google Fonts are off. Most plugins use [`GoogleFontsProvider`](#google-fonts-off-until-an-administrator-turns-them-on) instead and leave this empty. When set, it always replaces the "Load Google Font" toggle, whatever the provider says.

- Type: `String|ReactNode`
- Required: No

<br />

## GoogleFontsProvider

`import { GoogleFontsProvider } from 'bpl-tools/Components';` (source: `GoogleFonts.js`)

A React context provider. Every `<Typography />` inside it reads its value. Without one, Typography behaves as it always has.

| Key | Type | Required | Description |
| --- | --- | --- | --- |
| `enabled` | `Boolean` | Yes | Whether the plugin loads Google Fonts. While `false`, Typography shows the note in place of the "Load Google Font" toggle. |
| `settingsUrl` | `String` | No | Where Google Fonts are turned on. Printed for administrators only; leave it empty for other users and the note asks them to contact an administrator. |

`GoogleFonts.js` also exports `useGoogleFonts()` (reads the value, `null` without a provider) and `GoogleFontsNote` (the note itself) for custom controls that load fonts.
