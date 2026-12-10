import { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';

import FeatureCompareBase from './Base';

/**
 * Free vs Pro feature comparison: fetches the product's plan data from api.bplugins.com when the page
 * opens, then renders FeatureCompareBase. A WordPress.org build should import Admin/FeatureCompare/Base
 * with the data bundled instead (no request).
 *
 * Takes the same props as FeatureCompareBase except `product`; `freemius.product_id` picks the product.
 */
const FeatureCompare = (props) => {
	const { product_id } = props.freemius || {};

	const [product, setProduct] = useState({});
	const [isLoading, setIsLoading] = useState(false);

	useEffect(() => {
		if (!product_id) return;
		let mounted = true;
		setIsLoading(true);
		fetch(`https://api.bplugins.com/wp-json/bpl/v1/products/${product_id}`, { credentials: 'omit', referrerPolicy: 'no-referrer' })
			.then(r => r.ok ? r.json() : Promise.reject(`${r.status} ${r.statusText}`))
			.then(data => { if (mounted) setProduct(data); })
			.catch(() => { if (mounted) setProduct({}); })
			.finally(() => { if (mounted) setIsLoading(false); });
		return () => { mounted = false; };
	}, [product_id]);

	if (isLoading) {
		return <div className='bPlDashboardFeatureCompare bPlDashboardFeatureCompareLoading'>
			<div className='fcSpinner' />
			<p>{__('Loading feature comparison…')}</p>
		</div>;
	}

	return <FeatureCompareBase {...props} product={product} />;
};

export default FeatureCompare;
