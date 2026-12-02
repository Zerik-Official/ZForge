<h1 align="center">
  ZForge
</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Rust-111111?style=for-the-badge&logo=rust">
  <img src="https://img.shields.io/badge/Tauri_2-111111?style=for-the-badge&logo=tauri">
  <img src="https://img.shields.io/badge/React-111111?style=for-the-badge&logo=react">
  <img src="https://img.shields.io/badge/TypeScript-111111?style=for-the-badge&logo=typescript">
  <img src="https://img.shields.io/badge/Tailwind_CSS-111111?style=for-the-badge&logo=tailwindcss">
  <img src="https://img.shields.io/badge/Bun-111111?style=for-the-badge&logo=bun">
  <img src="https://img.shields.io/badge/SQLite-111111?style=for-the-badge&logo=sqlite">
  <img src="https://img.shields.io/badge/Windows-111111?style=for-the-badge&logo=windows11">
  <img src="https://img.shields.io/badge/GitHub_Actions-111111?style=for-the-badge&logo=githubactions">
</p>

<p align="center">
  <img src=".github/preview.en.png" alt="ZForge preview"/>
</p>

<p align="center">
  <a href="./README.es.md">Español</a> | <strong>English</strong>
</p>

ZForge is a desktop launcher for World of Warcraft private server clients (3.3.5a, 2.4.3 and 1.12). It keeps every client in one place, logs in and enters the world with your character, manages your addons, shows your game on Discord and sends Windows notifications for whispers, invitations and queues while you do something else. The live game features come from [WoWControlSDK](https://github.com/Zerik-Official/WoWControlSDK), which the launcher installs and verifies.

## Features

| Area | What it does |
| --- | --- |
| Games | Every client with its expansion, background video and logo; game settings written to `Config.wtf`; desktop shortcuts that open or launch a game |
| Accounts | Saved accounts with the password in the Windows Credential Manager; automatic login, realm and character, also in the background |
| Addons | Turn addons on and off by account or character, install zips, and a startup check that points at risky code |
| Discord | Rich Presence for the whole session, from the login to loading screens and the zone, with privacy options and a live preview |
| Notifications | Friends, whispers with a reply box, invitations, summons, Dungeon Finder, trades, duels and battlegrounds, answered from Windows |
| Themes | Style any part of the interface with colors, fonts, textures and nine-slice frames; sounds, animations and ambience on clicks, views and notifications; custom icons and texts; a [web editor](https://zerik-official.github.io/ZForge/theme-editor) that exports them as a zip |
| Launcher | A standard or 3D boot screen, start with Windows, tray, single instance, signed updates and a verified SDK |

## Tech stack

| Component | Stack | Responsibility |
| --- | --- | --- |
| `app/src-tauri` | Rust, Tauri 2, Tokio, SQLite (rusqlite), reqwest | Games, settings, accounts, addons, the SDK and the game session, Rich Presence, notifications, updates |
| `app/src` | React 19, TypeScript, Vite, Tailwind CSS 4, Zustand, Bun | User interface in English and Spanish |
| [WoWControlSDK](https://github.com/Zerik-Official/WoWControlSDK) | C++ DLL and injector | Live game data and native actions in the 3.3.5a client |
| `web` | React 19, TypeScript, Vite, Tailwind CSS 4, Bun | Website with the features, downloads, releases, documentation and the theme editor |
| Delivery | GitHub Actions, NSIS, Tauri updater, GitHub Pages | CI on every pull request; signed installer and update manifest on every tag; website on every merge to `main` |

See the [website](https://zerik-official.github.io/ZForge/) and the [documentation](docs/README.md) for details.

## Repository structure

```
ZForge/
├── app/
│   ├── src/                   # React + TypeScript interface
│   ├── src-tauri/             # Rust host (Tauri 2)
│   ├── public/assets/         # Bundled images
│   └── scripts/
│       ├── boot/              # 3D boot model generator
│       └── themes/            # Texture and sound generator of the Forge example theme
├── web/                       # Website and theme editor (React, Tailwind CSS), published on GitHub Pages
├── docs/
│   ├── en/                    # English documentation
│   ├── es/                    # Spanish documentation
│   ├── releases/              # Release notes, one file per tag
│   └── themes/
│       ├── forge/             # Version 2 example theme: textures, frames, sounds and hooks
│       └── example/           # Version 1 example theme: colors and layouts
├── .github/workflows/         # CI, release and website
├── README.md                  # This file (README.es.md in Spanish)
└── LICENSE
```

## Install

Download `ZForge_<version>_x64-setup.exe` from the [latest release](https://github.com/Zerik-Official/ZForge/releases/latest) and run it. ZForge updates itself from then on. Requirements: Windows 10 or 11 with WebView2, and a WoW 3.3.5a, 2.4.3 or 1.12 client; the live game features need 3.3.5a. See [Getting started](docs/en/getting-started.md).

## Development

Requires Bun 1.1+, Rust stable (`x86_64-pc-windows-msvc`) and the Visual Studio Build Tools with C++.

```bash
cd app
bun install
bun run tauri dev
```

The [development guide](docs/en/development.md) covers the checks, the CI and how releases are published.

## License

ZForge is released under the [Apache License 2.0](LICENSE).
