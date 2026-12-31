"use client";

import posthog from "posthog-js";

export type SlideNavMethod =
  | "initial"
  | "keyboard"
  | "wheel"
  | "swipe"
  | "edge_arrow"
  | "mobile_arrow"
  | "bottom_strip"
  | "overview"
  | "timeline_jump"
  | "cta"
  | "logo"
  | "replay"
  | "browser_history";

let registeredContext = false;

function ensureClientContext() {
  if (registeredContext || typeof window === "undefined") return;
  registeredContext = true;
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    posthog.register({
      client_timezone: timezone,
      client_locale: navigator.language,
      viewport_category:
        window.innerWidth < 768
          ? "mobile"
          : window.innerWidth < 1024
          ? "tablet"
          : "desktop",
    });
  } catch {
    // Ignore if PostHog is unavailable
  }
}

export function trackEvent(
  eventName: string,
  properties?: Record<string, unknown>
) {
  if (typeof window === "undefined") return;
  ensureClientContext();
  try {
    posthog.capture(eventName, properties);
  } catch {
    // Never let analytics disrupt UI interactions
  }
}

export function trackSlideView(params: {
  slideId: string;
  slideSlug: string;
  slideLabel: string;
  slideIndex: number;
  totalSlides: number;
  method: SlideNavMethod;
  productId?: string;
}) {
  if (typeof window === "undefined") return;
  ensureClientContext();

  const hashPart = params.productId
    ? `${params.slideSlug}/${params.productId}`
    : params.slideSlug;
  const slidePath = params.slideIndex === 0 ? "/" : `/#${hashPart}`;
  const currentUrl =
    params.slideIndex === 0
      ? `${window.location.origin}/`
      : `${window.location.origin}/#${hashPart}`;

  const props = {
    slide_id: params.slideId,
    slide_slug: params.slideSlug,
    slide_label: params.slideLabel,
    slide_number: params.slideIndex + 1,
    total_slides: params.totalSlides,
    navigation_method: params.method,
    ...(params.productId ? { product_id: params.productId } : {}),
  };

  try {
    posthog.capture("$pageview", {
      $current_url: currentUrl,
      $pathname: slidePath,
      ...props,
    });
    posthog.capture("slide_viewed", props);
  } catch {
    // Ignore if PostHog is unavailable
  }
}
