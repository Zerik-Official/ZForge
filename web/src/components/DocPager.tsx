import { FaArrowLeft, FaArrowRight } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { DOC_PAGES, DOC_TITLES, docRoute } from "@/lib/docs";
import { useLang, type Lang } from "@/lib/i18n";

/** Props of {@link DocPager}. */
interface DocPagerProps {
  /** Language of the page being read. */
  lang: Lang;
  /** Page being read. */
  slug: string;
}

/**
 * Links to the previous and the next page of the documentation, in reading order. A side
 * without a page is left empty, so the first page only offers the next one and the last page
 * only the previous one.
 *
 * @param props - The language and the page being read.
 */
export function DocPager({ lang, slug }: DocPagerProps) {
  const { m } = useLang();
  const index = DOC_PAGES.findIndex((page) => page.slug === slug);
  if (index === -1) return null;
  const previous = DOC_PAGES[index - 1];
  const next = DOC_PAGES[index + 1];
  const titles = DOC_TITLES[lang];
  const card =
    "group flex flex-col gap-1 rounded-[12px] border border-white/8 bg-basalt-800/60 px-5 py-4 transition-colors hover:border-rune/40 hover:bg-basalt-800";

  return (
    <nav aria-label={m.docs.pages} className="mt-16 grid gap-3 sm:grid-cols-2">
      {previous ? (
        <Link to={docRoute(lang, previous.slug)} rel="prev" className={card}>
          <span className="flex items-center gap-2 text-xs text-ash">
            <FaArrowLeft className="transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            {m.docs.previous}
          </span>
          <span className="font-semibold text-bone">{titles[previous.slug]}</span>
        </Link>
      ) : (
        <span className="hidden sm:block" aria-hidden="true" />
      )}
      {next ? (
        <Link to={docRoute(lang, next.slug)} rel="next" className={`${card} sm:items-end sm:text-right`}>
          <span className="flex items-center gap-2 text-xs text-ash">
            {m.docs.next}
            <FaArrowRight className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
          <span className="font-semibold text-bone">{titles[next.slug]}</span>
        </Link>
      ) : null}
    </nav>
  );
}
