# Primeros pasos

## Requisitos

- Windows 10 u 11 con el runtime de WebView2 (incluido en Windows 11 y en Windows 10 actualizado).
- Un cliente de World of Warcraft: 3.3.5a (Wrath of the Lich King), 2.4.3 (The Burning Crusade) o 1.12 (Classic).
- Para el inicio de sesión automático, los detalles de Rich Presence y las notificaciones: un cliente 3.3.5a. Esas funciones usan WoWControlSDK, que el launcher descarga por ti.

## Instalar

1. Descarga el instalador `ZForge_<versión>_x64-setup.exe` de la [última release](https://github.com/Zerik-Official/ZForge/releases/latest).
2. Ejecútalo. Instala ZForge para el usuario actual y crea una entrada en el menú Inicio.

ZForge busca versiones nuevas cada vez que arranca. Cuando hay una publicada muestra sus notas con **Actualizar y reiniciar**: la actualización se verifica con la firma de la release, se instala sobre la actual y el launcher se vuelve a abrir. **Más tarde** mantiene la versión actual hasta el próximo inicio.

## Primer inicio

1. **Idioma.** Elige inglés o español. Se puede cambiar después en Ajustes › General.
2. **Arranque.** La pantalla de carga muestra cada paso. La primera vez descarga los recursos del launcher (videos de fondo, retratos de personajes, iconos de clase y logos de los cores de servidor, unos 18 MB) en la carpeta de datos, con el tamaño y la velocidad bajo la barra de progreso. Sin conexión a internet el launcher arranca igual y los descarga la próxima vez.
3. **SDK.** Cuando una función necesita WoWControlSDK, su sección ofrece instalarlo. La pestaña SDK de Ajustes muestra la versión instalada y si sus archivos coinciden con la release publicada.

![Pantalla de carga](assets/boot-standard.png)

## Añadir tu primer juego

1. Abre **Juegos** y pulsa **Añadir juego**.
2. Elige la expansión: se rellenan su logo, su caja, su icono y su video de fondo, y la vista previa de la izquierda muestra cómo se verá Inicio.
3. Elige el ejecutable del juego (`Wow.exe`) y pulsa **Añadir**.

El juego aparece en Inicio. Pulsa **Jugar** para iniciarlo. Consulta [Juegos](games.md) para la configuración del juego y [Cuentas](accounts.md) para iniciar sesión automáticamente.

## Carpeta de datos

Todo lo que guarda el launcher está en `%APPDATA%\com.zforge.launcher`:

| Ruta | Contenido |
| --- | --- |
| `config.json` | Preferencias del launcher |
| `zforge.db` | Juegos, su configuración, cuentas, personajes guardados y elecciones de lanzamiento (SQLite) |
| `resources/` | Recursos descargados en el arranque: videos, retratos, iconos de clase, logos de cores |
| `tools/` | Versiones instaladas de WoWControlSDK y los manifiestos de release con los que se verifican |
| `themes/` | Temas instalados |
| `assets/custom/` | Imágenes y videos que elegiste para tus juegos |
| `addon_audit.json` | Resultados guardados del análisis de addons |
| `shortcuts/` | Iconos de los accesos directos del escritorio |

Las contraseñas de las cuentas no están en esta carpeta: se guardan en el Administrador de credenciales de Windows como `ZForge/account/<id>`. Los registros se escriben en `%LOCALAPPDATA%\com.zforge.launcher\logs`.

## Desinstalar

Quita ZForge desde Configuración › Aplicaciones de Windows. La carpeta de datos se conserva; borra `%APPDATA%\com.zforge.launcher` para quitar tus juegos y preferencias, y las entradas `ZForge/account/*` del Administrador de credenciales para quitar las contraseñas guardadas.
