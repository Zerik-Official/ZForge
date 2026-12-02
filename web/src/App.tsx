import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Home } from "@/pages/Home";
import { NotFound } from "@/pages/NotFound";
import { useLang } from "@/lib/i18n";

// The docs and the releases render Markdown, and the theme editor is large, so they load only
// when opened.
const Docs = lazy(() => import("@/pages/Docs").then((module) => ({ default: module.Docs })));
const Releases = lazy(() => import("@/pages/Releases").then((module) => ({ default: module.Releases })));
const ThemeEditor = lazy(() => import("@/pages/ThemeEditor").then((module) => ({ default: module.ThemeEditor })));

/**
 * Layout of the site: skip link, header, the page of the current route and footer. Each page
 * sets its own title and description with `usePageMeta`.
 */
export default function App() {
  const { m } = useLang();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!pathname.startsWith("/docs")) window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-rune focus:px-3 focus:py-2 focus:text-on-rune"
      >
        {m.nav.skip}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/releases" element={<Releases />} />
            <Route path="/theme-editor" element={<ThemeEditor />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/docs/:lang" element={<Docs />} />
            <Route path="/docs/:lang/:slug" element={<Docs />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
