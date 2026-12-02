"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Pointer-only polish ported from the design's script: photos tilt a few degrees toward the cursor and the
 * page's main button follows it. It never runs on touch screens or with reduced motion, never while the
 * element has keyboard focus, and always resets when the pointer leaves, the page scrolls or the window blurs.
 */
export function PointerMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const preference = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const cleanups: Array<() => void> = [];
    function attach(surface: HTMLElement, visual: HTMLElement, update: (point: { x: number; y: number }) => void, properties: string[]) {
      let bounds: DOMRect | null = null;
      let frame = 0;
      let point: { x: number; y: number } | null = null;
      const reset = () => { cancelAnimationFrame(frame); frame = 0; bounds = null; point = null; visual.removeAttribute("data-motion-active"); properties.forEach((name) => visual.style.removeProperty(name)); };
      const move = (event: PointerEvent) => {
        if (!preference.matches || event.pointerType === "touch" || visual.matches(":focus-visible")) return;
        bounds ??= surface.getBoundingClientRect();
        point = { x: Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2)), y: Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2)) };
        visual.setAttribute("data-motion-active", "");
        if (!frame) frame = requestAnimationFrame(() => { frame = 0; if (point) update(point); });
      };
      surface.addEventListener("pointerenter", move);
      surface.addEventListener("pointermove", move);
      surface.addEventListener("pointerleave", reset);
      surface.addEventListener("pointercancel", reset);
      window.addEventListener("scroll", reset, { passive: true });
      window.addEventListener("blur", reset);
      cleanups.push(() => { reset(); visual.classList.remove("tilt-photo"); visual.removeAttribute("data-magnetic"); surface.removeEventListener("pointerenter", move); surface.removeEventListener("pointermove", move); surface.removeEventListener("pointerleave", reset); surface.removeEventListener("pointercancel", reset); window.removeEventListener("scroll", reset); window.removeEventListener("blur", reset); });
    }
    document.querySelectorAll<HTMLElement>("main img:not(.hero-image):not(.page-hero-image)").forEach((photo) => {
      if (photo.closest(".program")) return;
      photo.classList.add("tilt-photo");
      attach(photo, photo, (point) => { photo.style.setProperty("--r-tilt-x", (-point.y * 4).toFixed(2) + "deg"); photo.style.setProperty("--r-tilt-y", (point.x * 4).toFixed(2) + "deg"); }, ["--r-tilt-x", "--r-tilt-y"]);
    });
    const action = document.querySelector<HTMLElement>(".hero-content > .button") ?? document.querySelector<HTMLElement>("main .button");
    if (action) {
      action.setAttribute("data-magnetic", "");
      attach(action, action, (point) => { action.style.setProperty("--r-magnet-x", (point.x * 10).toFixed(2) + "px"); action.style.setProperty("--r-magnet-y", (point.y * 6).toFixed(2) + "px"); }, ["--r-magnet-x", "--r-magnet-y"]);
    }
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [pathname]);
  return null;
}
