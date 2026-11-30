//! Launcher updates published on GitHub Releases, checked during the boot.
//!
//! The updater reads `latest.json` from the latest release, verifies the installer with the
//! public key in `tauri.conf.json` and installs it in passive mode. A failed check never
//! blocks the boot. The notes of a version are read in the user's language from
//! `docs/releases/<language>/v<version>.md` at the tag of that version.

use std::sync::Mutex;

use reqwest::StatusCode;
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Runtime};
use tauri_plugin_updater::{Update, UpdaterExt};

use crate::error::{AppError, AppResult};
use crate::events;

/// Raw files of the launcher repository; the notes are read at the tag of each version.
const RAW_REPOSITORY: &str = "https://raw.githubusercontent.com/Zerik-Official/ZForge";

/// Language of the release notes kept in the repository.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum NotesLanguage {
    /// English, also the notes of the GitHub release.
    En,
    /// Spanish.
    Es,
}

impl NotesLanguage {
    fn folder(self) -> &'static str {
        match self {
            Self::En => "en",
            Self::Es => "es",
        }
    }
}

/// Address of the notes of a version in a language, or `None` when the version is not
/// made of digits and dots.
fn notes_url(version: &str, language: NotesLanguage) -> Option<String> {
    let valid = !version.is_empty()
        && version
            .chars()
            .all(|character| character.is_ascii_digit() || character == '.');
    valid.then(|| {
        format!(
            "{RAW_REPOSITORY}/v{version}/docs/releases/{}/v{version}.md",
            language.folder()
        )
    })
}

/// Release notes of a version in a language, in Markdown; `None` when the repository has
/// none for it.
///
/// # Errors
///
/// Fails when GitHub cannot be reached or answers with an error other than 404.
pub async fn localized_notes(
    http: &reqwest::Client,
    version: &str,
    language: NotesLanguage,
) -> AppResult<Option<String>> {
    let Some(url) = notes_url(version, language) else {
        return Ok(None);
    };
    let response = http.get(url).send().await?;
    if response.status() == StatusCode::NOT_FOUND {
        return Ok(None);
    }
    let notes = response.error_for_status()?.text().await?;
    Ok((!notes.trim().is_empty()).then_some(notes))
}

/// A newer launcher version found on boot.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateInfo {
    /// Version available.
    pub version: String,
    /// Version running now.
    pub current_version: String,
    /// Release notes, in Markdown.
    pub notes: Option<String>,
    /// Publication date, as written in `latest.json`.
    pub date: Option<String>,
}

/// Progress of the update download.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateProgress {
    /// Bytes downloaded so far.
    pub downloaded: u64,
    /// Size of the installer, when the server reports it.
    pub total: Option<u64>,
}

/// The update found on boot, kept until the user installs it.
#[derive(Default)]
pub struct PendingUpdate(Mutex<Option<Update>>);

impl std::fmt::Debug for PendingUpdate {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        formatter
            .debug_struct("PendingUpdate")
            .finish_non_exhaustive()
    }
}

/// Look for a newer launcher version and keep it for [`install`]. Errors are logged.
pub async fn check<R: Runtime>(app: &AppHandle<R>, pending: &PendingUpdate) -> Option<UpdateInfo> {
    let updater = match app.updater() {
        Ok(updater) => updater,
        Err(error) => {
            tracing::debug!(%error, "Launcher updater unavailable");
            return None;
        }
    };
    let update = match updater.check().await {
        Ok(update) => update?,
        Err(error) => {
            tracing::info!(%error, "Launcher update check skipped");
            return None;
        }
    };
    let info = UpdateInfo {
        version: update.version.clone(),
        current_version: update.current_version.clone(),
        notes: update.body.clone(),
        date: update.date.map(|date| date.to_string()),
    };
    tracing::info!(from = %info.current_version, to = %info.version, "Launcher update available");
    match pending.0.lock() {
        Ok(mut slot) => *slot = Some(update),
        Err(_) => tracing::warn!("Could not keep the launcher update"),
    }
    Some(info)
}

/// Download and install the update found on boot, reporting the progress, then restart.
///
/// # Errors
///
/// Fails when no update is pending or the download, the signature or the installer fail.
pub async fn install<R: Runtime>(app: &AppHandle<R>, pending: &PendingUpdate) -> AppResult<()> {
    let update = pending
        .0
        .lock()
        .map_err(|_| AppError::LockPoisoned("launcher update"))?
        .take()
        .ok_or_else(|| AppError::NotFound {
            entity: "update",
            id: String::new(),
        })?;
    let mut downloaded: u64 = 0;
    update
        .download_and_install(
            |chunk, total| {
                downloaded += chunk as u64;
                let progress = UpdateProgress { downloaded, total };
                if let Err(error) = app.emit(events::UPDATE_PROGRESS, progress) {
                    tracing::debug!(%error, "Could not emit update progress");
                }
            },
            || tracing::info!("Launcher update downloaded"),
        )
        .await
        .map_err(|error| AppError::UpdateFailed(error.to_string()))?;
    app.restart()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn builds_the_notes_address_of_a_version() {
        assert_eq!(
            notes_url("0.0.2", NotesLanguage::Es).as_deref(),
            Some(
                "https://raw.githubusercontent.com/Zerik-Official/ZForge/v0.0.2/docs/releases/es/v0.0.2.md"
            )
        );
        assert_eq!(notes_url("0.0.2/../main", NotesLanguage::En), None);
        assert_eq!(notes_url("", NotesLanguage::En), None);
    }
}
