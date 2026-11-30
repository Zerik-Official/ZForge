import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa6";
import { Link, NavLink, Navigate, useLocation, useParams } from "react-router-dom";
import { DocPager } from "@/components/DocPager";
import { Markdown } from "@/components/Markdown";
import { NotificationGallery } from "@/components/NotificationDemo";
import { DOC_PAGES, DOC_TITLES, docImage, docPath, docRoute, loadDoc } from "@/lib/docs";
import { REPOSITORY_URL } from "@/lib/github";
import { fill, useLang, type Lang } from "@/lib/i18n";
import { usePageMeta } from "@/lib/seo";

/**
 * Route of a link between documentation pages, such as `settings.md#sdk`.
 *
 * @param lang - Language of the page that holds the link.
 * @param href - Relative link as written in the Markdown.
 * @returns The route inside the site, or `null` when the link is not to a page.
 */
function resolveDocLink(lang: Lang, href: string): string | null {
  const match = /^(?:\.\/)?([\w-]+)\.md(#.*)?$/.exec(href);
  if (match) return `/docs/${lang}/${match[1] === "index" ? "" : match[1]}${match[2] ?? ""}`.replace(/\/(#|$)/, "$1");
  return null;
}

/**
 * Address on GitHub of a link that leaves the docs folder, such as `../../LICENSE`.
 *
 * @param lang - Language of the page that holds the link.
 * @param href - Relative link as written in the Markdown.
 * @returns The address of the file on the `main` branch.
 */
function repositoryLink(lang: Lang, href: string): string {
  const parts = `docs/${lang}/${href}`.split("/");
  const resolved: string[] = [];
  for (const part of parts) {
    if (part === "..") resolved.pop();
    else if (part !== ".") resolved.push(part);
  }
  return `${REPOSITORY_URL}/blob/main/${resolved.join("/")}`;
}

/**
 * A page of the documentation with the index of every page beside it. The language comes from
 * the route and becomes the language of the site.
 */
export function Docs() {
  const { lang: siteLang, setLang, m } = useLang();
  const { lang: routeLang, slug = "index" } = useParams();
  const { hash } = useLocation();
  const lang: Lang = routeLang === "es" ? "es" : "en";
  const [source, setSource] = useState<{ key: string; text: string | null } | null>(null);
  const key = `${lang}/${slug}`;
  const pageTitle = DOC_TITLES[lang][slug] ?? m.docs.title;
  usePageMeta({
    title: slug === "index" ? m.docs.title : pageTitle,
    description: fill(m.seo.docsDescription, { page: pageTitle }),
    path: docRoute(lang, slug),
    lang,
    noIndex: routeLang !== "en" && routeLang !== "es",
  });

  useEffect(() => {
    let cancelled = false;
    void loadDoc(lang, slug).then((text) => {
      if (!cancelled) setSource({ key, text });
    });
    return () => {
      cancelled = true;
    };
  }, [lang, slug, key]);

  useEffect(() => {
    if ((routeLang === "en" || routeLang === "es") && routeLang !== siteLang) setLang(routeLang);
  }, [routeLang, siteLang, setLang]);

  useEffect(() => {
    if (source?.key !== key) return;
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [source, key, hash]);

  if (routeLang !== "en" && routeLang !== "es") return <Navigate to={`/docs/${siteLang}`} replace />;

  const titles = DOC_TITLES[lang];
  const groups = [
    { id: "using", label: m.docs.using },
    { id: "inside", label: m.docs.inside },
  ] as const;
  const ready = source?.key === key;

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[14rem_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <nav className="flex flex-col gap-6 text-sm" aria-label={m.docs.title}>
          {groups.map((group) => (
            <div key={group.id} className="flex flex-col gap-1">
              <span id={`docs-group-${group.id}`} className="px-3 pb-1 font-semibold text-bone-soft">
                {group.label}
              </span>
              <ul aria-labelledby={`docs-group-${group.id}`} className="flex flex-col gap-1">
                {DOC_PAGES.filter((page) => page.group === group.id).map((page) => (
                  <li key={page.slug}>
                    <NavLink
                      to={docRoute(lang, page.slug)}
                      end
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-1.5 transition-colors ${isActive ? "bg-rune/10 text-bone" : "text-ash hover:text-bone"}`
                      }
                    >
                      {titles[page.slug]}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <article className="min-w-0" lang={lang} aria-busy={!ready}>
        {!ready ? null : source.text === null ? (
          <div className="flex flex-col gap-4">
            <p className="text-bone-soft">{m.docs.notFound}</p>
            <Link to={`/docs/${lang}`} className="text-rune">
              {titles.index}
            </Link>
          </div>
        ) : (
          <>
            <Markdown
              source={source.text}
              resolveLink={(href) => resolveDocLink(lang, href) ?? repositoryLink(lang, href)}
              resolveImage={(src) => docImage(lang, src)}
            />
            {slug === "notifications" ? <NotificationGallery /> : null}
            <DocPager lang={lang} slug={slug} />
            <a
              href={`${REPOSITORY_URL}/blob/main/${docPath(lang, slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 flex items-center gap-2 border-t border-white/8 pt-6 text-sm text-ash transition-colors hover:text-bone"
            >
              <FaGithub aria-hidden="true" />
              {m.docs.edit}
              <span className="sr-only"> {m.nav.newTab}</span>
            </a>
          </>
        )}
      </article>
    </div>
  );
}
