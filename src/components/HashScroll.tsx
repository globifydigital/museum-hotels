"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/*
 * Scrolls to the #section after navigating to a page that carries a hash (e.g. arriving at /stay#offer from another
 * page). Browsers don't reliably scroll to a hash that only appears after the client render, so we do it ourselves.
 * Same-page clicks are handled in Nav; this covers cross-page navigation.
 */
export default function HashScroll() {
  const pathname = usePathname();
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const t = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 300);
    return () => clearTimeout(t);
  }, [pathname]);
  return null;
}
