/**
 * CustomCodeEditor Component
 * 
 * @param {object} props - The props object
 * @param {string} props.value - The value of the code editor
 * @param {function} props.onChange - The function to handle changes in the code editor value
 * @param {string} props.height - The height of the code editor
 * @param {string} props.width - The width of the code editor
 * @returns {JSX.Element} React component
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import AceEditor from 'react-ace';

import 'ace-builds/src-noconflict/ext-language_tools';
import 'ace-builds/src-noconflict/mode-css';
import 'ace-builds/src-noconflict/snippets/css';
import 'ace-builds/src-noconflict/theme-monokai';
// The editor only runs in CSS mode, so no HTML worker or snippets. Ace's HTML snippets contain
// cdnjs.cloudflare.com script URLs (html5shiv), which WordPress.org reviewers flag as remote files.


const CustomCodeEditor = (props) => {
	const { value, onChange, height = '300px', width = '100%', wrap = false } = props;
	const [id] = useState(() => Math.floor(Math.random() * 99999999));

	// Typed text is saved 600 ms after the last key. Until then the editor shows it from here (the value
	// prop is still the old one), and it is saved with the latest onChange, so a setting changed in the
	// meantime isn't undone by an old copy of the attributes.
	const [draft, setDraft] = useState(null);
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;
	const timeoutRef = useRef(null);
	const pendingRef = useRef(null);

	const save = useCallback(() => {
		clearTimeout(timeoutRef.current);
		timeoutRef.current = null;
		if (null === pendingRef.current) return;

		const newVal = pendingRef.current;
		pendingRef.current = null;
		onChangeRef.current?.(newVal);
	}, []);

	const debouncedOnChange = useCallback((newVal) => {
		pendingRef.current = newVal;
		setDraft(newVal);
		clearTimeout(timeoutRef.current);
		timeoutRef.current = setTimeout(save, 600);
	}, [save]);

	// Once the text is saved, the value prop takes over again (also when it is changed from outside, e.g. undo)
	useEffect(() => {
		if (null === pendingRef.current) setDraft(null);
	}, [value]);

	// Text typed just before the editor closes is saved, not lost. It is also saved when the editor loses
	// the focus (onBlur below): one editor may serve several items (ItemsPanel design='single'), and a
	// click on the next item blurs it first, so the text can't end up in that item. A plugin that
	// switches the item without a click should give the editor a key per item.
	useEffect(() => save, [save]);

	return <div className="bPlCustomCodeEditor">
		<AceEditor
			mode="css"
			theme="monokai"
			name={`advEditor-${id}`}
			onChange={debouncedOnChange}
			onBlur={save}
			fontSize={14}
			lineHeight={19}
			height={height}
			width={width}
			showPrintMargin
			showGutter
			highlightActiveLine
			wrapEnabled={wrap}
			value={null !== draft ? draft : value}
			setOptions={{
				useWorker: false,
				enableBasicAutocompletion: true,
				enableLiveAutocompletion: true,
				enableSnippets: true,
				// choose one:
				// useWorker: false,
				showLineNumbers: true,
				tabSize: 2,
			}}
		/>
	</div>
}
export default CustomCodeEditor;