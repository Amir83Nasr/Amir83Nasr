import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "./LanguageContext";

export interface RailSection {
  id: string;
  label: string;
}

export interface RailPage {
  id: string;
  label: string;
  summary: string;
  sections?: RailSection[];
}

interface PageRailProps {
  pages: RailPage[];
  activeId: string;
  onSelect: (id: string) => void;
  onSelectSection?: (sectionId: string) => void;
}

const pad = (value: number) => String(value).padStart(2, "0");
const PREVIEW_HEIGHT = 148;

export function PageRail({ pages, activeId, onSelect, onSelectSection }: PageRailProps) {
  const { locale } = useLanguage();
  const { formatNumber, strings } = locale;
  const activeIndex = Math.max(
    0,
    pages.findIndex((page) => page.id === activeId),
  );
  const activePage = pages[activeIndex] ?? pages[0];

  const [preview, setPreview] = useState<{ index: number; y: number } | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const focusIndex = hoveredIndex ?? activeIndex;

  const navRef = useRef<HTMLElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const compactRef = useRef<HTMLDivElement>(null);
  const compactButtonRef = useRef<HTMLButtonElement>(null);

  // Track whether the desktop side rail is visible so mobile skips hidden scroll work.
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 920px)");
    const sync = () => setDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  // Fill the active page's ring as the reader moves through that page (desktop only).
  useEffect(() => {
    if (!desktop) return;
    const ring = ringRef.current;
    if (!ring) return;

    const isLastPage = activeId === pages[pages.length - 1]?.id;
    let frame = 0;
    const update = () => {
      frame = 0;
      const page = document.getElementById(activeId);
      if (!page) return;
      const rect = page.getBoundingClientRect();
      if (!rect.height) return;
      const startTop = window.innerHeight / 2;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const remaining = Math.max(0, maxScroll - window.scrollY);
      const naturalEndTop = startTop - rect.height;
      // On the last page the document can stop scrolling before the sheet's bottom
      // reaches mid-viewport, so clamp the ring's target to the bottom-most position.
      const endTop = isLastPage ? Math.max(naturalEndTop, rect.top - remaining) : naturalEndTop;
      const span = startTop - endTop;
      const progress =
        isLastPage && remaining <= 2
          ? 1
          : span > 0
            ? Math.min(1, Math.max(0, (startTop - rect.top) / span))
            : 1;
      ring.style.strokeDashoffset = String(100 - progress * 100);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const resizeObserver =
      typeof ResizeObserver === "function" ? new ResizeObserver(onScroll) : undefined;
    resizeObserver?.observe(document.body);

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [activeId, desktop, pages]);

  // Highlight the last sub-section whose heading has crossed the reading line (desktop only).
  useEffect(() => {
    if (!desktop) return;
    const sections = activePage?.sections;
    if (!sections?.length) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const baseLine = window.innerHeight * 0.32 + 10;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const remaining = Math.max(0, maxScroll - window.scrollY);
      const elements = sections
        .map((section) => ({ id: section.id, element: document.getElementById(section.id) }))
        .filter((entry): entry is { id: string; element: HTMLElement } => entry.element !== null);
      const lastElement = elements[elements.length - 1]?.element;
      let readingLine = baseLine;
      if (lastElement) {
        const lastTopAtBottom = lastElement.getBoundingClientRect().top - remaining;
        const deficit = lastTopAtBottom - baseLine;
        // On tall viewports or smaller zoom levels the last section can never reach
        // baseLine, so sweep the reading line down to the bottom over that final gap.
        if (deficit > 0 && remaining <= deficit) {
          const target = Math.max(window.innerHeight, lastTopAtBottom + 1);
          const t = remaining <= 2 ? 1 : 1 - remaining / deficit;
          readingLine = baseLine + (target - baseLine) * t;
        }
      }
      let bestId: string | null = null;
      for (const { id, element } of elements) {
        if (!bestId) bestId = id;
        if (element.getBoundingClientRect().top <= readingLine) bestId = id;
      }
      setActiveSection((current) => (current === bestId ? current : bestId));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const resizeObserver =
      typeof ResizeObserver === "function" ? new ResizeObserver(onScroll) : undefined;
    resizeObserver?.observe(document.body);

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [activePage, desktop]);

  // Close the compact page list on outside press or Escape.
  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (compactRef.current && !compactRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        compactButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const showPreview = useCallback((index: number, element: HTMLElement) => {
    const nav = navRef.current;
    if (!nav) return;
    const navRect = nav.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const rawTop = rect.top + rect.height / 2 - PREVIEW_HEIGHT / 2;
    const top = Math.min(window.innerHeight - 12 - PREVIEW_HEIGHT, Math.max(12, rawTop));
    setPreview({ index, y: top - navRect.top });
  }, []);

  const previewIndex = preview?.index ?? activeIndex;
  const previewPage = pages[previewIndex] ?? activePage;
  const previewOpen = preview !== null;

  return (
    <>
      <nav
        ref={navRef}
        dir={locale.dir}
        aria-label={strings.rail.navLabel}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") {
            setPreview(null);
            setHoveredIndex(null);
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setPreview(null);
            setHoveredIndex(null);
          }
        }}
        className="chrome-ui sel-ink fixed top-1/2 left-4 z-20 hidden -translate-y-1/2 flex-col rounded-2xl bg-ink p-1.5 font-ui text-on-ink shadow-[0_8px_30px_rgb(0_0_0/0.35)] ring-1 ring-white/10 min-[1160px]:flex print:hidden"
      >
        <div
          dir="ltr"
          className="flex items-center justify-between gap-2 px-1.5 pt-1 pb-1.5 font-ui text-[10px] font-semibold tracking-[0.14em] text-on-ink/50 tabular-nums"
        >
          <span className="text-on-ink">{formatNumber(pad(activeIndex + 1))}</span>
          <span>/ {formatNumber(pad(pages.length))}</span>
        </div>

        <div className="relative flex flex-col gap-1 border-t border-white/10 pt-1">
          {pages.map((page, index) => {
            const active = index === activeIndex;
            const hovered = index === focusIndex;
            const sections = page.sections ?? [];
            const sectionsOpen = hovered && sections.length > 0;

            return (
              <div
                key={page.id}
                className="relative z-1"
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setHoveredIndex(index);
                }}
              >
                <button
                  type="button"
                  title={page.label}
                  aria-label={strings.rail.pageAria(index + 1, page.label, page.summary)}
                  aria-current={active ? "page" : undefined}
                  onClick={() => onSelect(page.id)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") showPreview(index, event.currentTarget);
                  }}
                  onFocus={(event) => {
                    setHoveredIndex(index);
                    showPreview(index, event.currentTarget);
                  }}
                  className={`group flex w-full cursor-pointer items-center gap-2 rounded-xl px-1.5 py-1.5 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-ink motion-reduce:transition-none ${
                    active ? "" : "hover:bg-white/5"
                  }`}
                >
                  <span className="relative grid size-7 shrink-0 place-items-center">
                    {active && (
                      <svg
                        className="pointer-events-none absolute -inset-1 size-9 -rotate-90"
                        viewBox="0 0 36 36"
                        aria-hidden="true"
                      >
                        <circle
                          cx="18"
                          cy="18"
                          r="16"
                          fill="none"
                          stroke="rgb(255 255 255 / 0.14)"
                          strokeWidth="2"
                        />
                        <circle
                          ref={ringRef}
                          cx="18"
                          cy="18"
                          r="16"
                          fill="none"
                          stroke="var(--color-on-ink)"
                          strokeWidth="2"
                          strokeLinecap="round"
                          pathLength={100}
                          strokeDasharray={100}
                          strokeDashoffset={100}
                        />
                      </svg>
                    )}
                    <span
                      className={`grid size-7 place-items-center rounded-full text-xs font-semibold transition-colors duration-200 motion-reduce:transition-none ${
                        active
                          ? "bg-accent text-on-ink"
                          : "bg-white/10 text-on-ink/70 group-hover:bg-white/20"
                      }`}
                    >
                      {formatNumber(index + 1)}
                    </span>
                  </span>

                  <span className="block max-w-28 truncate text-xs font-semibold whitespace-nowrap">
                    {page.label}
                  </span>
                </button>

                <div
                  inert={!sectionsOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                    sectionsOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <ol className="overflow-hidden">
                    {sections.map((section) => {
                      const sectionActive = active && sectionsOpen && activeSection === section.id;
                      return (
                        <li key={section.id}>
                          <button
                            type="button"
                            title={section.label}
                            aria-current={sectionActive ? "location" : undefined}
                            onClick={() => onSelectSection?.(section.id)}
                            className={`group/sub flex w-full cursor-pointer items-center gap-2 rounded-lg py-[0.3rem] ps-[1.35rem] pe-1.5 text-start font-ui text-[11px] font-medium transition-colors duration-150 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-ink motion-reduce:transition-none ${
                              sectionActive ? "text-on-ink" : "text-on-ink/55"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`size-1.5 shrink-0 rounded-full transition-[background-color,scale] duration-200 motion-reduce:transition-none ${
                                sectionActive
                                  ? "scale-125 bg-on-ink"
                                  : "bg-on-ink/30 group-hover/sub:bg-on-ink/60"
                              }`}
                            />
                            <span className="block max-w-28 truncate">
                              <bdi>{section.label}</bdi>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            );
          })}
        </div>

        {/* Hover / focus preview card */}
        <div
          aria-hidden="true"
          style={{ transform: `translateY(${preview?.y ?? 0}px)` }}
          className="pointer-events-none absolute top-0 left-full z-30 ml-3 transition-[transform] duration-200 ease-out motion-reduce:transition-none"
        >
          <div
            className={`w-60 rounded-2xl bg-paper p-3 font-ui text-ink shadow-[0_18px_50px_rgb(0_0_0/0.45)] ring-1 ring-black/10 transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none ${
              previewOpen ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold">{previewPage.label}</span>
                <kbd className="grid size-5 shrink-0 place-items-center rounded-md border border-ink/20 bg-ink/5 text-[10px] font-semibold text-ink/70">
                  {formatNumber(previewIndex + 1)}
                </kbd>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-ink/65">{previewPage.summary}</p>
              {previewPage.sections?.length ? (
                <div className="mt-2 flex flex-wrap gap-1">
                  {previewPage.sections.map((section) => (
                    <span
                      key={section.id}
                      className="max-w-full truncate rounded-full bg-ink/10 px-1.5 py-0.5 text-[10px] font-medium text-ink/60"
                    >
                      <bdi>{section.label}</bdi>
                    </span>
                  ))}
                </div>
              ) : null}
              <p className="mt-2 text-[10px] text-ink/45">
                {strings.rail.jumpHint(previewIndex + 1)}
              </p>
            </div>
          </div>
        </div>
      </nav>

      {/* Compact rail for narrow screens */}
      <div
        ref={compactRef}
        dir={locale.dir}
        className="chrome-ui fixed top-1/2 left-0.5 z-20 -translate-y-1/2 max-[919px]:hidden min-[1160px]:hidden print:hidden"
      >
        <div className="relative">
          <button
            ref={compactButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="compact-page-list"
            aria-label={strings.rail.compactAria(
              activeIndex + 1,
              pages.length,
              activePage.label,
              menuOpen,
            )}
            onClick={() => setMenuOpen((open) => !open)}
            className="sel-ink flex cursor-pointer flex-col items-center gap-1 rounded-full bg-ink p-1 text-on-ink shadow-[0_8px_30px_rgb(0_0_0/0.35)] ring-1 ring-white/10 transition-[box-shadow] duration-150 hover:ring-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-ink motion-reduce:transition-none"
          >
            {pages.map((page, index) => {
              const active = index === activeIndex;
              return (
                <span
                  key={page.id}
                  className={`grid place-items-center rounded-full text-[10px] font-semibold tabular-nums transition-[width,height,background-color,color] duration-300 motion-reduce:transition-none ${
                    active ? "size-5 bg-accent text-on-ink" : "size-1.5 bg-white/25"
                  }`}
                >
                  {active ? formatNumber(index + 1) : ""}
                </span>
              );
            })}
          </button>

          <div
            id="compact-page-list"
            inert={!menuOpen}
            className={`absolute top-1/2 left-full ml-2 w-64 max-w-[calc(100vw-3.5rem)] origin-left -translate-y-1/2 rounded-2xl bg-ink p-1.5 font-ui text-on-ink shadow-[0_18px_50px_rgb(0_0_0/0.45)] ring-1 ring-white/10 transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none ${
              menuOpen ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
            }`}
          >
            {pages.map((page, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={page.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    onSelect(page.id);
                    setMenuOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-on-ink motion-reduce:transition-none ${
                    active ? "bg-white/10" : "hover:bg-white/5"
                  }`}
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                      active ? "bg-accent text-on-ink" : "bg-white/10 text-on-ink/70"
                    }`}
                  >
                    {formatNumber(index + 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold">{page.label}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-on-ink/55">
                      {page.summary}
                    </span>
                  </span>
                  {active && (
                    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-on-ink" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
