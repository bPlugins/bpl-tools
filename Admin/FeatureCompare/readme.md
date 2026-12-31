# FeatureCompare

Side-by-side Free vs Pro comparison table for plan data the plugin bundles (`product`). It renders plan price cards, a searchable feature breakdown table, and a Pro CTA banner. The buy buttons open the Freemius hosted checkout in a new tab. The page makes no request of its own.

## Import

```js
import FeatureCompare from 'bpl-tools/Admin/FeatureCompare';
```

## Usage

```js
import FeatureCompare from '../../../../bpl-tools/Admin/FeatureCompare';
import { productInfo } from '../utils/data';

<Route path='feature-comparison' element={<FeatureCompare plans={['free', 'pro']} product={productInfo} {...props} />} />
```

## Plan data (`product`)

WordPress.org reviewers treat a request to `api.bplugins.com` on page load as phoning home ("Collecting User Data Without Opt-In Consent"), so the plugin bundles the plan data and passes it as `product`.

`productInfo` is a copy of `https://api.bplugins.com/wp-json/bpl/v1/products/{id}` kept in the plugin's `data.js`, with only what the page reads: `{ id, plans: [{ id, name, title, description, pricing, features: [{ title }] }] }`. Refresh it when the plans or prices change. The checkout always shows the real price.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `product` | object | yes | The bundled plan data, `productInfo` above. Without `product.id` the page renders nothing |
| `plans` | string[] | yes | Plan names to compare — must match the `name` field from the Freemius product (typically `['free', 'pro']`) |
| `freemius` | object | yes | `{product_id}` from `dashboardInfo` — spread via `{...props}` |
| `hero` | object | — | Override hero section: `{eyebrow?, title?, description?}` |
| `ctaBanner` | object | — | Override bottom CTA: `{title?, description?, ctaLabel?}`. Defaults: "Want the Pro features?", "Upgrade to Pro for the features marked Pro and priority support, backed by a 14-day money-back guarantee." and "Get Pro now →" |
| `planDescriptions` | object | — | Override plan taglines: `{free?, pro?}` |

## Data

Features are merged across the visible plans and sorted so free features appear before Pro-only ones. Every paid plan is ticked for each feature the free plan has, so a feature listed only in the free plan's data never shows as "Not included" under Pro.

## Features

- **Billing cycle switcher** — Monthly / Yearly / Lifetime depending on plan configuration
- **Feature search** — filter the table by feature name
- **Pro-only badge** — rows exclusive to Pro are highlighted with a "Pro only" tag
- **Checkout** — "Get Pro →" opens the Freemius hosted checkout for the pro plan (`licenses: 1`, the selected cycle) in a new tab
