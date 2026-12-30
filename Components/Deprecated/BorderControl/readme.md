# BorderControl

BorderControl is used to set element border and border radius.


## Table of contents

1. [Usage](#usage)
2. [Options](#options)

<br />

## Usage

### block.json
Add an attribute in `block.json` file.

```json
"border": {
	"type": "object",
	"default": {
		"radius": "5px"
	}
}
```

<br />

### Settings.js

```jsx
import { BorderControl } from '../../Components';

const { border } = attributes;

return <BorderControl label={__('Border:', 'text-domain')} value={border} onChange={val => setAttributes({ border: val })} defaults={{ radius: '5px' }} />
```

More props in [Options](#options).

<br />

### Style.js
```jsx
import { getBorderCSS } from '../../Components/utils/getCSS';

const { border } = attributes;

<style dangerouslySetInnerHTML={{
__html: `
	selector{
		${getBorderCSS(border)}
	}
`
}}/>
```

<br />

### style.php
To use the border object in PHP, add a `getBorderCSS()` method. Put it in the class that has `cssValue()` and `isValidCSS()`, see [Typography](../../Typography/readme.md#stylephp).

```php
public static function getBorderCSS( $border ) {
	$border = is_array( $border ) ? $border : [];
	$width = self::cssValue( $border['width'] ?? '0px' );
	$style = self::cssValue( $border['style'] ?? 'solid' );
	$color = self::cssValue( $border['color'] ?? '' );
	$side = is_string( $border['side'] ?? null ) ? strtolower( $border['side'] ) : 'all';

	$borderSideCheck = function( $s ) use ( $side ) {
		return false !== strpos( $side, 'all' ) || false !== strpos( $side, $s );
	};

	// No border for an empty or zero width (0, '0', '0px', '0em'), as in the JS; a keyword such as thin stays
	$number = preg_replace( '/[a-z%]+$/i', '', $width );
	$noWidth = '' === $width || ( is_numeric( $number ) && 0.0 === (float) $number );
	$borderCSS = trim( "$width $style $color" );

	$styles = '';
	foreach ( [ 'top', 'right', 'bottom', 'left' ] as $s ) {
		if ( ! $noWidth && $borderSideCheck( $s ) ) {
			$styles .= self::isValidCSS( "border-$s", $borderCSS );
		}
	}
	$styles .= self::isValidCSS( 'border-radius', $border['radius'] ?? '' );

	return $styles;
}
```

And use in a style tag in `php`.
```php
<?php
$border = $attributes['border'] ?? [];

// '.selector' is your own fixed selector. Never build it from a saved value without sanitize_html_class().
ob_start(); ?>
<style>
	.selector{
		<?php echo GetCSS::getBorderCSS( $border ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- GetCSS cleans every value. ?>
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