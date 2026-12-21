import { useEffect, useRef, useState, type PointerEvent } from "react";
import { copyText } from "../lib/clipboard";
import { useLanguage } from "./LanguageContext";
import { useToast } from "./ui/ToastContext";

const MAX_SHIFT_PX = 4;
const MAX_TILT_DEG = 12;

const ROW =
  "flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-start text-on-ink no-underline transition-colors duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-ink motion-reduce:transition-none";
const ROW_ICON =
  "grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 ring-1 ring-white/10";

export function BrandMark() {
  const base = import.meta.env.BASE_URL;
  const { notify } = useToast();
  const { lang, locale } = useLanguage();
  const { formatNumber, profile, strings } = locale;
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const reducedMotionRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [spinCount, setSpinCount] = useState(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = media.matches;
    const onChange = () => {
      reducedMotionRef.current = media.matches;
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  // The mark leans toward the pointer like a magnet held under the glass.
  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const el = buttonRef.current;
    if (!el || event.pointerType !== "mouse" || reducedMotionRef.current) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--mark-x", `${(x * 2 * MAX_SHIFT_PX).toFixed(2)}px`);
    el.style.setProperty("--mark-y", `${(y * 2 * MAX_SHIFT_PX).toFixed(2)}px`);
    el.style.setProperty("--mark-r", `${(x * 2 * MAX_TILT_DEG).toFixed(2)}deg`);
  };

  const handlePointerLeave = () => {
    const el = buttonRef.current;
    if (!el) return;
    el.style.removeProperty("--mark-x");
    el.style.removeProperty("--mark-y");
    el.style.removeProperty("--mark-r");
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleCopy = async (value: string, name: string) => {
    const ok = await copyText(value);
    notify(ok ? strings.copiedToast(name) : strings.copyFailedToast(name));
  };

  const displayName =
    lang === "fa" ? profile.nameLines.join(" ") : profile.nameLines.slice().reverse().join(" ");

  return (
    <div
      ref={rootRef}
      className="chrome-ui fixed top-4 left-4 z-30 hidden min-[920px]:block print:hidden"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={strings.brand.openAria}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="brand-card"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={() => {
          setOpen((current) => !current);
          setSpinCount((count) => count + 1);
        }}
        className="brand-mark group block cursor-pointer rounded-[1.15rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-on-ink"
      >
        <span className="grid size-14 place-items-center rounded-[1.15rem] bg-ink shadow-[0_8px_30px_rgb(0_0_0/0.35)] ring-1 ring-white/10 transition-[scale,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105 group-hover:shadow-[0_12px_34px_rgb(0_0_0/0.45)] group-active:scale-95 motion-reduce:transition-none">
          <span key={spinCount} className={`block ${spinCount > 0 ? "brand-mark-spin" : ""}`}>
            <img
              src={`${base}logo-mark.png`}
              alt=""
              width={512}
              height={512}
              className="pointer-events-none size-10 select-none [-webkit-user-drag:none]"
              draggable={false}
            />
          </span>
        </span>
      </button>

      <div
        id="brand-card"
        role="dialog"
        dir={locale.dir}
        aria-label={strings.brand.dialogLabel}
        className={`sel-ink absolute top-full left-0 mt-3 w-[21.5rem] origin-top-left rounded-2xl bg-ink p-3 font-ui text-on-ink shadow-[0_18px_50px_rgb(0_0_0/0.5)] ring-1 ring-white/10 transition-[opacity,scale,translate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-95 opacity-0"
        }`}
      >
        <div className="px-2.5 pb-2.5">
          <p className="fa-heading font-display text-base leading-none tracking-[0.03em] uppercase">
            {displayName}
          </p>
          <p className="mt-1.5 text-xs leading-none text-on-ink/60">{profile.roles[0]}</p>
        </div>
        <div className="h-px bg-white/10" />

        <div className="mt-2 flex flex-col gap-0.5">
          <button
            type="button"
            className={ROW}
            onClick={() => void handleCopy(profile.email, strings.brand.email)}
          >
            <span className={ROW_ICON}>
              <MailIcon />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] leading-none text-on-ink/55">
                {strings.brand.email}
              </span>
              <span dir="ltr" className="mt-1 block truncate text-sm leading-none font-semibold">
                {profile.email}
              </span>
            </span>
            <CopyIcon />
          </button>

          <button
            type="button"
            className={ROW}
            onClick={() => void handleCopy(profile.phone, strings.brand.phone)}
          >
            <span className={ROW_ICON}>
              <PhoneIcon />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] leading-none text-on-ink/55">
                {strings.brand.phone}
              </span>
              <span dir="ltr" className="mt-1 block text-sm leading-none font-semibold">
                {formatNumber(profile.phone)}
              </span>
            </span>
            <CopyIcon />
          </button>

          <button
            type="button"
            className={ROW}
            onClick={() => void handleCopy(profile.handle, strings.brand.handle)}
          >
            <span className={ROW_ICON}>
              <AtIcon />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] leading-none text-on-ink/55">
                {strings.brand.handle}
              </span>
              <span dir="ltr" className="mt-1 block text-sm leading-none font-semibold">
                {profile.handle}
              </span>
            </span>
            <CopyIcon />
          </button>

          <a className={ROW} href={profile.githubUrl} target="_blank" rel="noreferrer">
            <span className={ROW_ICON}>
              <GitHubIcon />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] leading-none text-on-ink/55">
                {strings.brand.github}
              </span>
              <span dir="ltr" className="mt-1 block text-sm leading-none font-semibold">
                {profile.githubUrl.replace(/^https?:\/\//, "")}
              </span>
            </span>
            <ArrowIcon />
          </a>
        </div>
      </div>
    </div>
  );
}

function MailIcon() {
  return (
    <svg
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6.6 3.5h3l1.4 4-2 1.4a12 12 0 0 0 6.1 6.1l1.4-2 4 1.4v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />
    </svg>
  );
}

function AtIcon() {
  return (
    <svg
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.75 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.18-1.49 3.14-1.18 3.14-1.18.63 1.59.23 2.76.11 3.05.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      className="size-3.5 shrink-0 text-on-ink/45"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      className="size-3.5 shrink-0 text-on-ink/45"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}
