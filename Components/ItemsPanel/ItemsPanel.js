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
	* @props minItem (optional): 1 Fewest items: Remove is hidden at this count (Number). In 'single' and 'all' never below 1.
	* @props handleCopy (optional): (Function)
	* @props handleDelete (optional): (Function)
	* @props handleAdd (optional): (Function)
	*/

import { Button, Dashicon, Flex, PanelBody, PanelRow } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { useState } from 'react';

import { copyIcon } from '../../utils/icons';
import Sortable from './Sortable';

// A copy must not share the original's text `id` or `_key`: blocks key and track their items by them
// (an Interactive Checklist ticks every item with the ticked id). The new one keeps the original as its
// prefix. A number id is copied as it is: in Document Library and Image Gallery it is the file's Media
// Library id, and the copy shows the same file.
const withNewIds = (item) => {
	if (!item || 'object' !== typeof item) return item;

	const copy = { ...item };

	['id', '_key'].forEach((key) => {
		if ('string' !== typeof item[key] || '' === item[key]) return;

		copy[key] = `${item[key]}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
	});

	return copy;
};

const ItemsPanel = (properties) => {
	const { value, onChange, attributes, setAttributes, clientId, arrKey, newItem, ItemSettings, itemLabel = __('Item'), activeIndex, setActiveIndex, design = 'single', title = '', minItem = 1, handleCopy, handleDelete, handleAdd, ...restProps } = properties;
	const items = attributes ? attributes[arrKey] : value;

	// design='all': the open panels, by position. They move with the items when one is added, copied or
	// removed, so an open panel stays on its item.
	const [openPanels, setOpenPanels] = useState(() => [activeIndex ? activeIndex : 0]);
	const togglePanel = (index, isOpen) => setOpenPanels(open => isOpen ? [...open.filter(i => i !== index), index] : open.filter(i => i !== index));

	const addNewItem = () => {
		const newValue = [...items, newItem];
		if (typeof handleAdd === 'function') {
			handleAdd(newValue);
			return;
		}
		attributes ? setAttributes({ [arrKey]: newValue }) : onChange(newValue);

		setOpenPanels(open => [...open, items.length]);
		setActiveIndex && setActiveIndex(items.length);
	};

	// Returns the copy's index (undefined when the block copies with its own handleCopy)
	const duplicateItem = (e, index) => {
		e.preventDefault();
		if (typeof handleCopy === 'function') {
			handleCopy(index);
			return undefined;
		}

		// The copy goes right after the original, and it is the one that opens
		const newValue = [...items.slice(0, index + 1), withNewIds(items[index]), ...items.slice(index + 1)];

		attributes ? setAttributes({ [arrKey]: newValue }) : onChange(newValue);

		setOpenPanels(open => [...open.map(i => i > index ? i + 1 : i), index + 1]);
		setActiveIndex && setActiveIndex(index + 1);

		return index + 1;
	}

	// Returns the activeIndex it set, if it set one
	const removeItem = (e, index) => {
		e.preventDefault();
		if (typeof handleDelete === 'function') {
			handleDelete(index);
			return undefined;
		}

		const newValue = [...items.slice(0, index), ...items.slice(index + 1)];

		attributes ? setAttributes({ [arrKey]: newValue }) : onChange(newValue);

		// design='all': the removed panel closes and the others stay on their items; no other one opens
		setOpenPanels(open => open.filter(i => i !== index).map(i => i > index ? i - 1 : i));

		// The open item stays open: it moves up one when an earlier item goes. Only when the open item
		// itself is removed does the one before it open.
		if (setActiveIndex && undefined !== activeIndex && null !== activeIndex) {
			const next = index < activeIndex ? activeIndex - 1 : index === activeIndex ? (0 === index ? 0 : index - 1) : activeIndex;
			if (next !== activeIndex) {
				setActiveIndex(next);
				return next;
			}
		}
		return undefined;
	}

	const props = { value, onChange, attributes, setAttributes, clientId, arrKey, ItemSettings, removeItem, duplicateItem, itemLabel, activeIndex, setActiveIndex, title, minItem, ...restProps }

	// 'single' and 'all' always keep one item: the panel shows an item's settings
	const minItems = Math.max(1, Number(minItem) || 1);

	const itemProps = { value, onChange, attributes, setAttributes, clientId, arrKey, setActiveIndex, ...restProps }

	return <>
		{'single' === design && undefined !== activeIndex && <>
			<h3 className='bplItemTitle'>{sprintf(/* translators: 1: Item label, e.g. Card. 2: Item number. */ __('%1$s %2$d:'), itemLabel, activeIndex + 1)}</h3>

			<ItemSettings {...itemProps} index={activeIndex} />

			<ItemAction items={items} index={activeIndex} duplicateItem={duplicateItem} removeItem={removeItem} minItems={minItems} />
		</>}

		{'all' === design && items.map((item, index) => {
			return <PanelBody key={index} className='bPlPanelBody itemPanelBody' title={sprintf(/* translators: 1: Item label, e.g. Card. 2: Item number. */ __('%1$s %2$d:'), itemLabel, index + 1)} opened={openPanels.includes(index)} onToggle={isOpen => togglePanel(index, isOpen)}>
				<ItemSettings {...itemProps} index={index} />

				<ItemAction items={items} index={index} duplicateItem={duplicateItem} removeItem={removeItem} minItems={minItems} />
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

const ItemAction = ({ items, index, duplicateItem, removeItem, minItems = 1 }) => <PanelRow className='itemAction bPlMT20 bPlMB15'>
	<Button className='duplicateItem' label={__('Duplicate')} onClick={e => duplicateItem(e, index)}>
		{copyIcon}{__('Duplicate')}
	</Button>

	{minItems < items?.length && <Button className='removeItem' label={__('Remove')} onClick={e => removeItem(e, index)}>
		<Dashicon icon='no' />
		{__('Remove')}
	</Button>}
</PanelRow>