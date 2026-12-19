import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  certifications,
  experiences,
  mainSkills,
  projectAnchor,
  projectPages,
} from "./data/resume";
import { copyText } from "./lib/clipboard";
import { CardScaleSlider } from "./components/CardScaleSlider";
import { PAGE_SCALE_STORAGE_KEY, clampPageScale, getInitialPageScale } from "./lib/pageScale";
import { CustomCursor } from "./components/CustomCursor";
import { BrandMark } from "./components/BrandMark";
import { PageRail, type RailPage } from "./components/PageRail";
import { Toolbar } from "./components/Toolbar";
import { useToast } from "./components/ui/ToastContext";
import { IntroPage } from "./components/pages/IntroPage";
import { ExperiencePage } from "./components/pages/ExperiencePage";
import { ProjectsPage } from "./components/pages/ProjectsPage";

const PAGE_WIDTH_PX = (210 * 96) / 25.4;
const PAGE_HEIGHT_PX = (297 * 96) / 25.4;

const PAGE_ENTRIES: RailPage[] = [
  {
    id: "intro",
    label: "Intro",
    summary: `About · ${mainSkills.length} skills`,
    sections: [
      { id: "about", label: "About Me" },
      { id: "main-skills", label: "Main Skills" },
    ],
  },
  {
    id: "experience",
    label: "Experience",
    summary: `${experiences.length} roles · ${certifications.length} certifications`,
    sections: [
      { id: "experiences", label: "Experiences" },
      { id: "certifications", label: "Certifications" },
    ],
  },
  ...projectPages.map((page, index) => ({
    id: `projects-${index + 1}`,
    label: index === 0 ? "Projects" : "More Projects",
    summary:
      index === 0
        ? `${page.projects.length} featured projects`
        : `${page.projects.length} projects · ${page.additional?.length ?? 0} more`,
    sections: [
      ...page.projects.map((project) => ({
        id: projectAnchor(project.name),
        label: project.name,
      })),
      ...(page.additional ? [{ id: "additional-projects", label: "Additional Projects" }] : []),
    ],
  })),
];

type ViewMode = "vertical" | "horizontal";
const VIEW_MODE_STORAGE_KEY = "resume-view-mode";
const MOBILE_QUERY = "(max-width: 919px)";

function getInitialViewMode(): ViewMode {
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
  const [viewMode, setViewMode] = useState<ViewMode>(getInitialViewMode);
  const [activePage, setActivePage] = useState(PAGE_ENTRIES[0].id);
  const [pageScale, setPageScale] = useState(getInitialPageScale);
  const horizontal = viewMode === "horizontal";
  const mainRef = useFitToViewport(horizontal, pageScale);
  // Static page tree: keeping element identity stable lets React bail out of
  // re-rendering every A4 page each time the active page switches mid-scroll.
  const pageElements = useMemo(
    () => (
      <>
        <IntroPage id="intro" order={0} />
        <ExperiencePage id="experience" order={1} />
        {projectPages.map((page, index) => (
          <ProjectsPage
            key={`${page.header}-${page.projects[0].name}`}
            page={page}
            id={`projects-${index + 1}`}
            order={index + 2}
          />
        ))}
      </>
    ),
    [],
  );
  const activePageRef = useRef(activePage);
  const centerOnSwitchRef = useRef(false);
  const hasScrolledRef = useRef(false);
  const [hintVisible, setHintVisible] = useState(true);

  useEffect(() => {
    activePageRef.current = activePage;
  }, [activePage]);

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

  useEffect(() => {
    try {
      localStorage.setItem(PAGE_SCALE_STORAGE_KEY, String(pageScale));
    } catch {
      // Storage unavailable; keep the in-memory scale.
    }
  }, [pageScale]);

  const changePageScale = useCallback((next: number) => {
    setPageScale(clampPageScale(next));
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
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: document.title,
          text: "Resume of Amir Hossein Nasrollahi",
          url,
        });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    const ok = await copyText(url);
    notify(ok ? "Link copied to clipboard" : "Couldn't copy the link");
  }, [notify]);

  // Track the active page, scroll distance and each page's depth offset.
  useEffect(() => {
    const main = mainRef.current;
    const scroller = horizontal ? main : window;
    if (!scroller || !main) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Set the gear turn directly on the gears: setting it on the root would make
    // the inherited custom property invalidate styles across the whole document
    // on every scroll frame.
    const gears = document.querySelectorAll<SVGElement>(".gear-spin, .gear-spin-reverse");

    let frame = 0;
    const update = () => {
      frame = 0;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const viewCenter = horizontal ? centerX : centerY;

      const pages: { id: string; el: HTMLElement; center: number }[] = [];
      for (const entry of PAGE_ENTRIES) {
        const el = document.getElementById(entry.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const center = horizontal ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
        pages.push({ id: entry.id, el, center });
      }

      // Size the falloff from the real page pitch so a neighboring sheet starts
      // growing as soon as it is one page away, regardless of zoom or viewport size.
      const pitch = pages.length > 1 ? Math.abs(pages[1].center - pages[0].center) : 0;
      const halfSpan = Math.max(
        pitch * 1.2,
        (horizontal ? window.innerWidth : window.innerHeight) * 0.6,
        1,
      );

      let bestId = pages[0]?.id ?? PAGE_ENTRIES[0].id;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const { id, el, center } of pages) {
        const distance = Math.abs(center - viewCenter);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestId = id;
        }

        // Pages away from the viewport center recede like sheets in a stack / coverflow.
        if (!reduceMotion) {
          const t = Math.max(-1, Math.min(1, (center - viewCenter) / halfSpan));
          // Smoothstep: zero slope at center and at the far edge, so sheets ease
          // in and out of focus instead of snapping or kinking as they scroll by.
          const abs = Math.abs(t);
          const smooth = abs * abs * (3 - 2 * abs);
          const signed = Math.sign(t) * smooth;
          // No translate here on purpose: getBoundingClientRect reads the transformed
          // box, so a scroll-driven translate would feed back into `center` and make
          // the scale falloff jitter. Scale and rotation about the center keep it fixed.
          if (horizontal) {
            el.style.setProperty("--page-tx", "0px");
            el.style.setProperty("--page-ty", "0px");
            el.style.setProperty("--page-ry", `${(signed * 11).toFixed(2)}deg`);
            el.style.setProperty("--page-rx", "0deg");
            el.style.setProperty("--page-scale", (1 - smooth * 0.16).toFixed(3));
            el.style.setProperty("--page-opacity", (1 - smooth * 0.58).toFixed(3));
          } else {
            el.style.setProperty("--page-tx", "0px");
            el.style.setProperty("--page-ty", "0px");
            el.style.setProperty("--page-rx", `${(-signed * 7).toFixed(2)}deg`);
            el.style.setProperty("--page-ry", "0deg");
            el.style.setProperty("--page-scale", (1 - smooth * 0.16).toFixed(3));
            el.style.setProperty("--page-opacity", (1 - smooth * 0.58).toFixed(3));
          }
        }
      }
      setActivePage((current) => (current === bestId ? current : bestId));

      const traveled = horizontal ? Math.abs(main.scrollLeft) : Math.max(0, window.scrollY);

      // Banner gears turn with the scroll distance (right gear counter-rotates in CSS).
      const rot = `${(traveled * 0.22).toFixed(1)}deg`;
      gears.forEach((gear) => gear.style.setProperty("--scroll-rot", rot));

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
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [horizontal, mainRef, pageScale]);

  // Horizontal view: the wheel steps page by page, and the canvas can be dragged like a deck.
  useEffect(() => {
    if (!horizontal) return;
    const main = mainRef.current;
    if (!main) return;

    let wheelLocked = false;
    let lockTimer = 0;
    let settleTimer = 0;
    let drag: { pointerId: number; startX: number; startLeft: number; moved: boolean } | null =
      null;
    let suppressClick = false;

    // The page whose (untransformed) layout box sits closest to the viewport center.
    const nearestPageIndex = () => {
      const mainRect = main.getBoundingClientRect();
      const center = mainRect.left + mainRect.width / 2;
      let best = 0;
      let bestDistance = Number.POSITIVE_INFINITY;
      PAGE_ENTRIES.forEach((entry, index) => {
        const el = document.getElementById(entry.id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const tx = Number.parseFloat(el.style.getPropertyValue("--page-tx")) || 0;
        const distance = Math.abs(rect.left + rect.width / 2 - tx - center);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      return best;
    };

    const goToPage = (index: number) => {
      const entry = PAGE_ENTRIES[index];
      const el = entry ? document.getElementById(entry.id) : null;
      if (!entry || !el) return;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Center on the page's layout box: scrollIntoView would use its transformed
      // (tilted/translated) box, leaving the settled page a few pixels off-center.
      const mainRect = main.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      const tx = Number.parseFloat(el.style.getPropertyValue("--page-tx")) || 0;
      const layoutCenter = rect.left + rect.width / 2 - tx;
      const delta = layoutCenter - (mainRect.left + mainRect.width / 2);
      main.scrollBy({ left: delta, behavior: reduceMotion ? "auto" : "smooth" });
      setActivePage(entry.id);

      // Perspective shifts the projected box a little; nudge once the page is flat.
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(
        () => {
          if (reduceMotion || drag) return;
          const page = document.getElementById(entry.id);
          if (!page || nearestPageIndex() !== index) return;
          const mainRect2 = main.getBoundingClientRect();
          const rect2 = page.getBoundingClientRect();
          const tx2 = Number.parseFloat(page.style.getPropertyValue("--page-tx")) || 0;
          const residual =
            rect2.left + rect2.width / 2 - tx2 - (mainRect2.left + mainRect2.width / 2);
          if (Math.abs(residual) > 1.5) {
            main.scrollBy({ left: residual, behavior: "smooth" });
          }
        },
        reduceMotion ? 0 : 480,
      );
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) return;
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (Math.abs(delta) < 2) return;
      event.preventDefault();
      if (wheelLocked) return;
      wheelLocked = true;
      window.clearTimeout(lockTimer);
      lockTimer = window.setTimeout(() => {
        wheelLocked = false;
      }, 420);
      const currentIndex = nearestPageIndex();
      const nextIndex = Math.max(
        0,
        Math.min(PAGE_ENTRIES.length - 1, currentIndex + (delta > 0 ? 1 : -1)),
      );
      if (nextIndex !== currentIndex) goToPage(nextIndex);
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

      // Settle on whichever page ended up closest to the viewport center.
      goToPage(nearestPageIndex());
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
      window.clearTimeout(lockTimer);
      window.clearTimeout(settleTimer);
    };
  }, [horizontal, mainRef]);

  // When the layout flips, keep the page the reader was on centered in view.
  useEffect(() => {
    if (!centerOnSwitchRef.current) return;
    centerOnSwitchRef.current = false;
    const el = document.getElementById(activePageRef.current);
    if (!el) return;
    el.scrollIntoView({
      behavior: "auto",
      block: horizontal ? "nearest" : "start",
      inline: horizontal ? "center" : "nearest",
    });
  }, [horizontal]);

  // A small nod to anyone who tabs away: nudge them back with a friendlier tab title.
  useEffect(() => {
    const baseTitle = document.title;
    const onVisibilityChange = () => {
      document.title = document.hidden ? "Hey, come back — Amir Hossein Nasrollahi" : baseTitle;
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.title = baseTitle;
    };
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
          pages={PAGE_ENTRIES}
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
        onClick={() => setHintVisible(false)}
        data-hidden={!hintVisible || undefined}
        aria-hidden={!hintVisible || undefined}
        tabIndex={hintVisible ? undefined : -1}
        className="sel-ink fixed bottom-6 left-1/2 z-20 hidden -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-ink px-3.5 py-2 font-ui text-xs font-semibold whitespace-nowrap text-on-ink shadow-[0_8px_30px_rgb(0_0_0/0.35)] ring-1 ring-white/10 transition-[translate,scale,opacity,box-shadow] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-ink data-[hidden]:pointer-events-none data-[hidden]:translate-y-[calc(100%+2rem)] data-[hidden]:scale-90 data-[hidden]:opacity-0 motion-reduce:transition-none min-[920px]:flex print:hidden"
      >
        {horizontal ? <SwipeIcon /> : <ScrollIcon />}
        <span>{horizontal ? "Drag, swipe or scroll" : "Scroll to explore"}</span>
      </button>
      <CardScaleSlider scale={pageScale} onChange={changePageScale} />
      <Toolbar
        horizontal={horizontal}
        onToggleViewMode={toggleViewMode}
        onShare={() => void shareResume()}
      />
      <main
        ref={mainRef}
        dir={horizontal ? "rtl" : undefined}
        data-scroll-axis={horizontal ? "horizontal" : "vertical"}
        className={`relative z-1 print:block print:h-auto print:overflow-visible print:p-0 ${
          horizontal
            ? "flex h-dvh items-center overflow-x-auto overflow-y-hidden px-[max(0px,calc((100vw-210mm*var(--fit-zoom,1))/2))] py-4"
            : "flex justify-center px-4 pt-6 pb-12"
        }`}
      >
        <div
          className={`flex shrink-0 [zoom:var(--fit-zoom,1)] gap-[4mm] print:block print:[zoom:1] ${
            horizontal ? "" : "flex-col"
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
