# Juegos

## Inicio

Inicio muestra el juego elegido con su video de fondo y su logo. La barra inferior tiene, de izquierda a derecha:

- **Elección de lanzamiento**: la cuenta, el reino y el personaje con los que arranca el juego, o ninguna para empezar en la pantalla de inicio de sesión. Ver [Cuentas](accounts.md).
- **Jugar**: inicia el juego. Mientras corre, el botón muestra la fase de la sesión: iniciando, login, eligiendo reino, selección de personaje, cargando o en el mundo.
- **Configuración del juego** (engranaje): la configuración descrita abajo.
- **Dock**: un icono por cada juego mostrado en Inicio, cuando hay más de uno. Pulsa un icono para elegir ese juego; arrastra los iconos para reordenarlos (se puede desactivar en Ajustes › General).

![Inicio](assets/home.png)

Si el juego elegido usa un WoWControlSDK cuyos archivos no coinciden con su release publicada, Jugar pregunta antes de iniciarlo. Ver [Integridad del SDK](settings.md#sdk).

## Lista de juegos

**Juegos** muestra cada cliente con su expansión y si está en Inicio. Cada tarjeta se puede editar, borrar y usar para crear un acceso directo en el escritorio.

![Juegos](assets/games.png)

### Añadir o editar un juego

El diálogo del juego tiene una vista previa en vivo a la izquierda y el formulario a la derecha:

| Campo | Descripción |
| --- | --- |
| Expansión | Classic, The Burning Crusade o Wrath of the Lich King. Al elegirla se rellenan sus recursos por defecto |
| Nombre | Se muestra en Inicio, en la barra lateral y en los accesos directos |
| Ejecutable | El `Wow.exe` del cliente |
| Video de fondo, logo, icono | Recursos incluidos, o tu propio archivo con el botón de subir (se copia en `assets/custom`) |
| Mostrar en la pantalla de inicio | Añade el juego al dock de Inicio |

![Añadir juego](assets/add-game.png)

## Configuración del juego

El engranaje de Inicio abre la configuración del juego elegido, agrupada en categorías:

| Categoría | Contenido |
| --- | --- |
| Lanzamiento | Argumentos extra, prioridad del proceso y vaciar la carpeta `Cache` antes de iniciar |
| Servidor | Realmlist y reino. Los realmlists que no están en el catálogo de servidores se pueden guardar para juegos posteriores |
| Gráficos | Resolución, tasa de refresco, modo ventana, sincronización vertical y multimuestreo |
| Efectos | Distancia de visión, detalle del entorno y del terreno, sombras, texturas y filtrado, clima, partículas y los efectos de brillo y de muerte |
| Sonido | Qué suena (efectos, música, ambiente, voces), dispositivo de salida, calidad y canales, y los volúmenes |

El launcher escribe esta configuración en el `WTF\Config.wtf` y el `realmlist.wtf` del cliente, conservando cada línea que no gestiona. Al arrancar la compara con los archivos: si el juego cambió su configuración, un diálogo pregunta si quedarse con la del juego o con la del launcher.

Los temas pueden dibujar las categorías Gráficos y Efectos con sus propios paneles; ver [Temas](themes.md#diseños).

## Accesos directos

**Crear acceso directo** en la tarjeta de un juego crea un acceso directo en el escritorio con el icono del juego:

| Al abrirlo | Efecto |
| --- | --- |
| Abrir el launcher en este juego | Abre ZForge, o lo trae al frente, con el juego elegido en Inicio |
| Lanzar el juego | Abre ZForge e inicia el juego al momento, con la última elección de lanzamiento del juego o con la cuenta, el reino y el personaje elegidos en el diálogo, opcionalmente en segundo plano |

Los accesos directos pasan la elección como argumentos de línea de comandos (`--game`, `--launch`, `--account`, `--realm`, `--character`, `--headless`). Solo puede haber un ZForge abierto: abrir un acceso directo mientras está abierto le pasa los argumentos al launcher que ya corre.
