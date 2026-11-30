# Temas del launcher

Un tema cambia el aspecto de ZForge: los colores y las fuentes de todo el launcher, las imágenes de los controles compartidos y la disposición de las categorías de la configuración del juego. Todas las partes son opcionales, así que un tema puede ser tan pequeño como unos pocos colores.

El launcher no incluye recursos del juego. Cada tema trae sus propias imágenes y fuentes.

## Instalar

- **Importar**: Ajustes → Apariencia → *Importar .zip*. El zip debe tener `theme.json` en su raíz o dentro de una única carpeta superior. Un tema con el mismo `id` se reemplaza.
- **Copiar**: abre *Carpeta de temas* (`%APPDATA%\com.zforge.launcher\themes`) y copia ahí la carpeta del tema. El nombre de la carpeta debe coincidir con el `id`.

Elige el tema con *Usar*. Los temas no válidos aparecen con el motivo y no se pueden usar; si el tema activo se rompe, el launcher vuelve al tema por defecto.

## Carpeta

```text
themes/
└── my-theme/
    ├── theme.json
    ├── icon.png
    ├── previews/
    │   └── settings.png
    ├── img/
    │   ├── checkbox-box.png
    │   └── ...
    └── fonts/
        └── body.ttf
```

Cada archivo se indica con una ruta relativa a la carpeta del tema. Las rutas no pueden salir de la carpeta. Imágenes: `png`, `jpg`, `jpeg`, `webp`, `gif` y `blp`. Fuentes: `ttf`, `otf`, `woff`, `woff2`. Modelos: `glb`. Un zip está limitado a 64 MiB y 2000 archivos.

Las imágenes BLP (el formato de texturas del juego) se convierten a PNG la primera vez que se carga el tema y se guardan en la carpeta `.cache` del tema; se vuelven a convertir cuando cambia el archivo BLP. Solo se usa el primer mipmap.

Un archivo `icon.*` en la carpeta del tema (cualquiera de los formatos de imagen anteriores) se muestra junto al tema en la lista, salvo que `icon` apunte a otro archivo.

## theme.json

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `schemaVersion` | entero | Sí | Siempre `1` |
| `id` | texto | Sí | Minúsculas, dígitos, `-` y `_`, hasta 64 caracteres. `dark` está reservado |
| `name` | texto | Sí | Nombre mostrado en la lista |
| `author`, `version`, `description` | texto | No | Se muestran en la lista y en los detalles del tema |
| `requires` | texto | No | Versiones del launcher que admite el tema, ver abajo. Cualquier versión si no está |
| `icon` | texto | No | Icono mostrado en la lista; por defecto el archivo `icon.*` de la carpeta |
| `previews` | lista | No | Capturas mostradas en los detalles del tema, en orden |
| `colors` | objeto | No | Tokens de color, ver abajo |
| `fonts` | lista | No | Fuentes `{ "family", "file" }` a cargar |
| `typography` | objeto | No | `body` y `heading`: familias usadas para el texto y para títulos y etiquetas |
| `controls` | objeto | No | Imágenes de los controles compartidos |
| `layouts` | objeto | No | Diseños por id de categoría de la configuración |
| `boot` | objeto | No | Modelo y texturas del monolito de la pantalla de carga 3D |

### Versión del launcher

`requires` es un requisito en sintaxis [semver](https://docs.rs/semver/latest/semver/struct.VersionReq.html), así que un mínimo y un máximo caben en una clave. Separa varios comparadores con comas:

| `requires` | Significado |
| --- | --- |
| `>=0.2.0` | ZForge 0.2.0 o posterior |
| `<=1.0.0` | Hasta ZForge 1.0.0 |
| `>=0.2.0, <=1.0.0` | De la 0.2.0 a la 1.0.0, ambas incluidas |
| `^0.2` | Cualquier versión 0.2.x |

Un tema cuyo requisito no cumple el launcher se muestra como no compatible y no se puede usar. Un requisito no válido hace que el tema no sea válido.

### Colores

Las claves son los tokens del launcher sin `--`: `bg`, `bg-soft`, `bg-card`, `bg-elevated`, `bg-hover`, `bg-input`, `border`, `border-soft`, `border-strong`, `primary`, `primary-hover`, `primary-active`, `on-primary` (texto e iconos dibujados sobre `primary`), `primary-dim`, `primary-soft`, `primary-glow`, `accent`, `accent-dim`, `accent-glow`, `success`, `warning`, `danger`, `info`, `text`, `text-soft`, `muted`, `muted-2`, `muted-3`, `scroll-track`, `scroll-thumb`, `scroll-thumb-hover`.

Los valores son colores CSS como `#c8a24a` o `rgba(200, 162, 74, 0.25)`; no se acepta `url(...)`.

### Imágenes

Una **imagen** se dibuja estirada a su caja:

```json
{ "file": "img/check.png", "width": 22, "height": 22 }
```

Un **marco** es una imagen de nueve partes: las esquinas mantienen su tamaño y los bordes y el centro se estiran. `slice` va en píxeles de la imagen y `border` en píxeles de pantalla, ambos como arriba, derecha, abajo, izquierda. `border` vale por defecto `slice`, y `fill: false` deja el centro vacío.

```json
{ "file": "img/panel.png", "slice": [16, 16, 16, 16], "border": [12, 12, 12, 12], "fill": true }
```

### Controles

| Control | Campos |
| --- | --- |
| `checkbox` | Imágenes `box` y `check`; opcionales `hover` (caja bajo el puntero) y `checkDisabled` |
| `slider` | Marco `track` e imagen `thumb` |
| `select` | Marco `frame` para el desplegable y su lista; imagen `arrow` opcional |
| `tab` | Marcos `active` e `inactive` para las pestañas de categorías de la configuración |
| `panel` | Marco dibujado alrededor de las secciones de un diseño |

Se aplican en todos los lugares donde el launcher usa esos controles.

### Diseños

Un diseño reemplaza cómo se dibuja una categoría de la ventana de configuración del juego. Las claves son ids de categoría del esquema de configuración: `launch`, `server`, `graphics`, `effects`, `sound`. Las categorías sin diseño mantienen el aspecto por defecto.

```json
"layouts": {
  "graphics": {
    "width": 640,
    "height": 300,
    "sections": [
      {
        "title": "settings.categories.graphics",
        "x": 0, "y": 0, "width": 640, "height": 176,
        "framed": true,
        "controls": [
          { "setting": "resolution", "x": 16, "y": 36, "width": 295 }
        ]
      }
    ]
  }
}
```

- El lienzo mide `width` × `height` píxeles de diseño y se escala para caber en la ventana.
- Las secciones se colocan en el lienzo; los controles se colocan dentro de su sección.
- `title` es una clave de traducción del launcher, como `settings.categories.graphics`, o texto literal.
- `framed` (por defecto `true`) dibuja el marco `panel`, o una caja simple si no hay.
- `setting` es una clave del esquema de configuración (por ejemplo `resolution`, `refresh_rate`, `windowed`, `farclip`); las claves desconocidas se ignoran.

### Animación de arranque

La pantalla de carga **Monolito 3D** (Ajustes → Apariencia → Pantalla de carga) muestra un monolito rúnico flotante dibujado con WebGL en el color `primary` del tema, con rocas orbitando, brasas y un cañón en la niebla. Un tema puede reemplazar su modelo y las texturas de su cara frontal; para lo que falte se usa el monolito del launcher. La pantalla de carga estándar, el anillo de runas, se dibuja con los colores del tema y no tiene modelo.

```json
"boot": {
  "model": "boot/monolith.glb",
  "albedo": "boot/stone.png",
  "mask": "boot/energy.png"
}
```

- `model` es un glTF binario (`.glb`) con mallas de triángulos simples: posiciones, normales e índices. La primera malla es el monolito y necesita coordenadas de textura; las siguientes son las rocas que flotan alrededor. Se ignoran materiales, esqueletos y animaciones. El monolito mide unas 2 unidades de ancho y 2,5 de alto, centrado en el origen, con la cara frontal hacia +Z; la textura se proyecta plana sobre la cara frontal (u a lo ancho, v hacia abajo).
- `albedo` es la textura de color del monolito.
- `mask` es la textura de energía: el rojo marca los canales de las runas, el verde las grietas que brillan y el azul el orden en que se encienden las runas mientras avanza el arranque (el negro primero, el blanco al final).
- Los tamaños potencia de dos (por ejemplo 512 × 1024) permiten al launcher suavizar el brillo con mipmaps.

El monolito propio del launcher y sus texturas se generan con `app/scripts/boot/generate_monolith.py`, un punto de partida para uno nuevo. Con un tema activo la pantalla de carga 3D usa calidad media; el ajuste de calidad de Apariencia se aplica al aspecto integrado.

## Ejemplo

[`themes/example`](../themes/example/theme.json) recolorea el launcher en dorado y dibuja las categorías *Gráficos* y *Efectos* en paneles. No usa imágenes, así que se puede comprimir en zip e importar tal cual. Añade un `icon.png` y una lista `previews` para probar el icono de la lista y la vista de detalles.
