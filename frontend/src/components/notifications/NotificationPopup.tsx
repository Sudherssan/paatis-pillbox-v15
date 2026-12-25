"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCircle2, X } from "lucide-react";
import { readAppData, subscribeToStorageChanges } from "@/lib/storage";

type PopupItem = { id: string; title: string; message: string; created_at: string };

export default function NotificationPopup() {
  const [popup, setPopup] = useState<PopupItem | null>(null);

  useEffect(() => {
    const initial = readAppData();
    const seen = new Set(initial.notifications.map((item) => item.id));
    const sync = () => {
      const latest = readAppData().notifications
        .filter((item) => !seen.has(item.id))
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      if (!latest.length) return;
      latest.forEach((item) => seen.add(item.id));
      const item = latest[0];
      setPopup({ id: item.id, title: item.title, message: item.message, created_at: item.created_at });
      window.setTimeout(() => setPopup((current) => current?.id === item.id ? null : current), 6000);
    };
    const unsubscribe = subscribeToStorageChanges(sync);
    return unsubscribe;
  }, []);

  if (!popup) return null;
  return (
    <div className="fixed right-4 top-4 z-[10000] w-[calc(100vw-2rem)] max-w-[380px]" role="status" aria-live="polite">
      <div className="flex gap-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-2xl shadow-emerald-950/15">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800"><Bell size={19} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900"><CheckCircle2 size={15} className="text-emerald-700" />{popup.title}</div>
          <p className="mt-1 text-xs leading-5 text-slate-600">{popup.message}</p>
          <p className="mt-2 text-[10px] font-semibold text-emerald-700">Paati&apos;s Pillbox · Just now</p>
        </div>
        <button type="button" onClick={() => setPopup(null)} aria-label="Dismiss notification" className="h-8 w-8 shrink-0 rounded-lg text-slate-500 hover:bg-slate-100"><X size={17} /></button>
      </div>
    </div>
  );
}
