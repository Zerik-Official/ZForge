//! Game launch and session commands.

use std::path::Path;

use tauri::{AppHandle, Manager, Runtime, State};

use crate::domain::account::LaunchChoice;
use crate::domain::game_settings::SettingValue;
use crate::error::{AppError, AppResult};
use crate::paths::AppPaths;
use crate::services::accounts;
use crate::services::game_settings::SettingsContext;
use crate::services::launcher::{self, LaunchOptions};
use crate::services::sdk::auth::{self, SessionToken};
use crate::services::sdk::capabilities::Feature;
use crate::services::sdk::installation;
use crate::services::sdk::integrity;
use crate::services::sdk::release::ReleaseClient;
use crate::services::session::{GameSession, LaunchMode, ServerTarget, SessionSnapshot};
use crate::services::settings_schema::SchemaRegistry;
use crate::services::system;
use crate::storage::Database;
use crate::storage::app_config::AppConfigStore;

/// Current game session.
#[tauri::command]
pub async fn get_session(session: State<'_, GameSession>) -> AppResult<SessionSnapshot> {
    Ok(session.snapshot())
}

/// Send the code the login server asks for, as if it was typed in the game (SDK 2.4.1+).
///
/// The login goes on with it; a wrong code fails the login like a wrong password.
#[tauri::command]
pub async fn submit_auth_code(session: State<'_, GameSession>, code: String) -> AppResult<()> {
    session.api().submit_auth_code(code.trim()).await
}

/// Close the code dialog and cancel the login (SDK 2.4.1+).
#[tauri::command]
pub async fn cancel_auth(session: State<'_, GameSession>) -> AppResult<()> {
    session.api().cancel_auth().await
}

/// Start the game client and follow it in the background.
///
/// When a valid SDK is installed the game is started through the injector and
/// its progress is reported with `session://changed`; otherwise it is started
/// directly. Errors that happen after the command returns are recorded in the
/// session's `last_error`.
///
/// With a `choice` naming an account, the SDK logs in, selects the realm and
/// enters the world with the character; a hidden launch shows the window
/// once that finished. The choice is remembered for the game.
#[tauri::command]
#[allow(clippy::too_many_arguments)]
pub async fn launch_game<R: Runtime>(
    app: AppHandle<R>,
    database: State<'_, Database>,
    schemas: State<'_, SchemaRegistry>,
    paths: State<'_, AppPaths>,
    session: State<'_, GameSession>,
    releases: State<'_, ReleaseClient>,
    config: State<'_, AppConfigStore>,
    game_id: String,
    choice: Option<LaunchChoice>,
) -> AppResult<()> {
    let game = database
        .get_game(&game_id)?
        .ok_or_else(|| AppError::NotFound {
            entity: "game",
            id: game_id.clone(),
        })?;
    if !Path::new(&game.exe_path).is_file() {
        return Err(AppError::GameExecutableMissing(game.exe_path.clone()));
    }
    let dynamic = system::dynamic_defaults(&app);
    let settings = SettingsContext {
        database: &database,
        schemas: &schemas,
        dynamic: &dynamic,
    }
    .get(&game_id)?
    .unwrap_or_default();
    let choice = choice.unwrap_or_default();
    if let Err(error) = database.save_launch_choice(&game_id, &choice) {
        tracing::warn!(%error, "Could not remember the launch choice");
    }
    let fallback_realm = match settings.get("realm_name") {
        Some(SettingValue::Text(realm)) => realm.clone(),
        _ => String::new(),
    };
    let auto_login = accounts::auto_login(&database, &choice, &fallback_realm)?;
    let configured_realmlist = match settings.get("realm_list") {
        Some(SettingValue::Text(realmlist)) => realmlist.clone(),
        _ => String::new(),
    };
    let server = match &auto_login {
        Some(login) => ServerTarget {
            realmlist: if login.realmlist.trim().is_empty() {
                configured_realmlist
            } else {
                login.realmlist.clone()
            },
            realm: login.realm.clone(),
        },
        None => ServerTarget {
            realmlist: configured_realmlist,
            realm: fallback_realm,
        },
    };
    let mut options = LaunchOptions::from_settings(&settings);
    let sdk = installation::find_valid(&paths.tools_dir())?;
    let required: Vec<Feature> = [
        (auto_login.is_some(), Feature::Accounts),
        (choice.headless, Feature::HiddenStart),
    ]
    .into_iter()
    .filter_map(|(used, feature)| used.then_some(feature))
    .collect();
    if !required.is_empty()
        && sdk.as_ref().is_none_or(|sdk| {
            !required
                .iter()
                .all(|feature| feature.supported_by(&sdk.version))
        })
    {
        return Err(AppError::AccountRequiresSdk);
    }
    options.hidden = choice.headless;
    if let Some(sdk) = &sdk {
        let trusted = config.get()?.trusted_sdk;
        let checked =
            integrity::verify(releases.http(), &paths.tools_dir(), sdk, trusted.as_deref()).await;
        if checked.needs_confirmation() {
            return Err(AppError::SdkIntegrityMismatch);
        }
    }

    match sdk {
        Some(sdk) => {
            let token = if auth::version_requires_auth(&sdk.version) {
                Some(SessionToken::generate()?)
            } else {
                None
            };
            session.begin(&game, LaunchMode::Sdk, server)?;
            session.set_login_codes(Feature::LoginCodes.supported_by(&sdk.version));
            if let Err(error) = session
                .set_token(token.clone())
                .and_then(|()| session.set_auto_login(auto_login))
            {
                session.finish(Some(&error));
                return Err(error);
            }
            tauri::async_runtime::spawn(async move {
                let session = app.state::<GameSession>();
                let launched = tauri::async_runtime::spawn_blocking(move || {
                    launcher::launch_injected(&game, &options, &sdk, token.as_ref())
                })
                .await
                .map_err(|error| AppError::BackgroundTask(error.to_string()))
                .and_then(|result| result);
                match launched {
                    Ok(pid) => {
                        session.set_game_pid(Some(pid));
                        session.run_sdk().await;
                    }
                    Err(error) => session.finish(Some(&error)),
                }
            });
        }
        None => {
            session.begin(&game, LaunchMode::Direct, server)?;
            let child = match launcher::launch_direct(&game, &options) {
                Ok(child) => child,
                Err(error) => {
                    session.finish(Some(&error));
                    return Err(error);
                }
            };
            tauri::async_runtime::spawn(async move {
                app.state::<GameSession>().run_direct(child).await;
            });
        }
    }
    Ok(())
}
