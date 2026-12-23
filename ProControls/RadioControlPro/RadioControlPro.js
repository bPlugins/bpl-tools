/**
	* RadioControlPro Component
	*
	* @props label (required): Control label (Node)
	* @props onChange (required): Change handler invoked for premium users (Function)
	* @props className (optional): Additional CSS classes (String)
	* @props isPremium (optional): false (Boolean)
	* @props setIsProModalOpen (optional): Opens the pro modal for non-premium users (Function)
	* @props gap (optional): '130px' (String)
	* @props direction (optional): 'row' (String)
	*/

import { Flex, RadioControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import Label from "../../Components/Label/Label";
import "./RadioControlPro.scss";
const RadioControlPro = ({ label, onChange, className, isPremium = false, setIsProModalOpen, gap = "130px", direction = 'row', ...restProps }) => {
	const labelMiddleWare = (label) => isPremium ? label : <div className={`radioControlLabelContainer`}>
		<span className={`radioControlOpacity75`}>{label}</span> <span className={`radioControlLabelPro`}>{__('Pro')}</span>
	</div>
	return <Flex align='start' direction={direction} gap={gap} className={`bPlRadioControlPro ${className}`}>
		<Label>{labelMiddleWare(label)}</Label>
		<RadioControl
			className={`${className} ${isPremium ? '' : 'bplProIdentifier'}`}
			label=""
			onChange={(val) => isPremium ? onChange(val) : setIsProModalOpen(true)}
			isPremium={isPremium}
			{...restProps}
		/>
	</Flex>
};

export default RadioControlPro;