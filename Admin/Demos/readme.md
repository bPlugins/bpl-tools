# Demos

Live-demo browser with category filter chips and search. Each card opens its demo on the demo site in a new tab; the dashboard never loads the demo site itself (no preview frame), so the page sends nothing to another server.

## Import

```js
import Demos from 'bpl-tools/Admin/Demos';
```

## Usage

```js
import Demos from '../../../../bpl-tools/Admin/Demos';
import { demoInfo } from '../utils/data';

<Route path='demos' element={<Demos {...props} demoInfo={demoInfo} />} />
```

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | Plugin name — shown in the page heading "See the {name} in action" |
| `demoInfo` | object | yes | Demo configuration (see below) |

## `demoInfo` shape

```js
export const demoInfo = {
	demos: [/* Demo items */]
}
```

`demos` is the only key the component reads. Older configs may still carry `allInOneLabel` / `allInOneLink`: they are ignored, and no header button is rendered.

### Flat demo item (single card)

```js
{
	icon: <svg>...</svg>, // JSX element or raw SVG string
	title: 'Default Player',
	url: 'https://my-plugin.com/demo/default/' // opens in a new tab
}
```

### Grouped demo item (expands into multiple cards)

```js
{
	icon: <svg>...</svg>,
	title: 'Grid',
	children: [
		{ title: 'Default', url: 'https://...' },
		{ title: 'Overlay', url: 'https://...' },
	]
}
```

## Features

- **Category filter chips** — derived from `demo.title` of the top-level items: a flat item is its own category, and a grouped item's children share their parent's title. A `category` key on an item is ignored
- **Search** — filters by card title and parent category
- **New tab** — every card is a link that opens its `url` in a new tab (`target="_blank" rel="noopener noreferrer"`). A `type` on an item is ignored.
- **Accent colors** — each category gets a distinct accent color from a built-in palette
- **SVG icons** — `string` icons are rendered via `dangerouslySetInnerHTML`; JSX icons are rendered directly
