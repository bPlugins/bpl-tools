# Pricing

Freemius-powered pricing page for plan data the plugin bundles (`product`). It renders plan cards with a billing-cycle switcher, a feature list, trust badges, and an FAQ accordion. Each plan's button opens the Freemius hosted checkout in a new tab. The page makes no request of its own.

It shows one plan (`planId`) with a card per licence count.

## Import

```js
import Pricing from 'bpl-tools/Admin/Pricing';
```

## Usage

```js
import Pricing from '../../../../bpl-tools/Admin/Pricing';
import { pricingInfo, productInfo } from '../utils/data';

<Route path='pricing' element={<Pricing pricingInfo={pricingInfo} options={{}} product={productInfo} {...props} />} />
```

## Plan data (`product`)

WordPress.org reviewers treat a request to `api.bplugins.com` on page load as phoning home ("Collecting User Data Without Opt-In Consent"), so the plugin bundles the plan data and passes it as `product`.

`productInfo` is a copy of `https://api.bplugins.com/wp-json/bpl/v1/products/{id}` kept in the plugin's `data.js`, with only what the page reads: `{ id, plans: [{ id, name, title, description, pricing, features: [{ title }] }] }`. Refresh it when the plans or prices change. The checkout always shows the real price.

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `product` | object | yes | The bundled plan data, `productInfo` above. Without `product.id` the page renders nothing |
| `pricingInfo` | object | yes | Pricing configuration (see below) |
| `options` | object | — | Extra checkout options added to each plan's checkout URL, e.g. `{ coupon: 'SAVE20' }`. Each button opens the Freemius hosted checkout in a new tab |

## `pricingInfo` shape

```js
export const pricingInfo = {
	pluginId: 14262,
	planId: '23856', // the plan to sell (one id: an array is not supported)
	licenses: [1, 3, null], // site counts; null = Unlimited Sites
	button: { label: 'Buy Now ➜' },
	featured: { selected: 3 } // license count to highlight as "Most Popular"
}
```

There is no `logo`: the hosted checkout shows the product's own icon, and a logo URL would make the browser contact another server (a WordPress.org plugin must not load remote images).

### Layout

One card per licence count of the plan named by `planId`:
```
┌─────────────┬──────────────┬────────────────┐
│ Single Site │   3 Sites    │ Unlimited Sites│
├─────────────┼──────────────┼────────────────┤
│    $5.99    │    $10.99    │    $39.99      │
│   (per mo)  │   (per mo)   │   (per mo)     │
└─────────────┴──────────────┴────────────────┘
+ Shared features section below
+ FAQs and trust badges
```

### `licenses` values

| Value | Label |
|---|---|
| `1` | Single Site |
| `3` (or any number) | 3 Sites |
| `null` | Unlimited Sites |

## Examples

### Single Plan (3D Viewer)
```js
import Pricing from 'bpl-tools/Admin/Pricing';

export const pricingInfo = {
	pluginId: '8795',
	planId: '14970', // Pro plan ID
	licenses: [1, 3, null],
	button: { label: 'Buy Now ➜' },
	featured: { selected: 3, text: 'Most Popular' }
}

<Pricing pricingInfo={pricingInfo} options={{}} product={productInfo} />
```

## Customisation

Override the hero, features header, trust badges, or FAQs via `pricingInfo` optional fields:

```js
export const pricingInfo = {
	// ...required fields...
	hero: {
		eyebrow: 'Plans',
		title: 'Simple, transparent pricing',
		description: 'All features on every plan. Choose your site count.'
	},
	included: {
		tag: 'What\'s included',
		title: 'Everything in every license',
		description: 'No feature is locked per tier.'
	},
	trustBadges: [
		{ title: '30-day refund', body: 'No questions asked', icon: moneyBackIcon },
		{ title: 'Lifetime updates', body: 'On every plan', icon: refreshIcon },
	],
	faqs: [
		{ q: 'Can I upgrade later?', a: 'Yes, from your dashboard.' }
	]
}
```
