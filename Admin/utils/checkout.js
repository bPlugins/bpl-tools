/**
 * Freemius hosted checkout, opened in a new tab.
 *
 * bpl-tools used to bundle the minified Freemius Checkout script (Admin/lib/fs.js) and open the
 * checkout in an overlay. Every buy button now links to the hosted checkout page instead, so no
 * third-party script ships in a plugin and nothing loads until someone clicks:
 * https://checkout.freemius.com/product/{productId}/plan/{planId}/?billing_cycle=annual&licenses=1
 * See https://freemius.com/help/documentation/checkout/integration/freemius-checkout-buy-button/
 */

// Overlay options with no place in the URL: ids are in the path, the public key isn't needed, and
// an image from the site would tell Freemius the site's address.
const SKIPPED = ['plugin_id', 'product_id', 'plan_id', 'public_key', 'image'];

/**
 * Checkout URL for one plan, licence count and billing cycle.
 * An unlimited licence (null or 0) is passed as 'unlimited'. Only plain values become query
 * parameters: callbacks and objects from `options` can't travel in a URL, so they are skipped.
 *
 * @param {number|string} productId Freemius product (plugin) id
 * @param {number|string} planId    Freemius plan id
 * @param {object}        [options] { licenses, billing_cycle, coupon, hide_coupon, … }
 * @returns {string}
 */
export const getCheckoutUrl = (productId, planId, { licenses, billing_cycle, ...options } = {}) => {
	const params = new URLSearchParams();
	const values = { billing_cycle, licenses: licenses || 'unlimited', ...options };

	Object.entries(values).forEach(([key, value]) => {
		if (SKIPPED.includes(key) || undefined === value || null === value || '' === value || 'function' === typeof value || 'object' === typeof value) {
			return;
		}
		params.set(key, String(value));
	});

	const query = params.toString();
	return `https://checkout.freemius.com/product/${encodeURIComponent(productId)}/plan/${encodeURIComponent(planId)}/${query ? `?${query}` : ''}`;
};

/**
 * Props for a Button or <a> that opens the checkout in a new tab.
 *
 * @example <Button {...checkoutLinkProps(product.id, plan.id, { licenses: 1, billing_cycle: 'annual' })}>Buy</Button>
 */
export const checkoutLinkProps = (productId, planId, options = {}) => ({
	href: getCheckoutUrl(productId, planId, options),
	target: '_blank',
	rel: 'noopener noreferrer'
});
