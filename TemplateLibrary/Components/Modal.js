/**
	* Modal Component
	*
	* @props consent (optional): Consent settings; the library waits for the connection when set (Object)
	* @props granted (optional): Whether the library is connected (Boolean)
	* @props onConsent (optional): Connects (true) or disconnects (false) (Function)
	* @props show (required): Controls modal visibility (Boolean)
	* @props setShow (required): Modal visibility setter (Function)
	* @props setTemplates (required): Templates list setter (Function)
	* @props totalCount (required): Total number of available templates (Number)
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
		consent,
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
		category,
		setCategory,
		access,
		pageNumber,
		setPageNumber,
		modalTitle = __('Templates Library'),
		perPage = 9,
		accessCounts,
		templates = [],
		templatesError = '',
		retryTemplates
	} = props;

	// Mobile-only: the sidebar collapses into an overlay behind a toggle bar
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const closeSidebar = () => setSidebarOpen(false);

	const contentRef = useRef();

	// Total count matching the active category and access filters
	const getFilteredTotal = () => {
		if (!accessCounts) return totalCount;

		if ('all' !== category) {
			const catCounts = accessCounts.categories?.[category];
			if (!catCounts) return totalCount;
			return 'pro' === access ? catCounts.pro : 'free' === access ? catCounts.free : catCounts.total;
		}

		return 'pro' === access ? accessCounts.pro : 'free' === access ? accessCounts.free : accessCounts.all;
	};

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

				<div onClick={() => setShow(false)} className='modalHeaderClose' role='button' aria-label={__('Close')} tabIndex={0}>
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

				<Templates {...props} {...{ setShow, perPage }}>
					{/* A failed request while templates are already listed (Load More): the error and a
						retry of the same page go under the list, and nothing already listed goes away. */}
					{templatesError && !templatesLoading && templates.length ?
						<div className='modalBodyBottom templatesLoadError' role='alert'>
							<p>{templatesError}</p>
							{retryTemplates && <button className='templatesLoadMore' onClick={retryTemplates}>{__('Try again')}</button>}
						</div> :
					'favorites' !== type && (templatesLoading || (perPage * pageNumber) < getFilteredTotal()) ?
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
