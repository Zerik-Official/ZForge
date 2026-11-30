import { useEffect } from "react";
import { FaWindows } from "react-icons/fa6";
import { Link, useLocation } from "react-router-dom";
import { DownloadPanel } from "@/components/DownloadPanel";
import { NotificationDemo } from "@/components/NotificationDemo";
import { ScreenStage } from "@/components/ScreenStage";
import { TiltShot } from "@/components/TiltShot";
import { screenshot } from "@/lib/docs";
import { useLang } from "@/lib/i18n";
import { usePageMeta } from "@/lib/seo";

/** Home page: the hero with the expansion deck, the features, the notifications demo and the download. */
export function Home() {
  const { lang, m } = useLang();
  const { hash } = useLocation();
  usePageMeta({ title: m.seo.homeTitle, description: m.seo.homeDescription, path: "/", lang });

  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <section aria-labelledby="hero-title" className="basalt-grain relative overflow-hidden px-5 pt-20 pb-24 sm:pt-28">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-16">
          <div className="flex max-w-3xl flex-col items-center gap-7 text-center">
            <h1 id="hero-title" className="font-wide text-4xl leading-[1.05] font-semibold tracking-tight text-bone sm:text-6xl">
              {m.hero.title}
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-bone-soft sm:text-xl">{m.hero.lead}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="#download"
                className="flex items-center gap-3 rounded-xl bg-rune px-6 py-3.5 text-base font-semibold text-on-rune transition-colors hover:bg-rune-bright"
              >
                <FaWindows className="h-5 w-5" aria-hidden="true" />
                {m.hero.download}
              </a>
              <Link
                to={`/docs/${lang}`}
                className="rounded-xl border border-white/12 px-6 py-3.5 text-base text-bone transition-colors hover:border-white/25 hover:bg-white/4"
              >
                {m.hero.docs}
              </Link>
            </div>
            <p className="text-sm text-ash">{m.hero.meta}</p>
          </div>
          <ScreenStage />
        </div>
      </section>

      <section id="features" aria-labelledby="features-title" className="scroll-mt-24 border-t border-white/6 px-5 py-28">
        <div className="mx-auto flex max-w-6xl flex-col gap-24">
          <div className="flex max-w-2xl flex-col gap-4">
            <h2 id="features-title" className="font-wide text-3xl font-semibold text-bone sm:text-4xl">
              {m.features.title}
            </h2>
            <p className="text-lg text-bone-soft">{m.features.lead}</p>
          </div>

          {m.features.items.map((item, index) => {
            const imageLeft = index % 2 === 1;
            return (
              <article key={item.title} aria-labelledby={`feature-${item.image}`} className="grid items-center gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
                <div className={`flex flex-col gap-4 ${imageLeft ? "lg:order-2" : ""}`}>
                  <h3 id={`feature-${item.image}`} className="font-wide text-2xl font-semibold text-bone">
                    {item.title}
                  </h3>
                  <p className="text-base leading-relaxed text-bone-soft sm:text-lg">{item.body}</p>
                </div>
                <div className={imageLeft ? "lg:order-1" : ""}>
                  <TiltShot src={screenshot(lang, item.image)} alt={item.title} side={imageLeft ? "left" : "right"} />
                </div>
              </article>
            );
          })}

          <section aria-labelledby="extras-title" className="flex flex-col gap-8 border-t border-white/6 pt-16">
            <h3 id="extras-title" className="font-wide text-2xl font-semibold text-bone">
              {m.features.extrasTitle}
            </h3>
            <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {m.features.extras.map((extra) => (
                <div key={extra.title} className="flex flex-col gap-1.5 border-l border-rune-deep/70 pl-4">
                  <dt className="font-semibold text-bone">{extra.title}</dt>
                  <dd className="text-sm leading-relaxed text-ash">{extra.body}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </section>

      <NotificationDemo />

      <DownloadPanel />
    </>
  );
}
