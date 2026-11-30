import { Link, useLocation } from "react-router-dom";
import { useLang } from "@/lib/i18n";
import { usePageMeta } from "@/lib/seo";

/** Page shown for an address the site does not have; search engines are asked not to index it. */
export function NotFound() {
  const { lang, m } = useLang();
  const { pathname } = useLocation();
  usePageMeta({ title: m.notFound.title, description: m.notFound.body, path: pathname, lang, noIndex: true });

  return (
    <section aria-labelledby="not-found-title" className="mx-auto flex max-w-xl flex-col items-start gap-4 px-5 py-32">
      <h1 id="not-found-title" className="font-wide text-4xl font-semibold text-bone">
        {m.notFound.title}
      </h1>
      <p className="text-lg text-bone-soft">{m.notFound.body}</p>
      <Link to="/" className="text-rune hover:text-rune-bright">
        {m.notFound.home}
      </Link>
    </section>
  );
}
