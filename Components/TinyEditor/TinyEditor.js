/**
	* TinyEditor Component
	*
	* @props value (optional): '' The editor content (String)
	* @props onChange (required): (Function)
	* @props media_button (optional): true (Boolean)
	* @props quicktags (optional): true (Boolean)
	* @props height (optional): '180px' (String)
	* @props className (optional): (String)
	*/

import { useEffect, useRef, useState } from 'react';

const TinyEditor = ({ value = '', onChange, media_button = true, quicktags = true, height = '180px', className }) => {
	const [randomId, setEditorId] = useState(null);

	// The editor is set up once, so its handlers read the latest props from refs
	const onChangeRef = useRef(onChange);
	const valueRef = useRef(value);
	onChangeRef.current = onChange;
	valueRef.current = value;

	const emitChange = content => {
		if (content === valueRef.current) return;
		valueRef.current = content;
		onChangeRef.current?.(content);
	}

	// Initialize randomId only once
	useEffect(() => {
		setEditorId(String(Math.floor(Math.random() * 99999)));
	}, []);

	// Main editor initialization and event handling
	useEffect(() => {
		if (!randomId) return;

		const editorSettings = {
			tinymce: {
				selector: `bpl-wp-${randomId}editor`,
				height,
				wpautop: false,
				plugins: 'charmap colorpicker compat3x directionality fullscreen hr image lists media paste tabfocus textcolor wordpress wpautoresize wpdialogs wpeditimage wpemoji wpgallery wplink wptextpattern wpview',
				toolbar1: 'formatselect bold italic underline bullist numlist blockquote alignleft aligncenter alignright link unlink wp_more fullscreen wp_adv',
				toolbar2: 'strikethrough hr alignjustify forecolor pastetext removeformat charmap outdent indent undo redo wp_help',
				setup(editor) {
					// Add setup function to handle various events
					editor.on('init', function () {
						editor.setContent(valueRef.current);
					});

					// Handle all content changes
					const updateContent = () => emitChange(editor.getContent());

					// Add multiple event listeners for better content tracking
					editor.on('keyup', updateContent);
					editor.on('change', updateContent);
					editor.on('input', updateContent);
					editor.on('paste', updateContent);

					// Handle focus events
					// editor.on('focus', () => {
					//		editor.setContent(def);
					// });

					editor.on('blur', updateContent);
				}
			},
			quicktags,
			mediaButtons: media_button,
			paste_block_drop: true,
			paste_data_images: true,
			paste_as_text: true,
			content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
		};

		// Initialize editor
		wp.editor.initialize(`bpl-wp-${randomId}editor`, editorSettings);

		// The Code tab edits the textarea itself, not TinyMCE. Typing fires 'input'; its buttons (b, i, link…)
		// change the text by script, which fires only 'change'.
		const textarea = document.getElementById(`bpl-wp-${randomId}editor`);
		const onTextInput = e => emitChange(e.target.value);
		textarea?.addEventListener('input', onTextInput);
		textarea?.addEventListener('change', onTextInput);

		// Cleanup function
		return () => {
			textarea?.removeEventListener('input', onTextInput);
			textarea?.removeEventListener('change', onTextInput);
			const editor = window.tinymce?.editors?.[`bpl-wp-${randomId}editor`];
			if (editor) {
				editor.off('keyup');
				editor.off('change');
				editor.off('input');
				editor.off('paste');
				editor.off('focus');
				editor.off('blur');
			}
			wp.editor.remove(`bpl-wp-${randomId}editor`);
		}
	}, [randomId]);

	// Handle content updates from props
	useEffect(() => {
		if (!randomId) return;
		const editor = window.tinymce?.editors?.[`bpl-wp-${randomId}editor`];
		const textarea = document.getElementById(`bpl-wp-${randomId}editor`);
		if (editor && !editor.isHidden()) {
			value !== editor.getContent() && editor.setContent(value);
		} else if (textarea && value !== textarea.value) {
			// In the Code tab the textarea shows the content; Visual reads it back on switch
			textarea.value = value;
		}
	}, [value, randomId]);

	return <div className={className}>
		<style>{`
				#bpl-wp-${randomId}editor{
					border:none !important;
				}
				#bpl-wp-${randomId}editor:focus{
					border:none !important;
					outline: none !important;
					box-shadow:none !important;
				}
					#wp-bpl-wp-${randomId}editor-wrap .wp-editor-tools .wp-media-buttons{
						width:48%;
						margin:0px;
					}
					#wp-bpl-wp-${randomId}editor-wrap .wp-editor-tools .wp-editor-tabs>button{
						font-size:9px;
					}
			`}</style>

		<textarea
			style={{ width: '100%' }}
			id={`bpl-wp-${randomId}editor`}
			className='bpl-wp-editor'
		/>
	</div>
}
export default TinyEditor;