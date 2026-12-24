/**
	* Sortable Component
	*
	* @props value (optional): Array of items used when attributes is not provided (Array)
	* @props onChange (optional): Change handler used when attributes is not provided (Function)
	* @props attributes (optional): Block attributes object holding the items array (Object)
	* @props setAttributes (optional): Block attributes setter used with attributes (Function)
	* @props arrKey (optional): Key of the items array within attributes (String)
	* @props activeIndex (optional): Initially active item index (Number)
	*/

// import { useEffect, useState } from 'react';
// import { SortableContainer, SortableElement, SortableHandle, arrayMove } from 'react-sortable-hoc';

// import { closeIcon, copyIcon, gripIcon } from '../../utils/icons';
// import './Sortable.scss';

// const DragHandle = SortableHandle(() => <div className='gripIcon'>{gripIcon}</div>);

// const SortableItem = SortableElement(({ sortIndex: index, removeItem, duplicateItem, ItemSettings, active, setActive, itemLabel, minItem, title, ...props }) => {
// 	const { value, attributes, arrKey, setActiveIndex } = props;
// 	const items = attributes ? attributes[arrKey] : value;
// 	const itemTitle = items?.[index]?.[title] || '';

// 	return <div key={index} className='bPlSortablePanelItem'>
// 		<div className='itemsPanelHeader bPlMT10'>
// 			<DragHandle />

// 			<div className='panel-header-title'>
// 				<div className='repeater-panel-title' onClick={() => {
// 					setActive(active === index ? null : index)
// 					setActiveIndex && setActiveIndex(index);
// 				}}>
// 					{title ? itemTitle : itemLabel + ' ' + (index + 1)}
// 				</div>

// 				<div className='itemAction'>
// 					<div onClick={e => duplicateItem(e, index)}>{copyIcon}</div>

// 					{items.length > Number(minItem) && <div onClick={e => removeItem(e, index)}>{closeIcon}</div>}
// 				</div>
// 			</div>
// 		</div>

// 		<div className={`itemsPanelBody ${active === index ? '' : 'hidden'}`}>
// 			<ItemSettings {...props} index={index} />
// 		</div>
// 	</div>
// });

// const SortableList = SortableContainer((props) => {
// 	const { value, attributes, arrKey } = props;
// 	const items = attributes ? attributes[arrKey] : value;

// 	return <div className='bPlItemsPanel'>
// 		{items.map((_, index) => <SortableItem key={index} index={index} sortIndex={index}	{...props} />)}
// 	</div>
// });

// const Sortable = (props) => {
// 	const { value, onChange, attributes, setAttributes, arrKey, activeIndex } = props;
// 	const items = attributes ? attributes[arrKey] : value;

// 	const [active, setActive] = useState(activeIndex || 0);
// 	const onSortEnd = ({ oldIndex, newIndex }) => {
// 		const newValue = arrayMove(items, oldIndex, newIndex);

// 		attributes ? setAttributes({ [arrKey]: newValue }) : onChange(newValue);
// 	};

// 	useEffect(() => {
// 		setActive(activeIndex || 0);
// 	}, [activeIndex]);

// 	const sortProps = {
// 		...props,
// 		active,
// 		setActive,
// 		onSortEnd
// 	}

// 	return <SortableList useDragHandle {...sortProps} />
// };
// export default Sortable;


import { useEffect, useRef, useState } from 'react';

import {
	DndContext,
	closestCenter,
	PointerSensor,
	useSensor,
	useSensors
} from '@dnd-kit/core';

import {
	SortableContext,
	useSortable,
	arrayMove,
	verticalListSortingStrategy
} from '@dnd-kit/sortable';

import { CSS } from '@dnd-kit/utilities';

import { restrictToVerticalAxis } from '@dnd-kit/modifiers';

import { __ } from '@wordpress/i18n';

import { closeIcon, copyIcon, gripIcon } from '../../utils/icons';
import './Sortable.scss';

const DragHandle = ({ listeners }) => (
	<div className="gripIcon" {...listeners}>
		{gripIcon}
	</div>
);

const SortableItem = ({
	id,
	index,
	removeItem,
	duplicateItem,
	ItemSettings,
	active,
	setActive,
	itemLabel,
	minItem,
	title,
	...props
}) => {
	const { value, attributes, arrKey, setActiveIndex } = props;
	const items = attributes ? attributes[arrKey] : value;
	const itemTitle = items?.[index]?.[title] || '';

	const {
		setNodeRef,
		transform,
		transition,
		listeners,
		isDragging
	} = useSortable({ id });
	const style = {
		transform: CSS.Transform.toString(transform),
		transition: isDragging ? transition : 'none'
	};

	return (
		<div ref={setNodeRef} style={style} className="bPlSortablePanelItem">
			<div className="itemsPanelHeader bPlMT10" {...listeners}>
				<DragHandle listeners={listeners} />
				<div className="panel-header-title">
					<div
						className="repeater-panel-title"
						onClick={() => {
							setActive(active === index ? null : index);
							setActiveIndex?.(index);
						}}
					>
						{title ? itemTitle : `${itemLabel} ${index + 1}`}
					</div>
					<div className="itemAction">
						<button type="button" aria-label={__('Duplicate')} title={__('Duplicate')} onClick={(e) => duplicateItem(e, index)}>{copyIcon}</button>
						{items.length > Number(minItem) && (
							<button type="button" aria-label={__('Remove')} title={__('Remove')} onClick={(e) => removeItem(e, index)}>{closeIcon}</button>
						)}
					</div>
				</div>
			</div>
			<div className={`itemsPanelBody ${active === index ? '' : 'hidden'}`}>
				<ItemSettings {...props} index={index} />
			</div>
		</div>
	);
};

const Sortable = (props) => {
	const { value, onChange, attributes, setAttributes, arrKey, activeIndex } = props;

	const items = attributes ? attributes[arrKey] : value;

	const [active, setActive] = useState(activeIndex ?? 0);

	// An activeIndex this list set itself (after a remove or a copy) is already applied here; only a
	// change from the block opens an item. So a closed list stays closed when an earlier item is removed.
	const ownIndex = useRef();
	useEffect(() => {
		const own = undefined !== ownIndex.current && ownIndex.current === activeIndex;
		ownIndex.current = undefined;
		if (!own) setActive(activeIndex ?? 0);
	}, [activeIndex]);

	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
	);

	// After a removal the open item stays open: it moves up one when an earlier item goes, and only
	// when it is the removed item does the one before it open.
	const removeItem = (e, index) => {
		ownIndex.current = props.removeItem(e, index);

		if (null === active || undefined === active) return;
		if (index < active) {
			setActive(active - 1);
		} else if (index === active) {
			setActive(0 === index ? 0 : index - 1);
		}
	};

	// The copy goes right after the original and opens. A block's own handleCopy decides for itself.
	const duplicateItem = (e, index) => {
		const copyIndex = props.duplicateItem(e, index);
		if ('number' !== typeof copyIndex) return;

		ownIndex.current = copyIndex;
		setActive(copyIndex);
	};

	const handleDragEnd = ({ active: dragged, over }) => {
		if (!over || dragged.id === over.id) return;

		const from = dragged.id;
		const to = over.id;
		const newValue = arrayMove(items, from, to);

		attributes
			? setAttributes({ [arrKey]: newValue })
			: onChange(newValue);

		// The open item moves with the list: it is the dragged one, or it shifts one place
		if (null === active || undefined === active) return;
		const newActive = active === from ? to :
			(from < active && active <= to) ? active - 1 :
				(to <= active && active < from) ? active + 1 : active;

		if (newActive !== active) {
			setActive(newActive);
			ownIndex.current = newActive;
			props.setActiveIndex?.(newActive);
		}
	};

	return (
		<DndContext
			sensors={sensors}
			modifiers={[restrictToVerticalAxis]}
			collisionDetection={closestCenter}
			onDragEnd={handleDragEnd}
		>
			<SortableContext
				items={items.map((_, index) => index)}
				strategy={verticalListSortingStrategy}
			>
				<div className="bPlItemsPanel">
					{items.map((_, index) => (
						<SortableItem
							key={index}
							id={index}
							index={index}
							active={active}
							setActive={setActive}
							{...props}
							removeItem={removeItem}
							duplicateItem={duplicateItem}
						/>
					))}
				</div>
			</SortableContext>
		</DndContext>
	);
};

export default Sortable;


