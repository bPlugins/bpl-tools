import { useState, cloneElement, isValidElement, Children } from 'react';
import { __ } from '@wordpress/i18n';

import './style.scss';

/**
 * Dashboard page header without a plan — logo, plugin name, version badge, nav slot, and the
 * action buttons passed in `buttons`. Free plugins use ./Free; ./index picks the buttons from the
 * plugin's plan.
 *
 * @param {object}	props
 * @param {string}	props.name				- Plugin name displayed as <h1>
 * @param {string}	props.version				- Version string, rendered as v{version}
 * @param {object}	[props.media]				- {logo?} — plugin logo image URL
 * @param {React.ReactNode} [props.buttons]			- The action buttons at the end of the header
 * @param {React.ReactNode} [props.children]		- Nav links rendered between the plugin info and action buttons
 */
const HeaderBase = (props) => {
	const { name, media, version, buttons, children } = props;
	const { logo } = media || {};
	const [isNavOpen, setIsNavOpen] = useState(false);

	// Inject 'open' class onto the nav child and close menu on link click
	const enhancedChildren = Children.map(children, child => {
		if (!isValidElement(child)) return child;
		const cls = child.props.className || '';
		if (!cls.includes('bPlDashboardNav')) return child;
		return cloneElement(child, {
			className: `${cls}${isNavOpen ? ' open' : ''}`,
			onClick: (e) => {
				child.props.onClick?.(e);
				setIsNavOpen(false);
			}
		});
	});

	return <div className='bPlDashboardHeader'>
		<div className='pluginInfo' wrap={true}>
			{logo && <img src={logo} alt={name || __('Plugin from bPlugins')} />}
			{name && <h1>{name}</h1>}
			{version && <div className='pluginVersion'>v{version}</div>}
		</div>

		<button
			className={`bplHamburger${isNavOpen ? ' open' : ''}`}
			onClick={() => setIsNavOpen(v => !v)}
			aria-label={__('Toggle navigation')}
			aria-expanded={isNavOpen}
		>
			<span />
			<span />
			<span />
		</button>

		{enhancedChildren}

		<div className='navButtons'>{buttons}</div>
	</div>
};
export default HeaderBase;