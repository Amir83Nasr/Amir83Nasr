import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App.tsx";
import { LanguageProvider } from "./components/LanguageProvider.tsx";
import { ToastProvider } from "./components/ui/ToastProvider.tsx";
import type { Language } from "./lib/i18n.ts";

// Always start at the very top on load/reload instead of restoring the previous scroll offset.
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.scrollTo(0, 0);

const container = document.getElementById("root")!;
const prerenderedLang = document.documentElement.dataset.lang as Language | undefined;

const tree = (
  <StrictMode>
    <LanguageProvider initialLang={prerenderedLang}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </LanguageProvider>
  </StrictMode>
);

// Production pages are prerendered at build time; hydrate them instead of throwing
// the DOM away. The dev server starts from an empty root, so mount fresh there.
if (container.hasChildNodes()) {
  hydrateRoot(container, tree);
} else {
  createRoot(container).render(tree);
}
