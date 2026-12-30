"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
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
  SlideTone,
} from "@/data/realWork";
import {
  CountUpNumber,
  EASE_APPLE,
  KeynoteItem,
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

function resolveSlideIndexFromHash(rawHash: string): number {
  const clean = rawHash.replace(/^#/, "").trim().toLowerCase();
  if (!clean) return 0;
  const idx = SLIDES.findIndex(
    (s) => s.slug.toLowerCase() === clean || s.id.toLowerCase() === clean
  );
  return idx !== -1 ? idx : 0;
}

/* Pure Keynote spatial transition: subtle depth shift + crisp dissolve */
const slideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 44 : -44,
    scale: 0.99,
    filter: "blur(4px)",
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    filter: "blur(0px)",
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -44 : 44,
    scale: 0.985,
    filter: "blur(4px)",
  }),
};

export function SlideshowView() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [lightboxActive, setLightboxActive] = useState(false);
  const [toneOverride, setToneOverride] = useState<SlideTone | null>(null);
  const wheelLockRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const lastNavMethodRef = useRef<SlideNavMethod>("initial");
  const slideEnteredAtRef = useRef<number>(Date.now());
  const prevSlideIdxRef = useRef<number | null>(null);

  const total = SLIDES.length;
  const current = SLIDES[index];
  const activeTone: SlideTone = toneOverride ?? current.defaultTone;

  /* Apply native light/obsidian polarity to the entire viewport canvas */
  useEffect(() => {
    document.documentElement.setAttribute("data-slide-tone", activeTone);
  }, [activeTone]);

  /* Reset per-slide overrides when moving between slides */
  useEffect(() => {
    setToneOverride(null);
  }, [index]);

  /* Sync initial slide from URL hash (e.g. /#safe, /#meta) and respond to browser Back/Forward */
  useEffect(() => {
    const initial = resolveSlideIndexFromHash(window.location.hash);
    if (initial !== 0) {
      setIndex(initial);
    }
    setHydrated(true);

    const onHashChange = () => {
      const target = resolveSlideIndexFromHash(window.location.hash);
      setIndex((curr) => {
        if (target === curr) return curr;
        lastNavMethodRef.current = "browser_history";
        setDirection(target > curr ? 1 : -1);
        return target;
      });
    };

    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("popstate", onHashChange);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("popstate", onHashChange);
    };
  }, []);

  /* Push clean shareable URL hash and capture per-slide pageview + duration in PostHog */
  useEffect(() => {
    if (!hydrated) return;
    const slide = SLIDES[index];
    const desiredHash = index === 0 ? "" : `#${slide.slug}`;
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

    slideEnteredAtRef.current = now;
    prevSlideIdxRef.current = index;

    trackSlideView({
      slideId: slide.id,
      slideSlug: slide.slug,
      slideLabel: slide.label,
      slideIndex: index,
      totalSlides: total,
      method: lastNavMethodRef.current,
    });
  }, [hydrated, index, total]);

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

  /* Keyboard presenter controls: ← → / Space / G / Esc */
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

  /* Smooth debounced trackpad/wheel slide advance on desktop only */
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (lightboxActive || overviewOpen) return;
      if (typeof window !== "undefined" && window.innerWidth < 1024) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-scroll-strip='true']")) return;

      const delta =
        Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 32) return;

      const now = Date.now();
      if (now - wheelLockRef.current < 720) return;
      wheelLockRef.current = now;

      if (delta > 0) step(1, "wheel");
      else step(-1, "wheel");
    },
    [lightboxActive, overviewOpen, step]
  );

  /* Natural horizontal touch-swipe between slides on phones & tablets */
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest("[data-scroll-strip='true']")) {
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
    <div
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative h-dvh w-screen overflow-hidden bg-[var(--bg)] text-[var(--ink)] flex flex-col transition-colors duration-500 select-none"
    >
      {/* Whisper-quiet top masthead with persistent contact links */}
      <header className="shrink-0 h-14 px-5 sm:px-10 flex items-center justify-between gap-4 z-30">
        <div className="flex items-center gap-5 sm:gap-6">
          <button
            type="button"
            onClick={() => goTo(0, "logo")}
            className="text-[13px] font-semibold tracking-tight text-[var(--ink)] opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
          >
            {SITE_PROFILE.name}
          </button>

          <nav
            aria-label="Contact links"
            className="flex items-center gap-4 text-xs text-[var(--ink-secondary)]"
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
              className="inline-flex items-center gap-1 hover:text-[var(--ink)] transition-colors"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="w-3 h-3 opacity-65 animate-arrow-nudge-up-right" />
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
              className="inline-flex items-center gap-1 hover:text-[var(--ink)] transition-colors"
            >
              <span>Email</span>
              <ArrowUpRight className="w-3 h-3 opacity-65 animate-arrow-nudge-up-right" />
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-4 sm:gap-5">
          <span className="hidden sm:inline text-[11px] font-mono-meta tracking-[0.06em] text-[var(--ink-muted)] tabular-nums">
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => toggleOverview(true, "button")}
            aria-label="Open slide overview"
            title="Slide overview (G)"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Overview</span>
          </button>
        </div>
      </header>

      {/* Main full-viewport Keynote canvas */}
      <main className="relative flex-1 min-h-0 overflow-hidden select-text">
        {/* Subtle edge arrow hit zones on desktop (fade in softly when near edges) */}
        {index > 0 && (
          <button
            type="button"
            onClick={() => step(-1, "edge_arrow")}
            aria-label="Previous slide"
            className="hidden lg:flex fixed left-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full items-center justify-center text-[var(--ink-muted)] opacity-25 hover:opacity-100 hover:bg-[var(--ink)]/5 hover:text-[var(--ink)] transition-all duration-300 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6 stroke-[1.5] animate-arrow-nudge-left" />
          </button>
        )}
        {index < total - 1 && (
          <button
            type="button"
            onClick={() => step(1, "edge_arrow")}
            aria-label="Next slide"
            className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full items-center justify-center text-[var(--ink-muted)] opacity-25 hover:opacity-100 hover:bg-[var(--ink)]/5 hover:text-[var(--ink)] transition-all duration-300 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6 stroke-[1.5] animate-arrow-nudge" />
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
            transition={{ duration: 0.44, ease: EASE_APPLE }}
            className="h-full w-full overflow-y-auto lg:overflow-hidden"
          >
            {current.kind === "title" && (
              <Slide01Title onNext={() => step(1)} />
            )}
            {current.kind === "arc" && (
              <Slide02Arc onJumpToCompany={jumpToCompany} />
            )}
            {current.kind === "pillars" && (
              <Slide03Pillars onNext={() => step(1)} />
            )}
            {current.kind === "company" && current.company && (
              <CompanyWorkSlide
                company={current.company}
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

      {/* Ultra-minimal bottom presenter strip + edge-to-edge 2px hairline progress */}
      <footer className="relative shrink-0 h-10 px-6 sm:px-10 flex items-center justify-between z-30">
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
          {SLIDES.map((s, idx) => {
            const active = idx === index;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(idx, "bottom_strip")}
                className={`text-[11px] whitespace-nowrap transition-all duration-300 cursor-pointer ${active
                  ? "text-[var(--ink)] font-semibold"
                  : "text-[var(--ink-muted)] opacity-55 hover:opacity-100"
                  }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Mobile/tablet quick prev/next arrows */}
        <div className="flex lg:hidden items-center gap-1 shrink-0 ml-3">
          <button
            type="button"
            onClick={() => step(-1, "mobile_arrow")}
            disabled={index === 0}
            aria-label="Previous slide"
            className="h-7 w-7 flex items-center justify-center text-[var(--ink)] disabled:opacity-25"
          >
            <ArrowLeft className="w-4 h-4 animate-arrow-nudge-left" />
          </button>
          <button
            type="button"
            onClick={() => step(1, "mobile_arrow")}
            disabled={index === total - 1}
            aria-label="Next slide"
            className="h-7 w-7 flex items-center justify-center text-[var(--ink)] disabled:opacity-25"
          >
            <ArrowRight className="w-4 h-4 animate-arrow-nudge" />
          </button>
        </div>

        <span className="hidden lg:inline font-mono-meta text-[10px] tracking-[0.08em] text-[var(--ink-muted)] opacity-65">
          {index === 0 ? "← → · SPACE · G" : current.subtitle}
        </span>

        {/* Razor-thin 2px Keynote progress bar along the bottom edge */}
        <motion.div
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.45, ease: EASE_APPLE }}
          className="pointer-events-none absolute left-0 bottom-0 h-[2px] bg-[var(--ink)] opacity-75"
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
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-[var(--bg)]/96 backdrop-blur-2xl flex flex-col p-6 sm:p-12"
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
                className="h-9 w-9 rounded-full border border-[var(--line-strong)] flex items-center justify-center hover:bg-[var(--ink)] hover:text-[var(--bg)] transition-colors cursor-pointer"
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
                      className={`group flex flex-col text-left rounded-2xl border overflow-hidden transition-all cursor-pointer ${isCurrent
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
                            className="max-w-full max-h-full w-auto h-auto object-contain rounded transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="text-center px-3">
                            <div className="font-mono-meta text-[10px] opacity-50 mb-1">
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
  );
}

/* ============================================================================
 * SLIDE 01: PURE IDENTITY & THESIS (ALABASTER)
 * Two seconds to grasp who Joe is. Silence equals confidence.
 * ========================================================================== */
function Slide01Title({ onNext }: { onNext: () => void }) {
  return (
    <div
      onClick={onNext}
      className="min-h-full lg:h-full w-full mx-auto max-w-[1080px] px-6 sm:px-14 py-10 lg:py-0 flex flex-col items-center justify-center text-center cursor-pointer"
    >
      <KeynoteItem delay={0.04} y={10}>
        <p className="font-mono-meta text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[var(--ink-muted)]">
          {SITE_PROFILE.titleEyebrow}
        </p>
      </KeynoteItem>

      <KeynoteItem delay={0.1} y={20}>
        <h1 className="mt-5 text-[clamp(3.8rem,10.5vw,8.5rem)] font-bold leading-[0.94] tracking-[-0.048em] text-[var(--ink)]">
          {SITE_PROFILE.name}
        </h1>
      </KeynoteItem>

      <KeynoteItem delay={0.2} y={14}>
        <p className="mt-7 text-[clamp(1.2rem,2.5vw,1.95rem)] font-medium leading-[1.32] tracking-[-0.025em] text-[var(--ink-secondary)] max-w-2xl">
          {SITE_PROFILE.titleThesis}
        </p>
      </KeynoteItem>

      <KeynoteItem delay={0.3} y={8} blur={false}>
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-12 inline-flex items-center gap-2.5 text-sm text-[var(--ink-muted)]"
        >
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
              className="text-[var(--ink)] font-medium underline decoration-[var(--line-strong)] underline-offset-4 hover:decoration-[var(--ink)] transition-colors"
            >
              {SITE_PROFILE.currentCompany}
            </a>
          </span>
        </div>
      </KeynoteItem>

      <motion.button
        type="button"
        onClick={onNext}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65, duration: 0.55, ease: EASE_APPLE }}
        className="group mt-14 inline-flex items-center gap-2.5 text-sm font-medium tracking-[-0.01em] text-[var(--ink-secondary)] hover:text-[var(--ink)] transition-colors cursor-pointer"
      >
        <span>Explore the story</span>
        <span className="inline-flex items-center animate-arrow-nudge">
          <ArrowRight className="w-4 h-4 transition-colors group-hover:text-[var(--accent)]" />
        </span>
      </motion.button>
    </div>
  );
}

/* ============================================================================
 * SLIDE 02: THE HOOK, SCALE + 22-YEAR ARC (OBSIDIAN BLACK)
 * No cards. No boxes. Colossal typography + self-drawing timeline build.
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
      {/* Quiet Keynote lead */}
      <KeynoteItem delay={0.04} y={10}>
        <p className="font-mono-meta text-[11px] uppercase tracking-[0.2em] text-[var(--ink-muted)]">
          Twenty-two years. One arc.
        </p>
      </KeynoteItem>

      {/* Three colossal borderless metrics */}
      <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12">
        {KEYNOTE_STATS.map((stat, idx) => (
          <motion.div
            key={stat.id}
            initial={{ opacity: 0, y: 22, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.65,
              delay: 0.1 + idx * 0.12,
              ease: EASE_APPLE,
            }}
          >
            <div className="text-[clamp(3.6rem,7.2vw,6.2rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--ink)]">
              <CountUpNumber
                target={stat.target}
                suffix={stat.suffix}
                delay={0.18 + idx * 0.12}
              />
            </div>
            <p className="mt-3 text-sm sm:text-base font-medium text-[var(--ink)]">
              {stat.label}
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[var(--ink-muted)]">
              {stat.context}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Self-drawing horizontal career hairline */}
      <div className="mt-14 sm:mt-20">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.5 }}
          className="hidden md:grid grid-cols-6 gap-5 pb-4 font-mono-meta text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]"
        >
          <span className="col-span-3 rounded-md bg-white/[0.04] px-3 py-1.5">
            Global Consumer
          </span>
          <span className="col-span-1 rounded-md bg-white/[0.04] px-3 py-1.5">
            Health Tech
          </span>
          <span className="col-span-2 rounded-md bg-[var(--accent)]/[0.14] px-3 py-1.5 text-[var(--ink)]">
            Enterprise AI &amp; Security
          </span>
        </motion.div>

        <div className="relative">
          {/* Background dim track, vertically centered at y=10px to match h-5 dot row */}
          <div className="hidden md:block absolute left-0 right-0 top-[9.5px] h-px bg-[var(--line-strong)]" />
          {/* Animated luminous draw line */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.1, delay: 0.35, ease: EASE_APPLE }}
            style={{ transformOrigin: "0% 50%" }}
            className="hidden md:block absolute left-0 right-0 top-[9px] h-[2px] bg-[var(--ink)]"
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-5 relative z-10">
            {CAREER_CHAPTERS.map((chapter, idx) => {
              const isSelected = idx === focusedIdx;
              const hasWork = chapter.products.length > 0;
              return (
                <motion.button
                  key={chapter.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.45 + idx * 0.08,
                    ease: EASE_APPLE,
                  }}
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
                        scale: isSelected ? 1.45 : 1,
                        backgroundColor: isSelected
                          ? "var(--accent)"
                          : "var(--ink)",
                      }}
                      transition={SPRING_APPLE}
                      className="block h-2.5 w-2.5 rounded-full origin-center"
                    />
                  </div>
                  <div
                    className={`text-base sm:text-lg font-bold tracking-tight transition-colors ${isSelected
                      ? "text-[var(--ink)]"
                      : "text-[var(--ink-secondary)] group-hover:text-[var(--ink)]"
                      }`}
                  >
                    {chapter.shortName}
                  </div>
                  <div
                    className={`mt-1 font-mono-meta text-[11px] transition-colors ${isSelected
                      ? "text-[var(--accent)]"
                      : "text-[var(--ink-muted)]"
                      }`}
                  >
                    {chapter.milestone}
                  </div>
                  <div className="mt-0.5 font-mono-meta text-[10px] text-[var(--ink-muted)] opacity-75">
                    {chapter.tenure ?? chapter.region}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Minimal proof readout for the focused chapter (separated by whitespace, no extra rule) */}
        <div className="mt-10 min-h-[60px] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <motion.div
            key={focused.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: EASE_APPLE }}
            className="text-sm sm:text-[15px] text-[var(--ink-secondary)] max-w-3xl"
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-semibold text-[var(--ink)]">
                {focused.name}
              </span>
              <span className="text-[var(--ink-secondary)]">{focused.role}</span>
              <span className="font-mono-meta text-[11px] text-[var(--ink-muted)]">
                {focused.tenure ? `${focused.tenure}, ${focused.region}` : focused.region}
              </span>
              {focused.isCurrent && (
                <span className="font-mono-meta text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent)]">
                  Current
                </span>
              )}
            </div>
            <p className="mt-1.5 leading-relaxed">{focused.shortProof}</p>
          </motion.div>

          {focused.products.length > 0 && (
            <button
              type="button"
              onClick={() => {
                trackEvent("timeline_chapter_interacted", {
                  company: focused.name,
                  action: "jump_to_work",
                });
                onJumpToCompany(focused.id);
              }}
              className="shrink-0 sm:mt-0.5 inline-flex items-center gap-1.5 text-xs font-mono-meta text-[var(--ink)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <span>Jump to work</span>
              <span className="inline-flex items-center animate-arrow-nudge">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * SLIDE 03: PRODUCT STRATEGY & DESIGN LEADERSHIP (ALABASTER)
 * Zero cards. Authentic first-person executive voice with subtle named receipts.
 * ========================================================================== */
function Slide03Pillars({ onNext }: { onNext: () => void }) {
  return (
    <div className="min-h-full lg:h-full w-full mx-auto max-w-[1160px] px-6 sm:px-14 py-10 lg:py-0 flex flex-col justify-center">
      <KeynoteItem delay={0.04} y={18}>
        <h2 className="text-[clamp(2.4rem,5.2vw,4.45rem)] font-bold leading-[1.03] tracking-[-0.04em] text-[var(--ink)]">
          {SITE_PROFILE.slide03HeadlineTop}
          <br />
          <span className="text-[var(--accent)]">
            {SITE_PROFILE.slide03HeadlineAccent}
          </span>
        </h2>
      </KeynoteItem>

      <KeynoteItem delay={0.14} y={12} className="mt-6 sm:mt-7 max-w-4xl">
        <p className="text-base sm:text-[19px] leading-[1.55] tracking-[-0.01em] text-[var(--ink)]">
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
            className="font-semibold text-[var(--accent)] hover:underline underline-offset-4"
          >
            {SITE_PROFILE.slide03LeadAccent}
          </a>{" "}
          {SITE_PROFILE.slide03LeadBody}
        </p>
      </KeynoteItem>

      <div className="mt-12 sm:mt-14 grid grid-cols-1 md:grid-cols-3 gap-9 sm:gap-12">
        {LEADERSHIP_PILLARS.map((pillar, idx) => (
          <motion.div
            key={pillar.title}
            initial={{ opacity: 0, y: 18, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration: 0.55,
              delay: 0.22 + idx * 0.1,
              ease: EASE_APPLE,
            }}
            className="flex flex-col justify-between gap-6 border-t border-[var(--line-strong)] pt-6"
          >
            <div>
              <h3 className="text-2xl sm:text-[26px] font-bold tracking-[-0.03em] text-[var(--ink)]">
                {pillar.title}
              </h3>
              <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.6] text-[var(--ink-secondary)]">
                {pillar.statement}
              </p>
            </div>

            <p className="font-mono-meta text-[11px] text-[var(--ink-muted)] leading-relaxed">
              {pillar.receipt}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Grounded tenure anchor + animated bridge into the work */}
      <KeynoteItem
        delay={0.55}
        y={10}
        blur={false}
        className="mt-12 sm:mt-14 pt-6 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)]">
          {SITE_PROFILE.slide03Footer}
        </p>
        <button
          type="button"
          onClick={onNext}
          className="shrink-0 group inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink)] hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          <span>See the work</span>
          <span className="inline-flex items-center animate-arrow-nudge">
            <ArrowRight className="w-4 h-4 transition-colors group-hover:text-[var(--accent)]" />
          </span>
        </button>
      </KeynoteItem>
    </div>
  );
}

/* ============================================================================
 * SLIDES 04 to 08: NATIVE-TONE KEYNOTE WORK SLIDES
 * Every real image/video floats directly on its matching obsidian/alabaster canvas.
 * ========================================================================== */
function CompanyWorkSlide({
  company,
  onToneChange,
  onLightboxChange,
}: {
  company: RealCompany;
  onToneChange: (tone: SlideTone) => void;
  onLightboxChange: (open: boolean) => void;
}) {
  const [productIndex, setProductIndex] = useState(0);

  useEffect(() => {
    setProductIndex(0);
  }, [company.id]);

  const activeProduct = company.products[productIndex] ?? company.products[0];

  /* ArrowUp / ArrowDown switches project tabs inside multi-project chapters */
  useEffect(() => {
    if (company.products.length <= 1) return;
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setProductIndex((curr) => {
          const next = (curr + 1) % company.products.length;
          trackEvent("product_tab_switched", {
            company: company.name,
            tab: company.products[next].title,
            product_id: company.products[next].id,
            index: next,
            method: "keyboard",
          });
          return next;
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setProductIndex((curr) => {
          const next =
            (curr - 1 + company.products.length) % company.products.length;
          trackEvent("product_tab_switched", {
            company: company.name,
            tab: company.products[next].title,
            product_id: company.products[next].id,
            index: next,
            method: "keyboard",
          });
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [company.name, company.products]);

  /* Morph entire slide polarity when switching project tones */
  useEffect(() => {
    onToneChange(activeProduct.stageTone);
  }, [activeProduct.stageTone, onToneChange]);

  return (
    <div className="relative min-h-full lg:h-full w-full mx-auto max-w-[1380px] px-5 sm:px-12 py-6 lg:py-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 min-h-0">
      {/* Left 4 cols: Prominent editorial context, description, and impact */}
      <div
        data-scroll-strip="true"
        className="lg:col-span-4 flex flex-col justify-between gap-6 min-h-0 lg:overflow-y-auto no-scrollbar pr-1"
      >
        <div>
          {/* Company & role eyebrow */}
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
              {company.name}
            </span>
            <span className="text-[var(--ink-muted)] text-xs">·</span>
            <span className="text-xs text-[var(--ink-muted)]">
              {company.role}
            </span>
          </div>

          {/* Clear interactive segmented pill switcher */}
          {company.products.length > 1 && (
            <div
              role="tablist"
              aria-label={`${company.name} projects`}
              className="mt-4 inline-flex flex-wrap items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 border border-[var(--line)]"
            >
              {company.products.map((prod, idx) => {
                const active = idx === productIndex;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      if (idx !== productIndex) {
                        setProductIndex(idx);
                        trackEvent("product_tab_switched", {
                          company: company.name,
                          tab: prod.title,
                          product_id: prod.id,
                          index: idx,
                          method: "click",
                        });
                      }
                    }}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${active
                      ? "text-[var(--ink)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--ink)]/[0.04]"
                      }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`keynote-tab-${company.id}`}
                        transition={SPRING_APPLE}
                        className="absolute inset-0 rounded-lg bg-[var(--bg-elevated)] border border-[var(--line-strong)] shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{prod.title}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Active project title, keynote hook, and full readable description */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProduct.id}
              initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
              transition={{ duration: 0.3, ease: EASE_APPLE }}
              className="mt-7 space-y-4"
            >
              <h2 className="text-3xl sm:text-4xl font-bold leading-[1.06] tracking-[-0.038em] text-[var(--ink)]">
                {activeProduct.title}
              </h2>

              <p className="text-[15.5px] sm:text-[17px] font-medium leading-[1.45] tracking-[-0.012em] text-[var(--ink)]">
                {activeProduct.keynoteLine}
              </p>

              <p className="pt-1 text-[13.5px] sm:text-[14.5px] leading-[1.68] text-[var(--ink-secondary)]">
                {activeProduct.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Grounded impact outcome pinned along the lower edge */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`impact-${activeProduct.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_APPLE }}
            className="pt-5 border-t border-[var(--line-strong)]"
          >
            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-bold leading-none tracking-[-0.04em] text-[var(--ink)] tabular-nums">
                {activeProduct.impactLead}
              </span>
              <span className="font-mono-meta text-[10.5px] uppercase tracking-[0.08em] text-[var(--accent)]">
                {activeProduct.impactSub}
              </span>
            </div>
            <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--ink-secondary)]">
              {activeProduct.impact}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Right 8 cols: Full-height floating real media stage */}
      <div className="lg:col-span-8 h-[340px] sm:h-[440px] lg:h-full lg:min-h-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProduct.id}
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.34, ease: EASE_APPLE }}
            className="h-full w-full min-h-0"
          >
            <KeynoteMediaCanvas
              companyName={company.name}
              product={activeProduct}
              onLightboxChange={onLightboxChange}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ============================================================================
 * SLIDE 09: QUIET BOOKEND CLOSE (ALABASTER)
 * Mirrors Slide 01 cleanly so the presentation lands with intention.
 * ========================================================================== */
function Slide09Close({ onReplay }: { onReplay: () => void }) {
  return (
    <div className="min-h-full lg:h-full w-full mx-auto max-w-[960px] px-6 sm:px-14 py-10 lg:py-0 flex flex-col items-center justify-center text-center">
      <KeynoteItem delay={0.05} y={18}>
        <h2 className="text-[clamp(2.8rem,6.5vw,5.4rem)] font-bold leading-[1.01] tracking-[-0.044em] text-[var(--ink)]">
          {SITE_PROFILE.closingLine}
        </h2>
      </KeynoteItem>

      <KeynoteItem delay={0.18} y={14}>
        <p className="mt-6 text-base sm:text-xl leading-[1.5] text-[var(--ink-secondary)] max-w-xl">
          {SITE_PROFILE.closingSub}
        </p>
      </KeynoteItem>

      <KeynoteItem delay={0.32} y={12}>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-8 text-base font-medium">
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
            className="inline-flex items-center gap-1.5 text-[var(--ink)] border-b border-[var(--ink)] pb-0.5 hover:text-[var(--accent)] hover:border-[var(--accent)] transition-colors"
          >
            <span>{SITE_PROFILE.emailText}</span>
            <ArrowUpRight className="w-4 h-4 animate-arrow-nudge-up-right" />
          </a>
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
            className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] border-b border-[var(--line-strong)] pb-0.5 hover:text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="w-4 h-4 opacity-70 animate-arrow-nudge-up-right" />
          </a>
        </div>
      </KeynoteItem>

      <KeynoteItem delay={0.46} y={8} blur={false}>
        <button
          type="button"
          onClick={onReplay}
          className="mt-14 inline-flex items-center gap-1.5 font-mono-meta text-[11px] tracking-[0.08em] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center animate-arrow-nudge-left">
            <ArrowLeft className="w-3.5 h-3.5" />
          </span>
          <span>Back to beginning</span>
        </button>
      </KeynoteItem>
    </div>
  );
}
