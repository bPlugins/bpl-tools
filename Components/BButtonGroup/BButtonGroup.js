/**
	* BButtonGroup Component
	*
	* @props className (optional): '' (String)
	* @props label (optional): 'Button Group' (String)
	* @props options (required): Array of { value, label } options (Array)
	* @props value (required): Currently selected value (String)
	* @props onChange (optional): (Function)
	* @props borderRadius (optional): '30px' (String)
	* @props height (optional): (String)
	* @props paddingX (optional): '8px' (String)
	* @props paddingY (optional): '4px' (String)
	* @props fontSize (optional): '12px' (String)
	* @props fontWeight (optional): 400 (Number)
	* @props activeBg (optional): Active button background (String)
	* @props activeColor (optional): '#fff' (String)
	* @props inactiveColor (optional): '#000' (String)
	* @props hoverBg (optional): Hover background (String)
	* @props hoverColor (optional): Hover color (String)
	* @props style (optional): Inline style object (Object)
	*/

import { useEffect, useRef, useState } from 'react';
import { __, sprintf } from '@wordpress/i18n';

import { primaryColor } from '../../utils/data';

const BButtonGroup = (props) => {
	const { className = '', options: optionsProp, label = __('Button Group'), value, defaultValue = '', onChange = () => { }, borderRadius = '30px', height, paddingX = '8px', paddingY = '4px', fontSize = '12px', fontWeight = 400, activeBg, activeColor = '#fff', inactiveColor = '#000', hoverBg, hoverColor, style, } = props;
	const options = Array.isArray(optionsProp) ? optionsProp : [];

	// The button of a value: 0 and '' are values too. -1 when it isn't one of the options.
	const findIndex = val => undefined === val ? -1 : options.findIndex(o => o?.value === val);

	const [activeButton, setActiveButton] = useState(() => Math.max(findIndex(value), 0));

	const btnOptions = options.length > 0 ? options : [1, 2];
	// Placeholder buttons (no options) are never active. When options shrink, the last one is.
	const activeIndex = options.length ? Math.min(activeButton, options.length - 1) : -1;

	const btnRef = useRef(null);
	const bgSlideRef = useRef(null);
	const [uniqId] = useState(() => Math.floor(Math.random() * 99999999));

	// Follow the value. A value that is removed (undefined after being set) goes back to the first button;
	// one that never was set leaves the button the user clicked.
	const prevValue = useRef(value);
	useEffect(() => {
		const index = findIndex(value);
		if (-1 < index) {
			setActiveButton(index);
		} else if (undefined === value && undefined !== prevValue.current) {
			setActiveButton(0);
		}
		prevValue.current = value;
	}, [optionsProp, value]);

	useEffect(() => {
		const btnWrapper = btnRef.current;
		const bdSlide = bgSlideRef.current;
		if (!btnWrapper || !bdSlide) return;

		const btns = btnWrapper.querySelectorAll(`.bpl-button-group-${uniqId}`);
		const singleBtn = -1 < activeIndex ? Array.from(btns)[activeIndex] : null;
		if (!singleBtn) {
			bdSlide.style.width = '0px';
			return;
		}

		// const leftValue = Array.from(btns)[activeButton === 0 ? activeButton : activeButton - 1].getBoundingClientRect().width.toFixed(2)
		const boundingHeight = singleBtn.getBoundingClientRect().height.toFixed(2);
		const boundingWidth = singleBtn.getBoundingClientRect().width.toFixed(2);
		const width = Number(boundingWidth);
		const height = Number(boundingHeight);

		bdSlide.style.width = `${width || singleBtn.clientWidth}px`;
		bdSlide.style.height = `${height || singleBtn.clientHeight}px`;
		// bdSlide.style.left = `${activeButton * leftValue}px`;
		bdSlide.style.left = `${singleBtn.offsetLeft}px`;
	}, [activeIndex, optionsProp, value]);

	const handleSetValue = (e, option, i) => {
		// The active option clears to defaultValue only when one is given; otherwise it stays
		if (value === option.value && undefined === props.defaultValue) return;

		const newValue = value === option.value ? defaultValue : option.value;
		const newIndex = findIndex(newValue);

		setActiveButton(newIndex > -1 ? newIndex : i);
		onChange(newValue);
	}

	return <div className={className} style={{ marginBottom: '10px', ...style }}>
		<style>{`
				.bpl-buttonGroupHover-${uniqId}.bpl-button-group-${uniqId}:hover{
					background:${hoverBg};
					color:${hoverColor};
					transition: background 0.3s ease-in-out;
				}
			`}</style>

		<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}			>
			{label && <label style={{ fontWeight: 500 }}>{label}</label>}

			<div ref={btnRef} style={{ display: 'flex', position: 'relative', border: '1px solid #ccc', borderRadius }}>
				{btnOptions.map((option, i) => <button
					style={{
						background: hoverBg ? activeIndex === i ? 'transparent' : '' : 'transparent',
						borderRadius,
						height,
						padding: `${paddingY} ${paddingX}`,
						fontSize,
						zIndex: 20,
						cursor: 'pointer',
						fontWeight,
						color: `${activeIndex !== i ? inactiveColor : activeColor}`,
						border: 'none'
					}}

					key={i}
					// A plain button: inside a form it must not submit it.
					type='button'
					aria-pressed={activeIndex === i}
					onClick={(e) => handleSetValue(e, option, i)}
					className={`${activeIndex !== i ? `bpl-buttonGroupHover-${uniqId}` : ''} bpl-button-group-${uniqId}`}
				>
					{options.length ? option.label : sprintf(/* translators: %d: Button number. */ __('Button %d'), i + 1)}
				</button>)}

				<div ref={bgSlideRef} style={{ background: activeBg || primaryColor, transition: 'left 0.2s ease-in-out', position: 'absolute', top: 0, left: 0, zIndex: 10, borderRadius }} />
			</div>
		</div>
	</div>
}
export default BButtonGroup;