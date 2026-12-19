import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  certifications,
  experiences,
  focusAreas,
  mainSkills,
  projectAnchor,
  projectPages,
} from "./data/resume";
import { copyText } from "./lib/clipboard";
import { CardScaleSlider } from "./components/CardScaleSlider";
import {
  PAGE_SCALE_STORAGE_KEY,
  clampPageScale,
  getInitialPageScale,
} from "./lib/pageScale";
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
    summary: `About · ${mainSkills.length} skills · ${focusAreas.length} focus areas`,
    sections: [
      { id: "about", label: "About Me" },
      { id: "what-i-do", label: "What I Do" },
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
    return localStorage.getItem(VIEW_MODE_STORAGE_KEY) === "horizontal"
      ? "horizontal"
      : "vertical";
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
      const fitZoom = horizontal ? Math.min(1, availableHeight / PAGE_HEIGHT_PX) : Math.min(1, widthFit);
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
  const activePageRef = useRef(activePage);
  const centerOnSwitchRef = useRef(false);

  useEffect(() => {
    activePageRef.current = activePage;
  }, [activePage]);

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

  // Keep the page rail in sync with whichever page sits closest to the viewport center.
  useEffect(() => {
    const scroller = horizontal ? mainRef.current : window;
    if (!scroller) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      let bestId = PAGE_ENTRIES[0].id;
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const entry of PAGE_ENTRIES) {
        const el = document.getElementById(entry.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const distance = horizontal
          ? Math.abs(rect.left + rect.width / 2 - centerX)
          : Math.abs(rect.top + rect.height / 2 - centerY);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestId = entry.id;
        }
      }
      setActivePage((current) => (current === bestId ? current : bestId));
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
      <CardScaleSlider scale={pageScale} onChange={changePageScale} />
      <Toolbar
        horizontal={horizontal}
        onToggleViewMode={toggleViewMode}
        onShare={() => void shareResume()}
      />
      <main
        ref={mainRef}
        dir={horizontal ? "rtl" : undefined}
        className={`relative z-1 print:block print:h-auto print:overflow-visible print:p-0 ${
          horizontal
            ? "flex h-dvh items-center overflow-x-auto overflow-y-hidden py-4 px-[max(0px,calc((100vw-210mm*var(--fit-zoom,1))/2))]"
            : "flex justify-center px-4 pt-6 pb-12"
        }`}
      >
        <div
          className={`flex shrink-0 gap-[10mm] [zoom:var(--fit-zoom,1)] print:block print:[zoom:1] ${
            horizontal ? "" : "flex-col"
          }`}
        >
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
        </div>
      </main>
      <CustomCursor />
    </>
  );
}
