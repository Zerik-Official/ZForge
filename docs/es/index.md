# ZForge

ZForge es un launcher de escritorio para clientes de World of Warcraft de servidores privados (3.3.5a, 2.4.3 y 1.12). Reúne en un solo lugar todos los clientes que juegas, inicia sesión y entra al mundo por ti, gestiona tus addons, muestra en Discord lo que estás haciendo y te avisa de susurros, invitaciones y colas mientras el juego está en segundo plano.

Está hecho con Tauri 2: un host en Rust hace el trabajo y una interfaz en React lo dibuja. Las funciones en vivo del juego vienen de [WoWControlSDK](https://github.com/Zerik-Official/WoWControlSDK), una DLL de código abierto que el launcher instala e inyecta en un cliente 3.3.5a.

![Inicio](assets/home.png)

## Por dónde empezar

| Si quieres | Lee |
| --- | --- |
| Instalar ZForge y jugar por primera vez | [Primeros pasos](getting-started.md) |
| Añadir tus clientes, cambiar su configuración o crear accesos directos | [Juegos](games.md) |
| Iniciar sesión y entrar al mundo desde el launcher | [Cuentas](accounts.md) |
| Activar y desactivar addons, instalarlos o revisarlos | [Addons](addons.md) |
| Mostrar tu partida en Discord | [Rich Presence](rich-presence.md) |
| Recibir notificaciones de Windows del juego | [Notificaciones](notifications.md) |
| Ajustar el propio launcher | [Ajustes](settings.md) |
| Crear tu propio aspecto | [Temas](themes.md) |
| Entender cómo está hecho | [Arquitectura](architecture.md) y [Seguridad](security.md) |
| Compilarlo, modificarlo o publicarlo | [Desarrollo](development.md) |
| Buscar un término | [Glosario](glossary.md) |

## Contenido

**Usar ZForge**

- [Primeros pasos](getting-started.md): instalación, primer inicio, actualizaciones y dónde guarda sus datos el launcher.
- [Juegos](games.md): Inicio, la lista de juegos, la configuración del juego y los accesos directos.
- [Cuentas](accounts.md): cuentas guardadas, inicio de sesión automático, personajes e inicio en segundo plano.
- [Addons](addons.md): el gestor de addons y el análisis de addons.
- [Rich Presence](rich-presence.md): qué muestra Discord, la vista previa y las opciones de privacidad.
- [Notificaciones](notifications.md): qué eventos avisan y cómo responderlos.
- [Ajustes](settings.md): preferencias generales, apariencia, la pantalla de carga, el SDK y la sección Acerca de.
- [Temas](themes.md): colores, fuentes, imágenes de los controles, diseños y el modelo 3D del arranque.

**Por dentro**

- [Arquitectura](architecture.md): host, interfaz, integración con el SDK, almacenamiento y secuencia de arranque.
- [Seguridad](security.md): contraseñas, los pipes del SDK, verificación de archivos y actualizaciones firmadas.
- [Desarrollo](development.md): compilar desde el código, comprobaciones, CI y releases.
- [Glosario](glossary.md): términos del juego, del launcher y del SDK.
