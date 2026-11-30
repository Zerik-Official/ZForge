import { useEffect, useState } from "react";
import { FaGithub, FaWindows } from "react-icons/fa6";
import { Markdown } from "@/components/Markdown";
import { useLang } from "@/lib/i18n";
import { usePageMeta } from "@/lib/seo";
import { fetchReleases, formatDate, formatSize, installerOf, type Loaded, type Release } from "@/lib/github";
import { releaseNotes } from "@/lib/releaseNotes";

/**
 * Every published release, newest first, with its installer and its notes rendered from
 * Markdown: the repository copy in the language of the site, or the GitHub notes when the
 * repository has none for that tag.
 */
export function Releases() {
  const { lang, m } = useLang();
  usePageMeta({ title: m.releases.title, description: m.seo.releasesDescription, path: "/releases", lang });
  const [releases, setReleases] = useState<Loaded<Release[]>>({ state: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetchReleases()
      .then((data) => {
        if (!cancelled) setReleases({ state: "ready", data });
      })
      .catch(() => {
        if (!cancelled) setReleases({ state: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section aria-labelledby="releases-title" className="mx-auto max-w-4xl px-5 py-20">
      <header className="flex flex-col gap-3 pb-12">
        <h1 id="releases-title" className="font-wide text-4xl font-semibold text-bone">{m.releases.title}</h1>
        <p className="text-lg text-bone-soft">{m.releases.lead}</p>
      </header>

      <div aria-live="polite" aria-busy={releases.state === "loading"}>
        {releases.state === "loading" ? <p className="text-ash">{m.releases.loading}</p> : null}
      {releases.state === "error" ? <p className="text-ash">{m.releases.error}</p> : null}
      {releases.state === "ready" && releases.data.length === 0 ? <p className="text-bone-soft">{m.releases.none}</p> : null}
      </div>

      {releases.state === "ready" ? (
        <ol className="flex flex-col">
          {releases.data.map((release, index) => {
            const installer = installerOf(release);
            const notes = releaseNotes(lang, release.tag_name) ?? release.body;
            return (
              <li key={release.id} className="border-t border-white/8">
                <article aria-labelledby={`release-${release.id}`} className="grid gap-6 py-12 md:grid-cols-[11rem_1fr]">
                  <header className="flex flex-col gap-2">
                    <h2 id={`release-${release.id}`} className="font-wide text-xl font-semibold text-bone">
                      {release.tag_name}
                    </h2>
                    {release.published_at ? (
                      <time dateTime={release.published_at} className="text-sm text-ash">
                        {formatDate(release.published_at, lang)}
                      </time>
                    ) : null}
                    {index === 0 && !release.prerelease ? (
                      <span className="self-start rounded-full border border-rune/40 px-2.5 py-0.5 text-xs text-rune">{m.releases.latest}</span>
                    ) : null}
                    {release.prerelease ? (
                      <span className="self-start rounded-full border border-ember/40 px-2.5 py-0.5 text-xs text-ember">{m.releases.prerelease}</span>
                    ) : null}
                  </header>
                  <div className="flex min-w-0 flex-col gap-6">
                    {notes ? <Markdown source={notes} /> : null}
                    <div className="flex flex-wrap items-center gap-3">
                      {installer ? (
                        <a
                          href={installer.browser_download_url}
                          className="flex items-center gap-2.5 rounded-lg bg-rune px-4 py-2.5 text-sm font-semibold text-on-rune transition-colors hover:bg-rune-bright"
                        >
                          <FaWindows aria-hidden="true" />
                          {installer.name} ({formatSize(installer.size)})
                        </a>
                      ) : null}
                      <a
                        href={release.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-lg border border-white/12 px-4 py-2.5 text-sm text-bone-soft transition-colors hover:border-white/25"
                      >
                        <FaGithub aria-hidden="true" />
                        {m.releases.onGithub}
                        <span className="sr-only"> {m.nav.newTab}</span>
                      </a>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      ) : null}
    </section>
  );
}
