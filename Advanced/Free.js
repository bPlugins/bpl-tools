/**
	* Advanced Free Component
	*
	* The Advanced panel for WordPress.org (free) builds. It holds no premium flag and no premium-only panel, so
	* the free bundle has no locked or hidden Pro code. Motion, Floating, Position, Transform, Mask and the video
	* background are left out; use `Advanced` (index.js) with `isPremium` in Pro builds.
	*
	* Saved values of the left-out sections are kept as they are, and generateCSS/style.js still apply them.
	*
	* @props advanced (required): combined advanced settings object for all sub-sections (Object)
	* @props onChange (required): handler called with updated advanced data (Function)
	* @props enabled (optional): defEnabled - map of enabled sections and their features (Object)
	* @props id (optional): null - DOM id passed to the Animation section (String)
	*/

import { __ } from '@wordpress/i18n';
import { Notice, PanelBody, TabPanel, RangeControl } from '@wordpress/components';

import Dimension from '../Components/Dimension/Dimension';
import AdvBackground from '../Components/AdvBackground/AdvBackground';
import OverlayControl from '../Components/OverlayControl/OverlayControl';
import { updateData } from '../utils/functions';
import { normalHoverTabs } from '../utils/options';
import Animation from './Animation';
import BorderShadow from './BorderShadow';
import CustomCSS from './CustomCSS';
import Responsive from './Responsive';
import Visibility from './Visibility';

const defEnabled = {
	dimension: ['padding', 'margin', 'width'],
	background: ['normal', 'hover', 'overlay'],
	borderShadow: ['normal', 'hover', 'border', 'shadow'],
	animation: true,
	visibility: ['zIndex', 'overflow'],
	responsive: true,
	css: true
}

// Background section without the video type (Background.js gates video on a premium flag).
const FreeBackground = ({ background, onChange, enabled = [] }) => {
	const tabs = enabled.filter(e => 'overlay' !== e).map(e => ({ title: normalHoverTabs.find(t => t.name === e)?.title || e, name: e }));
	const isOverlay = enabled.includes('overlay');

	return <PanelBody className='bPlPanelBody' title={__('Background')} initialOpen={false}>
		<TabPanel className='bPlTabPanel small' activeClass='activeTab' tabs={tabs}>{tab => <>
			{'normal' === tab.name && <>
				<AdvBackground name={__('Background Type')} value={background?.[tab.name]} onChange={(val) => onChange(updateData(background, val, tab.name))} isVideo={false} />

				{isOverlay && <OverlayControl value={background?.overlay} onChange={(val) => onChange(updateData(background, val, 'overlay'))} />}
			</>}

			{'hover' === tab.name && <>
				<RangeControl className='bPlMT10 bPlMB10' label={__('Hover Transition')} value={background?.transition || 0.4} onChange={val => onChange(updateData(background, val, 'transition'))} min={0} max={10} step={0.05} />

				<AdvBackground name={__('Hover Background Type')} value={background?.[tab.name]} onChange={(val) => onChange(updateData(background, val, tab.name))} isVideo={false} isHover={true} />

				{isOverlay && <OverlayControl value={background?.hoverOverlay} onChange={(val) => onChange(updateData(background, val, 'hoverOverlay'))} />}
			</>}
		</>}
		</TabPanel>
	</PanelBody>
}

const AdvancedFree = ({ advanced, onChange, enabled = defEnabled, id = null }) => {
	const { dimension = {}, background = {}, borderShadow = {}, animation = {}, visibility = {}, responsive = {}, css = '' } = advanced || {};

	const isEnabled = (which) => Object.prototype.hasOwnProperty.call(enabled, which);

	return <>
		<PanelBody>
			<Notice status='info' isDismissible={false}>{__('Leave blank if you don\'t want to use/apply this option.')}</Notice>
		</PanelBody>

		{isEnabled('dimension') && <Dimension dimension={dimension} onChange={val => onChange(updateData(advanced, val, 'dimension'))} enabled={enabled.dimension} />}

		{isEnabled('background') && <FreeBackground background={background} onChange={val => onChange(updateData(advanced, val, 'background'))} enabled={enabled.background} />}

		{isEnabled('borderShadow') && (enabled.borderShadow?.includes('border') || enabled.borderShadow?.includes('shadow')) && <BorderShadow borderShadow={borderShadow} onChange={val => onChange(updateData(advanced, val, 'borderShadow'))} enabled={enabled.borderShadow} />}

		{isEnabled('animation') && <Animation animation={animation} onChange={val => onChange(updateData(advanced, val, 'animation'))} id={id} />}

		{isEnabled('visibility') && <Visibility visibility={visibility} onChange={val => onChange(updateData(advanced, val, 'visibility'))} enabled={enabled.visibility} />}

		{isEnabled('responsive') && <Responsive responsive={responsive} onChange={val => onChange(updateData(advanced, val, 'responsive'))} />}

		{isEnabled('css') && <CustomCSS css={css} onChange={val => onChange(updateData(advanced, val, 'css'))} />}
	</>
}
export default AdvancedFree;
