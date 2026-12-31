### style.php
To use the icon object in PHP, add a `getIconCSS()` method. Put it in the class that has `cssValue()` and `isValidCSS()`, see [Typography](../Typography/readme.md#stylephp).

```php
public static function getIconCSS( $icon, $isSize = true, $isColor = true ) {
	$icon = is_array( $icon ) ? $icon : [];
	$fontSize = $icon['fontSize'] ?? 16;
	$colorType = $icon['colorType'] ?? 'solid';
	$gradient = self::cssValue( $icon['gradient'] ?? 'linear-gradient(135deg, #0040E3, #18D4FD)' );

	if ( 'gradient' === $colorType ) {
		$colorCSS = '' === $gradient ? '' : "color: transparent; background-image: $gradient; -webkit-background-clip: text; background-clip: text;";
	} else {
		$colorCSS = self::isValidCSS( 'color', $icon['color'] ?? 'inherit' );
	}

	$styles = '';
	$styles .= $isSize && $fontSize ? self::isValidCSS( 'font-size', self::checkUnit( $fontSize ) ) : '';
	$styles .= $isColor ? $colorCSS : '';

	return $styles;
}
```

And use in a style tag in `php`.
```php
<?php
use MyPlugin\GetCSS; // the class from the Typography readme, in your plugin's namespace

$icon = $attributes['icon'] ?? [];

// '.selector' is your own fixed selector. Never build it from a saved value without sanitize_html_class().
ob_start(); ?>
<style>
	.selector{
		<?php echo GetCSS::getIconCSS( $icon ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- GetCSS cleans every value. ?>
	}
</style>
<?php return ob_get_clean();
```