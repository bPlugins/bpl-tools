/**
	* Templates Component
	*
	* @props canImport (optional): (template) => boolean. Default: its content was sent (Function)
	* @props type (optional): Active template type ('patterns' or 'pages') (String)
	* @props setShow (required): Modal visibility setter (Function)
	* @props mainLoading (optional): Whether category data is loading (Boolean)
	* @props templates (optional): Templates list to render (Array)
	* @props templatesLoading (optional): Whether templates are currently loading (Boolean)
	* @props access (optional): 'all' Access filter applied to templates (String)
	* @props children (optional): Footer content rendered below the gallery (Node)
	* @props hasMore (optional): false. Whether the server has more pages for this list (Boolean). With it, a list
	*   whose loaded templates are all hidden by the access filter keeps its footer (Load More)
	* @props nonce (required): Nonce for the import AJAX request (String)
	* @props ajaxActionImport (optional): 'prefix_template_import' (String)
	* @props sendContent (optional): true. Whether the import request carries the template's markup (Boolean)
	* @props pricingUrl (optional): 'https://bplugins.com/pricing/' (String)
	*/

import { useMemo, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { BlockPreview } from '@wordpress/block-editor';
import { Spinner } from '@wordpress/components';

import { sanitizeURL } from '../../utils/common';
import { ajaxErrorText, parseSafeMarkup } from '../utils';
import { externalIcon, plusIcon, heartIcon, heartFillIcon, trendIcon } from '../../utils/icons';

const isProItem = (item) => Array.isArray(item.category) && item.category.includes('pro');

// A template can be imported when the plugin's PHP sent its content. One without content is
// listed only: its button links to where the template is available.
const hasContent = (item) => !!item.original_content;

// Shown when a template has no thumbnail. Markup with a script in it gets no preview (parseSafeMarkup),
// and it is read once, not on every render of the list.
const TemplatePreview = ({ content }) => {
	const blocks = useMemo(() => parseSafeMarkup(content), [content]);

	return blocks ? <BlockPreview blocks={blocks} viewportWidth={1600} /> : null;
};

const Templates = ({
	canImport = hasContent,
	type,
	setShow,
	mainLoading,
	templates,
	templatesLoading,
	access = 'all',
	children,
	hasMore = false,
	nonce,
	ajaxActionImport,
	sendContent = true,
	pricingUrl = 'https://bplugins.com/pricing/',
	favorites,
	toggleFavorite,
	favoritesReady = true,
	favoritesError = '',
	retryFavorites,
	templatesError = '',
	retryTemplates
}) => {
	const [isLoading, setIsLoading] = useState(false);
	const [importError, setImportError] = useState(null); // { id, message }

	const visible = (templates || []).filter((item) => {
		if ('pro' === access) return isProItem(item);
		if ('free' === access) return !isProItem(item);
		return true;
	});

	// Show the spinner only while a fetch is in flight AND nothing is on screen
	// yet — never when items already exist (e.g. Load More), so the gallery
	// stays put, and never fall through to "Not Found" during that window.
	const isBusy = (templatesLoading || mainLoading) && !templates?.length;

	// Templates are loaded but the Free/Pro filter hides every one of them, and the server has more
	// pages (or one is loading): say so and keep Load More, instead of "No Templates Found!!".
	const hiddenByFilter = !visible.length && !!templates?.length && (hasMore || templatesLoading);

	return <div className='modalBodyCanvas'>
		{/* The Favorites tab shows this error in place of its list */}
		{favoritesError && 'favorites' !== type && <p className='templatesFavoritesError' role='alert'>
			{favoritesError}
			{retryFavorites && <button type='button' onClick={retryFavorites}>{__('Try again')}</button>}
		</p>}

		{isBusy ?
			<div className='bPlPlaceCenter'>
				<Spinner className='bPlSpinner' />
			</div> :
			visible.length ? <>
				<div className='bPlTemplatesGallery'>
					{visible.map((item) => {
						const { ID, original_content, title } = item;

						// URLs come from the template server: only http(s) or relative, never javascript: or data:
						const preview_url = sanitizeURL(item.preview_url, ['http:', 'https:']);
						const thumbnail = sanitizeURL(item.thumbnail, ['http:', 'https:']);

						// On the Favorites tab items carry their own type via __type
						const itemType = item.__type || type;
						const isFav = (favorites?.[itemType] || []).includes(ID);

						const hasAccess = !!canImport(item);

						const importProps = {
							type: 'button',
							// aria-disabled, not disabled: a disabled button would drop the keyboard focus
							'aria-disabled': isLoading === ID || undefined,
							'aria-busy': isLoading === ID || undefined,
							'aria-label': isLoading === ID ? __('Importing…') : undefined,
							onClick: () => {
								if (isLoading) return;

								// Without wp-util there is nothing to send the request with
								if (!window.wp?.ajax) {
									setImportError({ id: ID, message: __('Import failed. Please try again.') });
									return;
								}

								setIsLoading(ID);
								setImportError(null);

								wp.ajax
									// id and type let the plugin report the import to the pattern library. The markup is
									// sent only when the plugin's PHP works on it (e.g. copies its images to the media library)
									.post(ajaxActionImport, { _wpnonce: nonce, id: ID, type: itemType, ...(sendContent ? { original_content } : {}) })
									.done((res) => {
										setIsLoading(false);

										// The PHP answers with the markup to insert; when it answers without any, the copy
										// already in the browser is inserted
										const markup = 'string' === typeof res && res ? res : original_content;

										if (markup) {
											const content = markup
												.replaceAll('\\"', '"')
												.replaceAll(`\\\\u003cbr\\\\u003e`, '<br/>')
												.replaceAll(`\\\\u003cstrong\\\\u003e`, '<strong>')
												.replaceAll(`\\\\u003c/strong\\\\u003e`, '</strong>')
												.replaceAll(`\\\\u003cem\\\\u003e`, '<em>')
												.replaceAll(`\\\\u003c/em\\\\u003e`, '</em>');

											try {
												// null when the markup holds a script
												const blocks = parseSafeMarkup(content);
												if (!blocks) {
													throw new Error('The template holds a script, or no blocks could be read from it.');
												}
												wp.data.dispatch('core/block-editor').insertBlocks(blocks);
												setShow(false);
											} catch (error) {
												// eslint-disable-next-line no-console
												console.error(error);
												setImportError({ id: ID, message: __('This template could not be inserted.') });
											}
										} else {
											setImportError({ id: ID, message: __('The template came back empty. Please try again.') });
										}
									})
									.fail((error) => {
										// eslint-disable-next-line no-console
										console.error(error);
										setIsLoading(false);
										setImportError({ id: ID, message: ajaxErrorText(error, __('Import failed. Please try again.')) });
									});
							}
						};

						return <div className={`template ${itemType === 'pages' ? 'isPages' : ''}`} key={`${itemType}-${ID}`}>
							<div className='templatePreview'>
								<div className='templateActions'>
									{preview_url && <a className='templatePreviewBtn' href={preview_url} target='_blank' rel='noreferrer'>
										{/* {__('Preview')}
										{externalIcon} */}
										<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640"><path d="M320 96C239.2 96 174.5 132.8 127.4 176.6C80.6 220.1 49.3 272 34.4 307.7C31.1 315.6 31.1 324.4 34.4 332.3C49.3 368 80.6 420 127.4 463.4C174.5 507.1 239.2 544 320 544C400.8 544 465.5 507.2 512.6 463.4C559.4 419.9 590.7 368 605.6 332.3C608.9 324.4 608.9 315.6 605.6 307.7C590.7 272 559.4 220 512.6 176.6C465.5 132.9 400.8 96 320 96zM176 320C176 240.5 240.5 176 320 176C399.5 176 464 240.5 464 320C464 399.5 399.5 464 320 464C240.5 464 176 399.5 176 320zM320 256C320 291.3 291.3 320 256 320C244.5 320 233.7 317 224.3 311.6C223.3 322.5 224.2 333.7 227.2 344.8C240.9 396 293.6 426.4 344.8 412.7C396 399 426.4 346.3 412.7 295.1C400.5 249.4 357.2 220.3 311.6 224.3C316.9 233.6 320 244.4 320 256z" /></svg>
									</a>}

									<button
										type='button'
										className={`templateFavoriteBtn ${isFav ? 'isFav' : ''}`}
										aria-pressed={isFav}
										aria-label={isFav ? __('Remove from favorites') : __('Add to favorites')}
										// Until the saved favorites are loaded, a click could replace them
										disabled={!favoritesReady}
										onClick={() => toggleFavorite(itemType, ID)}
									>
										{isFav ? heartFillIcon : heartIcon}
									</button>
								</div>

								<div className='templateMedia'>
									{thumbnail ?
										// referrerPolicy before src: React sets them in this order, and an image the page has
										// already loaded is fetched again at once when src is set, with the page's policy
										<img referrerPolicy='no-referrer' src={thumbnail} alt={title} className='templateThumbnail' /> :
										original_content ? <TemplatePreview content={original_content} /> : null}
								</div>
							</div>

							<div className='templateFooter'>
								{title && <>
									{preview_url ?
										<a className='templateTitle' href={preview_url} target='_blank' rel='noreferrer'>
											<span>{title}</span>
											{externalIcon}
										</a> :
										<div className='templateTitle'>
											<span>{title}</span>
										</div>
									}
								</>}

								{/* Import is a real button (Tab, Enter and Space reach it); Get Access is a link */}
								{hasAccess ?
									<button className={`templateImportBtn ${isLoading === ID ? 'disabled' : ''}`} {...importProps}>
										{isLoading === ID ? <Spinner className='bPlSpinner' /> : <>
											{plusIcon}
											{__('Import')}
										</>}
									</button> :
									<a className='templateImportBtn toPricing' href={pricingUrl} target='_blank' rel='noreferrer'>
										{trendIcon}
										{__('Get Access')}
									</a>}
							</div>

							{importError?.id === ID && <p className='templateImportError' role='alert'>{importError.message}</p>}
						</div>
					})}
				</div>

				{children}
			</> :
				hiddenByFilter ? <>
					<div className='bPlPlaceCenter templatesNotFound templatesFilteredOut'>
						{__('None of the templates loaded so far match this filter.')}
					</div>

					{children}
				</> :
				templatesError ?
					<div className='bPlPlaceCenter templatesNotFound templatesError' role='alert'>
						{templatesError}
						{retryTemplates && <button type='button' className='templatesRetry' onClick={retryTemplates}>{__('Try again')}</button>}
					</div> :
					<div className='bPlPlaceCenter templatesNotFound'>
						{__('No Templates Found!!')}
					</div>}
	</div>;
};
export default Templates;
