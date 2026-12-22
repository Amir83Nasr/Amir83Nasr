import { useEffect, useState } from "react";
import { warmLocaleFonts } from "../lib/languageFlip";
import { useLanguage } from "./LanguageContext";
import { Tooltip } from "./ui/Tooltip";

interface ToolbarProps {
  horizontal: boolean;
  onToggleViewMode: () => void;
  onShare: () => void;
}

const BUTTON =
  "flex cursor-pointer items-center justify-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-on-ink no-underline transition-colors duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-ink motion-reduce:transition-none sm:px-3.5 min-[920px]:size-11 min-[920px]:p-0";
const LABEL = "hidden sm:max-[919px]:inline";
const ICON = "size-[18px] shrink-0";

const MOBILE_QUERY = "(max-width: 919px)";

export function Toolbar({ horizontal, onToggleViewMode, onShare }: ToolbarProps) {
  const { lang, locale, toggleLanguage } = useLanguage();
  const { profile, strings } = locale;
  const viewLabel = horizontal ? strings.toolbar.verticalView : strings.toolbar.horizontalView;
  const [hidden, setHidden] = useState(false);
  const [compact, setCompact] = useState(false);

  // On mobile the toolbar docks at the bottom edge: tuck it away while scrolling
  // down the page, then bring it back as soon as the reader scrolls up.
  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    let lastY = window.scrollY;
    let hiddenState = false;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      lastY = y;
      let next = hiddenState;
      if (y <= 16) next = false;
      else if (delta > 4) next = true;
      else if (delta < -4) next = false;
      if (next !== hiddenState) {
        hiddenState = next;
        setHidden(next);
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const bind = () => {
      setCompact(media.matches);
      if (media.matches) window.addEventListener("scroll", onScroll, { passive: true });
      else {
        window.removeEventListener("scroll", onScroll);
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        hiddenState = false;
        setHidden(false);
        lastY = window.scrollY;
      }
    };

    bind();
    media.addEventListener("change", bind);
    return () => {
      window.removeEventListener("scroll", onScroll);
      media.removeEventListener("change", bind);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [horizontal]);

  const targetLang = lang === "en" ? "fa" : "en";
  const tooltipSide = compact ? "top" : "left";

  return (
    <nav
      dir="ltr"
      aria-label={strings.toolbar.navLabel}
      data-hidden={hidden || undefined}
      onFocus={() => setHidden(false)}
      className={`chrome-ui sel-ink fixed bottom-4 left-1/2 z-20 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-1 rounded-2xl bg-ink p-1.5 font-ui text-on-ink shadow-[0_8px_30px_rgb(0_0_0/0.35)] ring-1 ring-white/10 transition-[translate,scale,opacity,box-shadow] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] data-[hidden]:pointer-events-none data-[hidden]:translate-y-[calc(100%+1.5rem)] data-[hidden]:scale-90 data-[hidden]:opacity-0 motion-reduce:transition-none min-[920px]:top-1/2 min-[920px]:right-4 min-[920px]:bottom-auto min-[920px]:left-auto min-[920px]:translate-x-0 min-[920px]:-translate-y-1/2 min-[920px]:flex-col min-[920px]:data-[hidden]:translate-y-0 min-[920px]:data-[hidden]:scale-100 min-[920px]:data-[hidden]:opacity-100 print:hidden`}
    >
      <Tooltip label={strings.toolbar.languageLabel} side={tooltipSide} lang={targetLang}>
        <button
          type="button"
          aria-pressed={lang === "fa"}
          aria-label={strings.toolbar.languageLabel}
          onPointerEnter={() => warmLocaleFonts(targetLang)}
          onFocus={() => warmLocaleFonts(targetLang)}
          onClick={toggleLanguage}
          className={`${BUTTON} min-h-9 min-w-10 bg-white/10 ring-1 ring-white/15 hover:bg-white/20`}
        >
          <span
            dir={lang === "en" ? "rtl" : "ltr"}
            className={
              lang === "en"
                ? "inline-flex translate-y-[0.135em] items-center justify-center text-[17px] leading-none font-semibold"
                : "inline-flex items-center justify-center text-[16px] leading-none font-bold"
            }
            style={
              lang === "en"
                ? { fontFamily: "var(--font-ui-fa)" }
                : { fontFamily: "var(--font-ui-en)" }
            }
          >
            {strings.toolbar.languageBadge}
          </span>
        </button>
      </Tooltip>

      <span
        aria-hidden="true"
        className="mx-0.5 h-5 w-px shrink-0 bg-white/12 min-[920px]:mx-0 min-[920px]:my-0.5 min-[920px]:h-px min-[920px]:w-6"
      />

      {!compact && (
        <Tooltip label={viewLabel} side={tooltipSide}>
          <button
            type="button"
            aria-pressed={horizontal}
            aria-label={viewLabel}
            className={BUTTON}
            onClick={onToggleViewMode}
          >
            {horizontal ? <RowsIcon className={ICON} /> : <ColumnsIcon className={ICON} />}
            <span className={LABEL}>{viewLabel}</span>
          </button>
        </Tooltip>
      )}

      <Tooltip label={strings.toolbar.githubLabel} side={tooltipSide}>
        <a
          className={BUTTON}
          href={profile.githubUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={strings.toolbar.githubLabel}
        >
          <GitHubIcon className={ICON} />
          <span className={LABEL}>{strings.toolbar.githubShort}</span>
        </a>
      </Tooltip>

      <Tooltip label={strings.toolbar.telegramLabel} side={tooltipSide}>
        <a
          className={BUTTON}
          href={profile.telegramUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={strings.toolbar.telegramLabel}
        >
          <TelegramIcon className={ICON} />
          <span className={LABEL}>{strings.toolbar.telegramShort}</span>
        </a>
      </Tooltip>

      <Tooltip label={strings.toolbar.shareLabel} side={tooltipSide}>
        <button
          type="button"
          aria-label={strings.toolbar.shareLabel}
          className={BUTTON}
          onClick={onShare}
        >
          <ShareIcon className={ICON} />
          <span className={LABEL}>{strings.toolbar.shareShort}</span>
        </button>
      </Tooltip>

      <Tooltip label={strings.toolbar.downloadLabel} side={tooltipSide}>
        <a
          href={`${import.meta.env.BASE_URL}${encodeURIComponent(strings.toolbar.pdfFile)}`}
          download={strings.toolbar.pdfDownloadName}
          aria-label={strings.toolbar.downloadLabel}
          className={`${BUTTON} sel-accent bg-accent font-sans hover:bg-accent hover:brightness-[1.12]`}
        >
          <DownloadIcon className={ICON} />
          <span className="sm:hidden">{strings.toolbar.downloadShort}</span>
          <span className={LABEL}>{strings.toolbar.downloadLabel}</span>
        </a>
      </Tooltip>
    </nav>
  );
}

function ColumnsIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="7" height="16" rx="1.5" />
      <rect x="14" y="4" width="7" height="16" rx="1.5" />
    </svg>
  );
}

function RowsIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="3" width="16" height="7" rx="1.5" />
      <rect x="4" y="14" width="16" height="7" rx="1.5" />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.75 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.18-1.49 3.14-1.18 3.14-1.18.63 1.59.23 2.76.11 3.05.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.9 4.3c.2-1-.6-1.6-1.5-1.3L2.6 10c-1 .4-.9 1.4-.1 1.7l4.6 1.4 10.6-6.7c.5-.3 1-.1.6.2l-8.6 7.8-.3 4.8c.5 0 .7-.2 1-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8L21.9 4.3Z" />
    </svg>
  );
}

function ShareIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      <path d="M4 19.5h16" />
    </svg>
  );
}
