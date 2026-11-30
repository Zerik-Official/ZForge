# ZForge

ZForge is a desktop launcher for World of Warcraft private server clients (3.3.5a, 2.4.3 and 1.12). It keeps every client you play in one place, logs you in and enters the world for you, manages your addons, shows what you are doing on Discord and tells you about whispers, invitations and queues while the game is in the background.

It is built with Tauri 2: a Rust host does the work and a React interface draws it. The live game features come from [WoWControlSDK](https://github.com/Zerik-Official/WoWControlSDK), an open source DLL that the launcher installs and injects into a 3.3.5a client.

![Home](assets/home.png)

## Where to start

| If you want to | Read |
| --- | --- |
| Install ZForge and play for the first time | [Getting started](getting-started.md) |
| Add your clients, change their settings or make shortcuts | [Games](games.md) |
| Log in and enter the world from the launcher | [Accounts](accounts.md) |
| Turn addons on and off, install them or check them | [Addons](addons.md) |
| Show your game on Discord | [Rich Presence](rich-presence.md) |
| Get Windows notifications from the game | [Notifications](notifications.md) |
| Tune the launcher itself | [Settings](settings.md) |
| Make your own look | [Themes](themes.md) |
| Understand how it is built | [Architecture](architecture.md) and [Security](security.md) |
| Build it, change it or release it | [Development](development.md) |
| Look up a term | [Glossary](glossary.md) |

## Contents

**Using ZForge**

- [Getting started](getting-started.md): installation, first start, updates and where the launcher keeps its data.
- [Games](games.md): Home, the games list, the game settings and desktop shortcuts.
- [Accounts](accounts.md): saved accounts, automatic login, characters and starting in the background.
- [Addons](addons.md): the addon manager and the addon check.
- [Rich Presence](rich-presence.md): what Discord shows, the preview and the privacy options.
- [Notifications](notifications.md): which events notify and how to answer them.
- [Settings](settings.md): general preferences, appearance, the boot screen, the SDK and the about section.
- [Themes](themes.md): colors, fonts, control images, layouts and the 3D boot model.

**Under the hood**

- [Architecture](architecture.md): host, interface, SDK integration, storage and the boot sequence.
- [Security](security.md): passwords, the SDK pipes, file verification and signed updates.
- [Development](development.md): building from source, checks, CI and releases.
- [Glossary](glossary.md): game, launcher and SDK terms.
