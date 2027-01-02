# Typography

A dropdown control for an element's typography: font family, font weight, font size (per device), font style, text transform, text decoration, line height and letter spacing.

Font families come from a bundled Google Fonts list (`fontLists.js`), so choosing a font never makes a request. A chosen font loads from Google only when your styles print the `@import` that `getTypoCSS()` returns. Plugins on WordPress.org should keep that off until an administrator turns it on. See [Google Fonts off until an administrator turns them on](#google-fonts-off-until-an-administrator-turns-them-on).


## Table of contents

1. [Usage](#usage)
2. [Google Fonts off until an administrator turns them on](#google-fonts-off-until-an-administrator-turns-them-on)
3. [Options](#options)
4. [setGoogleFonts](#setgooglefonts)
5. [GoogleFontsProvider](#googlefontsprovider)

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

`googleFontLink` is an `@import` from `fonts.googleapis.com`. It is empty when no font is chosen, when the block's "Load Google Font" toggle (`isUploadFont`) is off, or while the plugin hasn't turned Google Fonts on with `setGoogleFonts()`, which is the default: see [Google Fonts off until an administrator turns them on](#google-fonts-off-until-an-administrator-turns-them-on).

<br />

### style.php
To use the typography object in PHP, add a class like `GetCSS` with a `getTypoCSS()` method, in your plugin's own namespace (`MyPlugin` in these samples; use your plugin's), so the class name can't clash with another plugin's. The other controls' readmes ([Background](../Background/readme.md#stylephp), [ColorsControl](../ColorsControl/readme.md#stylephp), [IconControl](../IconControl/readme.md), [BorderControl](../Deprecated/BorderControl/readme.md#stylephp)) add their methods to this class.

Every value comes from saved block attributes, which anyone who can edit the post can set to anything. `cssValue()` makes sure a value can't add a rule, end the `<style>`, or load or run anything. A value with an unclosed quote, bracket or parenthesis is dropped, because it would run on into the CSS printed after it. It mirrors `sanitizeCSSValue()` in `utils/common.js`. Don't use `esc_html()` here: it turns quotes into entities, which breaks CSS, and doesn't stop CSS injection.

```php
namespace MyPlugin;

class GetCSS {
	// A saved value as a safe CSS value, or '' (mirrors sanitizeCSSValue() in bpl-tools utils/common.js).
	public static function cssValue( $value ) {
		if ( is_int( $value ) || is_float( $value ) ) {
			return is_finite( $value ) ? (string) $value : '';
		}
		if ( ! is_string( $value ) ) {
			return '';
		}

		$clean = preg_replace( '/[\x00-\x1F\x7F]+/', ' ', $value );
		$clean = str_replace( [ '/*', '*/' ], '', $clean );
		// { } ; end the declaration or the rule, < > the <style>, \ starts an escape that could hide url(.
		$clean = trim( preg_replace( '/[{}<>;\\\\]/', '', $clean ) );

		// Nothing that loads a file or runs script; /* can reappear once the characters above are gone.
		if ( preg_match( '/(?:url|src|image|image-set|cross-fade|element|expression|paint)\s*\(|@import|javascript:|\/\*/i', $clean ) ) {
			return '';
		}

		return self::isBalanced( $clean ) ? $clean : '';
	}

	// Every quote, ( and [ closed, in order: an open one would run on into the CSS printed after it.
	private static function isBalanced( $text ) {
		$closers = [];
		$quote = '';

		foreach ( str_split( $text ) as $char ) {
			if ( '' !== $quote ) {
				$quote = $char === $quote ? '' : $quote;
			} elseif ( '"' === $char || "'" === $char ) {
				$quote = $char;
			} elseif ( '(' === $char || '[' === $char ) {
				$closers[] = '(' === $char ? ')' : ']';
			} elseif ( ( ')' === $char || ']' === $char ) && array_pop( $closers ) !== $char ) {
				return false;
			}
		}

		return '' === $quote && ! $closers;
	}

	public static function isValidCSS( $property, $value ) {
		$value = self::cssValue( $value );

		return '' === $value ? '' : "$property: $value;";
	}

	// A saved number 0 means "not set", as in the JS. A 0 chosen in the control is text ('0px') and stays.
	public static function notZero( $value ) {
		return 0 === $value || 0.0 === $value ? '' : $value;
	}

	// A bare number is in px; anything else ('1.5em', '50%') is kept as it is.
	public static function checkUnit( $size ) {
		if ( is_string( $size ) ) {
			$size = trim( $size );
		}
		return is_int( $size ) || is_float( $size ) || ( is_string( $size ) && is_numeric( $size ) ) ? $size . 'px' : $size;
	}

	public static function getTypoCSS( $selector, $typo, $isFamily = true ) {
		$typo = is_array( $typo ) ? $typo : [];

		// The family goes inside quotes: what could end the string, the rule or the <style> element is removed.
		// L'Oswald and Avenir Image (Pro) keep their name; one with an apostrophe goes in double quotes.
		$fontFamily = is_string( $typo['fontFamily'] ?? null ) ? trim( preg_replace( [ '/[\x00-\x1F\x7F]+/', '/["\\\\{}<>;]/' ], [ ' ', '' ], $typo['fontFamily'] ) ) : '';
		$quote = false === strpos( $fontFamily, "'" ) ? "'" : '"';
		$fontCategory = is_string( $typo['fontCategory'] ?? null ) ? preg_replace( '/[^a-z-]/', '', strtolower( $typo['fontCategory'] ) ) : '';
		$fontCategory = $fontCategory ? $fontCategory : 'sans-serif';
		// Only a real variant (100–900, i for italic) goes into the link.
		$fontVariant = is_scalar( $typo['fontVariant'] ?? null ) ? (string) $typo['fontVariant'] : '400';
		$fontVariant = preg_match( '/^[1-9]00i?$/D', $fontVariant ) ? $fontVariant : '400';
		$isUploadFont = $typo['isUploadFont'] ?? true;
		$fontSize = $typo['fontSize'] ?? null;

		$isEmptyFamily = ! $isFamily || ! $fontFamily || 'Default' === $fontFamily;
		$desktopFontSize = is_array( $fontSize ) ? ( $fontSize['desktop'] ?? null ) : $fontSize;
		$tabletFontSize = is_array( $fontSize ) ? ( $fontSize['tablet'] ?? $desktopFontSize ) : $desktopFontSize;
		$mobileFontSize = is_array( $fontSize ) ? ( $fontSize['mobile'] ?? $tabletFontSize ) : $tabletFontSize;

		$tabBreakpoint = '@media only screen and (max-width: 1024px)';
		$mobileBreakpoint = '@media only screen and (max-width: 640px)';

		$styles =
			( $isEmptyFamily ? '' : "font-family: {$quote}{$fontFamily}{$quote}, $fontCategory;" ) .
			self::isValidCSS( 'font-weight', $typo['fontWeight'] ?? '' ) .
			self::isValidCSS( 'font-size', self::checkUnit( $desktopFontSize ) ) .
			self::isValidCSS( 'font-style', $typo['fontStyle'] ?? '' ) .
			self::isValidCSS( 'text-transform', $typo['textTransform'] ?? '' ) .
			self::isValidCSS( 'text-decoration', $typo['textDecoration'] ?? '' ) .
			self::isValidCSS( 'line-height', self::notZero( $typo['lineHeight'] ?? '' ) ) .
			self::isValidCSS( 'letter-spacing', self::notZero( $typo['letterSpace'] ?? '' ) );

		// Google font link
		if ( '400' === $fontVariant ) {
			$linkQuery = '';
		} elseif ( '400i' === $fontVariant ) {
			$linkQuery = ':ital@1';
		} elseif ( 'i' === substr( $fontVariant, -1 ) ) {
			$linkQuery = ':ital,wght@1,' . substr( $fontVariant, 0, -1 );
		} else {
			$linkQuery = ":wght@$fontVariant";
		}

		$link = 'https://fonts.googleapis.com/css2?family=' . str_replace( '%20', '+', rawurlencode( $fontFamily ) ) . $linkQuery . '&display=swap';

		return [
			'googleFontLink' => ( ! $isUploadFont || $isEmptyFamily ) ? '' : "@import url('$link');",
			'styles' => preg_replace( '/\s+/', ' ', trim( "
				$selector { $styles }
				$tabBreakpoint {
					$selector { " . self::isValidCSS( 'font-size', self::checkUnit( $tabletFontSize ) ) . " }
				}
				$mobileBreakpoint {
					$selector { " . self::isValidCSS( 'font-size', self::checkUnit( $mobileFontSize ) ) . " }
				}
			" ) )
		];
	}
}
```

And use in a style tag in `php`.
```php
<?php
use MyPlugin\GetCSS;
use MyPlugin\Options; // your options class, with googleFonts() from step 1 of "Google Fonts" below

$typography = $attributes['typography'] ?? [];

// '.selector' is your own fixed selector. Never build it from a saved value without sanitize_html_class().
ob_start(); ?>
<style>
	<?php
		// Only when the site allows Google Fonts: Options::googleFonts() is step 1 of "Google Fonts" below.
		if ( Options::googleFonts() ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- GetCSS cleans every value.
			echo GetCSS::getTypoCSS( '', $typography )['googleFontLink'];
		}
		// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- GetCSS cleans every value.
		echo GetCSS::getTypoCSS( '.selector', $typography )['styles'];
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

**bpl-tools does all three by default.** Google Fonts are off until the plugin calls `setGoogleFonts()` (`utils/googleFonts.js`): until then `getTypoCSS()` returns an empty `googleFontLink`, and `<Typography />` shows a note instead of the "Load Google Font" toggle. Each plugin bundles its own bpl-tools, so the switch belongs to one plugin. Steps 1–3 connect it to a setting.

### How it fits together

```
prefix_options['google_fonts']     saved by the settings card (steps 1–2)
        │
        ▼  plugin.php prints, before the scripts (step 3)
const prefixgooglefonts = false;   const prefixgooglefontsurl = '…#/settings';
        │
        ▼  Edit.js and the view script (step 4)
setGoogleFonts({ enabled, settingsUrl })
        │
        ├── getTypoCSS(): googleFontLink only while enabled
        └── every <Typography />: note instead of the "Load Google Font" toggle while off
```

What `<Typography />` shows:

| Switch | In the Typography popover |
| --- | --- |
| Never set (the default) or `enabled: false`, `settingsUrl` set | Once a font is chosen: "**Google Fonts are off.** This font shows only if your theme or the visitor's device has it. Turn on Google Fonts ↗", linking to `settingsUrl` in a new tab. |
| `enabled: false`, no `settingsUrl` | Once a font is chosen: the same note, ending "Ask an administrator to turn on Google Fonts." |
| `enabled: true` | The "Load Google Font" toggle, and `getTypoCSS()` builds the `@import`. |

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
		wp_send_json_error( __( 'Permission denied.', 'text-domain' ), 403 );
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
			wp_json_encode( $google_fonts, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ),
			wp_json_encode( ! $google_fonts && current_user_can( 'manage_options' ) ? admin_url( 'admin.php?page=prefix#/settings' ) : '', JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT )
		),
		'before'
	);
} );

// If the frontend script builds the same styles, it needs the flag too (never the URL).
add_action( 'init', function () {
	register_block_type( __DIR__ . '/build' );

	wp_add_inline_script( 'prefix-view-script', sprintf( 'const prefixgooglefonts = %s;', wp_json_encode( Options::googleFonts(), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT ) ), 'before' );
} );
```

- **Always print the consts, `true` or `false`.** `prefixgooglefonts ?? false` does not guard a name that was never declared; it throws a `ReferenceError` and the block fails to load.
- **Print each const once per page.** A second `const` with the same name throws. The editor script and the view script never load on the same page, so each gets its own.
- **Add both names to `globals` in `.eslintrc.js`** (`prefixgooglefonts: 'readonly'`), as for `prefixpricingurl`, or the build fails on `no-undef`.

### 4. Turn the switch on in Edit.js and the view script

Call `setGoogleFonts()` in **every bundle that builds block CSS**: the editor and the frontend view script. A bundle that never calls it keeps Google Fonts off.

```jsx
// Edit.js
import { setGoogleFonts } from '../../../../bpl-tools/utils/googleFonts';

const Edit = props => {
	const googleFonts = { enabled: Boolean(prefixgooglefonts ?? false), settingsUrl: prefixgooglefontsurl ?? '' };
	setGoogleFonts(googleFonts);

	return <>
		<Settings {...props} />
		{/* block preview */}
	</>;
};
```

```jsx
// view.js: the view script's const may be missing on some pages, so guard with typeof
import { setGoogleFonts } from '../../bpl-tools/utils/googleFonts';

setGoogleFonts('undefined' !== typeof prefixgooglefonts && true === prefixgooglefonts);
```

Every `<Typography />` follows the switch, however deep, including those inside `InspectorControls`, and `getTypoCSS(...).googleFontLink` is empty while it is off. Style code needs no guard of its own:

```jsx
// Style.js
${getTypoCSS('', typography)?.googleFontLink}
${getTypoCSS('selector', typography)?.styles}
```

A premium plugin outside WordPress.org that wants the old behaviour calls `setGoogleFonts(true)` in its editor and view entries (Advanced Post Block Pro does).

### 5. Skip the import in PHP

The switch covers JS only. If PHP prints `googleFontLink` (as in [style.php](#stylephp) above), wrap that `echo` in the same setting.

### 6. Say it in readme.txt

List Google Fonts under `== External services ==`: what is sent (the visitor's IP address, the font requested and, as the referrer, the site's address), when (only after an administrator turns on the setting) and links to Google's terms and privacy policy.

### Check it works

With the setting off:

- [ ] Choose a font in the editor. The note shows, and no request goes to `fonts.googleapis.com` or `fonts.gstatic.com` (browser Network tab).
- [ ] As an administrator the note links to the Settings page. As an editor it says to ask an administrator.
- [ ] The page with the block makes no request to Google, and its `<style>` has no `@import`.

With the setting on, the "Load Google Font" toggle is back and the font loads, in the editor and on the site.

Advanced Post Block is the reference: `plugin.php` (the consts), `includes/Options.php` (the option and AJAX action), `src/admin/Components/GoogleFontsSetting.js` (the card), `src/Components/Backend/Edit.js` and `src/view.js` (`setGoogleFonts`).

**Upgrading from bpl-tools 1.x:** Google Fonts used to load whenever a font was chosen. After updating, a plugin that never calls `setGoogleFonts()` loads none: chosen fonts fall back to the theme's or the device's. Add steps 1–4 (or `setGoogleFonts(true)` for a premium-only plugin) before releasing. `GoogleFontsProvider` and an own `isGoogleFontsOn()` guard can stay, but are no longer needed.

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

Overrides the note shown while Google Fonts are off. Most plugins leave it empty and let the [Google Fonts switch](#google-fonts-off-until-an-administrator-turns-them-on) decide. When set, it always replaces the "Load Google Font" toggle.

- Type: `String|ReactNode`
- Required: No

<br />

## setGoogleFonts

`import { setGoogleFonts, getGoogleFonts, isGoogleFontsOn } from 'bpl-tools/utils/googleFonts';`

| Function | Description |
| --- | --- |
| `setGoogleFonts({ enabled, settingsUrl })` | Turns this plugin's Google Fonts on or off. `enabled` (Boolean) must be `true` for fonts to load. `settingsUrl` (String, administrators only) is where the note links. `setGoogleFonts(true)` also works. |
| `getGoogleFonts()` | The current `{ enabled, settingsUrl }`. Off (`{ enabled: false, settingsUrl: '' }`) until set. |
| `isGoogleFontsOn()` | `enabled` alone. |

## GoogleFontsProvider

`import { GoogleFontsProvider } from 'bpl-tools/Components';` (source: `GoogleFonts.js`)

Kept for plugins that already use it. It overrides the switch **for the note only** in its subtree; it does not change what `getTypoCSS()` returns, so call `setGoogleFonts()` as well. New code needs only `setGoogleFonts()`.

`GoogleFonts.js` also exports `useGoogleFonts()` (the provider's value, else the switch) and `GoogleFontsNote` (the note itself) for custom controls that load fonts.
