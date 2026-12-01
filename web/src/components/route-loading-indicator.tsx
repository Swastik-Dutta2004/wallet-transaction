"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Loader from "@/components/kokonutui/loader";

function isModifiedEvent(event: MouseEvent) {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

export function RouteLoadingIndicator() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const routeKey = `${pathname}?${searchParams.toString()}`;

  useEffect(() => {
    const clearTimer = () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    clearTimer();
    queueMicrotask(() => setActive(false));

    const onClick = (event: MouseEvent) => {
      if (isModifiedEvent(event) || event.defaultPrevented) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return;

      const nextKey = `${url.pathname}?${url.searchParams.toString()}`;
      const sameRoute =
        url.pathname === window.location.pathname &&
        url.search === window.location.search &&
        url.hash !== "";

      if (nextKey === routeKey || sameRoute) return;

      clearTimer();
      timeoutRef.current = window.setTimeout(() => setActive(true), 120);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      clearTimer();
      document.removeEventListener("click", onClick, true);
    };
  }, [routeKey]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/55 backdrop-blur-sm">
      <div className="rounded-3xl border bg-card/90 px-6 py-4 shadow-xl">
        <Loader title="Loading…" subtitle="" size="sm" />
      </div>
    </div>
  );
}
