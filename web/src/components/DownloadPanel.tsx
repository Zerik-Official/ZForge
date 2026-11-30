import { useEffect, useState } from "react";
import { FaWindows } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { fill, useLang } from "@/lib/i18n";
import { fetchLatestRelease, formatDate, formatSize, installerOf, type Loaded, type Release } from "@/lib/github";

/** Download of the latest release, read from GitHub when the section is shown. */
export function DownloadPanel() {
  const { lang, m } = useLang();
  const [latest, setLatest] = useState<Loaded<Release | null>>({ state: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetchLatestRelease()
      .then((data) => {
        if (!cancelled) setLatest({ state: "ready", data });
      })
      .catch(() => {
        if (!cancelled) setLatest({ state: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const release = latest.state === "ready" ? latest.data : null;
  const installer = release ? installerOf(release) : null;

  return (
    <section id="download" aria-labelledby="download-title" className="scroll-mt-24 px-5 py-28">
      <div className="mx-auto grid max-w-6xl gap-10 overflow-hidden rounded-[22px] border border-white/8 bg-basalt-800 p-8 sm:p-12 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-5">
          <h2 id="download-title" className="font-wide text-3xl font-semibold text-bone sm:text-4xl">
            {m.download.title}
          </h2>
          <p className="max-w-md text-lg text-bone-soft">{m.download.lead}</p>
          <div className="mt-2 flex flex-col gap-2 text-sm text-ash">
            <h3 id="download-requirements" className="font-semibold text-bone-soft">
              {m.download.requirements}
            </h3>
            <ul aria-labelledby="download-requirements" className="flex flex-col gap-1.5">
              {m.download.reqs.map((requirement) => (
                <li key={requirement} className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rune-deep" aria-hidden="true" />
                  {requirement}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="flex flex-col justify-center gap-4 rounded-[16px] border border-white/8 bg-basalt-900 p-7"
          aria-live="polite"
          aria-busy={latest.state === "loading"}
        >
          {latest.state === "loading" ? <p className="text-ash">{m.download.loading}</p> : null}
          {latest.state === "error" ? <p className="text-ash">{m.download.error}</p> : null}
          {latest.state === "ready" && !release ? <p className="text-bone-soft">{m.download.none}</p> : null}
          {release ? (
            <>
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-wide text-2xl font-semibold text-bone">{release.name || release.tag_name}</span>
                {installer ? <span className="text-sm text-ash">{fill(m.download.size, { size: formatSize(installer.size) })}</span> : null}
              </div>
              {release.published_at ? (
                <time dateTime={release.published_at} className="text-sm text-ash">
                  {fill(m.download.released, { date: formatDate(release.published_at, lang) })}
                </time>
              ) : null}
              <a
                href={installer?.browser_download_url ?? release.html_url}
                className="mt-2 flex items-center justify-center gap-3 rounded-xl bg-rune px-6 py-4 text-base font-semibold text-on-rune transition-colors hover:bg-rune-bright"
              >
                <FaWindows className="h-5 w-5" aria-hidden="true" />
                {fill(m.download.button, { version: release.tag_name })}
              </a>
            </>
          ) : null}
          <Link to="/releases" className="text-center text-sm text-ash transition-colors hover:text-bone">
            {m.download.allReleases}
          </Link>
        </div>
      </div>
    </section>
  );
}
