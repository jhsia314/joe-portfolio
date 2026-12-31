"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, PanInfo } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  X,
} from "lucide-react";
import { RealProduct } from "@/data/realWork";
import { EASE_APPLE, SPRING_APPLE } from "@/components/AppleMotion";
import { trackEvent } from "@/lib/analytics";

interface KeynoteMediaCanvasProps {
  companyName: string;
  product: RealProduct;
  onLightboxChange?: (open: boolean) => void;
}

/**
 * Pure Keynote media stage.
 * Authentic shipped product visuals float cleanly on matching light or dark
 * surfaces with minimal framing, crisp transitions, and direct inspection.
 */
export function KeynoteMediaCanvas({
  companyName,
  product,
  onLightboxChange,
}: KeynoteMediaCanvasProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [mounted, setMounted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setSlideIdx(0);
    setDirection(0);
  }, [product.id]);

  const slides = product.slides ?? [];
  const totalSlides = slides.length;

  /* Preload next and previous slide inside multi-screen decks for zero flash */
  useEffect(() => {
    if (totalSlides <= 1) return;
    const toPreload = [
      slides[(slideIdx + 1) % totalSlides],
      slides[(slideIdx - 1 + totalSlides) % totalSlides],
    ];
    toPreload.forEach((src) => {
      if (!src) return;
      const img = new window.Image();
      img.src = src;
    });
  }, [slideIdx, slides, totalSlides]);

  const setLightbox = useCallback(
    (open: boolean) => {
      if (open) {
        const mediaType = product.video
          ? "video"
          : product.image
          ? "image"
          : "slide_deck";
        const src = product.video ?? product.image ?? slides[slideIdx] ?? "";
        trackEvent("work_image_opened", {
          title: product.title,
          company: companyName,
          media_type: mediaType,
          slide_number: totalSlides > 0 ? slideIdx + 1 : 1,
          total_slides: totalSlides || 1,
          src,
        });
      }
      setLightboxOpen(open);
      onLightboxChange?.(open);
    },
    [
      companyName,
      onLightboxChange,
      product.image,
      product.title,
      product.video,
      slideIdx,
      slides,
      totalSlides,
    ]
  );

  const step = useCallback(
    (delta: number, method: "arrow" | "swipe" | "keyboard" = "arrow") => {
      if (totalSlides <= 1) return;
      setDirection(delta);
      setSlideIdx((curr) => {
        const next = (curr + delta + totalSlides) % totalSlides;
        trackEvent("media_slide_changed", {
          title: product.title,
          company: companyName,
          from_slide: curr + 1,
          to_slide: next + 1,
          total_slides: totalSlides,
          method,
          in_lightbox: lightboxOpen,
        });
        return next;
      });
    },
    [companyName, lightboxOpen, product.title, totalSlides]
  );

  const goTo = useCallback(
    (target: number) => {
      if (target === slideIdx) return;
      setDirection(target > slideIdx ? 1 : -1);
      trackEvent("media_slide_changed", {
        title: product.title,
        company: companyName,
        from_slide: slideIdx + 1,
        to_slide: target + 1,
        total_slides: totalSlides,
        method: "thumbnail",
        in_lightbox: false,
      });
      setSlideIdx(target);
    },
    [companyName, product.title, slideIdx, totalSlides]
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setLightbox(false);
      }
      if (e.key === "ArrowRight" && totalSlides > 1) {
        e.stopPropagation();
        step(1, "keyboard");
      }
      if (e.key === "ArrowLeft" && totalSlides > 1) {
        e.stopPropagation();
        step(-1, "keyboard");
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [lightboxOpen, setLightbox, step, totalSlides]);

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -44 || info.velocity.x < -420) step(1, "swipe");
    else if (info.offset.x > 44 || info.velocity.x > 420) step(-1, "swipe");
  };

  const toggleVideo = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play();
      setVideoPlaying(true);
      trackEvent("video_toggled", {
        title: product.title,
        company: companyName,
        action: "play",
      });
    } else {
      el.pause();
      setVideoPlaying(false);
      trackEvent("video_toggled", {
        title: product.title,
        company: companyName,
        action: "pause",
      });
    }
  };

  const isLight = product.stageTone === "light";

  /* 1. Single hero image floating cleanly on matching canvas */
  if (product.image) {
    return (
      <>
        <div
          onClick={() => setLightbox(true)}
          className="group relative h-full w-full flex items-center justify-center cursor-zoom-in overflow-hidden"
        >
          <img
            src={product.image}
            alt={`${companyName} ${product.title} interface`}
            className="max-h-full max-w-full w-auto h-auto object-contain rounded-lg transition-transform duration-200 ease-out group-hover:scale-[1.008]"
          />
          <button
            type="button"
            aria-label={`Expand ${product.title}`}
            className="absolute bottom-3 right-3 z-20 h-8 px-3 rounded-full bg-neutral-950/75 text-white border border-white/15 text-[11px] font-medium inline-flex items-center gap-1.5 opacity-90 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 transition-opacity duration-150 cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Expand</span>
          </button>
        </div>

        {mounted &&
          createPortal(
            <AnimatePresence>
              {lightboxOpen && (
                <AppleLightbox
                  title={`${companyName} · ${product.title}`}
                  onClose={() => setLightbox(false)}
                >
                  <motion.img
                    src={product.image}
                    alt={`${companyName} ${product.title} interface`}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={SPRING_APPLE}
                    className="max-h-[86vh] max-w-[92vw] object-contain rounded-lg"
                    onClick={(e) => e.stopPropagation()}
                  />
                </AppleLightbox>
              )}
            </AnimatePresence>,
            document.body
          )}
      </>
    );
  }

  /* 2. Real MP4 video with clean edge framing (no heavy decorative drop shadow) */
  if (product.video) {
    return (
      <>
        <div
          onClick={() => setLightbox(true)}
          className="group relative h-full w-full flex items-center justify-center cursor-zoom-in"
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_APPLE }}
            className="relative h-full max-h-[580px] aspect-[676/1392] rounded-[24px] overflow-hidden bg-black ring-1 ring-black/12"
          >
            <video
              ref={videoRef}
              src={product.video}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              className="h-full w-full object-contain"
            />
          </motion.div>

          <div className="absolute bottom-2 right-2 z-20 flex items-center gap-2 opacity-90 lg:opacity-0 lg:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
            <button
              type="button"
              onClick={toggleVideo}
              aria-label={videoPlaying ? "Pause video" : "Play video"}
              className="h-8 px-3 rounded-full bg-neutral-950/85 text-white text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-black transition-colors duration-150 cursor-pointer"
            >
              {videoPlaying ? (
                <>
                  <Pause className="w-3 h-3" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" />
                  <span>Play</span>
                </>
              )}
            </button>
            <button
              type="button"
              aria-label={`Expand ${product.title} video`}
              className="h-8 w-8 rounded-full bg-neutral-950/85 text-white flex items-center justify-center hover:bg-black transition-colors duration-150 cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {mounted &&
          createPortal(
            <AnimatePresence>
              {lightboxOpen && (
                <AppleLightbox
                  title={`${companyName} · ${product.title}`}
                  onClose={() => setLightbox(false)}
                >
                  <video
                    src={product.video}
                    autoPlay
                    loop
                    muted
                    controls
                    playsInline
                    onClick={(e) => e.stopPropagation()}
                    className="max-h-[86vh] max-w-[90vw] rounded-2xl bg-black"
                  />
                </AppleLightbox>
              )}
            </AnimatePresence>,
            document.body
          )}
      </>
    );
  }

  /* 3. Multi-slide deck floating cleanly on matching canvas + crisp thumbnail scrubber */
  const currentSrc = slides[slideIdx] ?? slides[0];

  return (
    <>
      <div className="h-full w-full flex flex-col gap-3 min-h-0">
        <div
          data-media-stage="true"
          className="group relative flex-1 min-h-0 w-full overflow-hidden select-none"
        >
          <AnimatePresence initial={false} mode="wait" custom={direction}>
            <motion.div
              key={currentSrc}
              initial={{ opacity: 0, x: direction >= 0 ? 18 : -18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction >= 0 ? -18 : 18 }}
              transition={{ duration: 0.2, ease: EASE_APPLE }}
              className="absolute inset-0 flex items-center justify-center px-1 sm:px-4"
            >
              <img
                src={currentSrc}
                alt={`${companyName} ${product.title}, screen ${slideIdx + 1} of ${totalSlides}`}
                className={`pointer-events-none max-h-full max-w-full w-auto h-auto object-contain rounded-lg ${
                  isLight
                    ? "ring-1 ring-black/[0.07]"
                    : "ring-1 ring-white/[0.08]"
                }`}
                draggable={false}
              />
            </motion.div>
          </AnimatePresence>

          {/* Drag horizontally to scrub screens; tap to inspect fullscreen */}
          <motion.div
            className="absolute inset-0 z-10 cursor-zoom-in"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.08}
            onDragEnd={handleDragEnd}
            onTap={() => setLightbox(true)}
            style={{ touchAction: "pan-y" }}
          />

          {/* Responsive inside arrows (visible on touch, crisp reveal on desktop hover) */}
          {totalSlides > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous screen"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                className={`group/btn absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full flex items-center justify-center transition-all duration-150 opacity-85 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 cursor-pointer ${
                  isLight
                    ? "bg-white/90 text-neutral-900 border border-black/12 hover:bg-white"
                    : "bg-neutral-900/80 text-white border border-white/18 hover:bg-neutral-800"
                }`}
              >
                <ChevronLeft className="w-4 h-4 transition-transform duration-150 group-hover/btn:-translate-x-0.5" />
              </button>
              <button
                type="button"
                aria-label="Next screen"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                className={`group/btn absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full flex items-center justify-center transition-all duration-150 opacity-85 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 cursor-pointer ${
                  isLight
                    ? "bg-white/90 text-neutral-900 border border-black/12 hover:bg-white"
                    : "bg-neutral-900/80 text-white border border-white/18 hover:bg-neutral-800"
                }`}
              >
                <ChevronRight className="w-4 h-4 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
              </button>
            </>
          )}

          {/* Subtle expand pill */}
          <button
            type="button"
            aria-label="Expand full screen"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox(true);
            }}
            className={`absolute bottom-2 right-2 sm:right-4 z-20 h-7 px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1.5 opacity-85 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 transition-opacity duration-150 cursor-pointer ${
              isLight
                ? "bg-white/90 text-neutral-900 border border-black/12"
                : "bg-neutral-900/85 text-white border border-white/18"
            }`}
          >
            <Maximize2 className="w-3 h-3" />
            <span>Expand</span>
          </button>
        </div>

        {/* Clean minimal thumbnail scrubber strip */}
        {totalSlides > 1 && (
          <div
            data-scroll-strip="true"
            className="shrink-0 flex items-center justify-center gap-2 overflow-x-auto no-scrollbar px-2"
          >
            {slides.map((src, i) => {
              const active = i === slideIdx;
              return (
                <motion.button
                  key={src}
                  type="button"
                  onClick={() => goTo(i)}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_APPLE}
                  aria-label={`View screen ${i + 1}`}
                  className={`relative shrink-0 h-8 sm:h-9 ${
                    product.isLandscapeDeck ? "aspect-[16/9]" : "aspect-[4/3]"
                  } rounded-md overflow-hidden transition-all duration-150 cursor-pointer ${
                    active
                      ? isLight
                        ? "ring-2 ring-neutral-900 opacity-100"
                        : "ring-2 ring-white opacity-100"
                      : "opacity-45 hover:opacity-85"
                  }`}
                >
                  <img
                    src={src}
                    alt={`${product.title} thumbnail ${i + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </motion.button>
              );
            })}
            <span className="ml-2 shrink-0 font-mono-meta text-[10.5px] tabular-nums text-[var(--ink-muted)]">
              {String(slideIdx + 1).padStart(2, "0")}/
              {String(totalSlides).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {lightboxOpen && (
              <AppleLightbox
                title={`${companyName} · ${product.title}`}
                counter={`${String(slideIdx + 1).padStart(2, "0")} / ${String(
                  totalSlides
                ).padStart(2, "0")}`}
                onClose={() => setLightbox(false)}
                onPrev={totalSlides > 1 ? () => step(-1) : undefined}
                onNext={totalSlides > 1 ? () => step(1) : undefined}
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentSrc}
                    src={currentSrc}
                    alt={`${companyName} ${product.title}, screen ${slideIdx + 1}`}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: EASE_APPLE }}
                    className="max-h-[84vh] max-w-[90vw] object-contain rounded-lg"
                    onClick={(e) => e.stopPropagation()}
                    draggable={false}
                  />
                </AnimatePresence>
              </AppleLightbox>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

function AppleLightbox({
  title,
  counter,
  onClose,
  onPrev,
  onNext,
  children,
}: {
  title: string;
  counter?: string;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={onClose}
      className="fixed inset-0 z-[999] bg-black/95 flex flex-col justify-between p-5 sm:p-8"
    >
      <div className="flex items-center justify-between text-white/90">
        <span className="text-sm font-medium tracking-tight">{title}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="h-9 w-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-white/20 transition-colors duration-150 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="relative flex-1 flex items-center justify-center py-4">
        {onPrev && (
          <button
            type="button"
            aria-label="Previous screen"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            className="group/btn absolute left-0 sm:left-2 h-11 w-11 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-white/20 transition-colors duration-150 z-10 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 transition-transform duration-150 group-hover/btn:-translate-x-0.5" />
          </button>
        )}
        {children}
        {onNext && (
          <button
            type="button"
            aria-label="Next screen"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="group/btn absolute right-0 sm:right-2 h-11 w-11 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-white hover:bg-white/20 transition-colors duration-150 z-10 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-center gap-6 font-mono-meta text-xs text-white/65">
        {counter && <span>{counter}</span>}
        <span>Use arrow keys · Esc to close</span>
      </div>
    </motion.div>
  );
}
