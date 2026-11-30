# Architecture

ZForge is a Tauri 2 application. A Rust host owns every operation (files, processes, the SDK, the network) and a React interface running in WebView2 draws the result. The two talk through typed IPC commands and events; the interface never touches the disk or the game directly.

```mermaid
flowchart LR
    UI["React interface<br/>(WebView2)"] -- "invoke(command)" --> Host["Rust host<br/>(Tauri 2)"]
    Host -- "events" --> UI
    Host -- "WowInjector.exe" --> Game["WoW 3.3.5a<br/>+ WoWControlSDK"]
    Host -- "JSON-RPC over named pipes" --> Game
    Game -- "event stream" --> Host
    Host -- "IPC" --> Discord
    Host -- "HTTPS" --> Net["GitHub Releases<br/>assets CDN"]
```

## Stack

| Layer | Technology |
| --- | --- |
| Interface | React 19, TypeScript, Vite, Tailwind CSS 4, Zustand, Bun |
| Host | Rust, Tauri 2, Tokio, rusqlite (SQLite), reqwest, serde, tracing |
| Windows | `windows` crate (toasts, Credential Manager, foreground window), `mslnk` (shortcuts), `cpal` (audio devices) |
| Plugins | dialog, opener, log, updater, autostart, single-instance |
| Game | WoWControlSDK (C++ DLL and injector), `discord-rich-presence`, `wow-blp` |

## Host

`app/src-tauri/src` is split by responsibility:

| Module | Role |
| --- | --- |
| `commands/` | Thin IPC layer: each `#[tauri::command]` checks its input and calls a service |
| `services/` | The work: games, settings and `Config.wtf`, accounts, addons and their check, the SDK (installer, integrity, RPC, events, capabilities), the game session, Rich Presence, notifications, themes, resources, the updater, the tray and startup |
| `domain/` | Serializable models shared with the interface (games, accounts, preferences, addons…) |
| `storage/` | SQLite with migrations and `config.json` written atomically |
| `error.rs` | `AppError`, sent to the interface as `{ code, message, details }`; the interface translates the code |

Logs are written in English with `tracing`. The host never builds user-facing text: the interface sends the translated templates for Rich Presence, notifications and the tray menu, and the host only fills their placeholders.

## Interface

`app/src` holds the React interface: `features/` per view (Home, games, addons, settings, updates), `components/` for shared pieces (layout, sidebar, boot screens, controls), `services/api` with one typed client per domain over `invoke`, `store/` with Zustand stores, and `locales/` with the English and Spanish texts.

## Game session

```mermaid
stateDiagram-v2
    [*] --> Launching
    Launching --> Login
    Login --> RealmList
    RealmList --> CharacterSelect
    Login --> CharacterSelect
    CharacterSelect --> CharacterCreate
    CharacterCreate --> CharacterSelect
    CharacterSelect --> Loading
    Loading --> InWorld
    InWorld --> Loading
    InWorld --> CharacterSelect
    Loading --> [*]: game closed
    InWorld --> [*]: game closed
```

With a valid SDK, **Play** starts the game through `WowInjector.exe`, which injects the DLL before the game runs, with a random session token. The host then:

1. connects to the SDK event pipe and follows `client.screenChanged`, the realm list and the loading events;
2. runs the automatic login, when the launch choice has an account;
3. while in the world, reads the character, location, status and group with `player`, `world`, `unit` and `group` methods every few seconds and right after zone events;
4. publishes every change as a `SessionSnapshot` to the interface, Rich Presence and the window behavior.

Without the SDK the game is started directly and only its process is followed.

## Boot sequence

The splash screen runs `run_boot` once per launcher run:

1. download the missing [resources](#resources);
2. check the SDK, repair it or update it when auto-update is on;
3. look for a launcher update;
4. reconcile every game's settings with its `Config.wtf` and collect the conflicts;
5. check the installed addons, when the check is on.

Each step is reported with a translation key and a percentage (`boot://progress`).

## Resources

Heavy and third-party media is not in the repository. The launcher downloads it on boot from the assets CDN into `resources/`: background videos, race portraits, class icons, server core logos and the loading screen used by the Rich Presence preview. Saved games refer to these files as `resource:videos/<name>.mp4`, resolved by the interface through Tauri's asset protocol.

Rich Presence sends loading screens and server logos to Discord as CDN addresses, because Discord fetches the images itself.

## Storage

| Store | Content |
| --- | --- |
| `zforge.db` (SQLite) | Games, their settings, custom servers and realms, accounts, characters and launch choices. Migrations run on start through `PRAGMA user_version` |
| `config.json` | Preferences, patched field by field and written atomically |
| Windows Credential Manager | Account passwords |
| `tools/` | SDK installations and the release manifests used to verify them |
