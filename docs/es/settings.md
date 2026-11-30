# Ajustes

La entrada **Ajustes** de la barra lateral despliega sus apartados. Con la barra contraída queda un riel de iconos y los apartados se abren en un menú al lado; `Ctrl+B` oculta y muestra la barra lateral.

## General

![Ajustes generales](assets/general.png)

| Ajuste | Descripción |
| --- | --- |
| Idioma | Inglés o español, se aplica al momento |
| Reordenar el dock de juegos | Arrastra los juegos del dock de Inicio para cambiar su orden |
| Al cerrar el launcher | Mantenerlo en el área de notificación, o cerrarlo por completo. Desde el icono de la bandeja, **Abrir ZForge** lo vuelve a mostrar y **Salir** lo cierra |
| Al lanzar un juego | Mantener la ventana, minimizarla o esconderla en el área de notificación |
| Volver a mostrar el launcher al cerrar el juego | Muestra la ventana de nuevo si se minimizó o se escondió para el juego |
| Iniciar con Windows | Abre ZForge al iniciar sesión en Windows, en una ventana o solo en el área de notificación |
| Analizar los addons al iniciar | El [análisis de addons](addons.md#análisis-de-addons) |
| Acerca de | La versión y el commit con el que se compiló el launcher, enlazado a GitHub, y la licencia (Apache License 2.0) |

## Apariencia

![Ajustes de apariencia](assets/appearance.png)

- **Temas**: el tema integrado y los instalados. **Importar .zip** instala un tema y **Carpeta de temas** abre la carpeta donde están. Ver [Temas](themes.md).
- **Pantalla de carga**: **Estándar** es el anillo de runas, ligero y apto para cualquier equipo. **Monolito 3D** es un monolito rúnico flotante dibujado con WebGL cuyas runas se encienden mientras arranca el launcher; con el tema integrado tiene calidad **Alta**, **Media** y **Baja**. Sin aceleración gráfica, con movimiento reducido o si WebGL falla, se muestra el anillo de runas.

| Estándar | Monolito 3D |
| --- | --- |
| ![Pantalla de carga estándar](assets/boot-standard.png) | ![Pantalla de carga 3D](assets/boot-monolith.png) |

## Cuentas, Notificaciones y Rich Presence

Ver [Cuentas](accounts.md), [Notificaciones](notifications.md) y [Rich Presence](rich-presence.md).

## SDK

![Ajustes del SDK](assets/sdk.png)

La pestaña SDK instala, actualiza y repara WoWControlSDK, con el tamaño de la descarga, la velocidad y el tiempo restante. Con **Actualizar el SDK automáticamente** el launcher mantiene el SDK en su última versión al arrancar.

**Integridad**: la versión instalada debe ser una release publicada del SDK, y su `WoWControlSDK.dll` y su `WowInjector.exe` deben coincidir con los hashes SHA-256 del `manifest.json` de esa release:

| Estado | Significado |
| --- | --- |
| Archivos verificados | La versión y los hashes coinciden con la release |
| Archivos distintos a la release | Los archivos se modificaron o se dañaron, o la versión no está publicada. **Reinstalar** descarga la release de nuevo, **Usar estos archivos** confía en estos archivos exactos |
| Archivos que elegiste usar | Confiaste en ellos; cualquier cambio posterior vuelve a preguntar |
| Archivos sin verificar | No se pudo leer la release ni ahora ni antes; no se bloquea nada |

Jugar con archivos distintos pregunta antes. La lista de funciones muestra qué funciones del launcher activa cada versión del SDK.

![Funciones del SDK](assets/sdk-features.png)
