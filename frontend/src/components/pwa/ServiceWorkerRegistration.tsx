"use client";

import { useEffect } from "react";

/** Registers the privacy-first offline shell only on production HTTPS builds. */
export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    if (!window.isSecureContext) return;

    let cancelled = false;
    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        if (cancelled) return;
        // Check for a newer worker when the app is opened, without forcing a
        // reload that could interrupt a patient's current interaction.
        void registration.update().catch(() => undefined);
      } catch (error) {
        // PWA support is progressive enhancement; the web app must still work.
        console.warn("Paati's Pillbox offline support could not be enabled.", error);
      }
    };

    void register();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
