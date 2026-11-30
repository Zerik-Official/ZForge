# Settings

The **Settings** entry of the sidebar unfolds its sections. Collapsed, the sidebar is a rail of icons and the sections open in a menu beside it; `Ctrl+B` hides and shows the sidebar.

## General

![General settings](assets/general.png)

| Setting | Description |
| --- | --- |
| Language | English or Spanish, applied at once |
| Reorder the games dock | Drag the games of the Home dock to change their order |
| When closing the launcher | Keep it in the notification area, or quit completely. From the tray icon, **Open ZForge** brings it back and **Quit** closes it |
| When a game starts | Keep the window, minimize it or hide it in the notification area |
| Bring the launcher back when the game closes | Shows the window again after it was minimized or hidden for the game |
| Start with Windows | Opens ZForge when you sign in to Windows, in a window or only in the notification area |
| Check addons on startup | The [addon check](addons.md#addon-check) |
| About | The version and the commit the launcher was built from, linked to GitHub, and the license (Apache License 2.0) |

## Appearance

![Appearance settings](assets/appearance.png)

- **Themes**: the built-in theme and the installed ones. **Import .zip** installs a theme and **Themes folder** opens the folder where they live. See [Themes](themes.md).
- **Boot screen**: **Standard** is the rune ring, light and suitable for any computer. **3D monolith** is a floating rune monolith drawn with WebGL whose runes light up as the launcher starts; with the built-in theme it has **High**, **Medium** and **Low** quality. Without graphics acceleration, with reduced motion or when WebGL fails, the rune ring is shown instead.

| Standard | 3D monolith |
| --- | --- |
| ![Standard boot screen](assets/boot-standard.png) | ![3D boot screen](assets/boot-monolith.png) |

## Accounts, Notifications and Rich Presence

See [Accounts](accounts.md), [Notifications](notifications.md) and [Rich Presence](rich-presence.md).

## SDK

![SDK settings](assets/sdk.png)

The SDK tab installs, updates and repairs WoWControlSDK, with the download size, speed and remaining time. With **Update the SDK automatically** the launcher keeps the SDK at its latest version when it starts.

**Integrity**: the installed version must be a published release of the SDK, and its `WoWControlSDK.dll` and `WowInjector.exe` must match the SHA-256 hashes of that release's `manifest.json`:

| State | Meaning |
| --- | --- |
| Verified files | Version and hashes match the release |
| Files that differ from the release | The files were changed or damaged, or the version is not published. **Reinstall** downloads the release again, **Use these files** trusts these exact files |
| Files you chose to use | You trusted them; any later change asks again |
| Files not verified | The release could not be read now or before; nothing is blocked |

Playing with files that differ asks first. The features list shows which launcher functions each SDK version enables.

![Features of the SDK](assets/sdk-features.png)
