import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { projectAnchor } from "./data/resume";
import { SEO_BY_LANG } from "./data/seo";
import type { LocaleContent } from "./data/locales";
import { copyText } from "./lib/clipboard";
import { revealBoot } from "./lib/boot";
import { CardScaleSlider } from "./components/CardScaleSlider";
import { PAGE_SCALE_STORAGE_KEY, clampPageScale, getInitialPageScale } from "./lib/pageScale";
import { CustomCursor } from "./components/CustomCursor";
import { BrandMark } from "./components/BrandMark";
import { useLanguage } from "./components/LanguageContext";
import { PageRail, type RailPage } from "./components/PageRail";
import { Toolbar } from "./components/Toolbar";
import { useToast } from "./components/ui/ToastContext";
import { IntroPage } from "./components/pages/IntroPage";
import { ExperiencePage } from "./components/pages/ExperiencePage";
import { ProjectsPage } from "./components/pages/ProjectsPage";

const PAGE_WIDTH_PX = (210 * 96) / 25.4;
const PAGE_HEIGHT_PX = (297 * 96) / 25.4;

function buildPageEntries(locale: LocaleContent): RailPage[] {
  const { certifications, experiences, mainSkills, projectPages, strings } = locale;
  return [
    {
      id: "intro",
      label: strings.rail.introLabel,
      summary: strings.rail.introSummary(mainSkills.length),
      sections: [
        { id: "about", label: strings.rail.aboutSection },
        { id: "main-skills", label: strings.rail.skillsSection },
      ],
    },
    {
      id: "experience",
      label: strings.rail.experienceLabel,
      summary: strings.rail.experienceSummary(experiences.length, certifications.length),
      sections: [
        { id: "experiences", label: strings.rail.experiencesSection },
        { id: "certifications", label: strings.rail.certificationsSection },
      ],
    },
    ...projectPages.map((page, index) => ({
      id: `projects-${index + 1}`,
      label: index === 0 ? strings.rail.projectsLabel : strings.rail.moreProjectsLabel,
      summary: strings.rail.projectsSummary(page.projects.length),
      sections: page.projects.map((project) => ({
        id: projectAnchor(project.name),
        label: project.name,
      })),
    })),
  ];
}

type ViewMode = "vertical" | "horizontal";
const VIEW_MODE_STORAGE_KEY = "resume-view-mode";
const MOBILE_QUERY = "(max-width: 919px)";

function getInitialViewMode(): ViewMode {
  if (typeof window === "undefined") return "vertical";
  if (window.matchMedia(MOBILE_QUERY).matches) return "vertical";
  try {
    return localStorage.getItem(VIEW_MODE_STORAGE_KEY) === "horizontal" ? "horizontal" : "vertical";
  } catch {
    return "vertical";
  }
}

function useFitToViewport(horizontal: boolean, pageScale: number) {
  const mainRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return;

    const update = () => {
      const style = getComputedStyle(main);
      const availableWidth =
        main.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const availableHeight =
        main.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      const widthFit = availableWidth / PAGE_WIDTH_PX;
      const fitZoom = horizontal
        ? Math.min(1, availableHeight / PAGE_HEIGHT_PX)
        : Math.min(1, widthFit);
      // Vertical view keeps pages centered in the viewport, so don't zoom past the available width.
      const zoom = horizontal ? fitZoom * pageScale : Math.min(fitZoom * pageScale, widthFit);
      document.documentElement.style.setProperty("--fit-zoom", String(zoom));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(main);
    return () => observer.disconnect();
  }, [horizontal, pageScale]);

  return mainRef;
}

export default function App() {
  const { notify } = useToast();
  const { locale } = useLanguage();
  const { projectPages, strings } = locale;
  const pageEntries = useMemo(() => buildPageEntries(locale), [locale]);
  const [viewMode, setViewMode] = useState<ViewMode>("vertical");
  const [activePage, setActivePage] = useState(pageEntries[0].id);
  const [pageScale, setPageScale] = useState(1);
  const horizontal = viewMode === "horizontal";
  const mainRef = useFitToViewport(horizontal, pageScale);
  // Keep element identity stable while scrolling so active-page updates don't
  // re-render every A4 sheet mid-scroll.
  const pageElements = useMemo(
    () => (
      <>
        <IntroPage id="intro" order={0} />
        <ExperiencePage id="experience" order={1} />
        {projectPages.map((page, index) => (
          <ProjectsPage
            key={`projects-${index + 1}`}
            page={page}
            id={`projects-${index + 1}`}
            order={index + 2}
          />
        ))}
      </>
    ),
    [projectPages],
  );
  const activePageRef = useRef(activePage);
  const centerOnSwitchRef = useRef(false);
  const hasScrolledRef = useRef(false);
  const [hintVisible, setHintVisible] = useState(true);

  useEffect(() => {
    activePageRef.current = activePage;
  }, [activePage]);

  // Restore stored preferences after hydration so the server-rendered markup matches first,
  // then re-apply them before paint so the boot cover lifts over an already-settled layout.
  useLayoutEffect(() => {
    setViewMode(getInitialViewMode());
    setPageScale(getInitialPageScale());
  }, []);

  // The first timer is enough; the hint also hides on the first scroll or click.
  useEffect(() => {
    if (!hintVisible) return;
    const timer = window.setTimeout(() => setHintVisible(false), 7000);
    return () => window.clearTimeout(timer);
  }, [hintVisible]);

  // Lets CSS scope the drag cursor to the horizontal canvas.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.scrollAxis = horizontal ? "horizontal" : "vertical";
    return () => {
      delete root.dataset.scrollAxis;
    };
  }, [horizontal]);

  const changePageScale = useCallback((next: number) => {
    const value = clampPageScale(next);
    setPageScale(value);
    try {
      localStorage.setItem(PAGE_SCALE_STORAGE_KEY, String(value));
    } catch {
      // Storage unavailable; keep the in-memory scale.
    }
  }, []);

  const toggleViewMode = useCallback(() => {
    centerOnSwitchRef.current = true;
    setViewMode((current) => {
      const next: ViewMode = current === "horizontal" ? "vertical" : "horizontal";
      try {
        localStorage.setItem(VIEW_MODE_STORAGE_KEY, next);
      } catch {
        // Storage unavailable; keep the in-memory mode.
      }
      return next;
    });
  }, []);

  // Horizontal view is desktop-only; drop back to vertical when the viewport becomes mobile.
  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const onChange = () => {
      if (media.matches) setViewMode("vertical");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const navigateTo = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: horizontal ? "nearest" : "start",
        inline: horizontal ? "center" : "nearest",
      });
      setActivePage(id);
    },
    [horizontal],
  );

  const navigateToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Scroll the window rather than calling scrollIntoView: page articles clip their
    // content, so scrollIntoView can scroll the article itself instead of the page.
    const readingLine = window.innerHeight * 0.32 + 8;
    let top = window.scrollY + el.getBoundingClientRect().top - readingLine;
    // Never scroll past the point where the page rail would hand focus to the next page.
    const page = el.closest<HTMLElement>("article[data-page]");
    if (page) {
      const rect = page.getBoundingClientRect();
      const next = page.nextElementSibling as HTMLElement | null;
      const pitch = next ? next.getBoundingClientRect().top - rect.top : rect.height + 40;
      const pageCenter = window.scrollY + rect.top + rect.height / 2;
      const maxTop = pageCenter + pitch / 2 - window.innerHeight / 2;
      top = Math.min(top, maxTop);
    }
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  }, []);

  const shareResume = useCallback(async () => {
    const url = window.location.href.replace(/\/$/, "");
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: document.title,
          text: `${strings.shareText}\n${strings.shareResumeLabel} ${url}`,
        });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    const ok = await copyText(url);
    notify(ok ? strings.shareCopied : strings.shareFailed);
  }, [
    notify,
    strings.shareCopied,
    strings.shareFailed,
    strings.shareResumeLabel,
    strings.shareText,
  ]);

  // Track the active page, scroll distance and each page's depth offset.
  useEffect(() => {
    const main = mainRef.current;
    const scroller = horizontal ? main : window;
    if (!scroller || !main) return;
    const reduceMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileMedia = window.matchMedia(MOBILE_QUERY);

    // Cache page elements and gears once per mode/locale instead of querying the
    // DOM on every scroll frame.
    const pageEls = pageEntries
      .map((entry) => ({
        id: entry.id,
        el: document.getElementById(entry.id),
      }))
      .filter((item): item is { id: string; el: HTMLElement } => item.el !== null);
    const gearEntries = Array.from(
      document.querySelectorAll<SVGElement>(".gear-spin, .gear-spin-reverse"),
    ).map((gear) => ({
      gear,
      page: gear.closest<HTMLElement>("article[data-page]"),
    }));
    const lastPageStyles = new WeakMap<HTMLElement, string>();
    let lastRot = "";

    const clearDepthVars = () => {
      for (const { el } of pageEls) {
        if (lastPageStyles.get(el) === "flat") continue;
        el.style.removeProperty("--page-tx");
        el.style.removeProperty("--page-ty");
        el.style.removeProperty("--page-rx");
        el.style.removeProperty("--page-ry");
        el.style.removeProperty("--page-scale");
        el.style.removeProperty("--page-opacity");
        lastPageStyles.set(el, "flat");
      }
    };

    let frame = 0;
    const update = () => {
      frame = 0;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const viewCenter = horizontal ? centerX : centerY;
      const useDepthEffect = !reduceMotionMedia.matches && (horizontal || !mobileMedia.matches);

      const pages: { id: string; el: HTMLElement; center: number }[] = [];
      for (const { id, el } of pageEls) {
        const rect = el.getBoundingClientRect();
        const center = horizontal ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
        pages.push({ id, el, center });
      }

      if (!useDepthEffect) {
        clearDepthVars();
      }

      // Size the falloff from the real page pitch so a neighboring sheet starts
      // growing as soon as it is one page away, regardless of zoom or viewport size.
      const pitch = pages.length > 1 ? Math.abs(pages[1].center - pages[0].center) : 0;
      const halfSpan = Math.max(
        pitch * 1.2,
        (horizontal ? window.innerWidth : window.innerHeight) * 0.6,
        1,
      );

      let bestId = pages[0]?.id ?? pageEntries[0].id;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const { id, el, center } of pages) {
        const distance = Math.abs(center - viewCenter);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestId = id;
        }

        // Pages away from the viewport center recede like sheets in a stack / coverflow.
        // Disabled on mobile vertical scroll so phones keep flat, compositor-native frames.
        if (useDepthEffect) {
          const t = Math.max(-1, Math.min(1, (center - viewCenter) / halfSpan));
          // Smoothstep: zero slope at center and at the far edge, so sheets ease
          // in and out of focus instead of snapping or kinking as they scroll by.
          const abs = Math.abs(t);
          const smooth = abs * abs * (3 - 2 * abs);
          const signed = Math.sign(t) * smooth;
          const rx = horizontal ? "0deg" : `${(-signed * 7).toFixed(2)}deg`;
          const ry = horizontal ? `${(signed * 11).toFixed(2)}deg` : "0deg";
          const scale = (1 - smooth * 0.16).toFixed(3);
          const opacity = (1 - smooth * 0.58).toFixed(3);
          const key = `${rx}|${ry}|${scale}|${opacity}`;
          if (lastPageStyles.get(el) !== key) {
            // No translate here on purpose: getBoundingClientRect reads the transformed
            // box, so a scroll-driven translate would feed back into `center` and make
            // the scale falloff jitter. Scale and rotation about the center keep it fixed.
            el.style.setProperty("--page-tx", "0px");
            el.style.setProperty("--page-ty", "0px");
            el.style.setProperty("--page-rx", rx);
            el.style.setProperty("--page-ry", ry);
            el.style.setProperty("--page-scale", scale);
            el.style.setProperty("--page-opacity", opacity);
            lastPageStyles.set(el, key);
          }
        }
      }
      setActivePage((current) => (current === bestId ? current : bestId));

      const traveled = horizontal ? Math.abs(main.scrollLeft) : Math.max(0, window.scrollY);

      // Rotate only gears belonging to pages near/in the viewport to avoid
      // invalidating styles on all 18 SVG gears on every scroll frame.
      if (!reduceMotionMedia.matches) {
        const rot = `${(traveled * 0.22).toFixed(1)}deg`;
        if (rot !== lastRot) {
          lastRot = rot;
          for (const { gear, page } of gearEntries) {
            if (!page || page.hasAttribute("data-in-view")) {
              gear.style.setProperty("--scroll-rot", rot);
            }
          }
        }
      }

      if (!hasScrolledRef.current && traveled > 40) {
        hasScrolledRef.current = true;
        setHintVisible(false);
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    mobileMedia.addEventListener("change", onScroll);
    reduceMotionMedia.addEventListener("change", onScroll);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      mobileMedia.removeEventListener("change", onScroll);
      reduceMotionMedia.removeEventListener("change", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [horizontal, mainRef, pageEntries, pageScale]);

  // Horizontal view: free-scrolls like the vertical stack (no page snapping), and
  // the canvas can be dragged like a deck.
  useEffect(() => {
    if (!horizontal) return;
    const main = mainRef.current;
    if (!main) return;

    let drag: { pointerId: number; startX: number; startLeft: number; moved: boolean } | null =
      null;
    let suppressClick = false;

    // Only horizontal gestures scroll the canvas: horizontal trackpad/wheel input
    // keeps native behavior, while vertical wheel input is swallowed so it never
    // moves the pages.
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest("a, button, input, textarea, select, summary")) return;
      event.preventDefault();
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startLeft: main.scrollLeft,
        moved: false,
      };
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const dx = event.clientX - drag.startX;
      if (!drag.moved) {
        if (Math.abs(dx) < 5) return;
        drag.moved = true;
        main.setAttribute("data-dragging", "true");
        main.setPointerCapture(event.pointerId);
      }
      main.scrollLeft = drag.startLeft - dx;
    };

    const endDrag = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const dragged = drag.moved;
      drag = null;
      if (!dragged) return;
      main.removeAttribute("data-dragging");
      if (main.hasPointerCapture(event.pointerId)) main.releasePointerCapture(event.pointerId);
      suppressClick = true;
      window.setTimeout(() => {
        suppressClick = false;
      }, 0);
    };

    const onClickCapture = (event: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    };

    main.addEventListener("wheel", onWheel, { passive: false });
    main.addEventListener("pointerdown", onPointerDown);
    main.addEventListener("pointermove", onPointerMove);
    main.addEventListener("pointerup", endDrag);
    main.addEventListener("pointercancel", endDrag);
    main.addEventListener("click", onClickCapture, true);
    return () => {
      main.removeEventListener("wheel", onWheel);
      main.removeEventListener("pointerdown", onPointerDown);
      main.removeEventListener("pointermove", onPointerMove);
      main.removeEventListener("pointerup", endDrag);
      main.removeEventListener("pointercancel", endDrag);
      main.removeEventListener("click", onClickCapture, true);
      main.removeAttribute("data-dragging");
    };
  }, [horizontal, mainRef]);

  // Keep the active page centered when entering horizontal view (or on load in
  // horizontal), and anchored at its top when flipping back to vertical.
  useLayoutEffect(() => {
    if (horizontal) {
      centerOnSwitchRef.current = false;
      const el = document.getElementById(activePageRef.current);
      el?.scrollIntoView({ behavior: "auto", block: "nearest", inline: "center" });
      return;
    }
    if (!centerOnSwitchRef.current) return;
    centerOnSwitchRef.current = false;
    const el = document.getElementById(activePageRef.current);
    el?.scrollIntoView({ behavior: "auto", block: "start", inline: "nearest" });
  }, [horizontal]);

  // A small nod to anyone who tabs away: nudge them back with a friendlier tab title.
  useEffect(() => {
    const baseTitle = SEO_BY_LANG[locale.lang].title;
    const onVisibilityChange = () => {
      document.title = document.hidden ? strings.awayTitle : baseTitle;
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.title = baseTitle;
    };
  }, [locale.lang, strings.awayTitle]);

  // Lift the intro cover once this commit (and the scroll-depth pass above) has settled.
  useEffect(() => {
    void revealBoot();
  }, []);

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-background bg-grid [background-size:48px_48px] print:hidden"
        aria-hidden="true"
      />
      <BrandMark />
      {!horizontal && (
        <PageRail
          pages={pageEntries}
          activeId={activePage}
          onSelect={navigateTo}
          onSelectSection={navigateToSection}
        />
      )}
      {horizontal && (
        <>
          <div
            className="pointer-events-none fixed inset-y-0 left-0 z-10 hidden w-20 bg-gradient-to-r from-background to-transparent min-[920px]:block print:hidden"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none fixed inset-y-0 right-0 z-10 hidden w-20 bg-gradient-to-l from-background to-transparent min-[920px]:block print:hidden"
            aria-hidden="true"
          />
        </>
      )}
      <button
        type="button"
        dir={locale.dir}
        onClick={() => setHintVisible(false)}
        data-hidden={!hintVisible || undefined}
        aria-hidden={!hintVisible || undefined}
        tabIndex={hintVisible ? undefined : -1}
        className="sel-ink fixed bottom-6 left-1/2 z-20 hidden -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-ink px-3.5 py-2 font-ui text-xs font-semibold whitespace-nowrap text-on-ink shadow-[0_8px_30px_rgb(0_0_0/0.35)] ring-1 ring-white/10 transition-[translate,scale,opacity,box-shadow] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-ink data-[hidden]:pointer-events-none data-[hidden]:translate-y-[calc(100%+2rem)] data-[hidden]:scale-90 data-[hidden]:opacity-0 motion-reduce:transition-none min-[920px]:flex print:hidden"
      >
        {horizontal ? <SwipeIcon /> : <ScrollIcon />}
        <span>{horizontal ? strings.scrollHintHorizontal : strings.scrollHintVertical}</span>
      </button>
      <CardScaleSlider scale={pageScale} onChange={changePageScale} />
      <Toolbar
        horizontal={horizontal}
        onToggleViewMode={toggleViewMode}
        onShare={() => void shareResume()}
      />
      <main
        ref={mainRef}
        data-scroll-axis={horizontal ? "horizontal" : "vertical"}
        className={`relative z-1 print:block print:h-auto print:overflow-visible print:p-0 ${
          horizontal
            ? "flex h-dvh items-center overflow-x-auto overflow-y-hidden px-[max(0px,calc((100vw-210mm*var(--fit-zoom,1))/2))] py-4"
            : "flex justify-center px-4 pt-6 pb-12"
        }`}
      >
        <div
          className={`flex shrink-0 [zoom:var(--fit-zoom,1)] gap-[4mm] print:block print:[zoom:1] ${
            horizontal ? "flex-row-reverse" : "flex-col"
          }`}
        >
          {pageElements}
        </div>
      </main>
      <CustomCursor />
    </>
  );
}

function ScrollIcon() {
  return (
    <svg
      className="scroll-hint-icon size-4 shrink-0 text-on-ink/80"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5v14" />
      <path d="m6 13 6 6 6-6" />
    </svg>
  );
}

function SwipeIcon() {
  return (
    <svg
      className="scroll-hint-icon size-4 shrink-0 text-on-ink/80"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12h16" />
      <path d="m8 8-4 4 4 4" />
      <path d="m16 8 4 4-4 4" />
    </svg>
  );
}
