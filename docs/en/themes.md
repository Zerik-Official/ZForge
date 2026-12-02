# Launcher themes

A theme changes how ZForge looks and sounds. It can recolor the launcher and load fonts, put textures on any part of the interface (buttons, dialogs, the sidebar, the Play button…), replace icons and portraits, change texts, and play sounds when something happens: a click, a view that opens, a notification that arrives. Every part is optional, so a theme can be as small as a few colors.

The launcher ships no game assets. A theme brings its own images, fonts and sounds; images can be the game's own `.blp` textures.

The [theme editor](https://zerik-official.github.io/ZForge/theme-editor) on the website builds themes without writing JSON: pick any part of a preview of the launcher, change its look, add images, sounds and hooks, and export a zip ready to import. It also opens existing theme zips.

## Installing

- **Import**: Settings → Appearance → *Import .zip*. The zip must contain `theme.json` at its root or inside a single top folder. A theme with the same `id` is replaced.
- **Copy**: open *Themes folder* (`%APPDATA%\com.zforge.launcher\themes`) and copy the theme folder there. The folder name must match the `id`.

Pick the theme with *Use*. Invalid themes are listed with the reason and cannot be used; if the active theme breaks, the launcher falls back to the default one. The volume of the theme sounds is set in Settings → Appearance → *Theme sounds*; at 0 nothing plays.

## Folder

A version 2 theme splits its parts into files next to `theme.json`. Every file except `theme.json` is optional:

```text
themes/
└── my-theme/
    ├── theme.json      name, version and the other details of the theme
    ├── tokens.json     colors, sizes and fonts
    ├── elements.json   look of each part of the interface
    ├── events.json     sounds and animations when something happens
    ├── icons.json      class icons, portraits and notification images
    ├── texts.json      texts that replace the launcher ones
    ├── controls.json   images of checkboxes, sliders, dropdowns and tabs
    ├── layouts.json    layouts of the game settings categories
    ├── boot.json       model and textures of the boot monolith
    ├── theme.css       extra CSS for the named elements
    ├── icon.png
    ├── images/  sounds/  fonts/  previews/
```

Every file is referenced by a path relative to the theme folder. Paths cannot leave the folder. Images: `png`, `jpg`, `jpeg`, `webp`, `gif` and `blp`. Sounds: `ogg`, `mp3` and `wav`. Fonts: `ttf`, `otf`, `woff`, `woff2`. Models: `glb`. A zip is limited to 64 MiB and 2000 files, each JSON file to 512 KiB and `theme.css` to 256 KiB.

BLP images (the game texture format) are converted to PNG the first time the theme is loaded and kept in the theme's `.cache` folder; they are converted again when the BLP file changes. Only the first mipmap is used.

An `icon.*` file in the theme folder (any of the image formats above) is shown next to the theme in the list, unless `icon` points to another file.

Version 1 themes, with everything in `theme.json`, still work. A version 2 theme may also write any part inside `theme.json` under the names below; a separate file replaces that part (`events.json`, `controls.json`, `boot.json`) or adds to it (the others).

## theme.json

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `schemaVersion` | integer | Yes | `2`; `1` for themes without the parts below |
| `id` | string | Yes | Lowercase letters, digits, `-` and `_`, up to 64 characters. `dark` is reserved |
| `name` | string | Yes | Name shown in the list |
| `author`, `version`, `description` | string | No | Shown in the list and in the theme details |
| `requires` | string | No | Launcher versions the theme supports, see below. Any version when absent |
| `icon` | string | No | Icon shown in the list; defaults to the `icon.*` file of the folder |
| `previews` | array | No | Screenshots shown in the theme details, in order |
| `colors`, `tokens`, `fonts`, `typography` | | No | Or `tokens.json`, see [Tokens](#tokens) |
| `elements` | object | No | Or `elements.json`, see [Elements](#elements) |
| `events` | object | No | Or `events.json`, see [Events and sounds](#events-and-sounds) |
| `icons` | object | No | Or `icons.json`, see [Icons](#icons) |
| `texts` | object | No | Or `texts.json`, see [Texts](#texts) |
| `controls` | object | No | Or `controls.json`, see [Controls](#controls) |
| `layouts` | object | No | Or `layouts.json`, see [Layouts](#layouts) |
| `boot` | object | No | Or `boot.json`, see [Boot animation](#boot-animation) |

### Launcher version

`requires` is one requirement in [semver](https://docs.rs/semver/latest/semver/struct.VersionReq.html) syntax, so a minimum and a maximum fit in one key. Separate several comparators with commas:

| `requires` | Meaning |
| --- | --- |
| `>=0.2.0` | ZForge 0.2.0 or newer |
| `<=1.0.0` | Up to ZForge 1.0.0 |
| `>=0.2.0, <=1.0.0` | From 0.2.0 to 1.0.0, both included |
| `^0.2` | Any 0.2.x version |

A theme whose requirement the running launcher does not meet is listed as not supported and cannot be used. An invalid requirement makes the theme invalid.

## Tokens

`tokens.json` holds the colors, sizes and fonts the whole launcher uses:

```json
{
  "colors": { "primary": "#c8a24a", "bg": "#0b0806" },
  "sizes": { "radius": "6px", "shadow-lg": "0 18px 50px rgba(0, 0, 0, 0.6)" },
  "fonts": [{ "family": "Friz", "file": "fonts/friz.ttf" }],
  "typography": { "body": "Friz", "heading": "Friz" }
}
```

In `theme.json` the same parts are `colors`, `tokens` (the sizes), `fonts` and `typography`.

- **Colors**: keys are the launcher tokens without `--`: `bg`, `bg-soft`, `bg-card`, `bg-elevated`, `bg-hover`, `bg-input`, `border`, `border-soft`, `border-strong`, `primary`, `primary-hover`, `primary-active`, `on-primary` (text and icons drawn on `primary`), `primary-dim`, `primary-soft`, `primary-glow`, `accent`, `accent-dim`, `accent-glow`, `success`, `warning`, `danger`, `info`, `text`, `text-soft`, `muted`, `muted-2`, `muted-3`, `scroll-track`, `scroll-thumb`, `scroll-thumb-hover`. Values are CSS colors such as `#c8a24a` or `rgba(200, 162, 74, 0.25)`.
- **Sizes**: `radius-sm`, `radius`, `radius-lg`, `radius-xl` (corner radius) and `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-glow` (CSS `box-shadow`).
- **Fonts**: `family` is the name `typography` and the elements use; `body` is the family of text and `heading` the family of titles and labels.

Values never accept `url(...)`.

## Images

An **image** is drawn stretched to its box:

```json
{ "file": "img/check.png", "width": 22, "height": 22 }
```

A **frame** is a nine-slice image: the corners keep their size and the edges and center stretch. `slice` is in image pixels and `border` in screen pixels, both as top, right, bottom, left. `border` defaults to `slice`, and `fill: false` leaves the center empty.

```json
{ "file": "img/panel.png", "slice": [16, 16, 16, 16], "border": [12, 12, 12, 12], "fill": true }
```

## Elements

Every part of the interface a theme can change has a name. `elements.json` gives each name its look:

```json
{
  "home.play": {
    "background": { "frame": { "file": "images/button.blp", "slice": [14, 18, 14, 18] } },
    "color": "#f3dc9a",
    "textTransform": "uppercase",
    "states": {
      "hover": { "background": { "frame": { "file": "images/button-hover.blp", "slice": [14, 18, 14, 18] } } },
      "active": { "transform": "translateY(1px)" }
    },
    "variants": { "glow": { "shadow": "0 0 36px #f3dc9a" } }
  },
  "modal": { "background": { "frame": { "file": "images/panel.png", "slice": [24, 24, 24, 24], "border": [12, 12, 12, 12] } } },
  "sidebar": { "background": { "image": { "file": "images/leather.png", "size": "256px 256px", "repeat": "repeat" } } }
}
```

### Names

| Name | Part of the interface |
| --- | --- |
| `window` | The whole launcher window |
| `windowbar` | Strip with the minimize and close buttons |
| `windowbar.button` | Minimize button |
| `windowbar.close` | Close button |
| `sidebar` | Side navigation |
| `sidebar.brand` | Logo and name at the top of the sidebar |
| `sidebar.item` | Home, Games, Addons and Settings entries; `selected` is the open view |
| `sidebar.subitem` | Settings tabs under Settings; `selected` is the open tab |
| `sidebar.game` | Game status at the bottom of the sidebar |
| `main` | Area to the right of the sidebar |
| `home` | Home view |
| `home.video` | Background video of the game |
| `home.background` | Layer over the video, empty by default: give it an image to replace the video |
| `home.shade` | Gradient that darkens the edges of the home view |
| `home.logo` | Game logo; `image` replaces it |
| `home.message` | Login error shown above the bar |
| `home.bar` | Bottom bar with the account, Play, options and dock |
| `home.account` | Account, realm and character picker |
| `home.play` | Play button |
| `home.options` | Game settings button |
| `home.dock` | Game dock |
| `home.dock.item` | Game of the dock; `selected` is the chosen game |
| `games.page` | Games view |
| `games.card` | Card of a game |
| `addons.page` | Addons view |
| `addons.row` | Row of an addon |
| `settings.page` | Page of a settings tab |
| `settings.title` | Title of a settings page |
| `settings.group` | Box that groups settings rows |
| `settings.row` | Row of a setting |
| `button.primary` | Main buttons of dialogs and pages |
| `button.secondary` | Secondary buttons, such as Cancel |
| `button.danger` | Confirm buttons of destructive actions |
| `input` | Text fields |
| `modal.overlay` | Dark layer behind a dialog |
| `modal` | Dialog box |
| `modal.header` | Title bar of a dialog |
| `modal.body` | Content of a dialog |
| `modal.footer` | Buttons of a dialog |
| `splash` | Boot screen |
| `splash.progress` | Fill of the boot progress bar |
| `splash.message` | Step shown during the boot |
| `tooltip` | Tooltips |

### Properties

| Property | Value |
| --- | --- |
| `background` | `color` (a CSS color or gradient), `image` (`file`, and optionally `size`, `position`, `repeat` as in CSS) or `frame` (a nine-slice [frame](#images)), to put a texture on the element |
| `color` | Color of text and icons |
| `border`, `radius`, `padding` | CSS `border`, `border-radius` and `padding` |
| `opacity` | From `0` to `1` |
| `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing`, `textTransform` | Text; `fontFamily` is a family loaded by the theme or installed |
| `shadow`, `textShadow` | CSS `box-shadow` and `text-shadow` |
| `filter` | CSS `filter`, such as `brightness(1.15)` |
| `backdropBlur` | Blur of what is behind the element, as a length such as `12px` |
| `transform`, `transition` | CSS `transform` and `transition` |
| `animation` | CSS `animation` using a `@keyframes` of [`theme.css`](#themecss) |
| `cursor` | A CSS cursor keyword |
| `image` | An [image](#images) shown instead of the element's own one, for images such as `home.logo` |
| `hidden` | `true` hides the element |

Values are checked: they cannot use `url(...)`, escapes, `;`, `{` or `}`, so a theme cannot reach anything outside its own files.

- **States**: `states` sets the look for `hover` (pointer over the element), `active` (being pressed), `selected` (the current view, tab or game), `disabled` and `focus` (keyboard focus). A state only lists what changes.
- **Variants**: `variants` names extra looks that [events](#events-and-sounds) turn on, for example a glow after clicking Play.

## Icons

`icons.json` replaces the launcher's images of characters and notifications:

```json
{
  "classes": { "1": "icons/warrior.blp", "8": "icons/mage.png" },
  "portraits": { "4-1": "icons/nightelf-female.png" },
  "notifications": { "whisper": "images/whisper.png", "ready_check": "images/ready-check.png" }
}
```

- `classes`: class icons by class id (1 warrior, 2 paladin, 3 hunter, 4 rogue, 5 priest, 6 death knight, 7 shaman, 8 mage, 9 warlock, 11 druid).
- `portraits`: character portraits by race id and gender (`0` male, `1` female), as `race-gender`.
- `notifications`: the image of each kind of [Windows notification](notifications.md), instead of the portrait of the other player. Kinds are listed in [Events and sounds](#events-and-sounds).

They show everywhere the launcher draws characters, and in the Windows notifications.

## Texts

`texts.json` replaces texts of the launcher by language (`en`, `es`) and translation key:

```json
{ "en": { "common.play": "Enter the realm" }, "es": { "common.play": "Entrar al reino" } }
```

Keys are those of the launcher translation files, `app/src/locales/en.json` and `es.json`, written with dots. A text is at most 500 characters.

## Events and sounds

`events.json` plays sounds, animations and variants when something happens, and loops an ambience sound in a view:

```json
{
  "on": [
    { "event": "click", "target": "home.play", "do": [
      { "sound": { "file": "sounds/click.ogg", "volume": 0.8 } },
      { "variant": { "target": "home.play", "variant": "glow", "duration": 1200 } }
    ] },
    { "event": "hover", "target": "sidebar.item", "do": [{ "sound": { "file": "sounds/hover.ogg", "volume": 0.3 } }] },
    { "event": "view", "value": "settings", "do": [{ "animate": { "target": "settings.title", "animation": "rise", "duration": 450 } }] },
    { "event": "notification", "value": "whisper", "do": [{ "sound": { "file": "sounds/whisper.ogg" } }] }
  ],
  "ambience": { "settings": { "file": "sounds/forge.ogg", "volume": 0.35, "fade": 800 } }
}
```

| Event | When | `target` or `value` |
| --- | --- | --- |
| `click` | An element is clicked | `target`: the [element](#names). Containers count too: a click in a button of the sidebar also runs the rules of `sidebar` |
| `hover` | The pointer enters an element | `target`: the element |
| `focus` | An element gets the keyboard focus | `target`: the element |
| `view` | A view or settings tab opens | `value`: `home`, `games`, `addons`, `settings`, or a tab such as `settings.appearance`. `settings` matches every tab |
| `session` | The game changes phase | `value`: `launching`, `login`, `realm_list`, `character_select`, `character_create`, `loading`, `in_world`, `running` (started without the SDK) or `idle` (closed) |
| `boot` | The launcher finished starting | |
| `notification` | A Windows notification is shown | `value`: `friend_online`, `friend_offline`, `whisper`, `invite`, `summon`, `proposal`, `trade`, `trade_opened`, `duel`, `battleground`, `arena`, `ready_check`, `ready_check_expiring`, `auth_code` or `auth_matrix` |
| `update` | A new launcher version is available | |

Without `value`, a `view`, `session` or `notification` rule runs for every value.

Each entry of `do` is one action:

| Action | Fields |
| --- | --- |
| `sound` | `file`, and `volume` from `0` to `1` (default `1`), multiplied by the theme volume of the settings |
| `stopSounds` | `true` stops the theme sounds that are playing |
| `animate` | `target` element, `animation` (a `@keyframes` of `theme.css`) and `duration` in milliseconds (default 600) |
| `variant` | `target` element, `variant` name from its `variants`, and `duration` in milliseconds; without `duration` it stays on until another variant replaces it |

`ambience` loops a sound while a view is open, by view name as in `view` events; `settings` plays in every settings tab unless a tab has its own. `fade` is the time in milliseconds the sound takes to fade in and out.

When a theme plays a sound for a kind of notification, that notification is shown without the Windows sound; a `notification` rule without `value` silences them all.

## theme.css

For what the JSON files cannot express, `theme.css` adds CSS, with limits:

- Rules must target named elements: every selector starts with `[data-zf`, such as `[data-zf="home.play"]:hover span`. Variants are `[data-zf-variant~="glow"]` and the selected state `[data-selected="true"]`.
- `:root` may only set custom properties (`--name: value`).
- `@keyframes`, `@font-face` and `@media` are allowed; any other at-rule is refused.
- `url(...)` must point to a file of the theme, by relative path.
- Escapes (`\`), `expression`, `javascript:`, `behavior` and HTML are refused.

A stylesheet that breaks a rule makes the theme invalid, with the reason in the list.

```css
@keyframes rise {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

[data-zf="home.play"] { animation: pulse 1.8s ease-in-out infinite alternate; }
```

## Controls

| Control | Fields |
| --- | --- |
| `checkbox` | `box` and `check` images; optional `hover` (box under the pointer) and `checkDisabled` |
| `slider` | `track` frame and `thumb` image |
| `select` | `frame` frame for the dropdown and its list; optional `arrow` image |
| `tab` | `active` and `inactive` frames for the settings category tabs |
| `panel` | Frame drawn around layout sections |

They apply everywhere the launcher uses those controls.

## Layouts

A layout replaces how one category of the game settings window is drawn. Keys are category ids from the settings schema: `launch`, `server`, `graphics`, `effects`, `sound`. Categories without a layout keep the default look.

```json
"layouts": {
  "graphics": {
    "width": 640,
    "height": 300,
    "sections": [
      {
        "title": "settings.categories.graphics",
        "x": 0, "y": 0, "width": 640, "height": 176,
        "framed": true,
        "controls": [
          { "setting": "resolution", "x": 16, "y": 36, "width": 295 }
        ]
      }
    ]
  }
}
```

- The canvas is `width` × `height` layout pixels and is scaled to fit the window.
- Sections are placed on the canvas; controls are placed inside their section.
- `title` is a launcher translation key, such as `settings.categories.graphics`, or literal text.
- `framed` (default `true`) draws the `panel` frame, or a plain box without one.
- `setting` is a key of the settings schema (for example `resolution`, `refresh_rate`, `windowed`, `farclip`); unknown keys are skipped.

## Boot animation

The **3D monolith** boot screen (Settings → Appearance → Boot screen) shows a floating rune monolith drawn with WebGL in the theme's `primary` color, with rocks orbiting it, embers and a canyon in the fog. A theme can replace its model and the textures of its front face; the launcher monolith is used for anything left out. The standard boot screen, the rune ring, is drawn in the theme's colors and has no model.

```json
"boot": {
  "model": "boot/monolith.glb",
  "albedo": "boot/stone.png",
  "mask": "boot/energy.png"
}
```

- `model` is a binary glTF (`.glb`) with plain triangle meshes: positions, normals and indices. The first mesh is the monolith and needs texture coordinates; the next meshes are the rocks that float around it. Materials, skins and animations are ignored. The monolith is about 2 units wide and 2.5 tall, centered on the origin, with its front facing +Z; the texture is mapped flat on the front face (u across the width, v down the height).
- `albedo` is the color texture of the monolith.
- `mask` is the energy texture: red marks the rune channels, green the cracks that glow, and blue the order in which the runes light up as the boot advances (black first, white last).
- Power of two sizes (for example 512 × 1024) let the launcher soften the glow with mipmaps.

The launcher's own monolith and its textures are generated by `app/scripts/boot/generate_monolith.py`, a starting point for a new one. With a theme active the 3D boot screen runs at medium quality; the quality setting in Appearance applies to the built-in look.

## Examples

- [`themes/forge`](../themes/forge/theme.json) uses every part of a version 2 theme: bronze button textures, stone frames on dialogs and settings groups, a leather sidebar, sounds for clicks, hovers, whispers and ready checks, a forge ambience in the settings, notification images, a text override and `theme.css` animations. Its images and sounds are generated by `app/scripts/themes/generate_forge_example.py`.
- [`themes/example`](../themes/example/theme.json) is a version 1 theme that recolors the launcher in gold and lays out the *Graphics* and *Effects* categories in panels.

Both can be zipped and imported as they are.
