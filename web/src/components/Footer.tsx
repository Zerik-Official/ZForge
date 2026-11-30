import { FaGithub } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { fill, useLang } from "@/lib/i18n";
import { REPOSITORY_URL } from "@/lib/github";
import { Sigil } from "./Sigil";

/** GitHub profile of the author of ZForge. */
const AUTHOR_URL = "https://github.com/Zerik-Official";

/** Site footer: author, license, the SDK behind the live features, the trademark notice and the sections. */
export function Footer() {
  const { lang, m } = useLang();
  return (
    <footer className="border-t border-white/6 bg-basalt-900">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-sm text-ash sm:grid-cols-[1fr_auto]">
        <div className="flex max-w-md flex-col gap-3">
          <p className="flex items-center gap-2 text-bone">
            <Sigil className="h-5 w-5 text-rune" />
            <span className="font-wide font-semibold">ZForge</span>
          </p>
          <p>
            {fill(m.footer.developedBy, { author: "" })}
            <a href={AUTHOR_URL} target="_blank" rel="noopener noreferrer" className="text-bone-soft underline decoration-white/20 underline-offset-4 hover:text-bone hover:decoration-rune">
              Zerik-Official
              <span className="sr-only"> {m.nav.newTab}</span>
            </a>
          </p>
          <p>{m.footer.license}</p>
          <p>
            <a href="https://github.com/Zerik-Official/WoWControlSDK" target="_blank" rel="noopener noreferrer" className="hover:text-bone">
              {m.footer.sdk}
              <span className="sr-only"> {m.nav.newTab}</span>
            </a>
          </p>
          <p className="text-ash-dark">
            <small className="text-sm">{m.footer.disclaimer}</small>
          </p>
        </div>
        <nav aria-label={m.nav.footer}>
          <ul className="flex flex-col gap-2 sm:items-end">
            <li>
              <Link to="/releases" className="hover:text-bone">
                {m.nav.releases}
              </Link>
            </li>
            <li>
              <Link to={`/docs/${lang}`} className="hover:text-bone">
                {m.nav.docs}
              </Link>
            </li>
            <li>
              <a href={REPOSITORY_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-bone">
                <FaGithub aria-hidden="true" /> GitHub
                <span className="sr-only"> {m.nav.newTab}</span>
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
