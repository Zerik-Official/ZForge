# Development

## Requirements

- Windows 10 or 11 with WebView2.
- [Bun](https://bun.sh) 1.1 or newer.
- Rust stable with the `x86_64-pc-windows-msvc` toolchain, and the Visual Studio Build Tools with the C++ workload.

## Repository structure

```
ZForge/
├── app/
│   ├── src/                  React interface
│   ├── src-tauri/            Rust host (Tauri 2)
│   │   ├── src/
│   │   ├── resources/        Settings schema, server catalog, zones
│   │   └── tauri.conf.json
│   ├── public/assets/        Bundled images: game logos, icons, boxes, server logos
│   └── scripts/boot/         Generator of the 3D boot model and textures
├── web/                      Website (React, Tailwind CSS)
├── docs/
│   ├── en/                   English documentation
│   ├── es/                   Spanish documentation
│   ├── releases/             Release notes, one file per tag
│   └── themes/example/       Example theme
└── .github/workflows/        CI, release and website
```

## Running from source

```bash
cd app
bun install
bun run tauri dev
```

The Discord application id of Rich Presence is read at build time from `ZFORGE_DISCORD_CLIENT_ID`, or from `DISCORD_CLIENT_ID=` in `app/.env`. Without it, Rich Presence stays off.

The interface alone runs with `bun run dev`, without the host; IPC calls fail unless a mock of the commands is installed in the page.

## Checks

| Command | Where | What |
| --- | --- | --- |
| `bun run lint` | `app` | ESLint |
| `bun run build` | `app` | Type check and production build |
| `cargo fmt --check` | `app/src-tauri` | Formatting |
| `cargo clippy --all-targets -- -D warnings` | `app/src-tauri` | Lints, warnings as errors |
| `cargo test` | `app/src-tauri` | Unit tests |

The `CI` workflow runs all of them on every pull request and push to `dev` and `main`: the interface on Ubuntu and the host on Windows.

## Releases

1. Set the version in `app/src-tauri/tauri.conf.json`, `app/src-tauri/Cargo.toml` and `app/package.json`.
2. Write the notes in `docs/releases/en/v<version>.md` and their Spanish copy in `docs/releases/es/v<version>.md`.
3. Merge `dev` into `main` and push the tag `v<version>`.

The `Release` workflow stops when either copy of the notes is missing or a version does not match the tag. Otherwise it creates the release with the English notes followed by the list of pull requests, builds the NSIS installer signed for the updater with `tauri-action`, uploads `latest.json` and publishes the release as the latest. It needs the `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` secrets and the `ZFORGE_DISCORD_CLIENT_ID` variable.

## Website

`web/` is the public site, a separate Bun project next to `app/`: React, Vite, Tailwind CSS and react-icons. It shows the features with launcher screenshots, downloads the latest release, lists every release with its notes in the language of the site (from `docs/releases`), and renders the Markdown of `docs/en` and `docs/es` with their images and diagrams. The documentation is read from `docs/` at build time, so it is written once.

```bash
cd web
bun install
bun run dev
```

The site runs at `http://localhost:5180/ZForge/`. The `Website` workflow builds it and publishes it on GitHub Pages on every push to `main` that changes `web/` or `docs/`; in the repository settings, Pages must use **GitHub Actions** as its source. The `Website CI` workflow runs `bun run lint` with no warnings allowed and `bun run build` on every pull request that touches `web/` or `docs/`, and checks that the build writes `404.html`, `robots.txt`, `sitemap.xml` and the `og-image.png` link preview.

## Translations

`app/src/locales/en.json` and `es.json` share the same keys. Backend error codes are translated under `common.errors.codes`, and the host receives the texts it needs (Rich Presence, notifications, tray) from the interface at startup and when the language changes.
