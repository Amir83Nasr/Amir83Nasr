import { renderToString } from "react-dom/server";
import App from "./App";
import { LanguageProvider } from "./components/LanguageProvider";
import { ToastProvider } from "./components/ui/ToastProvider";
import type { Language } from "./lib/i18n";

/** Renders the full application to static HTML at build time for a given locale. */
export function render(lang: Language) {
  return renderToString(
    <LanguageProvider initialLang={lang}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </LanguageProvider>,
  );
}
