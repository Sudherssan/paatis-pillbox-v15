"use client";

import { useEffect } from "react";
import { readAppData } from "@/lib/storage";
import { runDoseAutomation } from "@/lib/services/schedule-engine";
import { useAppContext } from "@/context/AppContext";
import { backendApi, getBackendAccessToken } from "@/lib/backend-api";

const SENT_KEY = "paati-pillbox-browser-alerts-v1";

async function notifyForNewMissedDoses(): Promise<void> {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  if (!("serviceWorker" in navigator)) return;
  const data = readAppData();
  const recent = data.notifications.filter((item) => item.type === "dose_missed" && Date.now() - new Date(item.created_at).getTime() < 3 * 60_000);
  if (!recent.length) return;
  let sent: string[] = [];
  try { sent = JSON.parse(localStorage.getItem(SENT_KEY) || "[]") as string[]; } catch { sent = []; }
  const sentSet = new Set(sent);
  const unseen = recent.filter((item) => item.dose_id && !sentSet.has(item.dose_id));
  if (!unseen.length) return;
  const registration = await navigator.serviceWorker.ready;
  for (const item of unseen) {
    // Keep lock-screen text private: never expose patient or medicine names.
    await registration.showNotification("Medicine reminder needs attention", {
      body: "Open Paati's Pillbox to review a missed dose.",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: `missed-dose-${item.dose_id}`,
      data: { url: "/notifications" },
    });
    if (item.dose_id) sentSet.add(item.dose_id);
  }
  localStorage.setItem(SENT_KEY, JSON.stringify([...sentSet].slice(-200)));
}

/** Foreground-only schedule maintenance. A server scheduler is still required while every device is closed. */
export default function DoseAutomation() {
  const { selectedPatient, user } = useAppContext();

  useEffect(() => {
    let running = false;
    const run = async () => {
      if (running) return;
      running = true;
      try {
        if (getBackendAccessToken()) {
          // Only caregiver sessions create schedules; patient sessions only consume them.
          if (user?.role === "caregiver" && selectedPatient?.id) {
            const result = await backendApi.generateDoseSchedule(selectedPatient.id, 7);
            if (result.created > 0) {
              window.dispatchEvent(new Event("paati-auth-changed"));
            }
          }
        } else {
          runDoseAutomation();
        }
        await notifyForNewMissedDoses();
      } catch (error) {
        console.error("Dose schedule maintenance failed:", error);
      } finally {
        running = false;
      }
    };
    void run();
    const interval = window.setInterval(() => void run(), 6 * 60 * 60_000);
    const onVisibility = () => { if (document.visibilityState === "visible") void run(); };
    window.addEventListener("focus", onVisibility);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onVisibility);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [selectedPatient?.id, user?.role]);
  return null;
}
