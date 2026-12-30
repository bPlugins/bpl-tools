/**
 *
 * bpl-tools is compiled into every plugin's bundles, so its __() calls carry no
 * text domain of their own. Without one they are looked up in WordPress core's
 * domain at runtime, where the plugin's translations never apply. This adds the
 * plugin's domain, or swaps a placeholder one, in files of bpl-tools only.
 * A plugin's own src/ is left alone, it names its domain explicitly.
 *
 * A file counts as bpl-tools when it sits inside this file's own library folder
 * (symlinks resolved), when a folder on its path is named bpl-tools or
 * bpl-tools-pro, or when its nearest package.json has one of those names. So a
 * renamed copy, such as an unzipped download, still gets the domain.
 *
 * Usage, in the plugin's babel.config.js (listed before makepot):
 *   ['../bpl-tools/i18n/babel-plugin-text-domain', { domain: 'my-plugin' }]
 */
const fs = require('fs');
const path = require('path');

// Argument position of the domain for each gettext function
const DOMAIN_POSITION = { __: 1, _x: 2, _n: 3, _nx: 4 };

// Domains used in bpl-tools examples, never meant to ship
const PLACEHOLDERS = ['text-domain', 'textdomain', 'my-plugin'];

const LIBRARY_NAMES = ['bpl-tools', 'bpl-tools-pro'];

const realpath = file => {
	try {
		return fs.realpathSync(file);
	} catch {
		return path.resolve(file);
	}
};

const isInside = (file, dir) => file === dir || file.startsWith(dir + path.sep);

// The library this plugin file belongs to, wherever it was copied or linked
const LIBRARY_ROOT = realpath(path.join(__dirname, '..'));

// Per-run caches: a build transforms thousands of files from few folders
const fileCache = new Map();
const packageCache = new Map();
const warned = new Set();

// Name in the nearest package.json above dir, or '' when there is none
const packageName = dir => {
	if (packageCache.has(dir)) {
		return packageCache.get(dir);
	}

	let name = '';
	const file = path.join(dir, 'package.json');
	if (fs.existsSync(file)) {
		try {
			name = JSON.parse(fs.readFileSync(file, 'utf8')).name || '';
		} catch {
			name = '';
		}
	} else {
		const parent = path.dirname(dir);
		name = parent === dir ? '' : packageName(parent);
	}

	packageCache.set(dir, name);
	return name;
};

const isLibraryFile = filename => {
	if (fileCache.has(filename)) {
		return fileCache.get(filename);
	}

	const real = realpath(filename);
	const segments = [...path.resolve(filename).split(path.sep), ...real.split(path.sep)];
	const result = isInside(real, LIBRARY_ROOT) || segments.some(segment => LIBRARY_NAMES.includes(segment)) || LIBRARY_NAMES.includes(packageName(path.dirname(real)));

	fileCache.set(filename, result);
	return result;
};

module.exports = ({ types: t }) => ({
	name: 'bpl-text-domain',
	visitor: {
		CallExpression(nodePath, state) {
			const { domain } = state.opts;
			const filename = state.filename || '';

			if (!domain || !filename || filename.split(path.sep).includes('node_modules')) {
				return;
			}

			const { callee, arguments: args } = nodePath.node;
			const name = 'MemberExpression' === callee.type ? callee.property.name : callee.name;
			const position = DOMAIN_POSITION[name];

			if (undefined === position) {
				return;
			}

			if (!isLibraryFile(filename)) {
				// Shared code from another folder ships these texts with no domain: say so once per file
				const cwd = realpath(state.cwd || process.cwd());
				if (args.length === position && !isInside(realpath(filename), cwd) && !warned.has(filename)) {
					warned.add(filename);
					// eslint-disable-next-line no-console
					console.warn(`[bpl-text-domain] ${filename} is outside the plugin and not part of bpl-tools: its ${name}() calls get no text domain.`);
				}
				return;
			}

			if (args.length === position) {
				args.push(t.stringLiteral(domain));
			} else if (t.isStringLiteral(args[position]) && PLACEHOLDERS.includes(args[position].value)) {
				args[position] = t.stringLiteral(domain);
			}
		}
	}
});
