import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

/**
 * Keyboard behaviour of a custom dialog: focus moves into it when it opens, Tab stays inside,
 * Escape closes it, and focus goes back to the element that opened it.
 *
 * Don't use `autoFocus` inside the dialog: it moves the focus before this hook can see which
 * element opened it. Pass `initialFocusRef` instead.
 *
 * @param {boolean} isOpen
 * @param {Function} onClose
 * @param {object} dialogRef - Ref of the dialog element
 * @param {object} [initialFocusRef] - Ref to focus first. Default: the first control in the dialog
 */
const useDialogKeyboard = (isOpen, onClose, dialogRef, initialFocusRef) => {
	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;

	useEffect(() => {
		if (!isOpen) return undefined;

		const opener = document.activeElement;
		const controls = () => [...(dialogRef.current?.querySelectorAll(FOCUSABLE) || [])];

		(initialFocusRef?.current || controls()[0])?.focus();

		const onKeyDown = (e) => {
			if ('Escape' === e.key) {
				e.preventDefault();
				onCloseRef.current();
				return;
			}
			if ('Tab' !== e.key) return;

			const all = controls();
			if (!all.length) return;

			const first = all[0];
			const last = all[all.length - 1];
			const { activeElement } = document;

			// From the last control, or from outside (a click on plain text), Tab goes to the first one
			if (!all.includes(activeElement) || activeElement === (e.shiftKey ? first : last)) {
				e.preventDefault();
				(e.shiftKey ? last : first).focus();
			}
		};

		document.addEventListener('keydown', onKeyDown, true);

		return () => {
			document.removeEventListener('keydown', onKeyDown, true);
			opener?.focus?.();
		};
	}, [isOpen, dialogRef, initialFocusRef]);
};
export default useDialogKeyboard;
