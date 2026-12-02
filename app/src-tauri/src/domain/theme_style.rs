//! Parts of a version 2 theme beyond colors and controls: design tokens, the style of
//! every named element of the interface, hooks that react to events, icons and text overrides.
//!
//! Every element of the launcher that a theme can change carries a stable name in its
//! `data-zf` attribute. A theme styles those elements with a fixed set of properties, so a
//! theme never needs code, and reacts to events with declarative actions.

use std::collections::BTreeMap;

use serde::{Deserialize, Serialize};

use crate::domain::theme::{ThemeFrame, ThemeImage};

/// Design tokens other than colors a theme may override, without the leading `--`.
pub const SIZE_TOKENS: &[&str] = &[
    "radius-sm",
    "radius",
    "radius-lg",
    "radius-xl",
    "shadow-sm",
    "shadow-md",
    "shadow-lg",
    "shadow-glow",
];

/// Names of the elements a theme can style, as written in their `data-zf` attribute.
pub const ELEMENT_NAMES: &[&str] = &[
    "window",
    "windowbar",
    "windowbar.button",
    "windowbar.close",
    "sidebar",
    "sidebar.brand",
    "sidebar.item",
    "sidebar.subitem",
    "sidebar.game",
    "main",
    "home",
    "home.video",
    "home.background",
    "home.shade",
    "home.logo",
    "home.bar",
    "home.play",
    "home.account",
    "home.options",
    "home.dock",
    "home.dock.item",
    "home.message",
    "games.page",
    "games.card",
    "addons.page",
    "addons.row",
    "settings.page",
    "settings.title",
    "settings.group",
    "settings.row",
    "button.primary",
    "button.secondary",
    "button.danger",
    "input",
    "modal.overlay",
    "modal",
    "modal.header",
    "modal.body",
    "modal.footer",
    "splash",
    "splash.progress",
    "splash.message",
    "tooltip",
];

/// States an element can be styled in.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ElementState {
    /// The pointer is over the element.
    Hover,
    /// The element is being pressed.
    Active,
    /// The element is the current one, such as the open view or the chosen game.
    Selected,
    /// The element cannot be used.
    Disabled,
    /// The element has the keyboard focus.
    Focus,
}

/// An image drawn behind an element.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BackgroundImage {
    /// Path relative to the theme folder; absolute once resolved.
    pub file: String,
    /// CSS `background-size`, such as `cover`, `contain` or `100% 100%`.
    #[serde(default)]
    pub size: Option<String>,
    /// CSS `background-position`, such as `center` or `left top`.
    #[serde(default)]
    pub position: Option<String>,
    /// CSS `background-repeat`, such as `no-repeat` or `repeat-x`.
    #[serde(default)]
    pub repeat: Option<String>,
}

/// What is drawn behind an element: a color, an image or a nine-slice frame.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct ElementBackground {
    /// CSS color or gradient.
    pub color: Option<String>,
    /// Image drawn behind the content.
    pub image: Option<BackgroundImage>,
    /// Nine-slice frame drawn around and behind the content.
    pub frame: Option<ThemeFrame>,
}

/// Look of an element in one state; every field is optional.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct ElementLook {
    /// Background color, image or frame.
    pub background: Option<ElementBackground>,
    /// Text and icon color.
    pub color: Option<String>,
    /// CSS `border`, such as `1px solid #c8a24a`.
    pub border: Option<String>,
    /// CSS `border-radius`.
    pub radius: Option<String>,
    /// CSS `padding`.
    pub padding: Option<String>,
    /// CSS `opacity`, from `0` to `1`.
    pub opacity: Option<String>,
    /// Font family, loaded by the theme or installed.
    pub font_family: Option<String>,
    /// CSS `font-size`.
    pub font_size: Option<String>,
    /// CSS `font-weight`.
    pub font_weight: Option<String>,
    /// CSS `letter-spacing`.
    pub letter_spacing: Option<String>,
    /// CSS `text-transform`.
    pub text_transform: Option<String>,
    /// CSS `box-shadow`.
    pub shadow: Option<String>,
    /// CSS `text-shadow`.
    pub text_shadow: Option<String>,
    /// CSS `filter`, such as `brightness(1.2)` or `drop-shadow(...)`.
    pub filter: Option<String>,
    /// Blur of what is behind the element, as a CSS length.
    pub backdrop_blur: Option<String>,
    /// CSS `transform`.
    pub transform: Option<String>,
    /// CSS `transition`.
    pub transition: Option<String>,
    /// CSS `animation`, using `@keyframes` from `theme.css`.
    pub animation: Option<String>,
    /// CSS `cursor` keyword.
    pub cursor: Option<String>,
    /// Image shown instead of the element's own one, for images such as logos and icons.
    pub image: Option<ThemeImage>,
    /// Hide the element.
    pub hidden: bool,
}

/// Look of an element, with optional looks for its states and named variants.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct ElementStyle {
    /// Look in the normal state.
    #[serde(flatten)]
    pub look: ElementLook,
    /// Looks merged over the normal one in each state.
    pub states: BTreeMap<ElementState, ElementLook>,
    /// Named looks turned on by hooks, merged over the normal one.
    pub variants: BTreeMap<String, ElementLook>,
}

/// Something that happens in the launcher a theme can react to.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ThemeEvent {
    /// An element is clicked; `target` names it.
    Click,
    /// The pointer enters an element; `target` names it.
    Hover,
    /// An element gets the keyboard focus; `target` names it.
    Focus,
    /// A view or settings tab opens; `value` names it, such as `home` or `settings.sdk`.
    View,
    /// The game session changes phase; `value` names it, such as `launching` or `in_world`.
    Session,
    /// The launcher finished starting.
    Boot,
    /// A Windows notification is shown.
    Notification,
    /// A new launcher version is available.
    Update,
}

/// A sound played by a hook.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SoundAction {
    /// Path relative to the theme folder; absolute once resolved.
    pub file: String,
    /// Volume from `0` to `1`, multiplied by the theme volume of the settings.
    #[serde(default = "full_volume")]
    pub volume: f64,
}

fn full_volume() -> f64 {
    1.0
}

/// An animation applied to an element by a hook.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AnimateAction {
    /// Element to animate.
    pub target: String,
    /// Name of a `@keyframes` rule of `theme.css`.
    pub animation: String,
    /// Length in milliseconds.
    #[serde(default = "default_duration")]
    pub duration: f64,
}

fn default_duration() -> f64 {
    600.0
}

/// A named variant of an element turned on or off by a hook.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct VariantAction {
    /// Element whose variant changes.
    pub target: String,
    /// Variant defined in `variants` of the element style.
    pub variant: String,
    /// Milliseconds the variant stays on; it stays until the next change when absent.
    #[serde(default)]
    pub duration: Option<f64>,
}

/// One thing a hook does; exactly one field is set.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct HookAction {
    /// Play a sound.
    pub sound: Option<SoundAction>,
    /// Stop the sounds of the theme that are playing.
    pub stop_sounds: bool,
    /// Animate an element.
    pub animate: Option<AnimateAction>,
    /// Turn on a variant of an element.
    pub variant: Option<VariantAction>,
}

/// A rule of `events.json`: when the event happens, run the actions.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HookRule {
    /// Event that runs the rule.
    pub event: ThemeEvent,
    /// Element of `click`, `hover` and `focus` events.
    #[serde(default)]
    pub target: Option<String>,
    /// View or phase of `view` and `session` events; any when absent.
    #[serde(default)]
    pub value: Option<String>,
    /// Actions run in order.
    #[serde(rename = "do")]
    pub actions: Vec<HookAction>,
}

/// A sound played in a loop while a view is open.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Ambience {
    /// Path relative to the theme folder; absolute once resolved.
    pub file: String,
    /// Volume from `0` to `1`, multiplied by the theme volume of the settings.
    #[serde(default = "full_volume")]
    pub volume: f64,
    /// Milliseconds the sound takes to fade in and out.
    #[serde(default)]
    pub fade: f64,
}

/// Contents of `events.json`.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct ThemeHooks {
    /// Rules run when their event happens.
    pub on: Vec<HookRule>,
    /// Looping sounds by view, such as `home` or `settings`.
    pub ambience: BTreeMap<String, Ambience>,
}

impl ElementLook {
    /// Every image path of the look, for validation and resolution.
    pub fn image_files_mut(&mut self) -> Vec<&mut String> {
        let mut files = Vec::new();
        if let Some(background) = self.background.as_mut() {
            if let Some(image) = background.image.as_mut() {
                files.push(&mut image.file);
            }
            if let Some(frame) = background.frame.as_mut() {
                files.push(&mut frame.file);
            }
        }
        if let Some(image) = self.image.as_mut() {
            files.push(&mut image.file);
        }
        files
    }

    /// Every CSS value of the look with the property it belongs to, for validation.
    pub fn css_values(&self) -> Vec<(&'static str, &str)> {
        let mut values: Vec<(&'static str, &str)> = [
            ("color", self.color.as_deref()),
            ("border", self.border.as_deref()),
            ("radius", self.radius.as_deref()),
            ("padding", self.padding.as_deref()),
            ("opacity", self.opacity.as_deref()),
            ("fontSize", self.font_size.as_deref()),
            ("fontWeight", self.font_weight.as_deref()),
            ("letterSpacing", self.letter_spacing.as_deref()),
            ("textTransform", self.text_transform.as_deref()),
            ("shadow", self.shadow.as_deref()),
            ("textShadow", self.text_shadow.as_deref()),
            ("filter", self.filter.as_deref()),
            ("backdropBlur", self.backdrop_blur.as_deref()),
            ("transform", self.transform.as_deref()),
            ("transition", self.transition.as_deref()),
            ("animation", self.animation.as_deref()),
            ("cursor", self.cursor.as_deref()),
        ]
        .into_iter()
        .filter_map(|(property, value)| value.map(|value| (property, value)))
        .collect();
        if let Some(background) = &self.background {
            if let Some(color) = background.color.as_deref() {
                values.push(("background.color", color));
            }
            if let Some(image) = &background.image {
                for (property, value) in [
                    ("background.image.size", image.size.as_deref()),
                    ("background.image.position", image.position.as_deref()),
                    ("background.image.repeat", image.repeat.as_deref()),
                ] {
                    if let Some(value) = value {
                        values.push((property, value));
                    }
                }
            }
        }
        values
    }
}

impl ElementStyle {
    /// Every look of the element: normal, states and variants.
    pub fn looks(&self) -> impl Iterator<Item = &ElementLook> {
        std::iter::once(&self.look)
            .chain(self.states.values())
            .chain(self.variants.values())
    }

    /// Every look of the element, to resolve their files.
    pub fn looks_mut(&mut self) -> impl Iterator<Item = &mut ElementLook> {
        std::iter::once(&mut self.look)
            .chain(self.states.values_mut())
            .chain(self.variants.values_mut())
    }
}

impl ThemeHooks {
    /// Every sound path of the hooks, for validation and resolution.
    pub fn sound_files_mut(&mut self) -> Vec<&mut String> {
        let mut files: Vec<&mut String> = self
            .on
            .iter_mut()
            .flat_map(|rule| rule.actions.iter_mut())
            .filter_map(|action| action.sound.as_mut().map(|sound| &mut sound.file))
            .collect();
        files.extend(
            self.ambience
                .values_mut()
                .map(|ambience| &mut ambience.file),
        );
        files
    }
}

/// Kinds of Windows notification a theme can give an image or a sound, as sent with
/// the `notification` event.
pub const NOTIFICATION_KINDS: &[&str] = &[
    "friend_online",
    "friend_offline",
    "whisper",
    "invite",
    "summon",
    "proposal",
    "trade",
    "trade_opened",
    "duel",
    "battleground",
    "arena",
    "ready_check",
    "ready_check_expiring",
    "auth_code",
    "auth_matrix",
];

/// Contents of `icons.json`: images that replace the launcher ones.
#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default, rename_all = "camelCase")]
pub struct ThemeIcons {
    /// Class icons by class id, such as `"1"` for warriors.
    pub classes: BTreeMap<String, String>,
    /// Character portraits by race and gender, such as `"4-1"` for night elf women.
    pub portraits: BTreeMap<String, String>,
    /// Images of the Windows notifications by kind (see [`NOTIFICATION_KINDS`]); they
    /// replace the portrait of the other player.
    pub notifications: BTreeMap<String, String>,
}

impl ThemeIcons {
    /// Every image path, for validation and resolution.
    pub fn image_files_mut(&mut self) -> impl Iterator<Item = &mut String> {
        self.classes
            .values_mut()
            .chain(self.portraits.values_mut())
            .chain(self.notifications.values_mut())
    }
}
