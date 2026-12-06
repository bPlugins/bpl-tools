# FSCheckoutButton

A `<Button>` that opens the Freemius hosted checkout for a plan **in a new tab**. It is a plain link to `checkout.freemius.com`: no Freemius script is loaded, and nothing is requested before the click.

## Import

```js
import FSCheckoutButton from 'bpl-tools/Admin/FSCheckoutButton';
```

## Usage

```js
<FSCheckoutButton
	freemius={{ product_id: 14262, plan_id: 23856 }}
	options={{ licenses: 1, billing_cycle: 'annual' }}
	buttonProps={{ className: 'myPurchaseBtn' }}
>
	Buy Now ➜
</FSCheckoutButton>
```

## Props

| Prop | Type | Required | Description |
|---|---|---|---|
| `freemius` | object | yes | `{product_id, plan_id}` (`plugin_id` works for `product_id`). `public_key` is no longer needed and is ignored |
| `options` | object | — | Checkout options added to the URL: `licenses` (empty/0 = unlimited), `billing_cycle`, `coupon`, `hide_coupon`… Callbacks, objects and `image` are ignored |
| `buttonProps` | object | — | Additional props forwarded to the underlying `<Button>` component |
| `children` | ReactNode | — | Button label content |

## Building the link yourself

```js
import { getCheckoutUrl, checkoutLinkProps } from 'bpl-tools/Admin/utils/checkout';

getCheckoutUrl(14262, 23856, { licenses: 1, billing_cycle: 'annual' });
// https://checkout.freemius.com/product/14262/plan/23856/?billing_cycle=annual&licenses=1

<a className='buy' {...checkoutLinkProps(14262, 23856, { licenses: 1 })}>Buy</a>
```
