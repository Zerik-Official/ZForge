/** Entry point: mounts the site under the GitHub Pages base with its router and language. */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { LangProvider } from "./lib/i18n";
import { ImageViewerProvider } from "./lib/viewer";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

createRoot(root).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <LangProvider>
        <ImageViewerProvider>
          <App />
        </ImageViewerProvider>
      </LangProvider>
    </BrowserRouter>
  </StrictMode>,
);
