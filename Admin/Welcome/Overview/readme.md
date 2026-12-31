# Welcome/Overview

Hero card — the main identity card at the top of the Welcome page. Shows plugin status, version, description, thumbnail, video button, keyword chips, and action buttons.

Rendered automatically by `<Welcome>`. Use it directly only if you need the hero card in isolation.

It shows the "Free Plan" badge and an "Upgrade to Pro" link to `#pricing`. `Overview/Base` is the same card without them: pass `planBadge` and `upgradeLink` nodes.

## Import

```js
import { Overview } from 'bpl-tools/Admin/Welcome';
// or
import Overview from 'bpl-tools/Admin/Welcome/Overview';
```

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `name` | string | yes | Plugin name |
| `version` | string | yes | Version string — displayed as `v{version}` |
| `description` | string | yes | Tagline paragraph. If `currentUser` is available, prefixed with "Hi {firstName}, …" |
| `media` | object | — | `{thumbnail?, video?}` — a local thumbnail; with `video`, it links to the video |
| `videoCaption` | string | — | Caption on the video thumbnail. Default "Watch quick start · 2 min"; pass `''` to hide it |
| `pages` | object | — | `{landing?}` — enables "View Demos" button |
| `startButton` | object | — | `{label, url}` — primary action button |
| `keywords` | string[] | — | Chip labels (e.g. `['Grid', 'Masonry', 'Slider']`) |
| `keywordsLabel` | string | — | Label before keyword chips (e.g. `'Layouts'`) |
| `currentUser` | object | — | Current user details e.g. `{name}`. Injected by `withSelect` from WP core store if omitted. |

## Notes

- `currentUser` is injected via `withSelect(() => ({ currentUser: select('core').getCurrentUser?.() }))`. This fires a `wp/v2/users/me` request; on sites where the user lacks appropriate capabilities it may 403 — that is a WordPress REST permission issue, not a component bug.
- `thumbnail` renders as a banner image. If `video` is also set, the thumbnail becomes a link with a play button that opens the video in a new tab (a YouTube URL of any shape opens its watch page). Nothing is embedded, so nothing loads from YouTube until the user follows the link.
