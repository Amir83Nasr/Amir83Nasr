import { useRef, type CSSProperties } from "react";
import {
  PAGE_SCALE_DETENTS,
  PAGE_SCALE_MAX,
  PAGE_SCALE_MIN,
  PAGE_SCALE_STEP,
  clampPageScale,
  snapPageScale,
} from "../lib/pageScale";
import { useLanguage } from "./LanguageContext";
import { Tooltip } from "./ui/Tooltip";

interface CardScaleSliderProps {
  scale: number;
  onChange: (scale: number) => void;
}

function vibrate(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(pattern);
  }
}

export function CardScaleSlider({ scale, onChange }: CardScaleSliderProps) {
  const { lang, locale } = useLanguage();
  const { formatNumber, strings } = locale;
  const lastDetentRef = useRef<number | null>(null);
  const percent = Math.round(scale * 100);
  const percentLabel = formatNumber(percent);
  const fill = ((scale - PAGE_SCALE_MIN) / (PAGE_SCALE_MAX - PAGE_SCALE_MIN)) * 100;
  const snappedDetent = PAGE_SCALE_DETENTS.find((d) => Math.round(d * 100) === percent) ?? null;

  const handleChange = (raw: number) => {
    const next = snapPageScale(raw);
    if (next.detent !== null && next.detent !== lastDetentRef.current) {
      // A soft motor tick whenever the thumb latches onto a preset.
      vibrate(12);
    }
    lastDetentRef.current = next.detent;
    onChange(next.value);
  };

  return (
    <aside
      dir={locale.dir}
      aria-label={strings.slider.label}
      data-snapped={snappedDetent !== null || undefined}
      className="chrome-ui page-zoom-group sel-ink fixed right-4 bottom-20 z-20 flex items-center gap-3 rounded-2xl bg-ink px-3.5 py-2.5 font-ui text-on-ink shadow-[0_8px_30px_rgb(0_0_0/0.35)] ring-1 ring-white/10 max-[919px]:hidden min-[920px]:bottom-4 print:hidden"
    >
      <ZoomIcon className="size-[18px] shrink-0 opacity-80" />
      <span className="hidden text-xs font-semibold tracking-wide opacity-80 sm:inline">
        {strings.slider.label}
      </span>
      <div dir="ltr" className="flex w-24 flex-col sm:w-32">
        <input
          type="range"
          aria-label={strings.slider.label}
          aria-valuetext={`${percentLabel}%`}
          min={PAGE_SCALE_MIN * 100}
          max={PAGE_SCALE_MAX * 100}
          step={PAGE_SCALE_STEP * 100}
          value={percent}
          onChange={(event) => handleChange(Number(event.target.value) / 100)}
          style={{ "--fill": `${fill}%` } as CSSProperties}
          className="page-zoom-slider w-full"
        />
        <div className="relative mt-1.5 h-1" aria-hidden="true">
          {PAGE_SCALE_DETENTS.map((detent) => {
            const pos = (detent - PAGE_SCALE_MIN) / (PAGE_SCALE_MAX - PAGE_SCALE_MIN);
            const active = Math.round(detent * 100) === percent;
            return (
              <span
                key={detent}
                data-active={active || undefined}
                title={`${formatNumber(Math.round(detent * 100))}%`}
                style={{ left: `calc(8px + (100% - 16px) * ${pos})` }}
                className="page-zoom-tick absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/25"
              />
            );
          })}
        </div>
      </div>
      <Tooltip label={strings.slider.resetLabel} side="top">
        <button
          type="button"
          aria-label={strings.slider.resetAria(percentLabel)}
          onClick={() => {
            lastDetentRef.current = 1;
            onChange(clampPageScale(1));
          }}
          className={`w-11 shrink-0 cursor-pointer rounded-md text-center text-xs font-semibold tabular-nums opacity-90 transition-opacity duration-150 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-ink motion-reduce:transition-none ${
            lang === "en" ? "font-mono" : "font-ui"
          }`}
        >
          {lang === "fa" ? `${percentLabel}٪` : `${percentLabel}%`}
        </button>
      </Tooltip>
    </aside>
  );
}

function ZoomIcon({ className }: { className?: string }) {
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
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5M8 11h6M11 8v6" />
    </svg>
  );
}
