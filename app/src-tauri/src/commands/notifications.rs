//! Windows notification commands.

use tauri::State;

use crate::error::AppResult;
use crate::paths::AppPaths;
use crate::services::notifications::strings::NotificationStrings;
use crate::services::notifications::{NotificationService, NotificationTheme};

/// Use these translated texts for notifications (sent on startup and when the language changes).
#[tauri::command]
pub async fn set_notification_strings(
    notifications: State<'_, NotificationService>,
    strings: NotificationStrings,
) -> AppResult<()> {
    notifications.set_strings(strings);
    Ok(())
}

/// Use the notification images and sounds of the active theme (sent when the theme
/// changes). Images outside the themes folder are ignored.
#[tauri::command]
pub async fn set_notification_theme(
    notifications: State<'_, NotificationService>,
    paths: State<'_, AppPaths>,
    theme: NotificationTheme,
) -> AppResult<()> {
    let themes_dir = paths.themes_dir();
    let themes_dir = themes_dir.canonicalize().unwrap_or(themes_dir);
    notifications.set_theme(theme, &themes_dir);
    Ok(())
}
