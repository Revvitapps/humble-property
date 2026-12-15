"use client";
import { useEffect, useSyncExternalStore } from "react";
import { flushPending } from "@/lib/pipeline";

function subscribe(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

/**
 * Registers the service worker (production only), re-sends any request saved
 * while offline, and shows a banner while the browser is offline.
 */
export function Pwa() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);

  useEffect(() => {
    if (online) flushPending().catch(() => {});
  }, [online]);

  if (online) return null;
  return (
    <p className="offline-banner" role="status">
      You’re offline. Pages you’ve opened still work, and any request you send is saved and goes out when you reconnect.
    </p>
  );
}
