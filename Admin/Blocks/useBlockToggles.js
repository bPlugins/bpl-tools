/**
	* useBlockToggles Hook
	*
	* Shared state for the block lists (index.js, Card.js): the disabled-block names, the saving flag and
	* the toast that follows the parent's save status.
	*
	* @param disabledBlocks (required): names of currently disabled blocks (Array)
	* @param status (required): 'loading' | 'success' | 'error' save status (String)
	* @param onChange (required): called with the updated disabled-block names (Function)
	* @returns { disableBlockName, isSaving, toast, setNames, toggle }
	*/

import { useEffect, useState } from 'react';
import { __ } from '@wordpress/i18n';

const useBlockToggles = (disabledBlocks, status, onChange) => {
	const [isSaving, setIsSaving] = useState(false);
	const [disableBlockName, setDisableBlockName] = useState(disabledBlocks || []);
	const [toast, setToast] = useState(null);

	useEffect(() => {
		if (disabledBlocks) {
			setDisableBlockName(disabledBlocks);
		}
	}, [JSON.stringify(disabledBlocks)]);

	useEffect(() => {
		let timer;

		if ('loading' === status) {
			setToast({ message: __('Loading...'), type: 'loading' });
			setIsSaving(true);
		} else if ('success' === status || 'error' === status) {
			setToast('success' === status ? { message: __('Saved successfully!'), type: 'success' } : { message: __('Failed to save'), type: 'error' });
			setIsSaving(false);
			// Not saved: show what the site still has (the parent's list), not the switch just pressed
			if ('error' === status && disabledBlocks) {
				setDisableBlockName(disabledBlocks);
			}
			timer = setTimeout(() => setToast(null), 3000);
		}

		return () => clearTimeout(timer);
	}, [status]);

	const setNames = (names) => {
		setDisableBlockName(names);
		onChange?.(names);
		setToast({ message: __('Saving changes...'), type: 'loading' });
		setIsSaving(true);
	};

	const toggle = (blockName, isChecked) => setNames(isChecked ? disableBlockName.filter(name => name !== blockName) : [...disableBlockName, blockName]);

	return { disableBlockName, isSaving, toast, setNames, toggle };
}
export default useBlockToggles;
