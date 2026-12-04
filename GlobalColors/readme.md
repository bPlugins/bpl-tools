# Plugin colours (GlobalColors)

A colour palette of a plugin's own. Each plugin that turns it on gets its own palette, named after
its prefix: Advanced Post Block uses `apb`, so its variables are `--apb-color-*`, its palette is the
`color_palette` key of its `apb_options` option and its panel is "Advanced Post Block Colors". Plugins
do not share palettes.

A block saves a **reference** to a palette colour instead of the colour, so changing the palette
repaints every block that uses it.

```
"titleColor": "var(--apb-color-primary, #3b4bdb)"
```

The hex after the comma is the colour at the time it was picked. It is used when the palette is not
printed (no palette saved yet, the plugin deactivated, or a custom colour deleted).

**The variables are printed only once an administrator saves a palette.** Until then every reference
shows its fallback. That is what lets a block's default colours follow the palette without changing
any site on update (see "Default colours" below).

## The eight colours

| Role | Slug | Used for |
|---|---|---|
| Primary | `primary` | Buttons, links, active states |
| Secondary | `secondary` | Hover states, badges |
| On Primary | `on-primary` | Text on Primary and Secondary |
| Heading | `heading` | Titles and headings |
| Text | `text` | Body text, excerpts |
| Muted | `muted` | Meta text, icons, captions |
| Surface | `surface` | Chips, date badges, light panels |
| Border | `border` | Borders, lines, dividers |

Only what a content block needs: the theme owns page backgrounds. Every ready-made palette's
Secondary is a darker shade of its Primary, so On Primary text passes WCAG AA on both. **Never rename
or remove a role once released:** blocks save references to these names.

## How it fits together

| Part | Where | Job |
|---|---|---|
| `APB\GlobalColors` (PHP) | `includes/GlobalColors.php` in the plugin, in its own namespace | Stores the palette as the `color_palette` key of the plugin's options (`apb_options`), validates it, prints `:root{--apb-color-*}`, hands the palette to the editor as `window.apbGlobalColors` |
| `GlobalColors/` (this folder) | bpl-tools | Data store `apb/global-colors`, the editor sidebar panel, helpers. Every name comes from the prefix passed to `enableGlobalColors()` |
| `ColorControl` | `Components/ColorControl` | Shows **Palette** and **Custom** tabs when the plugin has opted in |
| `ColorsControl` | `Components/ColorsControl` | Text + background pairs; uses `ColorControl` for each |

Saving goes through `/wp/v2/settings`, so only administrators can change the palette. Everyone who
can edit posts can use it.

## Adding it to a plugin

1. Copy Advanced Post Block's `includes/GlobalColors.php` and rename it to the plugin: the namespace,
   `OPTION` (the plugin's options, `xyz_options`), `HANDLE` (`xyz-global-colors`), `PREFIX` (`--xyz-color-`)
   and the editor data (`window.xyzGlobalColors`). Load it:

   ```php
   require_once PLUGIN_DIR_PATH . 'includes/GlobalColors.php';
   \XYZ\GlobalColors::init();
   ```

   The free plugin and the Pro plugin each have their own copy of this file, and they are not the
   same: the free one knows the eight roles and nothing else. Copy the Pro plugin's file for a Pro
   edition; it also validates, stores and prints custom colours and saved palettes, and reads the
   licence through its filter:

   ```php
   add_filter( 'xyz_global_colors_premium', function ( $isPremium ) {
       return $isPremium || MyPlugin::isPremium();
   } );
   ```

2. Opt in from the editor entry, before `registerBlockType`, with the same prefix:

   ```js
   import { enableGlobalColors } from '../../bpl-tools/GlobalColors';

   enableGlobalColors({ prefix: 'xyz', title: __('My Plugin Colors', 'my-plugin'), icon: pluginIcon, upgradeUrl: pricingUrl });
   ```

   `title` names the sidebar and the swatch group in every colour picker; `icon` is the plugin's SVG
   icon (sized to 24px) or a dashicon name.

   A Pro edition also passes its extension. It is the only import of the `Pro/` folder, so a free
   build holds none of that code:

   ```js
   import globalColorsPro from '../../bpl-tools/GlobalColors/Pro';

   enableGlobalColors({ prefix: 'xyz', title, icon: pluginIcon, upgradeUrl: pricingUrl, extension: globalColorsPro });
   ```

3. **Audit colours that reach a script.** A chart, canvas, QR code or animation library cannot read
   `var(...)`. For each such option either keep the classic picker:

   ```jsx
   <ColorControl palette={false} ... />
   ```

   or resolve the value before handing it over:

   ```js
   import { resolveColor } from '../../bpl-tools/GlobalColors';
   const color = resolveColor(attributes.lineColor, palette, themeColors);
   ```

   `HexColorControl` never offers the palette.

## Default colours

A block's default colours follow the palette once one is saved. A colour someone picked is saved
in the block and never changes.

1. In `block.json`, empty the default: `"bg": ""`.
2. Where the CSS is built, fill an empty value with a reference whose fallback is the old default:

   ```js
   const ref = (role, color) => `var(--apb-color-${role}, ${color})`;
   isValidCSS('background', bg || ref('primary', '#146EF5'))
   ```

   Keep these in one file per plugin (Advanced Post Block: `src/utils/colors.js`) and use it in both
   the CSS and the controls.
3. Give the control the same value as `fallback` (`ColorControl`) or `fallbacks` (`ColorsControl`).
   An empty value then shows the colour it renders, and Reset empties it again:

   ```jsx
   <ColorControl value={bg} onChange={...} fallback={defaultColors.readMore.bg} />
   <ColorsControl value={readMoreColors} onChange={...} fallbacks={defaultColors.readMore} />
   ```

4. If the plugin keeps a JS copy of nested defaults (for example a `fillFilter()` merge), empty the
   same keys there.

Before a palette is saved, nothing is printed and every block renders exactly as it did before. Once an
administrator saves one, even the untouched default palette, every default colour follows it.

**Text that uses the theme's colour** (titles, excerpts, meta) keeps an empty default with no
reference in the block CSS: `color: var(--missing)` would make it inherit instead of using the
theme's styles. Instead, print low-specificity rules only when `GlobalColors::isSaved()` (APB does
this in `plugin.php` → `onInit()`), and pass `fallback="var(--apb-color-heading)"` to the control.
The block's own `#id` rule still wins when someone picks a colour.

**Colours in the stylesheet** follow the same rule: `var(--apb-color-primary, #146EF5)` with today's
colour after the comma (APB keeps them in `scss/_variables.scss`). For a tint, use
`color-mix(in srgb, var(--apb-color-primary, #146EF5) 30%, transparent)`.

**Presets that set colours** (for example a sub-layout switch) save references with today's colour as
the fallback, never a bare hex.

**Light text on a dark image overlay** cannot use a role: any role may be dark in someone's palette.
Save white for plain text and a tint for the rest, a small share of Primary mixed into white:
`color-mix(in srgb, var(--apb-color-primary, #146EF5) 25%, #fff)`. Keep the share at 25% or less: on a
70% black overlay over a white image, even a black Primary then stays above 4.5:1. `resolveColor()` and
the colour controls understand a tint. Write the colour it is mixed into first (`color: #fff;`) for
browsers from before 2023, which drop `color-mix()` (APB: `paletteTint()`, `colorCSS()` and
`defaultColors.overlay` in `src/utils/colors.js`).

**Old saved objects:** a nested option saved before a colour key existed has no value at all
(`undefined`). If the old code printed nothing for it, keep printing nothing; only `''` gets the
palette default. Leave pure white backgrounds and the dark image overlays themselves as they are.

**Checking a plugin:** with no palette saved, compare the computed colours of every layout against the
last released build; they must be identical. Then save a palette with unusual colours and list every
colour on the page that is not a palette colour.

## Rules

- **Never change an existing default to a hard-coded colour or a bare reference.** A block whose colour
  was never changed has nothing saved and reads the default from `block.json`. Empty it and add the
  fallback as above, so the old colour stays until a palette is saved.
- **Never register a `default` for the option.** `get_option()` would return it on a site that never
  saved, and `update_option()` skips a value equal to the current one, so saving the untouched default
  palette would store nothing.
- **The palette lives inside the plugin's options**, so uninstall removes it with them and it loads
  without an extra query. `/wp/v2/settings` shows the whole option, but `restUpdate()` takes every write
  and stores only the palette: the plugin's other options cannot be changed there. PHP passes
  `option` and `optionKey` to the editor; without `optionKey` the store saves the option as the palette.
- **Keep `ROLES` in `config.js` and the PHP class's `ROLES` in sync.**
- **Use the same prefix in PHP and JS.** The editor reads `window.{prefix}GlobalColors`; with a
  mismatch the plugin quietly keeps the classic picker.
- Each plugin bundles its own copy of bpl-tools, so opting in affects only that plugin's controls,
  and each plugin has its own data store, sidebar and palette. A reference to another plugin's
  palette is treated as a plain colour.

## Ready-made palettes

Indigo (the default), Forest, Clay, Ocean, Rose, Slate, Crimson, Arctic, Lavender, Dawn, Teal, Olive,
Mocha, Midnight, Plum, Saffron and Mono, in `PRESETS` in `Pro/presets.js` (Pro only). Several are based on popular open
palettes (Nord, Catppuccin Latte, Rosé Pine Dawn, Tailwind CSS); the source is noted next to each.
Every one passes WCAG AA (4.5:1) for On Primary on Primary and Secondary, Primary on white, and Text and
Muted on white and on Surface. Check a new palette against those pairs before adding it.

## Free and Pro

| | Free | Pro |
|---|---|---|
| The eight roles, Palette tab, theme swatches that stay linked | Yes | Yes |
| Ready-made palettes (17) | | Yes |
| My palettes: save the current colours under a name (up to 20) | | Yes |
| Custom colours | | Yes |

The Pro features are not in a free plugin at all, in either language. WordPress.org does not allow
a feature that ships in the free plugin and waits for a licence (Plugin Directory guideline 5), so:

- **JavaScript:** everything Pro is in `Pro/` (the panel sections, the ready-made palettes, the slug
  helpers, their styles). The rest of this folder reaches it only through the `extension` a Pro
  plugin passes to `enableGlobalColors()`: `Sections` (the panel sections), `colors` (extra colours
  next to the roles) and `toSaved` (extra fields saved with the palette). Never import `Pro/` from a
  shared file or from a free plugin.
- **PHP:** the free plugin's `GlobalColors.php` validates, stores and prints the role colours only.
  The Pro plugin's own copy adds custom colours and saved palettes.
- The free panel shows one line saying those features are part of the Pro plugin, with a link.

In the Pro plugin, a site without an active licence sees the Pro sections read-only, and the saved
custom colours and palettes are kept as they are, so a lapsed licence never removes a colour that
blocks use. The free plugin leaves whatever the Pro plugin stored under the palette untouched, so
switching to the free plugin and back loses nothing; it just does not read it.

Saved palettes are stored in the same option (`palettes`: slug, name and a colour for every role) and
are never printed: only the colours in use become variables. Keep `MAX_PALETTES` in `Pro/presets.js`
and the Pro plugin's PHP class in sync.

## Not built yet

Dark mode, a palette editor on the plugin dashboard, gradient and typography presets, and a way to
remove a saved palette from the panel (for now: `wp eval 'APB\GlobalColors::delete();'`, or send `{"apb_options":{"color_palette":null}}` to `/wp/v2/settings`).
