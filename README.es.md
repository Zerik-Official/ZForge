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
  <img src=".github/preview.es.png" alt="Vista previa de ZForge"/>
</p>

<p align="center">
  <strong>Español</strong> | <a href="./README.md">English</a>
</p>

ZForge es un launcher de escritorio para clientes de World of Warcraft de servidores privados (3.3.5a, 2.4.3 y 1.12). Reúne todos los clientes en un solo lugar, inicia sesión y entra al mundo con tu personaje, gestiona tus addons, muestra tu partida en Discord y envía notificaciones de Windows de susurros, invitaciones y colas mientras haces otra cosa. Las funciones en vivo del juego vienen de [WoWControlSDK](https://github.com/Zerik-Official/WoWControlSDK), que el launcher instala y verifica.

## Funciones

| Área | Qué hace |
| --- | --- |
| Juegos | Cada cliente con su expansión, video de fondo y logo; configuración del juego escrita en `Config.wtf`; accesos directos que abren o lanzan un juego |
| Cuentas | Cuentas guardadas con la contraseña en el Administrador de credenciales de Windows; inicio de sesión, reino y personaje automáticos, también en segundo plano |
| Addons | Activar y desactivar addons por cuenta o personaje, instalar zips, y un análisis al arrancar que señala código de riesgo |
| Discord | Rich Presence de toda la sesión, desde el login hasta las pantallas de carga y la zona, con opciones de privacidad y vista previa en vivo |
| Notificaciones | Amigos, susurros con caja de respuesta, invitaciones, invocaciones, buscador de mazmorras, comercios, duelos y campos de batalla, respondidos desde Windows |
| Temas | Estiliza cualquier parte de la interfaz con colores, fuentes, texturas y marcos nine-slice; sonidos, animaciones y ambiente en clics, vistas y notificaciones; iconos y textos propios; un [editor web](https://zerik-official.github.io/ZForge/theme-editor) que los exporta en zip |
| Launcher | Pantalla de carga estándar o 3D, inicio con Windows, bandeja, instancia única, actualizaciones firmadas y SDK verificado |

## Stack técnico

| Componente | Stack | Responsabilidad |
| --- | --- | --- |
| `app/src-tauri` | Rust, Tauri 2, Tokio, SQLite (rusqlite), reqwest | Juegos, configuración, cuentas, addons, el SDK y la sesión de juego, Rich Presence, notificaciones, actualizaciones |
| `app/src` | React 19, TypeScript, Vite, Tailwind CSS 4, Zustand, Bun | Interfaz de usuario en inglés y español |
| [WoWControlSDK](https://github.com/Zerik-Official/WoWControlSDK) | DLL e inyector en C++ | Datos del juego en vivo y acciones nativas en el cliente 3.3.5a |
| `web` | React 19, TypeScript, Vite, Tailwind CSS 4, Bun | Sitio web con las funciones, la descarga, las releases, la documentación y el editor de temas |
| Entrega | GitHub Actions, NSIS, actualizador de Tauri, GitHub Pages | CI en cada pull request; instalador firmado y manifiesto de actualización en cada tag; sitio web en cada merge a `main` |

Consulta el [sitio web](https://zerik-official.github.io/ZForge/) y la [documentación](docs/README.md) para más detalles.

## Estructura del repositorio

```
ZForge/
├── app/
│   ├── src/                   # Interfaz React + TypeScript
│   ├── src-tauri/             # Host Rust (Tauri 2)
│   ├── public/assets/         # Imágenes incluidas
│   └── scripts/
│       ├── boot/              # Generador del modelo 3D del arranque
│       └── themes/            # Generador de texturas y sonidos del tema de ejemplo Forge
├── web/                       # Sitio web y editor de temas (React, Tailwind CSS), publicado en GitHub Pages
├── docs/
│   ├── en/                    # Documentación en inglés
│   ├── es/                    # Documentación en español
│   ├── releases/              # Notas de versión, un archivo por tag
│   └── themes/
│       ├── forge/             # Tema de ejemplo de la versión 2: texturas, marcos, sonidos y hooks
│       └── example/           # Tema de ejemplo de la versión 1: colores y layouts
├── .github/workflows/         # CI, release y sitio web
├── README.md                  # README en inglés (este archivo es README.es.md)
└── LICENSE
```

## Instalar

Descarga `ZForge_<versión>_x64-setup.exe` de la [última release](https://github.com/Zerik-Official/ZForge/releases/latest) y ejecútalo. A partir de ahí ZForge se actualiza solo. Requisitos: Windows 10 u 11 con WebView2, y un cliente de WoW 3.3.5a, 2.4.3 o 1.12; las funciones en vivo del juego necesitan la 3.3.5a. Ver [Primeros pasos](docs/es/getting-started.md).

## Desarrollo

Requiere Bun 1.1+, Rust estable (`x86_64-pc-windows-msvc`) y las Visual Studio Build Tools con C++.

```bash
cd app
bun install
bun run tauri dev
```

La [guía de desarrollo](docs/es/development.md) cubre las comprobaciones, el CI y cómo se publican las releases.

## Licencia

ZForge se publica bajo la [Apache License 2.0](LICENSE).
