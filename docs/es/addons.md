# Addons

**Addons** gestiona los addons instalados en la carpeta `Interface\AddOns` de un juego.

![Addons](assets/addons.png)

## Gestor

1. Elige el juego, la cuenta y, si quieres, un personaje. Las cuentas y los personajes salen de las carpetas `WTF\Account` del juego, así que inicia sesión una vez con el juego antes. Ambas listas tienen buscador.
2. Activa o desactiva addons. El launcher escribe `Nombre: enabled` o `Nombre: disabled` en el mismo `AddOns.txt` que usa la lista de addons del juego: el de la cuenta, o el del personaje para un solo personaje. El resto de líneas del archivo se conserva.
3. Usa el buscador y los filtros **Todos**, **Activados**, **Desactivados** y **Con problemas**, y **Activar los mostrados** / **Desactivar los mostrados** para los addons visibles.

Cada addon muestra su título, versión, autor y notas, con etiquetas de carga bajo demanda, otra versión de interfaz y dependencias que faltan.

| Acción | Efecto |
| --- | --- |
| **Instalar zip** | Instala cada carpeta del zip que tenga un `.toc` con su mismo nombre, hasta cuatro niveles de profundidad, reemplazando los addons con el mismo nombre. Se rechazan archivos de más de 1 GiB o con más de 50 000 entradas |
| **Borrar** | Quita la carpeta del addon tras una confirmación. Su configuración guardada en `WTF` se conserva |
| **Abrir carpeta** | Abre `Interface\AddOns` |

Cierra el juego antes de cambiar addons: vuelve a escribir la lista de addons al cerrarse. La vista avisa mientras el juego elegido está abierto.

## Análisis de addons

Al arrancar, ZForge lee el código de los addons instalados buscando problemas en el `.toc` y llamadas que pueden actuar sobre tus objetos, tu oro o tu hermandad sin que te des cuenta. Los resultados se guardan por addon y solo se vuelven a leer los addons cuyos archivos cambiaron. Se puede desactivar en Ajustes › General.

Los addons con hallazgos llevan una insignia según la gravedad; al abrirla se ve cada hallazgo con el archivo, la línea y el código donde aparece, y qué significa la regla.

| Gravedad | Reglas |
| --- | --- |
| Riesgo | Borra objetos (`DeleteCursorItem`); envía oro por correo (`SetSendMailMoney`); entrega oro (`PickupPlayerMoney`, `AddTradeMoney`, `SetTradeMoney`); retira oro del banco de hermandad; confirma diálogos por ti (`StaticPopup_OnClick`) |
| Revisar | Gestiona la hermandad (expulsa, degrada, cambia el líder, la disuelve); acepta comercios; ejecuta código recibido de otros jugadores; código empaquetado u ofuscado |
| Comprobar | Envía correo; ejecuta código generado (`loadstring`, `RunScript`); cierra sesión o el juego; usa la casa de subastas; cambia el entorno de funciones (`setfenv`) |
| `.toc` | Falta el `.toc`, archivos listados que no existen, sin versión de interfaz, dependencias que faltan, hecho para otra versión |

El análisis solo cuenta llamadas reales a las funciones del juego, ignorando comentarios y texto. Muchas de estas llamadas tienen usos legítimos, como una opción de *borrar objetos grises* que activas tú o un addon de correo que envía lo que escribes, así que un hallazgo es un motivo para revisar, no la prueba de que un addon sea dañino.
