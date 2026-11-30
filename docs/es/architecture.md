# Arquitectura

ZForge es una aplicación Tauri 2. Un host en Rust se encarga de todas las operaciones (archivos, procesos, el SDK, la red) y una interfaz en React que corre en WebView2 dibuja el resultado. Ambos se comunican con comandos IPC y eventos tipados; la interfaz nunca toca el disco ni el juego directamente.

```mermaid
flowchart LR
    UI["Interfaz React<br/>(WebView2)"] -- "invoke(comando)" --> Host["Host Rust<br/>(Tauri 2)"]
    Host -- "eventos" --> UI
    Host -- "WowInjector.exe" --> Game["WoW 3.3.5a<br/>+ WoWControlSDK"]
    Host -- "JSON-RPC por named pipes" --> Game
    Game -- "flujo de eventos" --> Host
    Host -- "IPC" --> Discord
    Host -- "HTTPS" --> Net["GitHub Releases<br/>CDN de recursos"]
```

## Stack

| Capa | Tecnología |
| --- | --- |
| Interfaz | React 19, TypeScript, Vite, Tailwind CSS 4, Zustand, Bun |
| Host | Rust, Tauri 2, Tokio, rusqlite (SQLite), reqwest, serde, tracing |
| Windows | Crate `windows` (notificaciones, Administrador de credenciales, ventana en primer plano), `mslnk` (accesos directos), `cpal` (dispositivos de audio) |
| Plugins | dialog, opener, log, updater, autostart, single-instance |
| Juego | WoWControlSDK (DLL e inyector en C++), `discord-rich-presence`, `wow-blp` |

## Host

`app/src-tauri/src` se divide por responsabilidad:

| Módulo | Función |
| --- | --- |
| `commands/` | Capa IPC fina: cada `#[tauri::command]` valida su entrada y llama a un servicio |
| `services/` | El trabajo: juegos, configuración y `Config.wtf`, cuentas, addons y su análisis, el SDK (instalador, integridad, RPC, eventos, capacidades), la sesión de juego, Rich Presence, notificaciones, temas, recursos, el actualizador, la bandeja y el inicio |
| `domain/` | Modelos serializables compartidos con la interfaz (juegos, cuentas, preferencias, addons…) |
| `storage/` | SQLite con migraciones y `config.json` escrito de forma atómica |
| `error.rs` | `AppError`, enviado a la interfaz como `{ code, message, details }`; la interfaz traduce el código |

Los registros se escriben en inglés con `tracing`. El host nunca construye textos para el usuario: la interfaz le envía las plantillas traducidas de Rich Presence, las notificaciones y el menú de la bandeja, y el host solo rellena sus marcadores.

## Interfaz

`app/src` contiene la interfaz React: `features/` por vista (Inicio, juegos, addons, ajustes, actualizaciones), `components/` para piezas compartidas (diseño, barra lateral, pantallas de carga, controles), `services/api` con un cliente tipado por dominio sobre `invoke`, `store/` con los stores de Zustand y `locales/` con los textos en inglés y español.

## Sesión de juego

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
    Loading --> [*]: juego cerrado
    InWorld --> [*]: juego cerrado
```

Con un SDK válido, **Jugar** inicia el juego con `WowInjector.exe`, que inyecta la DLL antes de que el juego corra, con un token de sesión aleatorio. Después el host:

1. se conecta al pipe de eventos del SDK y sigue `client.screenChanged`, la lista de reinos y los eventos de carga;
2. hace el inicio de sesión automático, si la elección de lanzamiento tiene una cuenta;
3. en el mundo, lee el personaje, la ubicación, el estado y el grupo con los métodos `player`, `world`, `unit` y `group` cada pocos segundos y justo después de los eventos de zona;
4. publica cada cambio como un `SessionSnapshot` para la interfaz, Rich Presence y el comportamiento de la ventana.

Sin el SDK el juego se inicia directamente y solo se sigue su proceso.

## Secuencia de arranque

La pantalla de carga ejecuta `run_boot` una vez por ejecución del launcher:

1. descarga los [recursos](#recursos) que faltan;
2. comprueba el SDK, lo repara o lo actualiza si la actualización automática está activada;
3. busca una actualización del launcher;
4. compara la configuración de cada juego con su `Config.wtf` y reúne los conflictos;
5. analiza los addons instalados, si el análisis está activado.

Cada paso se informa con una clave de traducción y un porcentaje (`boot://progress`).

## Recursos

Los recursos pesados y de terceros no están en el repositorio. El launcher los descarga al arrancar desde el CDN de recursos a `resources/`: videos de fondo, retratos de razas, iconos de clase, logos de cores de servidor y la pantalla de carga que usa la vista previa de Rich Presence. Los juegos guardados se refieren a estos archivos como `resource:videos/<nombre>.mp4`, que la interfaz resuelve con el protocolo de assets de Tauri.

Rich Presence envía las pantallas de carga y los logos de servidor a Discord como direcciones del CDN, porque Discord descarga las imágenes por su cuenta.

## Almacenamiento

| Almacén | Contenido |
| --- | --- |
| `zforge.db` (SQLite) | Juegos, su configuración, servidores y reinos personalizados, cuentas, personajes y elecciones de lanzamiento. Las migraciones se aplican al iniciar con `PRAGMA user_version` |
| `config.json` | Preferencias, actualizadas campo a campo y escritas de forma atómica |
| Administrador de credenciales de Windows | Contraseñas de las cuentas |
| `tools/` | Instalaciones del SDK y los manifiestos de release con los que se verifican |
