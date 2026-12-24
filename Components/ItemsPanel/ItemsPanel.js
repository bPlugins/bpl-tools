/**
	* ItemsPanel Component
	*
	* @props value (optional): Array of items (used when attributes is not provided) (Array)
	* @props onChange (optional): (Function)
	* @props attributes (optional): Block attributes (Object)
	* @props setAttributes (optional): (Function)
	* @props clientId (optional): The block client ID (String)
	* @props arrKey (optional): Attribute key holding the items array (String)
	* @props newItem (optional): Template for a new item (Object)
	* @props ItemSettings (optional): Component to render each item's settings (Component)
	* @props itemLabel (optional): 'Item' (String)
	* @props activeIndex (optional): Currently active item index (Number)
	* @props setActiveIndex (optional): (Function)
	* @props design (optional): 'single' | 'all' (String)
	* @props title (optional): '' (String)
	* @props minItem (optional): 1 (Number)
	* @props handleCopy (optional): (Function)
	* @props handleDelete (optional): (Function)
	* @props handleAdd (optional): (Function)
	*/

import { Button, Dashicon, Flex, PanelBody, PanelRow } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

import { copyIcon } from '../../utils/icons';
import Sortable from './Sortable';

// A copy must not share the original's `id` or `_key`: blocks key and track their items by them
// (an Interactive Checklist ticks every item with the ticked id). A string id keeps the original as
// its prefix; a number becomes the highest number in the list plus one.
const withNewIds = (item, items) => {
	if (!item || 'object' !== typeof item) return item;

	const copy = { ...item };

	['id', '_key'].forEach((key) => {
		if (undefined === item[key] || null === item[key] || '' === item[key]) return;

		if ('number' === typeof item[key]) {
			copy[key] = Math.max(0, ...items.map((i) => Number(i?.[key]) || 0)) + 1;
		} else {
			copy[key] = `${item[key]}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
		}
	});

	return copy;
};

const ItemsPanel = (properties) => {
	const { value, onChange, attributes, setAttributes, clientId, arrKey, newItem, ItemSettings, itemLabel = __('Item'), activeIndex, setActiveIndex, design = 'single', title = '', minItem = 1, handleCopy, handleDelete, handleAdd, ...restProps } = properties;
	const items = attributes ? attributes[arrKey] : value;
	const addNewItem = () => {
		const newValue = [...items, newItem];
		if (typeof handleAdd === 'function') {
			handleAdd(newValue);
			return;
		}
		attributes ? setAttributes({ [arrKey]: newValue }) : onChange(newValue);

		setActiveIndex && setActiveIndex(items.length);
	};

	const duplicateItem = (e, index) => {
		e.preventDefault();
		if (typeof handleCopy === 'function') {
			handleCopy(index);
			return;
		}

		// The copy goes right after the original, and it is the one that opens
		const newValue = [...items.slice(0, index + 1), withNewIds(items[index], items), ...items.slice(index + 1)];

		attributes ? setAttributes({ [arrKey]: newValue }) : onChange(newValue);

		setActiveIndex && setActiveIndex(index + 1);
	}

	const removeItem = (e, index) => {
		e.preventDefault();
		if (typeof handleDelete === 'function') {
			handleDelete(index);
			return;
		}

		const newValue = [...items.slice(0, index), ...items.slice(index + 1)];

		attributes ? setAttributes({ [arrKey]: newValue }) : onChange(newValue);

		// The open item stays open: it moves up one when an earlier item goes. Only when the open item
		// itself is removed does the one before it open.
		if (setActiveIndex && undefined !== activeIndex && null !== activeIndex) {
			if (index < activeIndex) {
				setActiveIndex(activeIndex - 1);
			} else if (index === activeIndex) {
				setActiveIndex(0 === index ? 0 : index - 1);
			}
		}
	}

	const props = { value, onChange, attributes, setAttributes, clientId, arrKey, ItemSettings, removeItem, duplicateItem, itemLabel, activeIndex, setActiveIndex, title, minItem, ...restProps }

	const itemProps = { value, onChange, attributes, setAttributes, clientId, arrKey, setActiveIndex, ...restProps }

	return <>
		{'single' === design && undefined !== activeIndex && <>
			<h3 className='bplItemTitle'>{sprintf(/* translators: 1: Item label, e.g. Card. 2: Item number. */ __('%1$s %2$d:'), itemLabel, activeIndex + 1)}</h3>

			<ItemSettings {...itemProps} index={activeIndex} />

			<ItemAction items={items} index={activeIndex} duplicateItem={duplicateItem} removeItem={removeItem} />
		</>}

		{'all' === design && items.map((item, index) => {
			return <PanelBody key={index} className='bPlPanelBody itemPanelBody' title={sprintf(/* translators: 1: Item label, e.g. Card. 2: Item number. */ __('%1$s %2$d:'), itemLabel, index + 1)} initialOpen={activeIndex ? activeIndex === index ? true : false : 0 !== index ? false : true}>
				<ItemSettings {...itemProps} index={index} />

				<ItemAction items={items} index={index} duplicateItem={duplicateItem} removeItem={removeItem} />
			</PanelBody>
		})}

		{'sortable' === design && <Sortable {...props} />}

		<Flex justify='center' className='addItem bPlMT15'>
			<Button variant='primary' label={sprintf( /* translators: %s: Item label, e.g. Slide. */ __('Add New %s'), itemLabel)} onClick={addNewItem}>
				<Dashicon icon='plus' />
				{sprintf( /* translators: %s: Item label, e.g. Slide. */ __('Add New %s'), itemLabel)}
			</Button>
		</Flex>
	</>
};
export default ItemsPanel;

const ItemAction = ({ items, index, duplicateItem, removeItem }) => <PanelRow className='itemAction bPlMT20 bPlMB15'>
	<Button className='duplicateItem' label={__('Duplicate')} onClick={e => duplicateItem(e, index)}>
		{copyIcon}{__('Duplicate')}
	</Button>

	{1 < items?.length && <Button className='removeItem' label={__('Remove')} onClick={e => removeItem(e, index)}>
		<Dashicon icon='no' />
		{__('Remove')}
	</Button>}
</PanelRow>