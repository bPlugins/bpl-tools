/**
	* Modal Component
	*
	* @props consent (optional): Consent settings; the library waits for the connection when set (Object)
	* @props granted (optional): Whether the library is connected (Boolean)
	* @props onConsent (optional): Connects (true) or disconnects (false) (Function)
	* @props show (required): Controls modal visibility (Boolean)
	* @props setShow (required): Modal visibility setter (Function)
	* @props setTemplates (required): Templates list setter (Function)
	* @props totalCount (required): How many templates the server has for the request sent (category or 'pro', and search) (Number)
	* @props templatesLoading (required): Whether templates are currently loading (Boolean)
	* @props setType (required): Template type setter (Function)
	* @props setCategory (required): Category setter (Function)
	* @props pageNumber (required): Current page number (Number)
	* @props setPageNumber (required): Page number setter (Function)
	* @props modalTitle (optional): 'Templates Library' (String)
	* @props types (optional): Array of tab names to display - ['patterns', 'pages'] (Array)
	*/

import { useEffect, useRef, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { Spinner, TabPanel } from '@wordpress/components';

import Consent from './Consent';
import Sidebar from './Sidebar';
import Templates from './Templates';
import { closeIcon, filterIcon } from '../../utils/icons';

const Modal = (props) => {
	const {
		granted = true,
		logo,
		show,
		setShow,
		setTemplates,
		totalCount,
		templatesLoading,
		types = ['patterns', 'pages'],
		type,
		setType,
		setCategory,
		pageNumber,
		setPageNumber,
		modalTitle = __('Templates Library'),
		perPage = 9,
		templates = [],
		templatesError = '',
		retryTemplates
	} = props;

	// Mobile-only: the sidebar collapses into an overlay behind a toggle bar
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const closeSidebar = () => setSidebarOpen(false);

	const contentRef = useRef();

	// Pages are the server's pages: the server gets the category (or 'pro' for All + Pro) and the
	// search, never the Free filter, which hides Pro templates in the browser only. So whether
	// there is another page is the server's own total for that request (its `count`), not a
	// Free/Pro count from accessCounts: a filtered count would end Load More too early, and one
	// without the search would offer pages that don't exist.
	const hasMore = 'favorites' !== type && (perPage * pageNumber) < (parseInt(totalCount) || 0);

	// Known tab names get a translated title; any other type falls back to its capitalized name
	const typeTitles = { patterns: __('Patterns'), pages: __('Pages') };

	// Favorites tab always renders alongside the configured type tabs
	const tabs = [
		...types.map(tabName => ({
			name: tabName,
			title: typeTitles[tabName] || (tabName || '').charAt(0).toUpperCase() + (tabName || '').slice(1)
		})),
		{ name: 'favorites', title: __('Favorites') }
	];

	const initialTabName = types[0] || 'patterns';

	useEffect(() => {
		if (!show) {
			setSidebarOpen(false);
			return undefined;
		}

		const onMouseDown = (e) => {
			if (!contentRef.current?.contains(e.target)) {
				setShow(false);
			}
		};
		const onKeyDown = (e) => {
			if ('Escape' === e.key) setShow(false);
		};

		document.addEventListener('mousedown', onMouseDown);
		document.addEventListener('keydown', onKeyDown);
		return () => {
			document.removeEventListener('mousedown', onMouseDown);
			document.removeEventListener('keydown', onKeyDown);
		};
	}, [show, setShow]);

	return <div className='bPlTemplatesModal' style={{ visibility: show ? 'visible' : 'hidden' }} >
		<div ref={contentRef} role='dialog' aria-modal='true' aria-label={modalTitle} style={{ marginTop: show ? '0' : '50px', transition: 'margin 0.5s ease-out' }} className='modalContainer'>
			<header className='modalHeader'>
				<div className='modalHeaderBrand'>
					{logo} {modalTitle}
				</div>

				{granted && tabs.length > 1 && <div className='modalHeaderTypes'>
					<TabPanel
						className='tabPanel autoTab'
						activeClass='activeTab'
						initialTabName={initialTabName}
						tabs={tabs}
						onSelect={tabName => {
							setType(tabName);
							setCategory('all');
							setPageNumber(1);
							setTemplates([]);
							closeSidebar();
						}}
					>{() => <></>}</TabPanel>
				</div>}

				<div
					onClick={() => setShow(false)}
					// A role='button' must answer the keys a button answers
					onKeyDown={(e) => {
						if ('Enter' === e.key || ' ' === e.key) {
							e.preventDefault();
							setShow(false);
						}
					}}
					className='modalHeaderClose'
					role='button'
					aria-label={__('Close')}
					tabIndex={0}
				>
					{closeIcon}
				</div>
			</header>

			{show && !granted && <div className='modalBody'>
				<Consent {...props} />
			</div>}

			{show && granted && <div className='modalBody'>
				<button
					className='sidebarToggle'
					onClick={() => setSidebarOpen(prev => !prev)}
					aria-expanded={sidebarOpen}
				>
					{filterIcon}
					{__('Filters & Categories')}
				</button>

				<Sidebar {...props} {...{ sidebarOpen, closeSidebar }} />

				{sidebarOpen && <div className='sidebarBackdrop' onClick={closeSidebar} />}

				<Templates {...props} {...{ setShow, perPage, hasMore }}>
					{/* A failed request while templates are already listed (Load More): the error and a
						retry of the same page go under the list, and nothing already listed goes away. */}
					{templatesError && !templatesLoading && templates.length ?
						<div className='modalBodyBottom templatesLoadError' role='alert'>
							<p>{templatesError}</p>
							{retryTemplates && <button className='templatesLoadMore' onClick={retryTemplates}>{__('Try again')}</button>}
						</div> :
					'favorites' !== type && (templatesLoading || hasMore) ?
						<div className='modalBodyBottom'>
							{templatesLoading ?
								<Spinner className='bPlSpinner' /> :
								<button className='templatesLoadMore' onClick={() => setPageNumber(prev => prev + 1)}>
									{__('Load More')}
								</button>}
						</div> :
						null}
				</Templates>
			</div>}
		</div>
	</div>;
};
export default Modal;
