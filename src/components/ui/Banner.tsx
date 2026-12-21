import { copyText } from "../../lib/clipboard";
import { useLanguage } from "../LanguageContext";
import { useToast } from "./ToastContext";

export type BannerAction =
  | { kind: "copy"; value: string; name: string }
  | { kind: "link"; href: string; name: string; external?: boolean };

export interface BannerProps {
  text: string;
  flipped?: boolean;
  action?: BannerAction;
}

const GEAR_CLASS = "pointer-events-none absolute size-[14mm]";
const TEXT_CLASS =
  "fa-label relative flex items-center justify-center text-banner tracking-[0.05em] whitespace-nowrap text-on-ink uppercase sel-ink";
const ICON_CLASS =
  "banner-icon absolute start-full top-1/2 ms-[2.2mm] size-[4.2mm] -translate-y-1/2 opacity-55 transition-opacity duration-200 group-hover/text:opacity-100 motion-reduce:transition-none print:hidden";
const INTERACTIVE_CLASS =
  "text-lift text-lift-banner group/text cursor-pointer rounded-[2mm] px-[2mm] focus-visible:outline-2 focus-visible:outline-offset-[1.5mm] focus-visible:outline-on-ink";

export function Banner({ text, flipped = false, action }: BannerProps) {
  const vertical = flipped ? "bottom-[5.5mm]" : "top-[5.5mm]";
  const { notify } = useToast();
  const { locale } = useLanguage();
  const { strings } = locale;

  const handleCopy = async () => {
    if (action?.kind !== "copy") return;
    const ok = await copyText(action.value);
    notify(ok ? strings.copiedToast(action.name) : strings.copyFailedToast(action.name));
  };

  return (
    <div data-surface="dark" className="group/banner relative h-full text-ink">
      <svg
        className={`absolute -top-[2px] left-1/2 block h-[calc(100%+4px)] w-[calc(100%-50mm)] -translate-x-1/2 ${flipped ? "-scale-y-100" : ""}`}
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M 30 0 H 970 L 962 70 Q 958 100 928 100 H 72 Q 42 100 38 70 Z"
          fill="currentColor"
        />
      </svg>
      <Gear className={`${GEAR_CLASS} gear-spin left-[5.5mm] ${vertical}`} />
      <div className="absolute inset-0 flex items-center justify-center">
        {action?.kind === "copy" && (
          <button
            type="button"
            className={`${TEXT_CLASS} ${INTERACTIVE_CLASS}`}
            title={strings.copyActionTitle(action.name)}
            aria-label={strings.copyActionAria(action.name, action.value)}
            onClick={() => void handleCopy()}
          >
            <span className={TEXT_CLASS}>
              <span>{text}</span>
              <CopyIcon />
            </span>
          </button>
        )}
        {action?.kind === "link" && (
          <a
            className={`${TEXT_CLASS} ${INTERACTIVE_CLASS} no-underline`}
            href={action.href}
            title={strings.openActionTitle(action.name)}
            aria-label={strings.openActionAria(action.name)}
            {...(action.external ? { target: "_blank", rel: "noreferrer" } : {})}
          >
            <span className={TEXT_CLASS}>
              <span>{text}</span>
              <LinkIcon />
            </span>
          </a>
        )}
        {!action && (
          <span className={`${TEXT_CLASS} text-lift text-lift-banner pointer-events-none`}>
            {text}
          </span>
        )}
      </div>
      <Gear className={`${GEAR_CLASS} gear-spin gear-spin-reverse right-[5.5mm] ${vertical}`} />
    </div>
  );
}

function CopyIcon() {
  return (
    <svg
      className={ICON_CLASS}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg
      className={ICON_CLASS}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M9 7h8v8" />
    </svg>
  );
}

function Gear({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        d="M40.2 18.442C36.58 18.442 35.1 15.882 36.9 12.742C37.94 10.922 37.32 8.602 35.5 7.562L32.04 5.582C30.46 4.642 28.42 5.202 27.48 6.782L27.26 7.162C25.46 10.302 22.5 10.302 20.68 7.162L20.46 6.782C20.2444 6.40396 19.9558 6.07258 19.6109 5.80713C19.266 5.54168 18.8718 5.34747 18.4512 5.2358C18.0306 5.12413 17.5919 5.09723 17.1608 5.15666C16.7297 5.2161 16.3147 5.36068 15.94 5.582L12.48 7.562C10.66 8.602 10.04 10.942 11.08 12.762C12.9 15.882 11.42 18.442 7.8 18.442C5.72 18.442 4 20.142 4 22.242V25.762C4 27.842 5.7 29.562 7.8 29.562C11.42 29.562 12.9 32.122 11.08 35.262C10.04 37.082 10.66 39.402 12.48 40.442L15.94 42.422C17.52 43.362 19.56 42.802 20.5 41.222L20.72 40.842C22.52 37.702 25.48 37.702 27.3 40.842L27.52 41.222C28.46 42.802 30.5 43.362 32.08 42.422L35.54 40.442C37.36 39.402 37.98 37.062 36.94 35.262C35.12 32.122 36.6 29.562 40.22 29.562C42.3 29.562 44.02 27.862 44.02 25.762V22.242C44.0095 21.234 43.6031 20.2705 42.8884 19.5595C42.1737 18.8486 41.2081 18.4472 40.2 18.442ZM24 30.502C20.42 30.502 17.5 27.582 17.5 24.002C17.5 20.422 20.42 17.502 24 17.502C27.58 17.502 30.5 20.422 30.5 24.002C30.5 27.582 27.58 30.502 24 30.502Z"
        fill="currentColor"
      />
    </svg>
  );
}
