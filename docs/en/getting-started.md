# Getting started

## Requirements

- Windows 10 or 11 with the WebView2 runtime (included in Windows 11 and in up-to-date Windows 10).
- A World of Warcraft client: 3.3.5a (Wrath of the Lich King), 2.4.3 (The Burning Crusade) or 1.12 (Classic).
- For automatic login, Rich Presence details and notifications: a 3.3.5a client. Those features use WoWControlSDK, which the launcher downloads for you.

## Install

1. Download the installer `ZForge_<version>_x64-setup.exe` from the [latest release](https://github.com/Zerik-Official/ZForge/releases/latest).
2. Run it. It installs ZForge for the current user and creates a Start menu entry.

ZForge checks for new versions every time it starts. When one is published it shows its notes with **Update and restart**; the update is verified with the release signature, installed in place and the launcher opens again. **Later** keeps the current version until the next start.

## First start

1. **Language.** Pick English or Spanish. It can be changed later in Settings › General.
2. **Boot.** The boot screen shows each step. The first time it downloads the launcher media (background videos, character portraits, class icons and server core logos, about 18 MB) into the data folder, with the size and speed under the progress bar. Without an internet connection the launcher still starts and downloads them next time.
3. **SDK.** When a feature needs WoWControlSDK, its section offers to install it. The SDK tab in Settings shows the installed version and whether its files match the published release.

![Boot screen](assets/boot-standard.png)

## Add your first game

1. Open **Games** and press **Add game**.
2. Pick the expansion: its logo, box art, icon and background video are filled in, and the preview on the left shows how Home will look.
3. Choose the game executable (`Wow.exe`) and press **Add**.

The game appears on Home. Press **Play** to start it. See [Games](games.md) for the game settings and [Accounts](accounts.md) to log in automatically.

## Data folder

Everything the launcher saves lives in `%APPDATA%\com.zforge.launcher`:

| Path | Content |
| --- | --- |
| `config.json` | Launcher preferences |
| `zforge.db` | Games, their settings, accounts, saved characters and launch choices (SQLite) |
| `resources/` | Media downloaded on boot: videos, portraits, class icons, core logos |
| `tools/` | Installed WoWControlSDK versions and the release manifests used to verify them |
| `themes/` | Installed themes |
| `assets/custom/` | Images and videos you picked for your games |
| `addon_audit.json` | Cached results of the addon check |
| `shortcuts/` | Icons of the desktop shortcuts |

Account passwords are not in this folder: they are kept in the Windows Credential Manager under `ZForge/account/<id>`. Logs are written to `%LOCALAPPDATA%\com.zforge.launcher\logs`.

## Uninstall

Remove ZForge from Settings › Apps in Windows. The data folder is kept; delete `%APPDATA%\com.zforge.launcher` to remove your games and preferences, and the `ZForge/account/*` entries in the Credential Manager to remove saved passwords.
