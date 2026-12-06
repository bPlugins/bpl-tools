# SafeHTML

Renders an HTML string that came from another server as React elements, **without `dangerouslySetInnerHTML` or `innerHTML`**.

Use it for anything fetched at runtime that may contain simple formatting: feature names from api.bplugins.com, plugin descriptions from api.wordpress.org, category labels from the template server. Never put such content into `dangerouslySetInnerHTML`, even after `sanitizeHTML()`.

```jsx
import SafeHTML from '../../Components/SafeHTML/SafeHTML';
// or: import { SafeHTML } from '../../bpl-tools/Components';

<SafeHTML html={feature.title} />
<SafeHTML as='p' className='desc' html={plugin.short_description} />
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `html` | String | — | The HTML string. `null` / `undefined` render nothing. |
| `as` | String | `'span'` | The wrapping element. |
| `tags` | Array | `SAFE_HTML_TAGS` | The elements kept: `b`, `strong`, `i`, `em`, `span`, `a`, `br`. |
| …rest | | | Passed to the wrapping element (`className`, `title`…). |

## What it keeps

- **Text**, always. It is rendered as React text, so it is escaped. Entities such as `&amp;` or `&#8211;` show as the characters they stand for.
- **Elements in `tags`**, with only these attributes:
  - `class` (as `className`);
  - `href` on `a`: http, https, mailto, tel or relative (`sanitizeURL()`); `javascript:`, `data:` and the like are dropped;
  - `target="_blank"` on `a`, which always gets `rel="noopener noreferrer"`.
- **Other elements** (`p`, `u`, `div`, `img`…) are unwrapped: their text stays, the element and its attributes go.
- **`script`, `style`, `template`, `noscript`, `iframe`, `object`, `embed`, `svg`, `math`, `title`, form fields** are dropped together with their content.

Every other attribute (`on*`, `style`, `src`, `id`, `data-*`…) is dropped.

The string is parsed with `DOMParser`, whose document is inert: scripts don't run and images don't load while it is read.

## htmlToReact

`htmlToReact(html, tags = SAFE_HTML_TAGS)` returns the same React nodes without the wrapper, for when you need them inside another element:

```jsx
import { htmlToReact } from '../../Components/SafeHTML/SafeHTML';

<li>{checkIcon}{htmlToReact(feature)}</li>
```

## SafeHTML or sanitizeHTML?

| | `SafeHTML` | `sanitizeHTML()` |
| --- | --- | --- |
| Returns | React elements | A string |
| Needs `dangerouslySetInnerHTML` | No | Yes |
| For | Content from another server, in React | Markup the plugin itself produced, or non-React output |
