"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  LayoutGrid,
  X,
} from "lucide-react";
import {
  SITE_PROFILE,
  KEYNOTE_STATS,
  CAREER_CHAPTERS,
  LEADERSHIP_PILLARS,
  WORK_COMPANIES,
  RealCompany,
  RealProduct,
  SlideTone,
} from "@/data/realWork";
import {
  CountUpNumber,
  EASE_APPLE,
  KeynoteItem,
  MagneticButton,
  SPRING_APPLE,
} from "@/components/AppleMotion";
import { KeynoteMediaCanvas } from "@/components/KeynoteMediaCanvas";
import { SlideNavMethod, trackEvent, trackSlideView } from "@/lib/analytics";

interface DeckSlide {
  id: string;
  slug: string;
  label: string;
  subtitle: string;
  kind: "title" | "arc" | "pillars" | "company" | "close";
  defaultTone: SlideTone;
  company?: RealCompany;
  previewImage?: string;
}

const SLIDES: DeckSlide[] = [
  {
    id: "title",
    slug: "intro",
    label: "Joe Hsia",
    subtitle: "Design Leadership · Consumer · Enterprise · AI",
    kind: "title",
    defaultTone: "light",
  },
  {
    id: "arc",
    slug: "arc",
    label: "22 Years",
    subtitle: "2B+ users · 40-person org · 6 chapters",
    kind: "arc",
    defaultTone: "dark",
  },
  {
    id: "pillars",
    slug: "lead",
    label: "How I Lead",
    subtitle: "Product direction · Design craft · Team leadership",
    kind: "pillars",
    defaultTone: "light",
  },
  ...WORK_COMPANIES.map((company): DeckSlide => {
    const first = company.products[0];
    const previewImage =
      first?.image ?? first?.slides?.[0] ?? company.products[1]?.slides?.[0];
    return {
      id: company.id,
      slug: company.slug,
      label: company.shortName,
      subtitle: company.role,
      kind: "company",
      defaultTone: first?.stageTone ?? "light",
      company,
      previewImage,
    };
  }),
  {
    id: "close",
    slug: "contact",
    label: "Contact",
    subtitle: "Let's build what's next",
    kind: "close",
    defaultTone: "light",
  },
];

function parseDeckHash(rawHash: string): {
  slideIndex: number;
  projectId?: string;
} {
  const clean = rawHash.replace(/^#/, "").trim().toLowerCase();
  if (!clean) return { slideIndex: 0 };

  const [slidePart, projectPart] = clean.split("/");
  const idx = SLIDES.findIndex(
    (s) =>
      s.slug.toLowerCase() === slidePart || s.id.toLowerCase() === slidePart
  );
  if (idx === -1) return { slideIndex: 0 };

  const slide = SLIDES[idx];
  if (projectPart && slide.company) {
    const matched = slide.company.products.find(
      (p) => p.id.toLowerCase() === projectPart
    );
    if (matched) return { slideIndex: idx, projectId: matched.id };
  }

  return { slideIndex: idx };
}

/* Quiet, fast Keynote spatial dissolve (280ms, transform + opacity only, zero blur) */
const slideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 28 : -28,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -28 : 28,
  }),
};

export function SlideshowView() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [lightboxActive, setLightboxActive] = useState(false);
  const [toneOverride, setToneOverride] = useState<SlideTone | null>(null);
  const [selectedProjects, setSelectedProjects] = useState<
    Record<string, string>
  >({});

  const wheelLockRef = useRef<{ time: number; dir: number }>({
    time: 0,
    dir: 0,
  });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const lastNavMethodRef = useRef<SlideNavMethod>("initial");
  const slideEnteredAtRef = useRef<number>(Date.now());
  const prevSlideIdxRef = useRef<number | null>(null);

  const total = SLIDES.length;
  const current = SLIDES[index];
  const activeTone: SlideTone = toneOverride ?? current.defaultTone;

  const activeCompanyProductId = current.company
    ? selectedProjects[current.company.id] ?? current.company.products[0]?.id
    : undefined;

  /* Apply native light/obsidian polarity to the entire viewport canvas */
  useEffect(() => {
    document.documentElement.setAttribute("data-slide-tone", activeTone);
  }, [activeTone]);

  /* Reset per-slide tone overrides when moving between slides */
  useEffect(() => {
    setToneOverride(null);
  }, [index]);

  /* Preload adjacent slide hero images for instant zero-flash transitions */
  useEffect(() => {
    const candidates = [SLIDES[index + 1], SLIDES[index - 1]];
    candidates.forEach((slide) => {
      const src = slide?.previewImage;
      if (!src) return;
      const img = new window.Image();
      img.src = src;
    });
  }, [index]);

  /* Sync initial slide & project from URL hash (e.g. /#safe/safex, /#meta/reader) */
  useEffect(() => {
    const parsed = parseDeckHash(window.location.hash);
    if (parsed.slideIndex !== 0) {
      setIndex(parsed.slideIndex);
    }
    const initialSlide = SLIDES[parsed.slideIndex];
    if (parsed.projectId && initialSlide?.company) {
      setSelectedProjects((prev) => ({
        ...prev,
        [initialSlide.company!.id]: parsed.projectId!,
      }));
    }
    setHydrated(true);

    const onHashChange = () => {
      const next = parseDeckHash(window.location.hash);
      const nextSlide = SLIDES[next.slideIndex];
      if (next.projectId && nextSlide?.company) {
        setSelectedProjects((prev) => ({
          ...prev,
          [nextSlide.company!.id]: next.projectId!,
        }));
      }
      setIndex((curr) => {
        if (next.slideIndex === curr) return curr;
        lastNavMethodRef.current = "browser_history";
        setDirection(next.slideIndex > curr ? 1 : -1);
        return next.slideIndex;
      });
    };

    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onHashChange);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onHashChange);
    };
  }, []);

  /* Push clean persistent URL hash (#slug or #slug/projectId) and track per-slide analytics */
  useEffect(() => {
    if (!hydrated) return;
    const slide = SLIDES[index];
    const desiredHash =
      index === 0
        ? ""
        : activeCompanyProductId
        ? `#${slide.slug}/${activeCompanyProductId}`
        : `#${slide.slug}`;

    if (window.location.hash !== desiredHash) {
      const nextUrl = desiredHash
        ? `${window.location.pathname}${window.location.search}${desiredHash}`
        : `${window.location.pathname}${window.location.search}`;
      window.history.pushState(null, "", nextUrl);
    }

    const now = Date.now();
    if (prevSlideIdxRef.current !== null && prevSlideIdxRef.current !== index) {
      const prevSlide = SLIDES[prevSlideIdxRef.current];
      const durationSeconds = Math.max(
        1,
        Math.round((now - slideEnteredAtRef.current) / 1000)
      );
      trackEvent("slide_time_spent", {
        slide_id: prevSlide.id,
        slide_slug: prevSlide.slug,
        slide_label: prevSlide.label,
        slide_number: prevSlideIdxRef.current + 1,
        duration_seconds: durationSeconds,
      });
    }

    if (prevSlideIdxRef.current !== index) {
      slideEnteredAtRef.current = now;
      prevSlideIdxRef.current = index;

      trackSlideView({
        slideId: slide.id,
        slideSlug: slide.slug,
        slideLabel: slide.label,
        slideIndex: index,
        totalSlides: total,
        method: lastNavMethodRef.current,
        productId: activeCompanyProductId,
      });
    }
  }, [hydrated, index, total, activeCompanyProductId]);

  /* Capture final slide time spent when visitor leaves or hides the tab */
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState !== "hidden") return;
      const activeIdx = prevSlideIdxRef.current ?? 0;
      const active = SLIDES[activeIdx];
      const durationSeconds = Math.max(
        1,
        Math.round((Date.now() - slideEnteredAtRef.current) / 1000)
      );
      trackEvent("slide_time_spent", {
        slide_id: active.id,
        slide_slug: active.slug,
        slide_label: active.label,
        slide_number: activeIdx + 1,
        duration_seconds: durationSeconds,
        on_page_hide: true,
      });
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const goTo = useCallback(
    (target: number, method: SlideNavMethod = "cta") => {
      const clamped = Math.max(0, Math.min(total - 1, target));
      if (clamped === index) return;
      lastNavMethodRef.current = method;
      setDirection(clamped > index ? 1 : -1);
      setIndex(clamped);
    },
    [index, total]
  );

  const step = useCallback(
    (delta: number, method: SlideNavMethod = "cta") => {
      goTo(index + delta, method);
    },
    [goTo, index]
  );

  const jumpToCompany = useCallback(
    (companyId: string) => {
      const target = SLIDES.findIndex((s) => s.id === companyId);
      if (target !== -1) goTo(target, "timeline_jump");
    },
    [goTo]
  );

  const handleSelectProject = useCallback(
    (companyId: string, productId: string) => {
      setSelectedProjects((prev) =>
        prev[companyId] === productId ? prev : { ...prev, [companyId]: productId }
      );
    },
    []
  );

  const toggleOverview = useCallback(
    (nextOpen: boolean, method: "button" | "keyboard") => {
      setOverviewOpen(nextOpen);
      trackEvent("overview_toggled", {
        open: nextOpen,
        method,
        from_slide: SLIDES[index].slug,
      });
    },
    [index]
  );

  /* Keyboard presenter controls: arrow keys, Space, G, Esc */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxActive) return;

      if (e.key === "g" || e.key === "G") {
        e.preventDefault();
        toggleOverview(!overviewOpen, "keyboard");
        return;
      }

      if (e.key === "Escape") {
        if (overviewOpen) toggleOverview(false, "keyboard");
        return;
      }

      if (overviewOpen) return;

      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        step(1, "keyboard");
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        step(-1, "keyboard");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxActive, overviewOpen, step, toggleOverview]);

  /* Responsive desktop trackpad/wheel advance (380ms gesture lock, instant on reverse) */
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (lightboxActive || overviewOpen) return;
      if (typeof window !== "undefined" && window.innerWidth < 1024) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-scroll-strip='true']")) return;

      const delta =
        Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 28) return;

      const dir = delta > 0 ? 1 : -1;
      const now = Date.now();
      const sameDirLocked =
        dir === wheelLockRef.current.dir &&
        now - wheelLockRef.current.time < 380;
      const oppositeDirLocked =
        dir !== wheelLockRef.current.dir &&
        now - wheelLockRef.current.time < 180;

      if (sameDirLocked || oppositeDirLocked) return;
      wheelLockRef.current = { time: now, dir };

      step(dir, "wheel");
    },
    [lightboxActive, overviewOpen, step]
  );

  /* Conflict-free horizontal swipe between slides on phones & tablets */
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target?.closest("[data-scroll-strip='true']") ||
      target?.closest("[data-media-stage='true']")
    ) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    if (touch) {
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (lightboxActive || overviewOpen || !touchStartRef.current) return;
      const touch = e.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;
      touchStartRef.current = null;

      if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) step(1, "swipe");
        else step(-1, "swipe");
      }
    },
    [lightboxActive, overviewOpen, step]
  );

  const progress = ((index + 1) / total) * 100;

  return (
    <MotionConfig reducedMotion="user">
      <div
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative h-dvh w-screen overflow-hidden bg-[var(--bg)] text-[var(--ink)] flex flex-col transition-colors duration-300 select-none"
      >
        {/* Crisp top masthead with persistent navigation and contact links */}
        <header className="shrink-0 h-14 px-5 sm:px-10 flex items-center justify-between gap-4 z-30">
          <div className="flex items-center gap-5 sm:gap-6">
            <button
              type="button"
              onClick={() => goTo(0, "logo")}
              className="text-[13.5px] font-semibold tracking-tight text-[var(--ink)] hover:opacity-80 transition-opacity duration-150 cursor-pointer"
            >
              {SITE_PROFILE.name}
            </button>

            <nav
              aria-label="Contact links"
              className="flex items-center gap-4 text-xs font-medium text-[var(--ink-secondary)]"
            >
              <a
                href={SITE_PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("contact_link_clicked", {
                    label: "LinkedIn",
                    href: SITE_PROFILE.linkedin,
                    location: "header",
                    slide_slug: current.slug,
                  })
                }
                className="group inline-flex items-center gap-1 hover:text-[var(--ink)] transition-colors duration-150"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="w-3 h-3 opacity-75 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a
                href={SITE_PROFILE.email}
                onClick={() =>
                  trackEvent("contact_link_clicked", {
                    label: "Email",
                    href: SITE_PROFILE.email,
                    location: "header",
                    slide_slug: current.slug,
                  })
                }
                className="group inline-flex items-center gap-1 hover:text-[var(--ink)] transition-colors duration-150"
              >
                <span>Email</span>
                <ArrowUpRight className="w-3 h-3 opacity-75 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-4 sm:gap-5">
            <span className="hidden sm:inline text-[11px] font-mono-meta tracking-[0.06em] text-[var(--ink-muted)] tabular-nums">
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => toggleOverview(true, "button")}
              aria-label="Open slide overview"
              title="Slide overview (G)"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors duration-150 cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Overview</span>
            </button>
          </div>
        </header>

        {/* Main full-viewport Keynote canvas */}
        <main className="relative flex-1 min-h-0 overflow-hidden select-text">
          {/* Desktop edge navigation controls (composed at rest, crisp hover nudge) */}
          {index > 0 && (
            <button
              type="button"
              onClick={() => step(-1, "edge_arrow")}
              aria-label="Previous slide"
              className="group hidden lg:flex fixed left-3.5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full items-center justify-center text-[var(--ink-secondary)] opacity-55 hover:opacity-100 hover:bg-[var(--ink)]/[0.06] hover:text-[var(--ink)] transition-all duration-150 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 stroke-[1.75] transition-transform duration-150 group-hover:-translate-x-0.5" />
            </button>
          )}
          {index < total - 1 && (
            <button
              type="button"
              onClick={() => step(1, "edge_arrow")}
              aria-label="Next slide"
              className="group hidden lg:flex fixed right-3.5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full items-center justify-center text-[var(--ink-secondary)] opacity-55 hover:opacity-100 hover:bg-[var(--ink)]/[0.06] hover:text-[var(--ink)] transition-all duration-150 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 stroke-[1.75] transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>
          )}

          <AnimatePresence initial={false} mode="wait" custom={direction}>
            <motion.div
              key={current.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.28, ease: EASE_APPLE }}
              className="h-full w-full overflow-y-auto lg:overflow-hidden"
            >
              {current.kind === "title" && (
                <Slide01Title onNext={() => step(1, "cta")} />
              )}
              {current.kind === "arc" && (
                <Slide02Arc onJumpToCompany={jumpToCompany} />
              )}
              {current.kind === "pillars" && (
                <Slide03Pillars onNext={() => step(1, "cta")} />
              )}
              {current.kind === "company" && current.company && (
                <CompanyWorkSlide
                  company={current.company}
                  selectedProductId={activeCompanyProductId}
                  onSelectProduct={(pid) =>
                    handleSelectProject(current.company!.id, pid)
                  }
                  onToneChange={setToneOverride}
                  onLightboxChange={setLightboxActive}
                />
              )}
              {current.kind === "close" && (
                <Slide09Close onReplay={() => goTo(0, "replay")} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* High-contrast bottom presenter strip + hairline progress */}
        <footer className="relative shrink-0 h-11 px-5 sm:px-10 flex items-center justify-between border-t border-[var(--line)] z-30">
          <nav
            aria-label="Slide navigation"
            className="flex items-center gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar"
          >
            {SLIDES.map((s, idx) => {
              const active = idx === index;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(idx, "bottom_strip")}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 text-xs whitespace-nowrap transition-colors duration-150 cursor-pointer ${
                    active
                      ? "text-[var(--ink)] font-semibold"
                      : "text-[var(--ink-secondary)] opacity-80 hover:opacity-100 hover:text-[var(--ink)]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="bottom-nav-dot"
                      transition={SPRING_APPLE}
                      className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                    />
                  )}
                  <span>{s.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Mobile/tablet comfortable thumb prev/next controls */}
          <div className="flex lg:hidden items-center gap-1 shrink-0 ml-3">
            <button
              type="button"
              onClick={() => step(-1, "mobile_arrow")}
              disabled={index === 0}
              aria-label="Previous slide"
              className="h-9 w-9 rounded-full flex items-center justify-center text-[var(--ink)] disabled:opacity-25 active:bg-[var(--ink)]/10 transition-colors duration-150"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => step(1, "mobile_arrow")}
              disabled={index === total - 1}
              aria-label="Next slide"
              className="h-9 w-9 rounded-full flex items-center justify-center text-[var(--ink)] disabled:opacity-25 active:bg-[var(--ink)]/10 transition-colors duration-150"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <span className="hidden lg:inline font-mono-meta text-[11px] tracking-[0.06em] text-[var(--ink-muted)]">
            {index === 0 ? "Arrow keys · Space · G" : current.subtitle}
          </span>

          {/* Crisp 2px progress bar */}
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.28, ease: EASE_APPLE }}
            className="pointer-events-none absolute left-0 bottom-0 h-[2px] bg-[var(--ink)]"
          />
        </footer>

        {/* Light-Table Slide Overview (Press G or click Overview) */}
        <AnimatePresence>
          {overviewOpen && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Slide overview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 bg-[var(--bg)]/98 flex flex-col p-6 sm:p-12"
            >
              <div className="mx-auto max-w-6xl w-full flex items-center justify-between pb-6 border-b border-[var(--line)]">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-[var(--ink)]">
                    Deck Overview
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    9 slides · Jump anywhere or press G to return
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleOverview(false, "button")}
                  aria-label="Close overview"
                  className="h-9 w-9 rounded-full border border-[var(--line-strong)] flex items-center justify-center hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors duration-150 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mx-auto max-w-6xl w-full flex-1 min-h-0 overflow-y-auto py-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {SLIDES.map((s, idx) => {
                    const isCurrent = idx === index;
                    const darkThumb = s.defaultTone === "dark";
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          goTo(idx, "overview");
                          setOverviewOpen(false);
                        }}
                        className={`group flex flex-col text-left rounded-2xl border overflow-hidden transition-colors duration-150 cursor-pointer ${
                          isCurrent
                            ? "border-[var(--ink)] ring-1 ring-[var(--ink)]"
                            : "border-[var(--line)] hover:border-[var(--line-strong)]"
                        }`}
                      >
                        <div
                          className="aspect-[16/9] w-full flex items-center justify-center p-4 overflow-hidden"
                          style={{
                            backgroundColor: darkThumb ? "#090a0e" : "#f5f5f7",
                            color: darkThumb ? "#f5f5f7" : "#111113",
                          }}
                        >
                          {s.previewImage ? (
                            <img
                              src={s.previewImage}
                              alt={s.label}
                              className="max-w-full max-h-full w-auto h-auto object-contain rounded transition-transform duration-200 group-hover:scale-[1.02]"
                            />
                          ) : (
                            <div className="text-center px-3">
                              <div className="font-mono-meta text-[10px] opacity-60 mb-1">
                                0{idx + 1}
                              </div>
                              <div className="text-xl font-bold tracking-tight">
                                {s.label}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="px-4 py-3 bg-[var(--bg-elevated)] flex items-baseline justify-between gap-3">
                          <span className="text-sm font-semibold text-[var(--ink)] truncate">
                            {s.label}
                          </span>
                          <span className="font-mono-meta text-[10.5px] text-[var(--ink-muted)] shrink-0">
                            0{idx + 1}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

/* ============================================================================
 * SLIDE 01: PURE IDENTITY & THESIS (ALABASTER)
 * One clear, calm action inviting visitors through the 22-year arc.
 * ========================================================================== */
function Slide01Title({ onNext }: { onNext: () => void }) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(42);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.8 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.8 });
  const [pointerActive, setPointerActive] = useState(false);

  const sheenBackground = useMotionTemplate`radial-gradient(560px circle at ${smoothX}% ${smoothY}%, rgba(0, 102, 204, 0.055), transparent 70%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    pointerX.set(((e.clientX - rect.left) / rect.width) * 100);
    pointerY.set(((e.clientY - rect.top) / rect.height) * 100);
    if (!pointerActive) setPointerActive(true);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPointerActive(false)}
      className="relative min-h-full lg:h-full w-full flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Whisper-subtle pointer-reactive tonal sheen (invisible at rest) */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ background: sheenBackground }}
          animate={{ opacity: pointerActive ? 1 : 0 }}
          transition={{ duration: 0.35, ease: EASE_APPLE }}
          className="pointer-events-none absolute inset-0 z-0"
        />
      )}

      <div className="relative z-10 w-full mx-auto max-w-[1040px] px-6 sm:px-14 py-12 lg:py-0 flex flex-col items-center justify-center text-center">
        <KeynoteItem delay={0.02} y={8}>
          <p className="font-mono-meta text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)]">
            {SITE_PROFILE.titleEyebrow}
          </p>
        </KeynoteItem>

        <KeynoteItem delay={0.06} y={14}>
          <h1 className="mt-5 text-[clamp(3.6rem,10vw,8.2rem)] font-bold leading-[0.94] tracking-[-0.048em] text-[var(--ink)]">
            {SITE_PROFILE.name}
          </h1>
        </KeynoteItem>

        <KeynoteItem delay={0.12} y={10}>
          <p className="mt-6 text-[clamp(1.2rem,2.4vw,1.9rem)] font-medium leading-[1.32] tracking-[-0.024em] text-[var(--ink-secondary)] max-w-2xl text-balance">
            {SITE_PROFILE.titleThesis}
          </p>
        </KeynoteItem>

        <KeynoteItem delay={0.18} y={6}>
          <div className="mt-9 inline-flex items-center gap-2.5 text-sm text-[var(--ink-muted)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            <span>
              Currently {SITE_PROFILE.currentRole} at{" "}
              <a
                href={SITE_PROFILE.currentCompanyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent("contact_link_clicked", {
                    label: SITE_PROFILE.currentCompany,
                    href: SITE_PROFILE.currentCompanyUrl,
                    location: "slide_01",
                    slide_slug: "intro",
                  })
                }
                className="text-[var(--ink)] font-medium underline decoration-[var(--line-strong)] underline-offset-4 hover:decoration-[var(--ink)] transition-colors duration-150"
              >
                {SITE_PROFILE.currentCompany}
              </a>
            </span>
          </div>
        </KeynoteItem>

        <KeynoteItem delay={0.24} y={8} className="mt-11">
          <MagneticButton
            onClick={onNext}
            className="group inline-flex items-center gap-2.5 h-11 px-6 rounded-full bg-[var(--ink)] text-[var(--bg)] text-sm font-medium tracking-[-0.01em] hover:opacity-92 transition-opacity duration-150 cursor-pointer"
          >
            <span>Explore the story</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
          </MagneticButton>
        </KeynoteItem>
      </div>
    </div>
  );
}

/* ============================================================================
 * SLIDE 02: THE HOOK, SCALE + 22-YEAR ARC (OBSIDIAN BLACK)
 * Oversized metrics + composed self-drawing trajectory.
 * ========================================================================== */
function Slide02Arc({
  onJumpToCompany,
}: {
  onJumpToCompany: (id: string) => void;
}) {
  const [focusedIdx, setFocusedIdx] = useState<number>(
    CAREER_CHAPTERS.length - 1
  );
  const focused = CAREER_CHAPTERS[focusedIdx];

  return (
    <div className="min-h-full lg:h-full w-full mx-auto max-w-[1180px] px-6 sm:px-14 py-10 lg:py-0 flex flex-col justify-center">
      <KeynoteItem delay={0.02} y={8}>
        <p className="font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
          Twenty-two years. One arc.
        </p>
      </KeynoteItem>

      <div className="mt-7 sm:mt-9 grid grid-cols-1 sm:grid-cols-3 gap-7 sm:gap-12">
        {KEYNOTE_STATS.map((stat, idx) => (
          <KeynoteItem key={stat.id} delay={0.06 + idx * 0.06} y={14}>
            <div className="text-[clamp(3.4rem,7vw,6rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--ink)]">
              <CountUpNumber
                target={stat.target}
                suffix={stat.suffix}
                delay={0.1 + idx * 0.06}
              />
            </div>
            <p className="mt-3 text-sm sm:text-base font-medium text-[var(--ink)]">
              {stat.label}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-muted)]">
              {stat.context}
            </p>
          </KeynoteItem>
        ))}
      </div>

      {/* Interactive living trajectory scrubber */}
      <div className="mt-12 sm:mt-16">
        <div className="hidden md:grid grid-cols-6 gap-5 pb-4 font-mono-meta text-[10px] uppercase tracking-[0.16em]">
          <span
            className={`col-span-3 rounded-md px-3 py-1.5 transition-colors duration-200 ${
              focusedIdx <= 2
                ? "bg-[var(--accent)]/[0.16] text-[var(--ink)]"
                : "bg-white/[0.04] text-[var(--ink-muted)]"
            }`}
          >
            Global Consumer
          </span>
          <span
            className={`col-span-1 rounded-md px-3 py-1.5 transition-colors duration-200 ${
              focusedIdx === 3
                ? "bg-[var(--accent)]/[0.16] text-[var(--ink)]"
                : "bg-white/[0.04] text-[var(--ink-muted)]"
            }`}
          >
            Health Tech
          </span>
          <span
            className={`col-span-2 rounded-md px-3 py-1.5 transition-colors duration-200 ${
              focusedIdx >= 4
                ? "bg-[var(--accent)]/[0.16] text-[var(--ink)]"
                : "bg-white/[0.04] text-[var(--ink-muted)]"
            }`}
          >
            Enterprise AI &amp; Security
          </span>
        </div>

        <div className="relative">
          <div className="hidden md:block absolute left-0 right-0 top-[9.5px] h-px bg-[var(--line-strong)]" />
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{
              scaleX:
                focusedIdx === CAREER_CHAPTERS.length - 1
                  ? 1
                  : focusedIdx / CAREER_CHAPTERS.length + 0.015,
            }}
            transition={{ duration: 0.32, ease: EASE_APPLE }}
            style={{ transformOrigin: "0% 50%" }}
            className="hidden md:block absolute left-0 right-0 top-[9px] h-[2px] bg-[var(--ink)]"
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-5 relative z-10">
            {CAREER_CHAPTERS.map((chapter, idx) => {
              const isSelected = idx === focusedIdx;
              const hasWork = chapter.products.length > 0;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onMouseEnter={() => {
                    if (focusedIdx !== idx) {
                      setFocusedIdx(idx);
                      trackEvent("timeline_chapter_interacted", {
                        company: chapter.name,
                        action: "inspect",
                      });
                    }
                  }}
                  onFocus={() => setFocusedIdx(idx)}
                  onClick={() => {
                    if (hasWork) {
                      trackEvent("timeline_chapter_interacted", {
                        company: chapter.name,
                        action: "jump_to_work",
                      });
                      onJumpToCompany(chapter.id);
                    } else {
                      setFocusedIdx(idx);
                    }
                  }}
                  className="group text-left focus:outline-none cursor-pointer"
                >
                  <div className="hidden md:flex items-center h-5 mb-4">
                    <motion.span
                      animate={{
                        scale: isSelected ? 1.35 : 1,
                        backgroundColor: isSelected
                          ? "var(--accent)"
                          : "var(--ink)",
                      }}
                      transition={{ duration: 0.2, ease: EASE_APPLE }}
                      className="block h-2.5 w-2.5 rounded-full origin-center"
                    />
                  </div>
                  <div
                    className={`text-base sm:text-lg font-bold tracking-tight transition-colors duration-150 ${
                      isSelected
                        ? "text-[var(--ink)]"
                        : "text-[var(--ink-secondary)] group-hover:text-[var(--ink)]"
                    }`}
                  >
                    {chapter.shortName}
                  </div>
                  <div
                    className={`mt-1 font-mono-meta text-[11px] transition-colors duration-150 ${
                      isSelected
                        ? "text-[var(--accent)]"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {chapter.milestone}
                  </div>
                  <div className="mt-0.5 font-mono-meta text-[10px] text-[var(--ink-muted)]">
                    {chapter.tenure ?? chapter.region}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Focused chapter proof readout: fixed height & slot prevent any vertical layout shift on hover */}
        <div className="mt-9 min-h-[104px] sm:h-[88px] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1 min-w-0 max-w-3xl">
            <motion.div
              key={focused.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.16, ease: EASE_APPLE }}
              className="text-sm sm:text-[15px] text-[var(--ink-secondary)]"
            >
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-semibold text-[var(--ink)]">
                  {focused.name}
                </span>
                <span className="text-[var(--ink-secondary)]">
                  {focused.role}
                </span>
                <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                  {focused.tenure
                    ? `${focused.tenure}, ${focused.region}`
                    : focused.region}
                </span>
                {focused.isCurrent && (
                  <span className="font-mono-meta text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent)]">
                    Current
                  </span>
                )}
              </div>
              <p className="mt-1.5 leading-relaxed">{focused.shortProof}</p>
            </motion.div>
          </div>

          <div className="shrink-0 sm:w-36 sm:flex sm:justify-end sm:pt-0.5">
            <button
              type="button"
              tabIndex={focused.products.length > 0 ? 0 : -1}
              aria-hidden={focused.products.length === 0}
              onClick={() => {
                if (focused.products.length === 0) return;
                trackEvent("timeline_chapter_interacted", {
                  company: focused.name,
                  action: "jump_to_work",
                });
                onJumpToCompany(focused.id);
              }}
              className={`group inline-flex items-center gap-1.5 text-xs font-mono-meta text-[var(--ink)] hover:text-[var(--accent)] transition-opacity duration-150 ${
                focused.products.length > 0
                  ? "opacity-100 cursor-pointer"
                  : "opacity-0 pointer-events-none"
              }`}
            >
              <span>Jump to work</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * SLIDE 03: PRODUCT STRATEGY & DESIGN LEADERSHIP (ALABASTER)
 * Simplified 3-level hierarchy + decisive visual bridge into shipped work.
 * ========================================================================== */
function Slide03Pillars({ onNext }: { onNext: () => void }) {
  return (
    <div className="min-h-full lg:h-full w-full mx-auto max-w-[1140px] px-6 sm:px-14 py-10 lg:py-0 flex flex-col justify-center">
      <KeynoteItem delay={0.02} y={12}>
        <h2 className="text-[clamp(2.35rem,5vw,4.35rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[var(--ink)]">
          {SITE_PROFILE.slide03HeadlineTop}
          <br />
          <span className="text-[var(--accent)]">
            {SITE_PROFILE.slide03HeadlineAccent}
          </span>
        </h2>
      </KeynoteItem>

      <KeynoteItem delay={0.08} y={10} className="mt-5 sm:mt-6 max-w-3xl">
        <p className="text-base sm:text-[18.5px] leading-[1.52] tracking-[-0.01em] text-[var(--ink-secondary)]">
          <a
            href={SITE_PROFILE.currentCompanyUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("contact_link_clicked", {
                label: SITE_PROFILE.currentCompany,
                href: SITE_PROFILE.currentCompanyUrl,
                location: "slide_03",
                slide_slug: "lead",
              })
            }
            className="font-semibold text-[var(--ink)] underline decoration-[var(--accent)]/60 underline-offset-4 hover:text-[var(--accent)] transition-colors duration-150"
          >
            {SITE_PROFILE.slide03LeadAccent}
          </a>{" "}
          {SITE_PROFILE.slide03LeadBody}
        </p>
      </KeynoteItem>

      <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
        {LEADERSHIP_PILLARS.map((pillar, idx) => (
          <KeynoteItem
            key={pillar.title}
            delay={0.14 + idx * 0.05}
            y={10}
            className="flex flex-col justify-between gap-5 border-t border-[var(--line-strong)] pt-5"
          >
            <div>
              <h3 className="text-xl sm:text-[23px] font-bold tracking-[-0.028em] text-[var(--ink)]">
                {pillar.title}
              </h3>
              <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] leading-[1.58] text-[var(--ink-secondary)]">
                {pillar.statement}
              </p>
            </div>

            <p className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
              {pillar.receipt}
            </p>
          </KeynoteItem>
        ))}
      </div>

      {/* Decisive transition bridge into shipped work (zero redundant divider line) */}
      <KeynoteItem
        delay={0.28}
        y={8}
        className="mt-11 sm:mt-14 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <p className="font-mono-meta text-xs text-[var(--ink-muted)]">
          {SITE_PROFILE.slide03Footer}
        </p>
        <button
          type="button"
          onClick={onNext}
          className="group self-start sm:self-auto inline-flex items-center gap-2.5 h-11 px-6 rounded-full bg-[var(--ink)] text-[var(--bg)] text-sm font-medium tracking-[-0.01em] hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer"
        >
          <span>Enter selected work</span>
          <span className="font-mono-meta text-[11px] opacity-65">
            04 · Safe
          </span>
          <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
        </button>
      </KeynoteItem>
    </div>
  );
}

/* ============================================================================
 * SLIDES 04 to 08: ART-DIRECTED WORK CHAPTERS
 * - Mobile (< lg): Title + Tabs + Product Imagery FIRST, then context & impact.
 * - Desktop (lg+): Distinct editorial compositions per chapter (split-right,
 *   cinema-top, spotlight, split-left) informed by each company's artifacts.
 * ========================================================================== */
function CompanyWorkSlide({
  company,
  selectedProductId,
  onSelectProduct,
  onToneChange,
  onLightboxChange,
}: {
  company: RealCompany;
  selectedProductId?: string;
  onSelectProduct: (productId: string) => void;
  onToneChange: (tone: SlideTone) => void;
  onLightboxChange: (open: boolean) => void;
}) {
  const [contextExpanded, setContextExpanded] = useState(false);

  const productIndex = Math.max(
    0,
    company.products.findIndex((p) => p.id === selectedProductId)
  );
  const activeProduct = company.products[productIndex] ?? company.products[0];

  /* Reset mobile progressive-disclosure toggle on product switch */
  useEffect(() => {
    setContextExpanded(false);
  }, [activeProduct.id]);

  /* ArrowUp / ArrowDown switches project tabs inside multi-project chapters */
  useEffect(() => {
    if (company.products.length <= 1) return;
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = (productIndex + 1) % company.products.length;
        const prod = company.products[next];
        onSelectProduct(prod.id);
        trackEvent("product_tab_switched", {
          company: company.name,
          tab: prod.title,
          product_id: prod.id,
          index: next,
          method: "keyboard",
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const next =
          (productIndex - 1 + company.products.length) %
          company.products.length;
        const prod = company.products[next];
        onSelectProduct(prod.id);
        trackEvent("product_tab_switched", {
          company: company.name,
          tab: prod.title,
          product_id: prod.id,
          index: next,
          method: "keyboard",
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [company.name, company.products, onSelectProduct, productIndex]);

  /* Morph slide polarity cleanly */
  useEffect(() => {
    onToneChange(activeProduct.stageTone);
  }, [activeProduct.stageTone, onToneChange]);

  const handleTabClick = (prod: RealProduct, idx: number) => {
    if (prod.id === activeProduct.id) return;
    onSelectProduct(prod.id);
    trackEvent("product_tab_switched", {
      company: company.name,
      tab: prod.title,
      product_id: prod.id,
      index: idx,
      method: "click",
    });
  };

  const tabSwitcher =
    company.products.length > 1 ? (
      <div
        role="tablist"
        aria-label={`${company.name} projects`}
        className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 border border-[var(--line)]"
      >
        {company.products.map((prod, idx) => {
          const active = prod.id === activeProduct.id;
          return (
            <motion.button
              key={prod.id}
              type="button"
              role="tab"
              aria-selected={active}
              whileTap={{ scale: 0.97 }}
              transition={SPRING_APPLE}
              onClick={() => handleTabClick(prod, idx)}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                active
                  ? "text-[var(--ink)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`keynote-tab-${company.id}`}
                  transition={SPRING_APPLE}
                  className="absolute inset-0 rounded-lg bg-[var(--bg-elevated)] border border-[var(--line-strong)]"
                />
              )}
              <span className="relative z-10">{prod.title}</span>
            </motion.button>
          );
        })}
      </div>
    ) : null;

  const mediaStage = (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeProduct.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.2, ease: EASE_APPLE }}
        className="h-full w-full min-h-0"
      >
        <KeynoteMediaCanvas
          companyName={company.name}
          product={activeProduct}
          onLightboxChange={onLightboxChange}
        />
      </motion.div>
    </AnimatePresence>
  );

  /* Mobile-first composition (product imagery above extended description) */
  const mobileView = (
    <div className="lg:hidden min-h-full w-full px-5 sm:px-8 py-5 flex flex-col gap-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
            {company.name}
          </span>
          <span className="text-[var(--ink-muted)] text-xs">·</span>
          <span className="text-xs text-[var(--ink-muted)]">{company.role}</span>
        </div>

        {tabSwitcher}

        <div className="flex items-baseline justify-between gap-4 pt-1">
          <h2 className="text-2xl sm:text-3xl font-bold leading-[1.08] tracking-[-0.034em] text-[var(--ink)]">
            {activeProduct.title}
          </h2>
          <span className="shrink-0 font-mono-meta text-sm font-semibold text-[var(--accent)] tabular-nums">
            {activeProduct.impactLead}
          </span>
        </div>
      </div>

      {/* Product artifact prioritized high in the mobile viewport */}
      <div className="h-[320px] sm:h-[420px] w-full overflow-hidden">
        {mediaStage}
      </div>

      {/* 3-second takeaway + progressive disclosure for deeper decisions */}
      <div className="space-y-3 pb-4">
        <p className="text-[15px] font-medium leading-[1.45] text-[var(--ink)]">
          {activeProduct.keynoteLine}
        </p>

        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-mono-meta text-[11px] text-[var(--ink-muted)]">
          <span className="text-[var(--ink)] font-semibold">
            {activeProduct.impactLead}
          </span>
          <span>{activeProduct.impactSub}</span>
        </div>

        <button
          type="button"
          onClick={() => setContextExpanded((v) => !v)}
          aria-expanded={contextExpanded}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] cursor-pointer pt-1"
        >
          <span>
            {contextExpanded ? "Hide decisions & context" : "Decisions & context"}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              contextExpanded ? "rotate-180" : ""
            }`}
          />
        </button>

        {contextExpanded && (
          <div className="space-y-2 pt-1 text-[13.5px] leading-[1.65] text-[var(--ink-secondary)]">
            <p>{activeProduct.description}</p>
            {activeProduct.impactDetail && (
              <p className="text-xs text-[var(--ink-muted)]">
                {activeProduct.impactDetail}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );

  /* Desktop variant A: Balanced 2-column Cinema Top (Verily & Yahoo 16:9 widescreen decks) */
  if (company.layoutVariant === "cinema-top") {
    return (
      <>
        {mobileView}
        <div className="hidden lg:flex h-full w-full mx-auto max-w-[1380px] px-12 py-6 flex-col gap-6 min-h-0">
          <div className="shrink-0 grid grid-cols-12 gap-10 items-start">
            <div className="col-span-8 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
                    {company.name}
                  </span>
                  <span className="text-[var(--ink-muted)] text-xs">·</span>
                  <span className="text-xs text-[var(--ink-muted)]">
                    {company.role}
                  </span>
                </div>
                {tabSwitcher}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProduct.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EASE_APPLE }}
                  className="space-y-2"
                >
                  <h2 className="text-3xl xl:text-4xl font-bold leading-[1.06] tracking-[-0.038em] text-[var(--ink)]">
                    {activeProduct.title}
                  </h2>
                  <p className="text-[15.5px] font-medium leading-[1.45] text-[var(--ink)] max-w-3xl">
                    {activeProduct.keynoteLine}
                  </p>
                  <p className="text-[13.5px] leading-[1.6] text-[var(--ink-secondary)] max-w-3xl">
                    {activeProduct.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="col-span-4 border-l border-[var(--line)] pl-8 pt-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`cinema-impact-${activeProduct.id}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: EASE_APPLE }}
                >
                  <div className="text-3xl xl:text-4xl font-bold leading-none tracking-[-0.04em] text-[var(--ink)] tabular-nums">
                    {activeProduct.impactLead}
                  </div>
                  <div className="mt-2 font-mono-meta text-[10.5px] uppercase tracking-[0.08em] text-[var(--accent)]">
                    {activeProduct.impactSub}
                  </div>
                  {activeProduct.impactDetail && (
                    <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                      {activeProduct.impactDetail}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex-1 min-h-0 w-full overflow-hidden">
            {mediaStage}
          </div>
        </div>
      </>
    );
  }

  /* Desktop variant B: Balanced 4/8 Split Stage (Safe, Meta, Google) */
  return (
    <>
      {mobileView}
      <div className="hidden lg:grid relative h-full w-full mx-auto max-w-[1380px] px-12 py-6 grid-cols-12 gap-12 items-stretch min-h-0">
        <div
          data-scroll-strip="true"
          className="lg:col-span-4 flex flex-col justify-between gap-6 min-h-0 overflow-y-auto no-scrollbar pr-1"
        >
          <div>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <span className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
                {company.name}
              </span>
              <span className="text-[var(--ink-muted)] text-xs">·</span>
              <span className="text-xs text-[var(--ink-muted)]">
                {company.role}
              </span>
            </div>

            {tabSwitcher && <div className="mt-4">{tabSwitcher}</div>}

            <AnimatePresence mode="wait">
              <motion.div
                key={activeProduct.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: EASE_APPLE }}
                className="mt-7 space-y-4"
              >
                <h2 className="text-3xl xl:text-4xl font-bold leading-[1.06] tracking-[-0.038em] text-[var(--ink)]">
                  {activeProduct.title}
                </h2>

                <p className="text-[16px] xl:text-[17px] font-medium leading-[1.45] tracking-[-0.012em] text-[var(--ink)]">
                  {activeProduct.keynoteLine}
                </p>

                <p className="pt-1 text-[14px] xl:text-[14.5px] leading-[1.66] text-[var(--ink-secondary)]">
                  {activeProduct.description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`impact-${activeProduct.id}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: EASE_APPLE }}
              className="pt-5 border-t border-[var(--line-strong)]"
            >
              <div className="flex items-baseline gap-3">
                <span className="text-3xl xl:text-4xl font-bold leading-none tracking-[-0.04em] text-[var(--ink)] tabular-nums">
                  {activeProduct.impactLead}
                </span>
                <span className="font-mono-meta text-[10.5px] uppercase tracking-[0.08em] text-[var(--accent)]">
                  {activeProduct.impactSub}
                </span>
              </div>
              {activeProduct.impactDetail && (
                <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                  {activeProduct.impactDetail}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="lg:col-span-8 h-full min-h-0 overflow-hidden">
          {mediaStage}
        </div>
      </div>
    </>
  );
}

/* ============================================================================
 * SLIDE 09: QUIET BOOKEND CLOSE (ALABASTER)
 * Composed, high-contrast closing invitation with one-click email copy.
 * ========================================================================== */
function Slide09Close({ onReplay }: { onReplay: () => void }) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_PROFILE.emailText);
      setCopied(true);
      trackEvent("contact_email_copied", {
        location: "closing_slide",
        slide_slug: "contact",
      });
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback: open mail client if clipboard permission is unavailable
      window.location.href = SITE_PROFILE.email;
    }
  };

  return (
    <div className="min-h-full lg:h-full w-full mx-auto max-w-[960px] px-6 sm:px-14 py-12 lg:py-0 flex flex-col items-center justify-center text-center">
      <KeynoteItem delay={0.02} y={12}>
        <h2 className="text-[clamp(2.8rem,6.5vw,5.4rem)] font-bold leading-[1.01] tracking-[-0.044em] text-[var(--ink)]">
          {SITE_PROFILE.closingLine}
        </h2>
      </KeynoteItem>

      <KeynoteItem delay={0.08} y={10}>
        <p className="mt-6 text-base sm:text-xl leading-[1.5] text-[var(--ink-secondary)] max-w-xl text-balance">
          {SITE_PROFILE.closingSub}
        </p>
      </KeynoteItem>

      <KeynoteItem delay={0.14} y={8}>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-base font-medium">
          <div className="inline-flex items-center gap-3">
            <a
              href={SITE_PROFILE.email}
              onClick={() =>
                trackEvent("contact_link_clicked", {
                  label: "Email",
                  href: SITE_PROFILE.email,
                  location: "closing_slide",
                  slide_slug: "contact",
                })
              }
              className="group inline-flex items-center gap-1.5 text-[var(--ink)] border-b border-[var(--ink)] pb-0.5 hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors duration-150"
            >
              <span>{SITE_PROFILE.emailText}</span>
              <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <motion.button
              type="button"
              onClick={handleCopyEmail}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_APPLE}
              aria-label="Copy email address"
              className={`h-8 px-3 rounded-full border text-xs font-mono-meta inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                copied
                  ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                  : "border-[var(--line-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:border-[var(--ink)]"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          <a
            href={SITE_PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("contact_link_clicked", {
                label: "LinkedIn",
                href: SITE_PROFILE.linkedin,
                location: "closing_slide",
                slide_slug: "contact",
              })
            }
            className="group inline-flex items-center gap-1.5 text-[var(--ink-secondary)] border-b border-[var(--line-strong)] pb-0.5 hover:text-[var(--ink)] hover:border-[var(--ink)] transition-colors duration-150"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="w-4 h-4 opacity-75 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </KeynoteItem>

      <KeynoteItem delay={0.2} y={6}>
        <button
          type="button"
          onClick={onReplay}
          className="group mt-14 inline-flex items-center gap-1.5 font-mono-meta text-[11px] tracking-[0.08em] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>Back to beginning</span>
        </button>
      </KeynoteItem>
    </div>
  );
}
