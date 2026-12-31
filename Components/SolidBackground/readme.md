# SolidBackground

SolidBackground is a label with a colour dot and an edit button. The button opens a popover with two types: **Solid** (`ColorControl`) and **Gradient** (WordPress's `GradientPicker`). Both save one CSS value as text, so an attribute that uses it can hold a colour or a gradient. `AdvBackground` uses it for its Color tab.

## Usage

### block.json

```json
"background": {
	"type": "string",
	"default": "#ff0000"
}
```

### Settings.js

```jsx
import { SolidBackground } from '../../Components';

const { background } = attributes;

return <SolidBackground label={__('Background', 'text-domain')} value={background} onChange={val => setAttributes({ background: val })} />
```

### Style.js

The value may be a gradient, so print it as `background`, not `background-color`:

```jsx
import { isValidCSS } from '../../utils/getCSS';

const { background } = attributes;

<style dangerouslySetInnerHTML={{
__html: `
	selector{
		${isValidCSS('background', background)}
	}
`
}}/>
```

## Props

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `value` | String | Yes | The current colour or gradient, e.g. `#ff0000` or `linear-gradient(135deg, #4527a4 0%, #8344c5 100%)`. Without one the dot shows a checkerboard |
| `onChange` | Function | Yes | Receives the new colour or gradient as text |
| `label` | String | No | Default: `Color` |
| `className` | String | No | Class of the wrapper |

The gradient presets are the theme's own, read from the editor settings (at most 12). They are not a prop you can set.