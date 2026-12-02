# Temas del launcher

Un tema cambia cómo se ve y cómo suena ZForge. Puede recolorear el launcher y cargar fuentes, poner texturas en cualquier parte de la interfaz (botones, diálogos, la barra lateral, el botón Jugar…), reemplazar iconos y retratos, cambiar textos y reproducir sonidos cuando pasa algo: un clic, una vista que se abre, una notificación que llega. Todas las partes son opcionales, así que un tema puede ser tan pequeño como unos pocos colores.

El launcher no incluye recursos del juego. Cada tema trae sus propias imágenes, fuentes y sonidos; las imágenes pueden ser las texturas `.blp` del propio juego.

El [editor de temas](https://zerik-official.github.io/ZForge/theme-editor) de la web crea temas sin escribir JSON: elige cualquier parte de una vista previa del launcher, cambia su aspecto, añade imágenes, sonidos y hooks, y exporta un zip listo para importar. También abre zips de temas existentes.

## Instalar

- **Importar**: Ajustes → Apariencia → *Importar .zip*. El zip debe tener `theme.json` en su raíz o dentro de una única carpeta superior. Un tema con el mismo `id` se reemplaza.
- **Copiar**: abre *Carpeta de temas* (`%APPDATA%\com.zforge.launcher\themes`) y copia ahí la carpeta del tema. El nombre de la carpeta debe coincidir con el `id`.

Elige el tema con *Usar*. Los temas no válidos aparecen con el motivo y no se pueden usar; si el tema activo se rompe, el launcher vuelve al tema por defecto. El volumen de los sonidos del tema se ajusta en Ajustes → Apariencia → *Sonidos del tema*; a 0 no suena nada.

## Carpeta

Un tema de versión 2 reparte sus partes en archivos junto a `theme.json`. Todos son opcionales salvo `theme.json`:

```text
themes/
└── mi-tema/
    ├── theme.json      nombre, versión y demás datos del tema
    ├── tokens.json     colores, tamaños y fuentes
    ├── elements.json   aspecto de cada parte de la interfaz
    ├── events.json     sonidos y animaciones cuando pasa algo
    ├── icons.json      iconos de clase, retratos e imágenes de notificaciones
    ├── texts.json      textos que reemplazan a los del launcher
    ├── controls.json   imágenes de casillas, deslizadores, desplegables y pestañas
    ├── layouts.json    diseños de las categorías de la configuración del juego
    ├── boot.json       modelo y texturas del monolito de arranque
    ├── theme.css       CSS extra para los elementos con nombre
    ├── icon.png
    ├── images/  sounds/  fonts/  previews/
```

Cada archivo se referencia con una ruta relativa a la carpeta del tema. Las rutas no pueden salir de la carpeta. Imágenes: `png`, `jpg`, `jpeg`, `webp`, `gif` y `blp`. Sonidos: `ogg`, `mp3` y `wav`. Fuentes: `ttf`, `otf`, `woff`, `woff2`. Modelos: `glb`. Un zip tiene un límite de 64 MiB y 2000 archivos, cada JSON de 512 KiB y `theme.css` de 256 KiB.

Las imágenes BLP (el formato de texturas del juego) se convierten a PNG la primera vez que se carga el tema y se guardan en la carpeta `.cache` del tema; se vuelven a convertir cuando cambia el archivo BLP. Solo se usa el primer mipmap.

Un archivo `icon.*` en la carpeta del tema (en cualquiera de los formatos de imagen anteriores) se muestra junto al tema en la lista, salvo que `icon` apunte a otro archivo.

Los temas de versión 1, con todo en `theme.json`, siguen funcionando. Un tema de versión 2 también puede escribir cualquier parte dentro de `theme.json` con los nombres de abajo; un archivo aparte reemplaza esa parte (`events.json`, `controls.json`, `boot.json`) o se suma a ella (las demás).

## theme.json

| Campo | Tipo | Obligatorio | Descripción |
| --- | --- | --- | --- |
| `schemaVersion` | entero | Sí | `2`; `1` para temas sin las partes de abajo |
| `id` | texto | Sí | Minúsculas, dígitos, `-` y `_`, hasta 64 caracteres. `dark` está reservado |
| `name` | texto | Sí | Nombre que se muestra en la lista |
| `author`, `version`, `description` | texto | No | Se muestran en la lista y en los detalles del tema |
| `requires` | texto | No | Versiones del launcher que admite el tema, ver abajo. Cualquier versión si falta |
| `icon` | texto | No | Icono de la lista; por defecto el archivo `icon.*` de la carpeta |
| `previews` | lista | No | Capturas que se muestran en los detalles del tema, en orden |
| `colors`, `tokens`, `fonts`, `typography` | | No | O `tokens.json`, ver [Tokens](#tokens) |
| `elements` | objeto | No | O `elements.json`, ver [Elementos](#elementos) |
| `events` | objeto | No | O `events.json`, ver [Eventos y sonidos](#eventos-y-sonidos) |
| `icons` | objeto | No | O `icons.json`, ver [Iconos](#iconos) |
| `texts` | objeto | No | O `texts.json`, ver [Textos](#textos) |
| `controls` | objeto | No | O `controls.json`, ver [Controles](#controles) |
| `layouts` | objeto | No | O `layouts.json`, ver [Diseños](#diseños) |
| `boot` | objeto | No | O `boot.json`, ver [Animación de arranque](#animación-de-arranque) |

### Versión del launcher

`requires` es un requisito en sintaxis [semver](https://docs.rs/semver/latest/semver/struct.VersionReq.html), así que un mínimo y un máximo caben en una clave. Separa varios comparadores con comas:

| `requires` | Significado |
| --- | --- |
| `>=0.2.0` | ZForge 0.2.0 o posterior |
| `<=1.0.0` | Hasta ZForge 1.0.0 |
| `>=0.2.0, <=1.0.0` | De la 0.2.0 a la 1.0.0, ambas incluidas |
| `^0.2` | Cualquier versión 0.2.x |

Un tema cuyo requisito no cumple el launcher se muestra como no compatible y no se puede usar. Un requisito no válido hace que el tema no sea válido.

## Tokens

`tokens.json` reúne los colores, tamaños y fuentes que usa todo el launcher:

```json
{
  "colors": { "primary": "#c8a24a", "bg": "#0b0806" },
  "sizes": { "radius": "6px", "shadow-lg": "0 18px 50px rgba(0, 0, 0, 0.6)" },
  "fonts": [{ "family": "Friz", "file": "fonts/friz.ttf" }],
  "typography": { "body": "Friz", "heading": "Friz" }
}
```

En `theme.json` las mismas partes son `colors`, `tokens` (los tamaños), `fonts` y `typography`.

- **Colores**: las claves son los tokens del launcher sin `--`: `bg`, `bg-soft`, `bg-card`, `bg-elevated`, `bg-hover`, `bg-input`, `border`, `border-soft`, `border-strong`, `primary`, `primary-hover`, `primary-active`, `on-primary` (texto e iconos sobre `primary`), `primary-dim`, `primary-soft`, `primary-glow`, `accent`, `accent-dim`, `accent-glow`, `success`, `warning`, `danger`, `info`, `text`, `text-soft`, `muted`, `muted-2`, `muted-3`, `scroll-track`, `scroll-thumb`, `scroll-thumb-hover`. Los valores son colores CSS como `#c8a24a` o `rgba(200, 162, 74, 0.25)`.
- **Tamaños**: `radius-sm`, `radius`, `radius-lg`, `radius-xl` (radio de las esquinas) y `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-glow` (`box-shadow` de CSS).
- **Fuentes**: `family` es el nombre que usan `typography` y los elementos; `body` es la familia del texto y `heading` la de títulos y etiquetas.

Ningún valor acepta `url(...)`.

## Imágenes

Una **imagen** se dibuja estirada a su caja:

```json
{ "file": "img/check.png", "width": 22, "height": 22 }
```

Un **marco** es una imagen de nueve partes: las esquinas mantienen su tamaño y los bordes y el centro se estiran. `slice` va en píxeles de la imagen y `border` en píxeles de pantalla, ambos como arriba, derecha, abajo, izquierda. `border` vale por defecto `slice`, y `fill: false` deja el centro vacío.

```json
{ "file": "img/panel.png", "slice": [16, 16, 16, 16], "border": [12, 12, 12, 12], "fill": true }
```

## Elementos

Cada parte de la interfaz que un tema puede cambiar tiene un nombre. `elements.json` le da a cada nombre su aspecto:

```json
{
  "home.play": {
    "background": { "frame": { "file": "images/button.blp", "slice": [14, 18, 14, 18] } },
    "color": "#f3dc9a",
    "textTransform": "uppercase",
    "states": {
      "hover": { "background": { "frame": { "file": "images/button-hover.blp", "slice": [14, 18, 14, 18] } } },
      "active": { "transform": "translateY(1px)" }
    },
    "variants": { "glow": { "shadow": "0 0 36px #f3dc9a" } }
  },
  "modal": { "background": { "frame": { "file": "images/panel.png", "slice": [24, 24, 24, 24], "border": [12, 12, 12, 12] } } },
  "sidebar": { "background": { "image": { "file": "images/leather.png", "size": "256px 256px", "repeat": "repeat" } } }
}
```

### Nombres

| Nombre | Parte de la interfaz |
| --- | --- |
| `window` | Toda la ventana del launcher |
| `windowbar` | Franja con los botones de minimizar y cerrar |
| `windowbar.button` | Botón de minimizar |
| `windowbar.close` | Botón de cerrar |
| `sidebar` | Navegación lateral |
| `sidebar.brand` | Logo y nombre arriba de la barra lateral |
| `sidebar.item` | Entradas Inicio, Juegos, Addons y Ajustes; `selected` es la vista abierta |
| `sidebar.subitem` | Pestañas de Ajustes; `selected` es la pestaña abierta |
| `sidebar.game` | Estado del juego abajo de la barra lateral |
| `main` | Zona a la derecha de la barra lateral |
| `home` | Vista de inicio |
| `home.video` | Vídeo de fondo del juego |
| `home.background` | Capa sobre el vídeo, vacía por defecto: ponle una imagen para reemplazar el vídeo |
| `home.shade` | Degradado que oscurece los bordes del inicio |
| `home.logo` | Logo del juego; `image` lo reemplaza |
| `home.message` | Error de inicio de sesión sobre la barra |
| `home.bar` | Barra inferior con la cuenta, Jugar, opciones y dock |
| `home.account` | Selector de cuenta, reino y personaje |
| `home.play` | Botón Jugar |
| `home.options` | Botón de ajustes del juego |
| `home.dock` | Dock de juegos |
| `home.dock.item` | Juego del dock; `selected` es el juego elegido |
| `games.page` | Vista de juegos |
| `games.card` | Tarjeta de un juego |
| `addons.page` | Vista de addons |
| `addons.row` | Fila de un addon |
| `settings.page` | Página de una pestaña de ajustes |
| `settings.title` | Título de una página de ajustes |
| `settings.group` | Caja que agrupa filas de ajustes |
| `settings.row` | Fila de un ajuste |
| `button.primary` | Botones principales de diálogos y páginas |
| `button.secondary` | Botones secundarios, como Cancelar |
| `button.danger` | Botones de confirmar acciones destructivas |
| `input` | Campos de texto |
| `modal.overlay` | Capa oscura detrás de un diálogo |
| `modal` | Caja del diálogo |
| `modal.header` | Barra de título de un diálogo |
| `modal.body` | Contenido de un diálogo |
| `modal.footer` | Botones de un diálogo |
| `splash` | Pantalla de arranque |
| `splash.progress` | Relleno de la barra de progreso del arranque |
| `splash.message` | Paso que se muestra durante el arranque |
| `tooltip` | Tooltips |

### Propiedades

| Propiedad | Valor |
| --- | --- |
| `background` | `color` (un color o degradado CSS), `image` (`file`, y opcionalmente `size`, `position`, `repeat` como en CSS) o `frame` (un [marco](#imágenes) nine-slice), para poner una textura en el elemento |
| `color` | Color del texto y los iconos |
| `border`, `radius`, `padding` | `border`, `border-radius` y `padding` de CSS |
| `opacity` | De `0` a `1` |
| `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing`, `textTransform` | Texto; `fontFamily` es una familia que carga el tema o que está instalada |
| `shadow`, `textShadow` | `box-shadow` y `text-shadow` de CSS |
| `filter` | `filter` de CSS, como `brightness(1.15)` |
| `backdropBlur` | Desenfoque de lo que hay detrás del elemento, como una longitud tipo `12px` |
| `transform`, `transition` | `transform` y `transition` de CSS |
| `animation` | `animation` de CSS con un `@keyframes` de [`theme.css`](#themecss) |
| `cursor` | Una palabra clave de cursor de CSS |
| `image` | Una [imagen](#imágenes) que se muestra en lugar de la del elemento, para imágenes como `home.logo` |
| `hidden` | `true` oculta el elemento |

Los valores se comprueban: no pueden usar `url(...)`, escapes, `;`, `{` ni `}`, así que un tema no puede llegar a nada fuera de sus propios archivos.

- **Estados**: `states` define el aspecto en `hover` (el puntero encima), `active` (mientras se pulsa), `selected` (la vista, pestaña o juego actual), `disabled` y `focus` (foco del teclado). Un estado solo lista lo que cambia.
- **Variantes**: `variants` da nombre a aspectos extra que activan los [eventos](#eventos-y-sonidos), por ejemplo un brillo al pulsar Jugar.

## Iconos

`icons.json` reemplaza las imágenes de personajes y notificaciones del launcher:

```json
{
  "classes": { "1": "icons/warrior.blp", "8": "icons/mage.png" },
  "portraits": { "4-1": "icons/nightelf-female.png" },
  "notifications": { "whisper": "images/whisper.png", "ready_check": "images/ready-check.png" }
}
```

- `classes`: iconos de clase por id de clase (1 guerrero, 2 paladín, 3 cazador, 4 pícaro, 5 sacerdote, 6 caballero de la muerte, 7 chamán, 8 mago, 9 brujo, 11 druida).
- `portraits`: retratos de personaje por id de raza y sexo (`0` hombre, `1` mujer), como `raza-sexo`.
- `notifications`: la imagen de cada tipo de [notificación de Windows](notifications.md), en lugar del retrato del otro jugador. Los tipos están en [Eventos y sonidos](#eventos-y-sonidos).

Se ven en todos los sitios donde el launcher dibuja personajes y en las notificaciones de Windows.

## Textos

`texts.json` reemplaza textos del launcher por idioma (`en`, `es`) y clave de traducción:

```json
{ "en": { "common.play": "Enter the realm" }, "es": { "common.play": "Entrar al reino" } }
```

Las claves son las de los archivos de traducción del launcher, `app/src/locales/en.json` y `es.json`, escritas con puntos. Un texto tiene como mucho 500 caracteres.

## Eventos y sonidos

`events.json` reproduce sonidos, animaciones y variantes cuando pasa algo, y repite un sonido de ambiente en una vista:

```json
{
  "on": [
    { "event": "click", "target": "home.play", "do": [
      { "sound": { "file": "sounds/click.ogg", "volume": 0.8 } },
      { "variant": { "target": "home.play", "variant": "glow", "duration": 1200 } }
    ] },
    { "event": "hover", "target": "sidebar.item", "do": [{ "sound": { "file": "sounds/hover.ogg", "volume": 0.3 } }] },
    { "event": "view", "value": "settings", "do": [{ "animate": { "target": "settings.title", "animation": "rise", "duration": 450 } }] },
    { "event": "notification", "value": "whisper", "do": [{ "sound": { "file": "sounds/whisper.ogg" } }] }
  ],
  "ambience": { "settings": { "file": "sounds/forge.ogg", "volume": 0.35, "fade": 800 } }
}
```

| Evento | Cuándo | `target` o `value` |
| --- | --- | --- |
| `click` | Se pulsa un elemento | `target`: el [elemento](#nombres). Los contenedores también cuentan: un clic en un botón de la barra lateral ejecuta también las reglas de `sidebar` |
| `hover` | El puntero entra en un elemento | `target`: el elemento |
| `focus` | Un elemento recibe el foco del teclado | `target`: el elemento |
| `view` | Se abre una vista o pestaña de ajustes | `value`: `home`, `games`, `addons`, `settings`, o una pestaña como `settings.appearance`. `settings` vale para todas las pestañas |
| `session` | El juego cambia de fase | `value`: `launching`, `login`, `realm_list`, `character_select`, `character_create`, `loading`, `in_world`, `running` (iniciado sin el SDK) o `idle` (cerrado) |
| `boot` | El launcher terminó de arrancar | |
| `notification` | Se muestra una notificación de Windows | `value`: `friend_online`, `friend_offline`, `whisper`, `invite`, `summon`, `proposal`, `trade`, `trade_opened`, `duel`, `battleground`, `arena`, `ready_check`, `ready_check_expiring`, `auth_code` o `auth_matrix` |
| `update` | Hay una versión nueva del launcher | |

Sin `value`, una regla de `view`, `session` o `notification` se ejecuta para cualquier valor.

Cada entrada de `do` es una acción:

| Acción | Campos |
| --- | --- |
| `sound` | `file`, y `volume` de `0` a `1` (por defecto `1`), multiplicado por el volumen de sonidos del tema de los ajustes |
| `stopSounds` | `true` detiene los sonidos del tema que estén sonando |
| `animate` | Elemento `target`, `animation` (un `@keyframes` de `theme.css`) y `duration` en milisegundos (por defecto 600) |
| `variant` | Elemento `target`, nombre de `variant` de sus `variants` y `duration` en milisegundos; sin `duration` sigue activa hasta que otra variante la reemplaza |

`ambience` repite un sonido mientras una vista está abierta, por nombre de vista como en los eventos `view`; `settings` suena en todas las pestañas de ajustes salvo que una tenga el suyo. `fade` es el tiempo en milisegundos que tarda el sonido en entrar y salir.

Cuando un tema pone un sonido a un tipo de notificación, esa notificación se muestra sin el sonido de Windows; una regla `notification` sin `value` las silencia todas.

## theme.css

Para lo que no cubren los archivos JSON, `theme.css` añade CSS, con límites:

- Las reglas deben apuntar a elementos con nombre: cada selector empieza por `[data-zf`, como `[data-zf="home.play"]:hover span`. Las variantes son `[data-zf-variant~="glow"]` y el estado seleccionado `[data-selected="true"]`.
- `:root` solo puede definir variables (`--nombre: valor`).
- Se permiten `@keyframes`, `@font-face` y `@media`; cualquier otra regla `@` se rechaza.
- `url(...)` debe apuntar a un archivo del tema, con ruta relativa.
- Se rechazan los escapes (`\`), `expression`, `javascript:`, `behavior` y el HTML.

Una hoja que incumple una regla invalida el tema, con el motivo en la lista.

```css
@keyframes rise {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

[data-zf="home.play"] { animation: pulse 1.8s ease-in-out infinite alternate; }
```

## Controles

| Control | Campos |
| --- | --- |
| `checkbox` | Imágenes `box` y `check`; opcionales `hover` (caja bajo el puntero) y `checkDisabled` |
| `slider` | Marco `track` e imagen `thumb` |
| `select` | Marco `frame` para el desplegable y su lista; imagen `arrow` opcional |
| `tab` | Marcos `active` e `inactive` para las pestañas de categorías de la configuración |
| `panel` | Marco dibujado alrededor de las secciones de un diseño |

Se aplican en todos los lugares donde el launcher usa esos controles.

## Diseños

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

## Animación de arranque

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

## Ejemplos

- [`themes/forge`](../themes/forge/theme.json) usa todas las partes de un tema de versión 2: texturas de bronce en los botones, marcos de piedra en los diálogos y los grupos de ajustes, una barra lateral de cuero, sonidos para clics, hover, susurros y comprobaciones de listos, ambiente de forja en los ajustes, imágenes en las notificaciones, un texto propio y animaciones en `theme.css`. Sus imágenes y sonidos los genera `app/scripts/themes/generate_forge_example.py`.
- [`themes/example`](../themes/example/theme.json) es un tema de versión 1 que recolorea el launcher en dorado y coloca las categorías *Gráficos* y *Efectos* en paneles.

Los dos se pueden comprimir en zip e importar tal cual.
