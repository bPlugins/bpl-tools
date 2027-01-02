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
import { BorderControl } from '../../Components/Deprecated';

const { border } = attributes;

return <BorderControl label={__('Border:', 'text-domain')} value={border} onChange={val => setAttributes({ border: val })} defaults={{ radius: '5px' }} />
```

More props in [Options](#options).

<br />

### Style.js
```jsx
import { getBorderCSS } from '../../utils/getCSS';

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
To use the border object in PHP, add a `getBorderCSS()` method. Put it in the class that has `cssValue()`, `isValidCSS()` and `notZero()`, see [Typography](../../Typography/readme.md#stylephp).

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
	$styles .= self::isValidCSS( 'border-radius', self::notZero( $border['radius'] ?? '' ) );

	return $styles;
}
```

And use in a style tag in `php`.
```php
<?php
use MyPlugin\GetCSS; // the class from the Typography readme, in your plugin's namespace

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
Set this options as props of `<BorderControl />` component that used in `Settings.js`.

<br />

### className

Use it to set any `className`.

- Type: `String`
- Required: No

<br />

### label

Use a custom label. Default: `Border:`

- Type: `String`
- Required: No

<br />

### value

The current value of the border: `{ width, style, color, side, radius }`.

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

### colorFallback

The colour the block shows while no border colour is saved, e.g. `var(--apb-color-border, #0c0d3c1a)`. With it, resetting the colour empties the value.

- Type: `String`
- Required: No