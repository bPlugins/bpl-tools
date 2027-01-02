import { useEffect, useRef, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { useInstanceId } from '@wordpress/compose';

import fontLists from './fontLists';

/**
 * Searchable font list. Keyboard: typing or the arrow keys open it, the arrows move,
 * Enter chooses, Escape closes the list (not the popover around it).
 *
 * @param {object} props
 * @param {string} props.value - Font family
 * @param {Function} props.onChange - Gets the chosen font: {family, variants, category}
 */
const FontSelect = ({ value, onChange }) => {
	const [query, setQuery] = useState('');
	const [isOpen, setIsOpen] = useState(false);
	const [active, setActive] = useState(-1);

	const inputRef = useRef(null);
	const listRef = useRef(null);
	const listId = `bPlTypoFontLists-${useInstanceId(FontSelect)}`;

	const matching = text => fontLists.filter(({ family }) => family.toLowerCase().includes(text.toLowerCase()));
	const fonts = matching(query);
	const isListed = isOpen && active >= 0 && active < fonts.length;

	const open = () => {
		setActive(fonts.findIndex(({ family }) => family === value));
		setIsOpen(true);
	};
	const toggle = () => (isOpen ? setIsOpen(false) : open());

	const choose = font => {
		onChange(font);
		setQuery('');
		setIsOpen(false);
	};

	const search = text => {
		setQuery(text);
		// The first match is ready for Enter; an emptied search marks none
		setActive(text ? 0 : -1);
		setIsOpen(true);
	};

	const onKeyDown = e => {
		// Enter and the arrows belong to the input method while it composes a character
		if (e.isComposing) return;

		if ('ArrowDown' === e.key || 'ArrowUp' === e.key) {
			e.preventDefault();
			if (!isOpen) {
				open();
				setActive(index => Math.max(index, 0));
			} else if (fonts.length) {
				const step = 'ArrowDown' === e.key ? 1 : -1;
				setActive(index => (index < 0 ? (1 === step ? 0 : fonts.length - 1) : (index + step + fonts.length) % fonts.length));
			}
		} else if ('Enter' === e.key && isListed) {
			e.preventDefault();
			choose(fonts[active]);
		} else if ('Escape' === e.key && isOpen) {
			e.preventDefault();
			e.stopPropagation();
			setIsOpen(false);
		} else if ('Tab' === e.key) {
			setIsOpen(false);
		}
	};

	// A native listener: the popover listens for Escape on its own element, which a React handler
	// runs after, so it could not keep the popover open.
	useEffect(() => {
		const input = inputRef.current;
		input.addEventListener('keydown', onKeyDown);
		return () => input.removeEventListener('keydown', onKeyDown);
	});

	// Keep the marked font in view, moving only the list (scrollIntoView can move the page too)
	useEffect(() => {
		const list = listRef.current;
		const item = isListed && list?.children[active];
		if (!item) return;

		if (item.offsetTop < list.scrollTop) {
			list.scrollTop = item.offsetTop;
		} else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) {
			list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
		}
	}, [isListed, active]);

	return <div className='bPlTypoFontSelect'>
		<input
			ref={inputRef}
			type='search'
			role='combobox'
			aria-label={__('Font Family:')}
			aria-autocomplete='list'
			aria-expanded={isOpen}
			aria-controls={isOpen ? listId : undefined}
			aria-activedescendant={isListed ? `${listId}-${active}` : undefined}
			autoComplete='off'
			value={query}
			placeholder={value || __('Search Font')}
			onClick={toggle}
			onChange={e => search(e.target.value)}
		/>

		<span className={`dashicon dashicons dashicons-${isOpen ? 'arrow-up' : 'arrow-down'} `} aria-hidden='true' onClick={toggle}></span>

		{/* The mouse must not take the focus from the input, which has the keyboard handling */}
		{isOpen && <ul ref={listRef} id={listId} role='listbox' aria-label={__('Font Family:')} className='bPlTypoFontLists' onMouseDown={e => e.preventDefault()}>
			{fonts.map((font, index) => <li
				key={font.family}
				id={`${listId}-${index}`}
				role='option'
				aria-selected={font.family === value}
				className={index === active ? 'isActive' : undefined}
				onClick={() => choose(font)}
			>{font.family}</li>)}
		</ul>}
	</div>;
};
export default FontSelect;
