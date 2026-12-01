/**
 * The palette's data store (named after the plugin, e.g. apb/global-colors): what every colour
 * control of that plugin reads. Edits apply to the page at once; save() stores them for the site.
 *
 * The variables exist on the page only while the palette is active: saved by an administrator,
 * or being edited here. Until then every default colour shows its fallback, as on the frontend.
 */
import { createReduxStore, register, select, subscribe } from '@wordpress/data';
import apiFetch from '@wordpress/api-fetch';

import { DEFAULT_PALETTE, serverData, getStore, getConfig } from './config';
import { paletteCSS } from './utils';

const initialState = { palette: null, saved: null, isSaving: false, error: '', isPremium: false };

const reducer = (state = initialState, action) => {
	switch (action.type) {
		case 'SET_PALETTE':
			return { ...state, palette: action.palette, error: '' };
		case 'SET_PREMIUM':
			return { ...state, isPremium: true };
		case 'SAVE_START':
			return { ...state, isSaving: true, error: '' };
		case 'SAVE_DONE':
			return { ...state, isSaving: false, palette: action.palette, saved: action.palette };
		case 'SAVE_FAIL':
			return { ...state, isSaving: false, error: action.error };
		default:
			return state;
	}
};

const savedPalette = state => state.saved || serverData()?.palette || DEFAULT_PALETTE;

const isDirty = state => !!state.palette && JSON.stringify(state.palette) !== JSON.stringify(savedPalette(state));
const isSaved = state => !!state.saved || !!serverData()?.isSaved;
const isActive = state => isSaved(state) || isDirty(state);

const selectors = {
	getPalette: state => state.palette || savedPalette(state),
	getSavedPalette: savedPalette,
	isDirty,
	// Whether an administrator has saved a palette for the site.
	isSaved,
	// Whether the variables are printed. A colour control resolves a reference against the palette only then.
	isActive,
	isSaving: state => state.isSaving,
	getError: state => state.error,
	canEdit: () => !!serverData()?.canEdit,
	isPremium: state => state.isPremium || !!serverData()?.isPremium
};

const actions = {
	setPalette: palette => ({ type: 'SET_PALETTE', palette }),
	setPremium: () => ({ type: 'SET_PREMIUM' }),
	discard: () => ({ select: storeSelect, dispatch }) => dispatch({ type: 'SET_PALETTE', palette: storeSelect.getSavedPalette() }),
	save: () => async ({ select: storeSelect, dispatch }) => {
		// The palette is either an option of its own or one key (optionKey) of the plugin's options.
		const option = serverData()?.option || `${getConfig().prefix}_color_palette`;
		const optionKey = serverData()?.optionKey || '';
		const { colors, custom = [], palettes = [] } = storeSelect.getPalette();
		// Only the fields the REST schema knows; anything else would be refused.
		const palette = {
			colors,
			custom: custom.map(({ slug, name, color }) => ({ slug, name, color })),
			palettes: palettes.map(({ slug, name, colors: paletteColors }) => ({ slug, name, colors: paletteColors }))
		};

		dispatch({ type: 'SAVE_START' });
		try {
			const settings = await apiFetch({ path: '/wp/v2/settings', method: 'POST', data: { [option]: optionKey ? { [optionKey]: palette } : palette } });
			const stored = optionKey ? settings?.[option]?.[optionKey] : settings?.[option];
			dispatch({ type: 'SAVE_DONE', palette: stored || palette });
		} catch (error) {
			dispatch({ type: 'SAVE_FAIL', error: error?.message || 'Could not save the colors.' });
		}
	}
};

// Writes the variables into the page and the editor canvas, replacing what PHP printed. An inactive palette prints nothing.
const applyCSS = palette => {
	const id = serverData()?.styleId || `${getConfig().prefix}-global-colors-inline-css`;
	const css = palette ? paletteCSS(palette) : '';
	const canvas = document.querySelector('iframe[name="editor-canvas"]');

	[document, canvas?.contentDocument].filter(Boolean).forEach(doc => {
		let style = doc.getElementById(id);
		if (!style) {
			style = doc.createElement('style');
			style.id = id;
			doc.head?.appendChild(style);
		}
		style.textContent = css;
	});
};

export const registerGlobalColorsStore = () => {
	const STORE = getStore();
	// The plugin's free and Pro bundles never load together, but stay safe if a second copy runs.
	if (select(STORE)) {
		return;
	}
	register(createReduxStore(STORE, { reducer, selectors, actions }));

	const current = () => select(STORE).isActive() ? select(STORE).getPalette() : null;
	let last = current();
	subscribe(() => {
		const palette = current();
		if (palette !== last) {
			last = palette;
			applyCSS(palette);
		}
	}, STORE);
};
