# Seguridad

## Contraseñas

La contraseña de una cuenta se envía una vez al host y se guarda en el Administrador de credenciales de Windows (`ZForge/account/<id>`), protegida por tu sesión de Windows. Nunca se escribe en `zforge.db` ni en `config.json`, nunca se devuelve a la interfaz y nunca se registra. La interfaz solo sabe si una cuenta tiene contraseña.

## Comunicación con el juego

WoWControlSDK escucha en dos named pipes locales, uno para comandos (JSON-RPC 2.0) y otro para eventos. Solo aceptan clientes del mismo equipo. Cada lanzamiento crea un token de sesión aleatorio que el inyector entrega a la DLL; las peticiones y el flujo de eventos sin ese token se rechazan, así que otro programa no puede controlar el juego a través de la sesión del launcher.

Las acciones respondidas desde las notificaciones (invitaciones, invocaciones, colas, comercios, duelos) usan las mismas funciones nativas que los botones del juego, no Lua.

## SDK verificado

Antes de lanzar, el SDK instalado se compara con su release de GitHub: la versión debe estar publicada y los hashes SHA-256 de la DLL y del inyector deben coincidir con el `manifest.json` de la release. Los archivos distintos no se inyectan sin tu confirmación, y solo se puede confiar en esos archivos exactos. El manifiesto se guarda, así que la comprobación también funciona sin conexión con el último leído.

## Actualizaciones firmadas

Las releases del launcher se compilan en GitHub Actions y se firman con una clave privada que solo existe como secret del repositorio. El instalador comprueba cada actualización con la clave pública incluida en el launcher antes de instalarla.

## Addons

El [análisis de addons](addons.md#análisis-de-addons) señala código que puede borrar objetos, mover oro, confirmar diálogos o ejecutar código recibido de otros jugadores. Lee los archivos sin ejecutarlos, y no puede demostrar que un addon sea seguro.

## Red

El launcher solo se conecta a:

| Dirección | Para qué |
| --- | --- |
| `github.com` (releases de ZForge y de WoWControlSDK) | Actualizaciones del launcher, descargas del SDK y los manifiestos con los que se verifica el SDK |
| `cdn.zerikapi.site` | Recursos descargados al arrancar |
| `discord.com` | Las imágenes de la aplicación de Discord, para la vista previa de Rich Presence |

El tráfico del juego va del cliente a tu servidor como siempre; el launcher no hace de intermediario.

## Archivos que puede leer la interfaz

La interfaz solo lee archivos locales con el protocolo de assets de Tauri, limitado a `assets/custom`, `themes` y `resources` dentro de la carpeta de datos. Las rutas de un tema no pueden salir de su carpeta, sus colores no pueden cargar URL, y los zips de addons y temas se extraen comprobando las rutas y con límites de tamaño.

## Informar de un problema

Abre un issue en [GitHub](https://github.com/Zerik-Official/ZForge/issues). Para una vulnerabilidad, describe el impacto sin publicar un exploit y espera a que esté corregida antes de compartir detalles.
