import { FaGithub } from "react-icons/fa6";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useLang } from "@/lib/i18n";
import { REPOSITORY_URL } from "@/lib/github";
import { Sigil } from "./Sigil";

/**
 * Classes of a section link; the link of the current section stands out.
 *
 * @param state - State given by `NavLink`.
 * @returns The Tailwind classes of the link.
 */
const navLink = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm transition-colors ${isActive ? "text-bone" : "text-ash hover:text-bone"}`;

/** Site header: brand, sections, language and repository. */
export function Header() {
  const { lang, setLang, m } = useLang();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const nextLang = lang === "en" ? "es" : "en";

  /** Switches the language and, inside the docs, opens the same page in the other language. */
  function switchLanguage() {
    setLang(nextLang);
    const docs = /^\/docs\/(en|es)(\/.*)?$/.exec(pathname);
    if (docs) navigate(`/docs/${nextLang}${docs[2] ?? ""}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/6 bg-basalt-850/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-5">
        <Link to="/" className="flex items-center gap-2.5 text-bone" aria-label={m.nav.home}>
          <Sigil className="h-7 w-7 text-rune" />
          <span className="font-wide text-lg font-semibold tracking-tight">ZForge</span>
        </Link>
        <nav className="ml-auto flex items-center gap-0.5 sm:gap-1" aria-label={m.nav.main}>
          <ul className="flex items-center gap-0.5 sm:gap-1">
            <li className="hidden sm:block">
              <Link to="/#features" className="block rounded-md px-3 py-2 text-sm text-ash transition-colors hover:text-bone">
                {m.nav.features}
              </Link>
            </li>
            <li>
              <NavLink to="/releases" className={navLink}>
                {m.nav.releases}
              </NavLink>
            </li>
            <li className="hidden lg:block">
              <NavLink to="/theme-editor" className={navLink}>
                {m.nav.editor}
              </NavLink>
            </li>
            <li>
              <NavLink to={`/docs/${lang}`} className={navLink}>
                {m.nav.docs}
              </NavLink>
            </li>
          </ul>
          <button
            type="button"
            onClick={switchLanguage}
            className="rounded-md px-3 py-2 text-sm text-ash transition-colors hover:text-bone cursor-pointer"
            lang={nextLang}
            aria-label={m.language}
          >
            <span className="hidden sm:inline">{m.language}</span>
            <span className="sm:hidden" aria-hidden="true">
              {nextLang.toUpperCase()}
            </span>
          </button>
          <a
            href={REPOSITORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-md p-2 text-ash transition-colors hover:text-bone sm:block"
            aria-label={`${m.nav.github} ${m.nav.newTab}`}
            title={m.nav.github}
          >
            <FaGithub className="h-5 w-5" aria-hidden="true" />
          </a>
          <Link
            to="/#download"
            className="ml-2 hidden rounded-lg bg-rune px-4 py-2 text-sm font-semibold text-on-rune transition-colors hover:bg-rune-bright sm:block"
          >
            {m.nav.download}
          </Link>
        </nav>
      </div>
    </header>
  );
}
