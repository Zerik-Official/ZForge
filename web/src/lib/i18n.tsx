import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/** Languages the site is written in. */
export type Lang = "en" | "es";

/** Key of the chosen language in `localStorage`. */
const STORAGE_KEY = "zforge.web.lang";

/** English texts of the site; the shape every other language follows. */
const en = {
  nav: {
    features: "Features",
    download: "Download",
    releases: "Releases",
    docs: "Docs",
    editor: "Theme editor",
    github: "Source code on GitHub",
    main: "Main",
    footer: "Site",
    home: "ZForge, home page",
    skip: "Skip to content",
    newTab: "(opens in a new tab)",
  },
  seo: {
    homeTitle: "ZForge, the launcher for WoW private server clients",
    homeDescription:
      "ZForge keeps your World of Warcraft private server clients in one place: automatic login, trusted addons, Discord Rich Presence and Windows notifications. Free and open source.",
    releasesDescription: "Every version of ZForge with its release notes and its Windows installer.",
    docsDescription: "{page}, in the ZForge documentation: how to use the launcher and how it works inside.",
  },
  hero: {
    title: "Your WoW clients, ready to play",
    lead: "ZForge keeps every private server client in one place. It logs in and enters the world with your character, manages your addons, shows your game on Discord and tells you about whispers and queues while you do something else.",
    download: "Download for Windows",
    docs: "Read the docs",
    expansions: "Expansion shown",
    stage: "The launcher home of each expansion",
    showing: "Showing {expansion}",
    meta: "Free and open source, for Windows 10 and 11.",
  },
  features: {
    title: "What it does for you",
    lead: "Everything happens from the launcher, with the same game files and the same addon list the client uses.",
    items: [
      {
        title: "Log in and enter the world for you",
        body: "Save your accounts per server, with the password in the Windows Credential Manager. Pick the realm and character next to Play, and ZForge logs in, answers the realm list and enters the world. It can even keep the window hidden until your character is in.",
        image: "launch",
      },
      {
        title: "Two-step codes without the game window",
        body: "When the server asks for your authenticator code or PIN, a notification with a code box appears, even if the game started hidden, and the launcher asks for it too when it is on screen. Type it once and the login goes on.",
        image: "auth-code",
      },
      {
        title: "Addons you can trust",
        body: "Turn addons on and off for the whole account or a single character, install zips and delete folders. On every start ZForge reads their code and points at anything that could delete items, move your gold or run code sent by other players.",
        image: "addons",
      },
      {
        title: "Your whole session on Discord",
        body: "From the login screen to loading screens and the zone you are in, with your character, group and class. Hide what you prefer, or show a random zone so nobody can find you. The preview shows exactly what your friends will see.",
        image: "rich-presence",
      },
      {
        title: "Notifications you can answer",
        body: "Whispers, group invitations, summons, Dungeon Finder, trades, duels, battlegrounds and ready checks reach you as Windows notifications while the game is in the background. Reply to a whisper, accept an invitation or answer a ready check without opening the game, with a reminder before it runs out.",
        image: "notifications",
      },
      {
        title: "Make it yours",
        body: "Install themes that change colors, fonts and controls, and choose between the rune ring and a 3D rune monolith that lights up as the launcher starts.",
        image: "boot-monolith",
      },
    ],
    extrasTitle: "And the small things",
    extras: [
      { title: "Game settings", body: "Resolution, graphics, sound and realm list, written to Config.wtf." },
      { title: "Desktop shortcuts", body: "Open a game or launch it straight away, with an account and character." },
      { title: "Start with Windows", body: "In a window or quietly in the notification area." },
      { title: "Signed updates", body: "New versions install in place and are verified before installing." },
      { title: "Verified SDK", body: "The game DLL is checked against its published release before use." },
      { title: "English and Spanish", body: "The launcher and its documentation, in both languages." },
    ],
  },
  viewer: { open: "Enlarge image", close: "Close image" },
  notifications: {
    title: "Answer the game from Windows",
    lead: "While you are in another window, ZForge turns game events into Windows notifications. Pick an event to see how it arrives, and answer it as you would on your desktop.",
    events: "Game event",
    desktop: "Windows desktop with the game in the background",
    sent: "Sent to the game: {answer}",
    replied: "Reply sent to {name}: {text}",
    codeSent: "Code sent to the game. The login goes on.",
    again: "Show it again",
    docsTitle: "How they look",
    docsLead: "These are the notifications as Windows shows them. Try the buttons, the reply box and the code box.",
    buttons: { accept: "Accept", decline: "Decline", enter: "Enter", leaveQueue: "Leave queue", reply: "Reply", ready: "Ready", notReady: "Not ready", send: "Send" },
    replyPlaceholder: "Type a reply",
    codePlaceholder: "Type the code",
    samples: {
      whisper: { label: "Whisper", title: "Kaelyra whispers", body: "Are you coming to the raid tonight? We start at 21:00." },
      invite: { label: "Group invitation", title: "Group invitation", body: "Brokhan invites you to a group" },
      proposal: { label: "Dungeon Finder", title: "Your group is ready", body: "Utgarde Pinnacle · Healer" },
      summon: { label: "Summon", title: "Summon", body: "Velinde wants to summon you to Dalaran" },
      friend: { label: "Friend online", title: "Kaelyra is online", body: "Level 80 Druid · Dalaran" },
      battleground: { label: "Battleground", title: "Warsong Gulch is ready", body: "Enter the battleground before the invitation expires" },
      readyCheck: { label: "Ready check", title: "Are you ready?", body: "Brokhan is checking who is ready. You have 35 s to answer." },
      authCode: { label: "Verification code", title: "Verification code", body: "The server asks for your code to finish logging in." },
    },
  },
  download: {
    title: "Download ZForge",
    lead: "One installer for Windows. After that, the launcher updates itself.",
    button: "Download {version}",
    released: "Released on {date}",
    size: "{size}",
    allReleases: "All releases",
    loading: "Reading the latest release…",
    none: "The first release is on its way. Follow the repository on GitHub to know when it is out.",
    error: "The latest release could not be read from GitHub. Open the releases page to download it.",
    requirements: "Requirements",
    reqs: [
      "Windows 10 or 11 with WebView2",
      "A World of Warcraft 3.3.5a, 2.4.3 or 1.12 client",
      "Automatic login, Rich Presence details and notifications need 3.3.5a",
    ],
  },
  releases: {
    title: "Releases",
    lead: "Every version of ZForge with its notes and its installer.",
    latest: "Latest",
    prerelease: "Pre-release",
    loading: "Reading the releases…",
    none: "No release has been published yet.",
    error: "The releases could not be read from GitHub.",
    onGithub: "View on GitHub",
  },
  docs: {
    title: "Documentation",
    using: "Using ZForge",
    inside: "Under the hood",
    notFound: "This page does not exist in the documentation.",
    edit: "Edit this page on GitHub",
    language: "This documentation is also available in Spanish.",
    pages: "Pages of the documentation",
    previous: "Previous",
    next: "Next",
  },
  notFound: { title: "Nothing here", body: "The page you opened does not exist.", home: "Go to the home page" },
  footer: {
    license: "Released under the Apache License 2.0.",
    sdk: "Live game features by WoWControlSDK",
    developedBy: "Developed by {author}",
    disclaimer: "World of Warcraft is a trademark of Blizzard Entertainment. ZForge is not affiliated with Blizzard.",
  },
  language: "Español",
};

/** Texts of the site in one language. */
type Messages = typeof en;

/** Spanish texts of the site. */
const es: Messages = {
  nav: {
    features: "Funciones",
    download: "Descargar",
    releases: "Releases",
    docs: "Documentación",
    editor: "Editor de temas",
    github: "Código fuente en GitHub",
    main: "Principal",
    footer: "Sitio",
    home: "ZForge, página de inicio",
    skip: "Ir al contenido",
    newTab: "(se abre en una pestaña nueva)",
  },
  seo: {
    homeTitle: "ZForge, el launcher para clientes de servidores privados de WoW",
    homeDescription:
      "ZForge reúne tus clientes de World of Warcraft de servidores privados en un solo lugar: inicio de sesión automático, addons de confianza, Rich Presence de Discord y notificaciones de Windows. Gratis y de código abierto.",
    releasesDescription: "Cada versión de ZForge con sus notas y su instalador para Windows.",
    docsDescription: "{page}, en la documentación de ZForge: cómo usar el launcher y cómo funciona por dentro.",
  },
  hero: {
    title: "Tus clientes de WoW, listos para jugar",
    lead: "ZForge reúne todos tus clientes de servidores privados en un solo lugar. Inicia sesión y entra al mundo con tu personaje, gestiona tus addons, muestra tu partida en Discord y te avisa de susurros y colas mientras haces otra cosa.",
    download: "Descargar para Windows",
    docs: "Leer la documentación",
    expansions: "Expansión mostrada",
    stage: "La pantalla de inicio del launcher en cada expansión",
    showing: "Mostrando {expansion}",
    meta: "Gratis y de código abierto, para Windows 10 y 11.",
  },
  features: {
    title: "Lo que hace por ti",
    lead: "Todo ocurre desde el launcher, con los mismos archivos del juego y la misma lista de addons que usa el cliente.",
    items: [
      {
        title: "Inicia sesión y entra al mundo por ti",
        body: "Guarda tus cuentas por servidor, con la contraseña en el Administrador de credenciales de Windows. Elige el reino y el personaje junto a Jugar, y ZForge inicia sesión, responde la lista de reinos y entra al mundo. Incluso puede mantener la ventana oculta hasta que tu personaje esté dentro.",
        image: "launch",
      },
      {
        title: "Códigos en dos pasos sin la ventana del juego",
        body: "Cuando el servidor pide el código de tu autenticador o tu PIN, aparece una notificación con una caja para escribirlo, aunque el juego se iniciara oculto, y el launcher también te lo pide si está a la vista. Escríbelo una vez y el inicio de sesión sigue.",
        image: "auth-code",
      },
      {
        title: "Addons en los que puedes confiar",
        body: "Activa y desactiva addons para toda la cuenta o para un solo personaje, instala zips y borra carpetas. En cada inicio ZForge lee su código y señala lo que podría borrar objetos, mover tu oro o ejecutar código enviado por otros jugadores.",
        image: "addons",
      },
      {
        title: "Toda tu sesión en Discord",
        body: "Desde la pantalla de login hasta las pantallas de carga y la zona en la que estás, con tu personaje, tu grupo y tu clase. Oculta lo que prefieras, o muestra una zona aleatoria para que nadie te encuentre. La vista previa enseña exactamente lo que verán tus amigos.",
        image: "rich-presence",
      },
      {
        title: "Notificaciones que puedes responder",
        body: "Susurros, invitaciones a grupo, invocaciones, buscador de mazmorras, comercios, duelos, campos de batalla y comprobaciones de listos te llegan como notificaciones de Windows mientras el juego está en segundo plano. Responde un susurro, acepta una invitación o contesta a una comprobación de listos sin abrir el juego, con un aviso antes de que se acabe el tiempo.",
        image: "notifications",
      },
      {
        title: "Hazlo tuyo",
        body: "Instala temas que cambian colores, fuentes y controles, y elige entre el anillo de runas y un monolito rúnico 3D que se enciende mientras arranca el launcher.",
        image: "boot-monolith",
      },
    ],
    extrasTitle: "Y los pequeños detalles",
    extras: [
      { title: "Configuración del juego", body: "Resolución, gráficos, sonido y realmlist, escritos en Config.wtf." },
      { title: "Accesos directos", body: "Abre un juego o lánzalo al momento, con cuenta y personaje." },
      { title: "Inicio con Windows", body: "En una ventana o discretamente en el área de notificación." },
      { title: "Actualizaciones firmadas", body: "Las versiones nuevas se instalan solas y se verifican antes." },
      { title: "SDK verificado", body: "La DLL del juego se compara con su release publicada antes de usarla." },
      { title: "Inglés y español", body: "El launcher y su documentación, en los dos idiomas." },
    ],
  },
  viewer: { open: "Ampliar imagen", close: "Cerrar imagen" },
  notifications: {
    title: "Responde al juego desde Windows",
    lead: "Mientras estás en otra ventana, ZForge convierte los eventos del juego en notificaciones de Windows. Elige un evento para ver cómo llega y respóndelo como lo harías en tu escritorio.",
    events: "Evento del juego",
    desktop: "Escritorio de Windows con el juego en segundo plano",
    sent: "Enviado al juego: {answer}",
    replied: "Respuesta enviada a {name}: {text}",
    codeSent: "Código enviado al juego. El inicio de sesión sigue.",
    again: "Mostrarla de nuevo",
    docsTitle: "Cómo se ven",
    docsLead: "Así muestra Windows las notificaciones. Prueba los botones, el cuadro de respuesta y el del código.",
    buttons: { accept: "Aceptar", decline: "Rechazar", enter: "Entrar", leaveQueue: "Abandonar cola", reply: "Responder", ready: "Listo", notReady: "No listo", send: "Enviar" },
    replyPlaceholder: "Escribe una respuesta",
    codePlaceholder: "Escribe el código",
    samples: {
      whisper: { label: "Susurro", title: "Kaelyra te susurra", body: "¿Vienes a la banda esta noche? Empezamos a las 21:00." },
      invite: { label: "Invitación a grupo", title: "Invitación a grupo", body: "Brokhan te invita a su grupo" },
      proposal: { label: "Buscador de mazmorras", title: "Tu grupo está listo", body: "Pináculo de Utgarde · Sanador" },
      summon: { label: "Invocación", title: "Invocación", body: "Velinde quiere invocarte a Dalaran" },
      friend: { label: "Amigo conectado", title: "Kaelyra se ha conectado", body: "Nivel 80 Druida · Dalaran" },
      battleground: { label: "Campo de batalla", title: "Garganta Grito de Guerra está listo", body: "Entra en el campo de batalla antes de que caduque la invitación" },
      readyCheck: { label: "Comprobación de listos", title: "¿Estás listo?", body: "Brokhan comprueba quién está listo. Tienes 35 s para responder." },
      authCode: { label: "Código de verificación", title: "Código de verificación", body: "El servidor pide tu código para terminar de iniciar sesión." },
    },
  },
  download: {
    title: "Descargar ZForge",
    lead: "Un instalador para Windows. Después, el launcher se actualiza solo.",
    button: "Descargar {version}",
    released: "Publicada el {date}",
    size: "{size}",
    allReleases: "Todas las releases",
    loading: "Leyendo la última release…",
    none: "La primera release está en camino. Sigue el repositorio en GitHub para saber cuándo sale.",
    error: "No se pudo leer la última release de GitHub. Abre la página de releases para descargarla.",
    requirements: "Requisitos",
    reqs: [
      "Windows 10 u 11 con WebView2",
      "Un cliente de World of Warcraft 3.3.5a, 2.4.3 o 1.12",
      "El inicio de sesión automático, los detalles de Rich Presence y las notificaciones necesitan la 3.3.5a",
    ],
  },
  releases: {
    title: "Releases",
    lead: "Cada versión de ZForge con sus notas y su instalador.",
    latest: "Última",
    prerelease: "Pre-release",
    loading: "Leyendo las releases…",
    none: "Todavía no se ha publicado ninguna release.",
    error: "No se pudieron leer las releases de GitHub.",
    onGithub: "Ver en GitHub",
  },
  docs: {
    title: "Documentación",
    using: "Usar ZForge",
    inside: "Por dentro",
    notFound: "Esta página no existe en la documentación.",
    edit: "Editar esta página en GitHub",
    language: "Esta documentación también está en inglés.",
    pages: "Páginas de la documentación",
    previous: "Anterior",
    next: "Siguiente",
  },
  notFound: { title: "Aquí no hay nada", body: "La página que abriste no existe.", home: "Ir al inicio" },
  footer: {
    license: "Publicado bajo la Apache License 2.0.",
    sdk: "Funciones en vivo del juego con WoWControlSDK",
    developedBy: "Desarrollado por {author}",
    disclaimer: "World of Warcraft es una marca de Blizzard Entertainment. ZForge no está afiliado a Blizzard.",
  },
  language: "English",
};

/** Texts of each language. */
const MESSAGES: Record<Lang, Messages> = { en, es };

/**
 * Language to open the site in: the one chosen before, or the browser language.
 *
 * @returns `es` for Spanish readers, `en` otherwise.
 */
function initialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "en" || saved === "es") return saved;
  return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}

/** Value shared by {@link LangProvider}. */
interface LangContextValue {
  /** Current language. */
  lang: Lang;
  /** Changes the language and remembers it for the next visit. */
  setLang: (lang: Lang) => void;
  /** Texts in the current language. */
  m: Messages;
}

const LangContext = createContext<LangContextValue | null>(null);

/**
 * Provides the language of the site to every component and keeps `<html lang>` in step.
 *
 * @param props.children - The application.
 */
export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const setLang = useCallback((next: Lang) => {
    localStorage.setItem(STORAGE_KEY, next);
    setLangState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const value = useMemo(() => ({ lang, setLang, m: MESSAGES[lang] }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

/**
 * Current language, its texts and a setter.
 *
 * @returns The value of the nearest {@link LangProvider}.
 * @throws When called outside {@link LangProvider}.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useLang(): LangContextValue {
  const value = useContext(LangContext);
  if (!value) throw new Error("useLang must be used inside LangProvider");
  return value;
}

/**
 * Replaces the `{key}` placeholders of a text.
 *
 * @param template - Text with placeholders, such as `Download {version}`.
 * @param values - Value of each placeholder; missing ones become empty.
 * @returns The text with the values in place.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}
