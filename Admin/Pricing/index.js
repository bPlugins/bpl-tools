/**
	* Pricing Component
	*
	* @props pricingInfo (required): {pluginId, planId, licenses, cycles?, button, featured, hero?, included?, trustBadges?, faqs?} plan config (Object). A `logo` is no longer used: the hosted checkout shows the product's own icon, and a logo on the site would tell Freemius the site's address. cycles: which billing cycle tabs to show, e.g. ['monthly', 'annual', 'lifetime'] (default all)
	* @props options (optional): extra Freemius checkout options added to the checkout URL, e.g. { coupon: 'SAVE20', hide_coupon: true } (Object). Callbacks can't be passed in a URL and are ignored.
	*
	* Each plan's button opens the Freemius hosted checkout in a new tab:
	* https://checkout.freemius.com/product/{pluginId}/plan/{planId}/?billing_cycle={cycle}&licenses={licenses}
	* See https://freemius.com/help/documentation/checkout/integration/freemius-checkout-buy-button/
	*/

import { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';

import PricingBase from './Base';

// Kept here: plugins import these from Admin/Pricing
export { getFeatures, getCheckoutUrl } from './Base';

/**
 * Fetches the product's plan data from api.bplugins.com when the page opens, then renders PricingBase.
 * A WordPress.org build should import Admin/Pricing/Base with the data bundled instead (no request).
 */
const Pricing = ({ pricingInfo, options }) => {
	const { pluginId } = pricingInfo;

	const [product, setProduct] = useState({});
	const [isProductLoading, setIsProductLoading] = useState(false);

	useEffect(() => {
		if (!pluginId) return;
		let mounted = true;
		setIsProductLoading(true);
		fetch(`https://api.bplugins.com/wp-json/bpl/v1/products/${pluginId}`, { credentials: 'omit', referrerPolicy: 'no-referrer' })
			.then(r => r.ok ? r.json() : Promise.reject(`${r.status} ${r.statusText}`))
			.then(data => { if (mounted) setProduct(data); })
			.catch(() => { if (mounted) setProduct({}); })
			.finally(() => { if (mounted) setIsProductLoading(false); });
		return () => { mounted = false; };
	}, [pluginId]);

	if (isProductLoading) {
		return <div className='bPlDashboardPricing bPlDashboardPricingLoading'>
			<div className='pricingLoadingSpinner' />
			<p>{__('Loading the latest pricing…')}</p>
		</div>;
	}

	return <PricingBase pricingInfo={pricingInfo} options={options} product={product} />;
};

export default Pricing;
