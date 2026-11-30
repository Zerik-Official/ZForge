# Desarrollo

## Requisitos

- Windows 10 u 11 con WebView2.
- [Bun](https://bun.sh) 1.1 o posterior.
- Rust estable con el toolchain `x86_64-pc-windows-msvc`, y las Visual Studio Build Tools con la carga de trabajo de C++.

## Estructura del repositorio

```
ZForge/
├── app/
│   ├── src/                  Interfaz React
│   ├── src-tauri/            Host Rust (Tauri 2)
│   │   ├── src/
│   │   ├── resources/        Esquema de configuración, catálogo de servidores, zonas
│   │   └── tauri.conf.json
│   ├── public/assets/        Imágenes incluidas: logos de juegos, iconos, cajas, logos de servidores
│   └── scripts/boot/         Generador del modelo y las texturas del arranque 3D
├── web/                      Sitio web (React, Tailwind CSS)
├── docs/
│   ├── en/                   Documentación en inglés
│   ├── es/                   Documentación en español
│   ├── releases/             Notas de versión, un archivo por tag
│   └── themes/example/       Tema de ejemplo
└── .github/workflows/        CI, release y sitio web
```

## Ejecutar desde el código

```bash
cd app
bun install
bun run tauri dev
```

El id de la aplicación de Discord de Rich Presence se lee al compilar desde `ZFORGE_DISCORD_CLIENT_ID`, o desde `DISCORD_CLIENT_ID=` en `app/.env`. Sin él, Rich Presence queda desactivado.

La interfaz sola corre con `bun run dev`, sin el host; las llamadas IPC fallan salvo que se instale un mock de los comandos en la página.

## Comprobaciones

| Comando | Dónde | Qué |
| --- | --- | --- |
| `bun run lint` | `app` | ESLint |
| `bun run build` | `app` | Comprobación de tipos y compilación de producción |
| `cargo fmt --check` | `app/src-tauri` | Formato |
| `cargo clippy --all-targets -- -D warnings` | `app/src-tauri` | Lints, con los avisos como errores |
| `cargo test` | `app/src-tauri` | Tests unitarios |

El workflow `CI` las ejecuta todas en cada pull request y push a `dev` y `main`: la interfaz en Ubuntu y el host en Windows.

## Convenciones

- Conventional commits (`tipo(ámbito): descripción`), un commit por archivo, en inglés.
- Pull requests a `dev` con **Summary**, **Changes** y **Testing**; `dev` pasa a `main` solo en un pull request de release.
- Rust: sin `unwrap`, `expect` ni `panic!` fuera de los tests, errores tipados enviados a la interfaz como códigos, registros en inglés, documentación `///` en los elementos públicos.
- Todo texto que ve el usuario está en `app/src/locales/en.json` y `es.json`.

## Releases

1. Pon la versión en `app/src-tauri/tauri.conf.json`, `app/src-tauri/Cargo.toml` y `app/package.json`.
2. Escribe las notas en `docs/releases/v<versión>.md`.
3. Fusiona `dev` en `main` y sube la tag `v<versión>`.

El workflow `Release` se detiene si faltan las notas o si alguna versión no coincide con la tag. Si no, crea la release con las notas seguidas de la lista de pull requests, compila con `tauri-action` el instalador NSIS firmado para el actualizador, sube `latest.json` y publica la release como la última. Necesita los secrets `TAURI_SIGNING_PRIVATE_KEY` y `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` y la variable `ZFORGE_DISCORD_CLIENT_ID`.

## Sitio web

`web/` es el sitio público, un proyecto de Bun aparte junto a `app/`: React, Vite, Tailwind CSS y react-icons. Muestra las funciones con capturas del launcher, descarga la última release, lista cada release con sus notas y dibuja el Markdown de `docs/en` y `docs/es` con sus imágenes y diagramas. La documentación se lee de `docs/` al compilar, así que se escribe una sola vez.

```bash
cd web
bun install
bun run dev
```

El sitio corre en `http://localhost:5180/ZForge/`. El workflow `Website` lo compila y lo publica en GitHub Pages en cada push a `main` que cambie `web/` o `docs/`; en los ajustes del repositorio, Pages debe usar **GitHub Actions** como origen. El workflow `Website CI` ejecuta `bun run lint` sin permitir avisos y `bun run build` en cada pull request que toque `web/` o `docs/`, y comprueba que el build genera `404.html`, `robots.txt`, `sitemap.xml` y la vista previa de enlaces `og-image.png`.

## Traducciones

`app/src/locales/en.json` y `es.json` comparten las mismas claves. Los códigos de error del backend se traducen en `common.errors.codes`, y el host recibe de la interfaz los textos que necesita (Rich Presence, notificaciones, bandeja) al arrancar y cuando cambia el idioma.
