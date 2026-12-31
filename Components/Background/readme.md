# Background

Background is used to set element background(solid, gradient, and image).


## Table of contents

1. [Usage](#usage)
2. [Options](#options)

<br />

## Usage

### block.json
Add an attribute in `block.json` file.

```json
"background": {
	"type": "object",
	"default": {
		"color": ""
	}
}
```

<br />

### Settings.js

```jsx
import { Background } from '../../Components';

const { background } = attributes;

return <Background label={__('Label', 'text-domain')} value={background} onChange={val => setAttributes({ background: val })} defaults={{ color: '#000' }} />
```

More props in [Options](#options).

<br />

### Style.js
```jsx
import { getBackgroundCSS } from '../../utils/getCSS';

const { background } = attributes;

<style dangerouslySetInnerHTML={{
__html: `
	selector{
		${getBackgroundCSS(background)}
	}
`
}}/>
```

<br />

### style.php
To use the background object in PHP, add a `getBackgroundCSS()` method. Put it in the class that has `cssValue()` and `isValidCSS()`, see [Typography](../Typography/readme.md#stylephp).

```php
public static function getBackgroundCSS( $bg, $isSolid = true, $isGradient = true, $isImage = true ) {
	$bg = is_array( $bg ) ? $bg : [];
	$type = $bg['type'] ?? 'solid';
	$image = is_array( $bg['image'] ?? null ) ? $bg['image'] : [];

	if ( 'gradient' === $type && $isGradient ) {
		$styles = self::isValidCSS( 'background', $bg['gradient'] ?? 'linear-gradient(135deg, #0040E3, #18D4FD)' );
	} elseif ( 'image' === $type && $isImage ) {
		$imgUrl = is_string( $image['url'] ?? null ) ? esc_url_raw( $image['url'] ) : '';
		// Use a full URL (Media Library URLs are): esc_url_raw() turns a bare relative path like photo.jpg into http://photo.jpg.
		// esc_url_raw() keeps ' ( ) and more; encoded, the URL can't leave url('...').
		$imgUrl = str_replace(
			[ "'", '"', '(', ')', '<', '>', '\\', ' ', '{', '}', ';' ],
			[ '%27', '%22', '%28', '%29', '%3C', '%3E', '%5C', '%20', '%7B', '%7D', '%3B' ],
			$imgUrl
		);
		$styles = ( $imgUrl ? "background: url('$imgUrl');" : '' )
			. self::isValidCSS( 'background-color', $bg['overlayColor'] ?? '' )
			. self::isValidCSS( 'background-position', $bg['position'] ?? 'center center' )
			. self::isValidCSS( 'background-size', $bg['size'] ?? '' )
			. self::isValidCSS( 'background-repeat', $bg['repeat'] ?? 'no-repeat' )
			. self::isValidCSS( 'background-attachment', $bg['attachment'] ?? '' )
			. 'background-blend-mode: overlay;';
	} else {
		$styles = $isSolid ? self::isValidCSS( 'background', $bg['color'] ?? '' ) : '';
	}

	return $styles;
}
```

And use in a style tag in `php`.
```php
<?php
use MyPlugin\GetCSS; // the class from the Typography readme, in your plugin's namespace

$background = $attributes['background'] ?? [];

// '.selector' is your own fixed selector. Never build it from a saved value without sanitize_html_class().
ob_start(); ?>
<style>
	.selector{
		<?php echo GetCSS::getBackgroundCSS( $background ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- GetCSS cleans every value. ?>
	}
</style>
<?php return ob_get_clean();
```

<br />

## Options
### Props
Set this options as props of `<Background />` component that used in `Settings.js`.

<br />

### className

Use it to set any `className`.

- Type: `String`
- Required: No

<br />

### label

Use a custom label for background component

- Type: `String`
- Required: No

<br />

### value

The current value of the background.

- Type: `Object`
- Required: Yes

<br />

### onChange

A function that receives the new value. The value will be an object.

- Type: `function`
- Required: Yes

<br />

### defaults

Use defaults value to give option for reset the value.

- Type: `Object`
- Required: No

<br />

### isSolid

If don't want to use solid background, set it to `false`.

**Note**: if set `false`, also use in `getBackgroundCSS` function like `getBackgroundCSS(background, false)`.

- Type: `Boolean`
- Required: No

<br />

### isGradient

If don't want to use gradient background, set it to `false`.

**Note**: if set `false`, also use in `getBackgroundCSS` function like `getBackgroundCSS(background, true, false)`.

- Type: `Boolean`
- Required: No

<br />

### isImage

If don't want to use image background, set it to `false`.

**Note**: if set `false`, also use in `getBackgroundCSS` function like `getBackgroundCSS(background, true, true, false)`.

- Type: `Boolean`
- Required: No