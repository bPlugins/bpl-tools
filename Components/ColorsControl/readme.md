# ColorsControl

ColorsControl is used to set element color(solid, background).


## Table of contents

1. [Usage](#usage)
2. [Options](#options)

<br />

## Usage

### block.json
Add an attribute in `block.json` file.

```json
"colors": {
	"type": "object",
	"default": {
		"color": "#333",
		"bg": ""
	}
}
```

<br />

### Settings.js

```jsx
import { ColorsControl } from '../../Components';

const { colors } = attributes;

return <ColorsControl value={colors} onChange={val => setAttributes({ colors: val })} defaults={{ color: '#333', bg: '' }} />
```

More props in [Options](#options).

<br />

### Style.js
```jsx
import { getColorsCSS } from '../../utils/getCSS';

const { colors } = attributes;

<style dangerouslySetInnerHTML={{
__html: `
	selector{
		${getColorsCSS(colors)}
	}
`
}}/>
```

<br />

### style.php
To use the colors object in PHP, add a `getColorsCSS()` method. Put it in the class that has `cssValue()` and `isValidCSS()`, see [Typography](../Typography/readme.md#stylephp).

```php
public static function getColorsCSS( $colors ) {
	$colors = is_array( $colors ) ? $colors : [];
	$bgType = $colors['bgType'] ?? 'solid';

	$background = 'gradient' === $bgType
		? ( $colors['gradient'] ?? 'linear-gradient(135deg, #0040E3, #18D4FD)' )
		: ( $colors['bg'] ?? '' );

	return self::isValidCSS( 'color', $colors['color'] ?? '' ) . self::isValidCSS( 'background', $background );
}
```

And use in a style tag in `php`.
```php
<?php
use MyPlugin\GetCSS; // the class from the Typography readme, in your plugin's namespace

$colors = $attributes['colors'] ?? [];

// '.selector' is your own fixed selector. Never build it from a saved value without sanitize_html_class().
ob_start(); ?>
<style>
	.selector{
		<?php echo GetCSS::getColorsCSS( $colors ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- GetCSS cleans every value. ?>
	}
</style>
<?php return ob_get_clean();
```

<br />

## Options
### Props
Set this options as props of `<ColorsControl />` component that used in `Settings.js`.

<br />

### className

Use it to set any `className`.

- Type: `String`
- Required: No

<br />

### label

Use a custom label for colors component

- Type: `String`
- Required: No

<br />

### value

The current value of the colors.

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