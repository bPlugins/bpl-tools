import { useEffect, useState } from 'react';
import { __, _n, sprintf } from '@wordpress/i18n';

import FS from '../lib/fs';
import { arrowRightIcon, checkCircleIcon, lockIcon } from '../utils/icons';

import save45 from './assets/save-45.png';
import save60 from './assets/save-60.png';
import './style.scss';

// Hero artwork for each headline percentage; any other percentage falls back to the CSS-drawn number
const artImages = { 45: save45, 60: save60 };

const DAY = 86400000;
const HOUR = 3600000;
const MINUTE = 60000;

const pad = (n) => String(n).padStart(2, '0');

const formatPrice = (amount) => {
	const num = parseFloat(amount);
	if (isNaN(num)) return '';
	return (Number.isInteger(num) ? String(num) : num.toFixed(2)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

// The price after the discount, rounded to cents
const getSalePrice = (amount, discount) => Math.round(parseFloat(amount) * (100 - discount)) / 100;

const getTimeLeft = (endTime) => {
	const diff = Math.max(0, endTime - Date.now());
	return {
		isOver: diff <= 0,
		days: Math.floor(diff / DAY),
		hours: Math.floor((diff % DAY) / HOUR),
		minutes: Math.floor((diff % HOUR) / MINUTE),
		seconds: Math.floor((diff % MINUTE) / 1000)
	};
};

const scrollTo = (id) => (e) => {
	e.preventDefault();
	document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// Relative links count as same-origin; a link that cannot be parsed is treated as external
const isSameOrigin = (link) => {
	try {
		return new URL(link, window.location.href).origin === window.location.origin;
	} catch (e) {
		return false;
	}
};

const getPlanLabel = (licenses) => !licenses
	? __('Unlimited Sites')
	: sprintf(
		/* translators: %d: Number of sites. */
		_n('%d Site', '%d Sites', licenses),
		licenses
	);

const getPlanNote = (licenses) => {
	if (!licenses) return __('For agencies and client work');
	return 1 === licenses ? __('For a single website') : __('For freelancers and small teams');
};

/**
 * Sale page for a plugin's admin area: hero, three highlight cards, a best-value spotlight with a price panel,
 * a Free vs Pro table and a row of plan prices. Rounded cards and a violet accent.
 * Plan prices and features are read live from the product API; the discount is applied on top.
 *
 * @param {object}	props
 * @param {string}	props.name				- Plugin name
 * @param {string}	[props.version]			- Plugin version
 * @param {object}	[props.media]			- {logo?} plugin logo URL
 * @param {object}	props.freemius			- {product_id, plan_id, public_key}
 * @param {object}	props.deal				- Sale config:
 *		{endTime (required, ms timestamp), discount (required, percent), coupon?, label?, licenses?, featured?, cycles?,
 *		hero?: {eyebrow?, title?, description?}, highlights?: [{title, meta, value, note, isLive?}],
 *		spotlight?: {licenses?, cycle?, tag?, items?: [{title, description?}]},
 *		boldWords?: words that set a comparison row in bold, default ['template'],
 *		upTo?: a bigger discount for lifetime plans (e.g. 60); the page then reads "Up to 60%" and the other cycles keep `discount`,
 *		artImage?: image URL shown in the hero; default: the bundled artwork for the headline percentage, else the CSS-drawn number,
 *		secondaryBtn?: {label?, link?} the hero's second button, default "Compare Plans" → #bPlDealCompare;
 *			a link starting with # scrolls to that id on the page, a link on this site opens in the same tab,
 *			a link to another site opens in a new tab; false hides the button,
 *		pricingUrl?, supportUrl?, dashboardUrl?, terms?}
 */
const DealPage = ({ name, version, media, freemius, deal }) => {
	const { product_id, plan_id, public_key } = freemius || {};
	const {
		endTime, discount = 0, coupon = '', label = __('Black Friday · Cyber Monday'),
		licenses = [], featured, cycles: enabledCycles = ['monthly', 'annual', 'lifetime'],
		hero: heroProp, highlights: highlightsProp, spotlight: spotlightProp, boldWords = ['template'], artImage: artImageProp = '',
		upTo: upToProp = 0, secondaryBtn = {},
		pricingUrl, supportUrl, dashboardUrl, terms
	} = deal || {};
	const { label: secondaryLabel = __('Compare Plans'), link: secondaryLink = '#bPlDealCompare' } = secondaryBtn || {};
	const secondaryProps = secondaryLink.startsWith('#')
		? { onClick: scrollTo(secondaryLink.slice(1)) }
		: isSameOrigin(secondaryLink) ? {} : { target: '_blank', rel: 'noopener noreferrer' };
	const { logo } = media || {};

	const [product, setProduct] = useState({});
	const [isLoading, setIsLoading] = useState(false);
	const [cycle, setCycle] = useState('annual');
	const [showFree, setShowFree] = useState(false);
	const [time, setTime] = useState(() => getTimeLeft(endTime));

	useEffect(() => {
		const timer = setInterval(() => setTime(getTimeLeft(endTime)), 1000);
		return () => clearInterval(timer);
	}, [endTime]);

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

	const plans = product?.plans || [];
	const plan = plans.find(p => parseInt(p.id) === parseInt(plan_id)) || plans.find(p => 'free' !== p.name) || {};
	const pricing = plan?.pricing || [];
	const visiblePricing = licenses.length ? pricing.filter(p => licenses.includes(p?.licenses ?? null)) : pricing;

	const cycleLabels = { monthly: __('Monthly'), annual: __('Yearly'), lifetime: __('Lifetime') };
	const cycleSuffix = { monthly: __('per month'), annual: __('per year'), lifetime: __('one time') };
	const cycleBilling = { monthly: __('Billed monthly'), annual: __('Billed yearly'), lifetime: __('One time payment') };
	const cycles = enabledCycles.filter(c => visiblePricing[0]?.[c] !== undefined);
	const activeCycle = cycles.includes(cycle) ? cycle : cycles[0];

	const freeTitles = plans.find(p => 'free' === p.name)?.features?.map(f => f.title) || [];
	const proOnly = [...new Set(plan?.features?.map(f => f.title) || [])].filter(t => !freeTitles.includes(t));

	// Rows whose feature name contains one of these words are set in bold
	const rowClass = (title) => boldWords.some(w => w && title.toLowerCase().includes(w.toLowerCase())) ? 'isBold' : undefined;

	const proName = sprintf(
		/* translators: %s: Plugin name. */
		__('%s Pro'),
		name
	);
	// "Up to" offers give lifetime plans the bigger discount; every other cycle keeps the base one
	const upTo = parseInt(upToProp) > discount ? parseInt(upToProp) : 0;
	const headline = upTo || discount;
	const discountFor = (billingCycle) => (upTo && 'lifetime' === billingCycle) ? upTo : discount;
	const offLabelFor = (billingCycle) => sprintf(
		/* translators: %d: Discount percentage. */
		__('%d%% OFF'),
		discountFor(billingCycle)
	);
	const offText = upTo ? sprintf(
		/* translators: %d: Discount percentage. */
		__('Up to %d%% off'),
		upTo
	) : sprintf(
		/* translators: %d: Discount percentage. */
		__('%d%% off'),
		discount
	);
	const artImage = artImageProp || artImages[headline] || '';
	const endDate = new Date(endTime).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

	const hero = {
		eyebrow: heroProp?.eyebrow ?? label,
		title: heroProp?.title ?? (upTo ? sprintf(
			/* translators: %d: Discount percentage. */
			__('Up to %d%% Off'),
			upTo
		) : sprintf(
			/* translators: %d: Discount percentage. */
			__('%d%% Off'),
			discount
		)),
		description: heroProp?.description ?? __('You are on the free version. Upgrade at our lowest price of the year and unlock every Pro feature.')
	};

	const highlights = highlightsProp || [
		{
			title: __('Every Pro plan'),
			meta: visiblePricing.map(p => getPlanLabel(p?.licenses ?? null)).join(' · '),
			value: offText,
			note: upTo ? sprintf(
				/* translators: 1: Lifetime discount percentage, 2: Discount percentage on the other billing cycles. */
				__('%1$d%% off lifetime, %2$d%% off yearly and monthly'),
				upTo,
				discount
			) : cycles.map(c => cycleLabels[c]).join(', ')
		},
		coupon && {
			title: __('Coupon code'),
			meta: __('Applied automatically at checkout'),
			value: coupon,
			note: __('Works on every bPlugins plugin')
		},
		{
			title: label,
			meta: sprintf(
				/* translators: %s: Last day of the sale. */
				__('Ends %s'),
				endDate
			),
			value: offText,
			note: __('Our biggest discount of the year'),
			isLive: true
		}
	].filter(Boolean);

	// The plan shown in the spotlight: the featured licence on the longest cycle, unless configured
	const featuredLicenses = 'unlimited' === featured ? null : featured;
	const spotLicenses = spotlightProp?.licenses !== undefined ? spotlightProp.licenses : featuredLicenses;
	const spotPrice = visiblePricing.find(p => (p?.licenses ?? null) === (spotLicenses ?? null)) || visiblePricing[visiblePricing.length - 1];
	const spotCycle = [spotlightProp?.cycle, 'lifetime', 'annual', 'monthly'].find(c => c && spotPrice?.[c] !== undefined);
	const spotRegular = parseFloat(spotPrice?.[spotCycle]);
	const spotDiscount = discountFor(spotCycle);
	const spotSale = getSalePrice(spotRegular, spotDiscount);
	const spotLabel = getPlanLabel(spotPrice?.licenses ?? null);
	const spotItems = spotlightProp?.items || proOnly.slice(0, 6).map(title => ({ title }));

	const openCheckout = (licensesCount, billingCycle) => (e) => {
		e.preventDefault();
		new FS.Checkout({
			plugin_id: product.id,
			plan_id: plan.id,
			public_key: product.public_key || public_key
		}).open({
			image: logo || product.icon,
			title: product.title,
			licenses: licensesCount,
			billing_cycle: billingCycle,
			...(coupon ? { coupon } : {})
		});
	};

	const countdown = [
		{ value: time.days, label: __('Days') },
		{ value: time.hours, label: __('Hours') },
		{ value: time.minutes, label: __('Mins') },
		{ value: time.seconds, label: __('Secs') }
	];

	return <div className='bPlDashboard bPlDealPage'>
		<header className='dealBar'>
			<div className='dealPlugin'>
				{logo && <img src={logo} alt='' />}
				<h1>{name}</h1>
				{version && <span className='dealVersion'>v{version}</span>}
			</div>

			<div className='dealBarActions'>
				{dashboardUrl && <a className='dealBarLink' href={dashboardUrl}>{__('Help & Demos')}</a>}
				{supportUrl && <a className='dealBarBtn' href={supportUrl} target='_blank' rel='noopener noreferrer'>{__('Get Support')}</a>}
			</div>
		</header>

		<main className='dealMain'>
			{time.isOver ? <section className='dealCard dealEnded'>
				<h2>{__('This sale has ended')}</h2>
				<p>{__('The discount is no longer available, but you can still upgrade at the regular price.')}</p>
				{pricingUrl && <a className='dealBtn dealBtnSolid' href={pricingUrl} target='_blank' rel='noopener noreferrer'>{__('View Pricing')}</a>}
			</section> : <>
				<section className='dealHero'>
					<div className='dealHeroText'>
						<span className='dealEyebrow'>{hero.eyebrow}</span>
						<h2>{hero.title} <span>{proName}</span></h2>
						<p>{hero.description}</p>

						<div className='dealCountdown' role='timer'>
							{countdown.map(({ value, label: unit }) => <div key={unit} className='dealCountUnit'>
								<span className='dealCountValue'>{pad(value)}</span>
								<span className='dealCountLabel'>{unit}</span>
							</div>)}
						</div>

						<div className='dealHeroActions'>
							<a className='dealBtn dealBtnSolid' href='#bPlDealPlans' onClick={scrollTo('bPlDealPlans')}>
								{__('Claim My Deal')}
								{arrowRightIcon}
							</a>
							{false !== secondaryBtn && secondaryLabel && secondaryLink && <a className='dealBtn dealBtnGhost' href={secondaryLink} {...secondaryProps}>{secondaryLabel}</a>}
						</div>
					</div>

					<div className='dealArt' aria-hidden='true'>
						<span className='dealArtLabel'>{upTo ? __('Save up to') : __('Save')}</span>

						{artImage ? <div className='dealArt3d hasImage'>
							<img className='dealArtImage' src={artImage} alt='' width='500' height='348' />
							<span className='dealArtOff'><span>{__('off')}</span></span>
						</div> : <div className='dealArt3d'>
							{/* Stacked copies of the number: the extruded sides, a light rim, the gradient face and a gloss on top */}
							<span className='dealArtNumber'>
								<span className='dealArtDepth'>{headline}</span>
								<span className='dealArtRim'>{headline}</span>
								<span className='dealArtFace'>{headline}</span>
								<span className='dealArtShine'>{headline}</span>
							</span>
							<span className='dealArtPercent'>%</span>
							<span className='dealArtOff'><span>{__('off')}</span></span>
						</div>}

						{coupon && <span className='dealArtCode'>{coupon}</span>}

						<i className='dealArtOrb isOne' />
						<i className='dealArtOrb isTwo' />
						<i className='dealArtOrb isThree' />
					</div>
				</section>

				<div className='dealHighlights'>
					{highlights.map((item, index) => <article key={index} className={`dealCard dealHighlight${item.isLive ? ' isLive' : ''}`}>
						<div className='dealHighlightHead'>
							<h3>{item.title}</h3>
							{item.isLive && <span className='dealLive'>{__('Live Now')}</span>}
						</div>
						<p className='dealHighlightMeta'>{item.meta}</p>
						<p className='dealHighlightValue'>{item.value}</p>
						<p className='dealHighlightNote'>{item.note}</p>
					</article>)}
				</div>

				{!isNaN(spotRegular) && <section className='dealSpot'>
					<div className='dealSpotList'>
						<span className='dealSpotTag'>{spotlightProp?.tag ?? __('Best Value Deal')}</span>

						<ul>
							<li className='isPlan'>
								<div>
									<strong>{proName}</strong>
									<span>{spotLabel} · {cycleLabels[spotCycle]}</span>
								</div>
								<del>${formatPrice(spotRegular)}</del>
								<span className='dealTag isOff'>{offLabelFor(spotCycle)}</span>
							</li>

							{spotItems.map(item => <li key={item.title}>
								<div>
									<strong>{item.title}</strong>
									{item.description && <span>{item.description}</span>}
								</div>
								<span className='dealTag isIncluded'>{__('Included')}</span>
							</li>)}
						</ul>

						<div className='dealSpotTotal'>
							<strong>{__('Regular price')}</strong>
							<del>${formatPrice(spotRegular)}</del>
						</div>
					</div>

					<div className='dealSpotPanel'>
						<div className='dealSpotTop'>
							<span className='dealSpotWas'>{__('Regular price')} <del>${formatPrice(spotRegular)}</del></span>
							<span className='dealSpotSavings'>{sprintf(
								/* translators: %d: Discount percentage. */
								__('%d%% Savings'),
								spotDiscount
							)}</span>
						</div>

						<p className='dealSpotPrice'>${formatPrice(spotSale)}</p>

						<p className='dealSpotSave'>{sprintf(
							/* translators: %s: Amount saved. */
							__('You save $%s'),
							formatPrice(Math.round((spotRegular - spotSale) * 100) / 100)
						)}</p>

						<div className='dealSpotTimer'>
							<div>
								<strong>{__('Limited time offer')}</strong>
								<span>{sprintf(
									/* translators: %s: Last day of the sale. */
									__('Sale ends %s'),
									endDate
								)}</span>
							</div>

							<div className='dealMiniCount'>
								{countdown.slice(0, 3).map(({ value, label: unit }) => <div key={unit}>
									<span>{pad(value)}</span>
									<small>{unit}</small>
								</div>)}
							</div>
						</div>

						<button type='button' className='dealSpotCta' onClick={openCheckout(spotPrice?.licenses ?? null, spotCycle)}>
							<span>{sprintf(
								/* translators: %s: Plan name, e.g. Unlimited Sites. */
								__('Get Pro for %s'),
								spotLabel
							)}</span>
							{arrowRightIcon}
						</button>

						<p className='dealSpotEnds'>
							{__('Deal ends in')}{' '}
							<strong>{sprintf(
								/* translators: 1: Days, 2: Hours, 3: Minutes left. */
								__('%1$dd %2$dh %3$dm'),
								time.days,
								time.hours,
								time.minutes
							)}</strong>
						</p>

						<p className='dealSpotSecure'>{lockIcon}{cycleBilling[spotCycle]} · {__('Secure checkout by Freemius')}</p>
					</div>
				</section>}

				{(proOnly.length > 0 || freeTitles.length > 0) && <section className='dealCard dealSection' id='bPlDealCompare'>
					<div className='dealHead'>
						<div>
							<h2>{sprintf(
								/* translators: %s: Plugin name with Pro. */
								__('What You Unlock with %s'),
								proName
							)}</h2>
							<p>{__('Your site runs on the free version today. Here is what Pro adds.')}</p>
						</div>
					</div>

					<div className='dealTableWrap'>
						<table className='dealTable'>
							<thead>
								<tr>
									<th scope='col'>{__('Feature')}</th>
									<th scope='col'>{__('Free')}</th>
									<th scope='col' className='isPro'>{__('Pro')}</th>
								</tr>
							</thead>
							<tbody>
								{proOnly.map(title => <tr key={title} className={rowClass(title)}>
									<th scope='row'>{title}</th>
									<td className='isNo'>{__('No')}</td>
									<td className='isPro'>{checkCircleIcon}{__('Yes')}</td>
								</tr>)}

								{showFree && freeTitles.map(title => <tr key={title} className={rowClass(title)}>
									<th scope='row'>{title}</th>
									<td>{__('Yes')}</td>
									<td className='isPro'>{checkCircleIcon}{__('Yes')}</td>
								</tr>)}
							</tbody>
						</table>

						{freeTitles.length > 0 && <button type='button' className='dealTableMore' aria-expanded={showFree} onClick={() => setShowFree(v => !v)}>
							{showFree ? __('Hide the features Free already has') : sprintf(
								/* translators: %d: Number of features in the free version. */
								_n('Show %d feature Free already has', 'Show %d features Free already has', freeTitles.length),
								freeTitles.length
							)}
						</button>}
					</div>
				</section>}

				<section className='dealCard dealSection' id='bPlDealPlans'>
					<div className='dealHead'>
						<div>
							<h2>{sprintf(
								/* translators: %s: Plugin name with Pro. */
								__('Sale Prices on Every %s Plan'),
								proName
							)}</h2>
							<p>{__('Same Pro features on every plan. Choose how many sites you need.')}</p>
						</div>

						{cycles.length > 1 && <div className='dealCycles' role='group' aria-label={__('Billing cycle')}>
							{cycles.map(c => <button
								key={c}
								type='button'
								className={c === activeCycle ? 'active' : ''}
								aria-pressed={c === activeCycle}
								onClick={() => setCycle(c)}
							>
								{cycleLabels[c]}
								{upTo > 0 && 'lifetime' === c && <span className='dealCycleTag'>{offLabelFor('lifetime')}</span>}
							</button>)}
						</div>}
					</div>

					{isLoading && <p className='dealStatus'>{__('Loading the latest pricing…')}</p>}

					{!isLoading && !visiblePricing.length && <div className='dealStatus'>
						<p>{__('Prices could not be loaded right now.')}</p>
						{pricingUrl && <a className='dealBtn dealBtnSolid' href={pricingUrl} target='_blank' rel='noopener noreferrer'>{__('View Sale Prices')}</a>}
					</div>}

					{!isLoading && visiblePricing.length > 0 && <div className='dealPlans'>
						{visiblePricing.map((price) => {
							const licensesCount = price?.licenses ?? null;
							const regular = parseFloat(price?.[activeCycle]);
							const isFeatured = featured === (licensesCount ?? 'unlimited');

							return <div key={licensesCount ?? 'unlimited'} className={`dealPlan${isFeatured ? ' isFeatured' : ''}`}>
								<div className='dealPlanHead'>
									<h3>{getPlanLabel(licensesCount)}</h3>
									{isFeatured && <span className='dealPlanTag'>{__('Best Value')}</span>}
								</div>

								<p className='dealPlanNote'>{getPlanNote(licensesCount)}</p>

								<div className='dealPlanWas'>
									<del>${formatPrice(regular)}</del>
									<span className='dealPlanOff'>{offLabelFor(activeCycle)}</span>
								</div>

								<div className='dealPlanPrice'>
									<strong>${formatPrice(getSalePrice(regular, discountFor(activeCycle)))}</strong>
									<span>{cycleSuffix[activeCycle]}</span>
								</div>

								<button type='button' className='dealPlanCta' onClick={openCheckout(licensesCount, activeCycle)}>
									<span>{__('Buy Now')}</span>
									{arrowRightIcon}
								</button>
							</div>;
						})}
					</div>}
				</section>

				<footer className='dealFooter'>
					{supportUrl && <p>
						{__('Not sure which plan fits?')}{' '}
						<a href={supportUrl} target='_blank' rel='noopener noreferrer'>{__('Ask our support team')}</a>
					</p>}
					{terms && <p>{terms}</p>}
				</footer>
			</>}
		</main>
	</div>;
};
export default DealPage;
