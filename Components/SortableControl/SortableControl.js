/**
	* SortableControl Component
	*
	* @props className (optional): '' (String)
	* @props label (optional): __('Sort:') (String)
	* @props value (optional): [] Array of items to sort (Array)
	* @props property (optional): The item property used as display text (String)
	* @props onChange (required): (Function)
	*/

import { __, sprintf } from '@wordpress/i18n';
import {
	DndContext,
	closestCenter,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors
} from '@dnd-kit/core';
import {
	SortableContext,
	useSortable,
	arrayMove,
	sortableKeyboardCoordinates,
	verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import './SortableControl.scss';
import Label from '../Label/Label';

const SortableItem = ({ id, text, className }) => {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging
	} = useSortable({ id });

	const style = {
		transform: CSS.Transform.toString(transform),
		transition: isDragging ? transition : 'none'
	};

	// The item is its own handle: it can be focused, Space or Enter picks it up, the arrow keys move it
	const name = 'string' === typeof text || 'number' === typeof text ? String(text) : '';
	const label = name ? sprintf(/* translators: %s: Item name. */ __('Reorder %s'), name) : __('Reorder item');

	return (
		<li ref={setNodeRef} style={style} className={`bplSortableListItem ${className}`} {...attributes} {...listeners} aria-label={label}>
			{text}
		</li>
	);
};

const SortableControl = ({
	className = '',
	label = __('Sort:'),
	value = [],
	property,
	onChange
}) => {
	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
		useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
	);

	const items = value.map((item, index) => {
		const id = item?.id ?? item?._id ?? item?.key ?? `item-${index}`;
		const text = property ? item?.[property] : item;
		return { id, text, className: item?.className };
	});

	const handleDragEnd = (event) => {
		const { active, over } = event;
		if (!over || active.id === over.id) return;

		const oldIndex = items.findIndex((i) => i.id === active.id);
		const newIndex = items.findIndex((i) => i.id === over.id);

		onChange(arrayMove(value, oldIndex, newIndex));
	};

	return (
		<div className={`bplSortableList ${className}`}>
			<Label className="bPlMB5">{label}</Label>

			<DndContext
				sensors={sensors}
				collisionDetection={closestCenter}
				onDragEnd={handleDragEnd}
			>
				<SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
					<ul>
						{items.map((item) => (
							<SortableItem key={item.id} {...item} />
						))}
					</ul>
				</SortableContext>
			</DndContext>

			<small>{__('Drag and drop to sort')}</small>
		</div>
	);
};

export default SortableControl;
