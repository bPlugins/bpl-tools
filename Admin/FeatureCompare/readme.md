# FeatureCompare

Side-by-side Free vs Pro comparison table. Fetches live plan data from the bPlugins API (or takes it as a prop, see `FeatureCompareBase` below), renders plan price cards, a searchable feature breakdown table, and a Pro CTA banner. Checkout is launched via the Freemius JS overlay.

## Import

```js
import FeatureCompare from 'bpl-tools/Admin/FeatureCompare';
```

## Usage

```js
import FeatureCompare from '../../../../bpl-tools/Admin/FeatureCompare';

// Hide route for premium users
{!isPremium && <Route path='feature-comparison' element={<FeatureCompare plans={['free', 'pro']} {...props} />} />}
```

## Without a request (WordPress.org builds)

`FeatureCompare` fetches the plan data from `api.bplugins.com` as soon as the page opens. WordPress.org reviewers treat that as phoning home ("Collecting User Data Without Opt-In Consent"), so a free plugin on WordPress.org imports `FeatureCompareBase` and passes the data itself. `FeatureCompareBase` takes the same props plus `product`, and its code makes no request, so the plugin's build contains no `api.bplugins.com` call.

```js
import FeatureCompareBase from '../../../../bpl-tools/Admin/FeatureCompare/Base';
import { productInfo } from '../utils/data';

<Route path='feature-comparison' element={<FeatureCompareBase plans={['free', 'pro']} product={productInfo} {...props} />} />
```

`productInfo` is a copy of `https://api.bplugins.com/wp-json/bpl/v1/products/{id}` kept in the plugin's `data.js`, with only what the page reads: `{ id, plans: [{ id, name, title, description, pricing, features: [{ title }] }] }`. Refresh it when the plans or prices change. The checkout always shows the real price.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `plans` | string[] | yes | Plan names to compare — must match the `name` field from the Freemius product (typically `['free', 'pro']`) |
| `freemius` | object | yes | `{product_id, public_key}` from `dashboardInfo` — spread via `{...props}` |
| `hero` | object | — | Override hero section: `{eyebrow?, title?, description?}` |
| `ctaBanner` | object | — | Override bottom CTA: `{title?, description?, ctaLabel?}` |
| `planDescriptions` | object | — | Override plan taglines: `{free?, pro?}` |

## Data Fetching

On mount, fetches `https://api.bplugins.com/wp-json/bpl/v1/products/{product_id}`. Features are merged across visible plans and sorted so free features appear before Pro-only ones. If the request fails the component renders nothing.

## Features

- **Billing cycle switcher** — Monthly / Yearly / Lifetime depending on plan configuration
- **Feature search** — filter the table by feature name
- **Pro-only badge** — rows exclusive to Pro are highlighted with a "Pro only" tag
- **Checkout** — "Get Pro →" opens the Freemius hosted checkout for the pro plan (`licenses: 1`, the selected cycle) in a new tab
