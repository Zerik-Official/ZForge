# Rich Presence

Con Rich Presence activado, Discord muestra en tu perfil lo que estás haciendo en el juego. Necesita Discord abierto en el mismo equipo y, para los detalles, un cliente 3.3.5a con WoWControlSDK; sin el SDK solo muestra que estás jugando.

![Ajustes de Rich Presence](assets/rich-presence.png)

## Qué muestra Discord

| Momento | Primera línea | Segunda línea | Imágenes |
| --- | --- | --- | --- |
| Iniciando | Iniciando World of Warcraft | | Icono de WoW |
| Login, lista de reinos, selección de personaje, creación de personaje | La pantalla | | Icono de WoW, con el logo del servidor o de su core (AzerothCore, TrinityCore) como imagen pequeña |
| Pantalla de carga | En una pantalla de carga | Porcentaje de carga | La imagen de la pantalla de carga |
| En el mundo | Nombre, nivel y experiencia | Estado y grupo, como *Ausente · En grupo (2 de 5)* | La zona, con el icono de la clase como imagen pequeña |

Al pasar el ratón por la imagen grande se ve la zona y la subzona, o la mazmorra con su dificultad; por la pequeña, la raza y la clase. Al lado cuenta el tiempo desde que se inició el juego.

Las actualizaciones siguen el límite de Discord (una cada pocos segundos), así que un cambio en el juego puede tardar un momento en verse. Justo después de una pantalla de carga, su imagen se mantiene hasta conocer la zona.

## Vista previa

La pestaña Rich Presence dibuja la actividad como la muestra Discord en un perfil. La secuencia recorre cada momento de una sesión de ejemplo (iniciando, login, reinos, personajes, creación de personaje, carga, en el mundo, en grupo o banda, una mazmorra heroica, en combate, ausente y muerto); los controles avanzan por ella o dejan fijo un momento. Mientras juegas, **Ahora mismo** muestra tu sesión real.

## Privacidad

| Opción | Efecto |
| --- | --- |
| Ubicación | **Exacta** (zona, subzona y dificultad), **Solo la zona**, **Zona aleatoria** u **Oculta** |
| Nombre del personaje | Sin él solo se muestra el nivel |
| Nivel y experiencia | El nivel, y el porcentaje para el siguiente por debajo del nivel máximo |
| Raza y clase | El icono de clase con la raza y la clase al pasar el ratón |
| Estado | En combate, muerto, fantasma o ausente |
| Grupo | Grupo o banda y su tamaño |
| Tiempo de juego | Cuánto tiempo lleva abierto el juego |

**Zona aleatoria** muestra una zona de tu expansión en lugar de la real, elegida de nuevo cada vez que cambias de zona, para que otros jugadores no puedan encontrarte desde Discord. Con **Zona aleatoria** u **Oculta**, las pantallas de carga tampoco muestran a dónde vas.
