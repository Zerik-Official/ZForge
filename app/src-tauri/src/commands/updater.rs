//! Launcher update commands.

use tauri::{AppHandle, Runtime, State};

use crate::error::AppResult;
use crate::services::sdk::release::ReleaseClient;
use crate::services::updater::{self, NotesLanguage, PendingUpdate};

/// Release notes of a launcher version in the user's language, in Markdown; `None` when
/// the repository has none for that version and language.
#[tauri::command]
pub async fn get_update_notes(
    releases: State<'_, ReleaseClient>,
    version: String,
    language: NotesLanguage,
) -> AppResult<Option<String>> {
    updater::localized_notes(releases.http(), &version, language).await
}

/// Install the update found on boot and restart the launcher; progress arrives as
/// `update://progress`.
#[tauri::command]
pub async fn install_update<R: Runtime>(
    app: AppHandle<R>,
    pending: State<'_, PendingUpdate>,
) -> AppResult<()> {
    updater::install(&app, &pending).await
}
