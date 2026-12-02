"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Every new page opens at its top. The App Router normally does this itself, but it skips the scroll when the
 * first element of the page is already "in view" (a wrapper with display: contents reports an empty box), which
 * left people at the footer after tapping a link. The jump is instant so the page's smooth scrolling never makes
 * the old page visibly slide up. Back/forward keep the browser's own scroll restoration, and #anchors are left alone.
 */
export function ScrollToTop() {
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  const history = useRef(false);

  useEffect(() => {
    const mark = () => { history.current = true; };
    window.addEventListener("popstate", mark);
    return () => window.removeEventListener("popstate", mark);
  }, []);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (history.current) { history.current = false; return; }
    if (window.location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
