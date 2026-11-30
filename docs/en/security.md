# Security

## Passwords

Account passwords are sent once to the host and stored in the Windows Credential Manager (`ZForge/account/<id>`), protected by your Windows session. They are never written to `zforge.db` or `config.json`, never sent back to the interface and never logged. The interface only knows whether an account has a password.

## Talking to the game

WoWControlSDK listens on two local named pipes, one for commands (JSON-RPC 2.0) and one for events. They only accept clients on the same computer. Every launch creates a new random session token that the injector hands to the DLL; requests and the event stream without that token are refused, so another program cannot drive the game through the launcher's session.

Actions answered from notifications (invitations, summons, queues, trades, duels) use the same native functions as the game's buttons, not Lua.

## Verified SDK

Before launching, the installed SDK is compared with its GitHub release: the version must be published and the SHA-256 hashes of the DLL and the injector must match the release `manifest.json`. Files that differ are not injected without your confirmation, and only those exact files can be trusted. The manifest is cached, so the check also works offline with the last one read.

## Signed updates

Launcher releases are built by GitHub Actions and signed with a private key that only exists as a repository secret. The installer checks every update against the public key built into the launcher before installing it.

## Addons

The [addon check](addons.md#addon-check) points at code that can delete items, move gold, confirm dialogs or run code received from other players. It reads the files without running them, and it cannot prove that an addon is safe.

## Network

The launcher only connects to:

| Address | Why |
| --- | --- |
| `github.com` (ZForge and WoWControlSDK releases) | Launcher updates, SDK downloads and the manifests used to verify the SDK |
| `cdn.zerikapi.site` | Media downloaded on boot |
| `discord.com` | The images of the Discord application, for the Rich Presence preview |

Game traffic goes from the client to your server as usual; the launcher does not proxy it.

## Files the interface can read

The interface reads local files only through Tauri's asset protocol, limited to `assets/custom`, `themes` and `resources` inside the data folder. Theme paths cannot leave the theme folder, theme colors cannot load URLs, and addon and theme zips are extracted with path checks and size limits.

## Reporting a problem

Open an issue on [GitHub](https://github.com/Zerik-Official/ZForge/issues). For a vulnerability, describe the impact without publishing an exploit and wait for a fix before sharing details.
