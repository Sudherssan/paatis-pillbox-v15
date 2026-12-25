
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  BellRing,
  BellOff,
  Search,
  Check,
  CheckCheck,
  Clock,
  AlertTriangle,
  AlertCircle,
  CalendarClock,
  Pill,
  UserRound,
  Trash2,
  X,
  Filter,
  Download,
  RefreshCw,
  Settings,
  ShieldCheck,
  Info,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  Volume2,
  Smartphone,
  CalendarDays,
  Activity,
  Plus,
  Sparkles,
} from "lucide-react";
import { readAppData, subscribeToStorageChanges } from "@/lib/storage";

/* ============================================================
   TYPES
============================================================ */

type NotificationType =
  | "missed"
  | "overdue"
  | "upcoming"
  | "taken"
  | "patient"
  | "system";

type NotificationPriority = "high" | "medium" | "low";

type NotificationFilter =
  | "all"
  | "unread"
  | "missed"
  | "upcoming"
  | "taken"
  | "system";

interface PillboxNotification {
  id: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  patientName: string;
  medicineName?: string;
  scheduledTime?: string;
  createdAt: string;
  read: boolean;
  actionLabel?: string;
  actionHref?: string;
}

/* ============================================================
   STORAGE
============================================================ */

const STORAGE_KEY = "paati-pillbox-notifications";

const INITIAL_NOTIFICATIONS: PillboxNotification[] = [
  {
    id: "notification-001",
    type: "missed",
    priority: "high",
    title: "Medicine dose missed",
    message:
      "The scheduled dose has not been confirmed. Please check with the patient before taking any action.",
    patientName: "Paati",
    medicineName: "Blood pressure tablet",
    scheduledTime: "08:00 AM",
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    read: false,
    actionLabel: "View medicines",
    actionHref: "/dashboard/medicines",
  },
  {
    id: "notification-002",
    type: "overdue",
    priority: "high",
    title: "Dose confirmation overdue",
    message:
      "A scheduled medicine dose is awaiting confirmation. Contact the patient if needed.",
    patientName: "Paati",
    medicineName: "Vitamin D",
    scheduledTime: "12:00 PM",
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    read: false,
    actionLabel: "Review schedule",
    actionHref: "/dashboard/medicines",
  },
  {
    id: "notification-003",
    type: "upcoming",
    priority: "medium",
    title: "Upcoming medicine reminder",
    message:
      "A medicine dose is scheduled soon. The patient can confirm it from their dashboard.",
    patientName: "Raman",
    medicineName: "Daily supplement",
    scheduledTime: "06:00 PM",
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    read: false,
    actionLabel: "View schedule",
    actionHref: "/dashboard/medicines",
  },
  {
    id: "notification-004",
    type: "taken",
    priority: "low",
    title: "Dose marked as taken",
    message:
      "The patient confirmed their scheduled dose. This is a demo notification.",
    patientName: "Lakshmi",
    medicineName: "Morning medicine",
    scheduledTime: "09:00 AM",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    read: true,
  },
  {
    id: "notification-005",
    type: "patient",
    priority: "low",
    title: "Patient profile updated",
    message:
      "A patient profile was recently updated in this demo workspace.",
    patientName: "Raman",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    read: true,
    actionLabel: "View patients",
    actionHref: "/dashboard/patients",
  },
  {
    id: "notification-006",
    type: "system",
    priority: "low",
    title: "Welcome to Paati's Pillbox",
    message:
      "Notifications help caregivers stay informed about medicine schedules and patient activity.",
    patientName: "All patients",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    read: true,
  },
];

const FILTERS: { value: NotificationFilter; label: string }[] = [
  { value: "all", label: "All notifications" },
  { value: "unread", label: "Unread" },
  { value: "missed", label: "Missed doses" },
  { value: "upcoming", label: "Upcoming" },
  { value: "taken", label: "Taken doses" },
  { value: "system", label: "System" },
];

/* ============================================================
   HELPERS
============================================================ */

function safeDate(value: string): Date {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

function formatTime(value: string): string {
  return safeDate(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}


function formatDate(value: string): string {
  const date = safeDate(value);

  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function dateGroup(value: string): string {
  return formatDate(value);
}

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case "missed":
      return AlertCircle;
    case "overdue":
      return AlertTriangle;
    case "upcoming":
      return CalendarClock;
    case "taken":
      return CheckCircle2;
    case "patient":
      return UserRound;
    default:
      return Info;
  }
}

function getNotificationTone(type: NotificationType) {
  switch (type) {
    case "missed":
    case "overdue":
      return {
        icon: "bg-rose-50 text-rose-700",
        border: "border-l-rose-500",
        label: "text-rose-700 bg-rose-50",
      };
    case "upcoming":
      return {
        icon: "bg-amber-50 text-amber-700",
        border: "border-l-amber-400",
        label: "text-amber-700 bg-amber-50",
      };
    case "taken":
      return {
        icon: "bg-emerald-50 text-emerald-700",
        border: "border-l-emerald-500",
        label: "text-emerald-700 bg-emerald-50",
      };
    case "patient":
      return {
        icon: "bg-sky-50 text-sky-700",
        border: "border-l-sky-500",
        label: "text-sky-700 bg-sky-50",
      };
    default:
      return {
        icon: "bg-slate-100 text-slate-700",
        border: "border-l-slate-300",
        label: "text-slate-700 bg-slate-100",
      };
  }
}

function getTypeLabel(type: NotificationType) {
  const labels: Record<NotificationType, string> = {
    missed: "Missed dose",
    overdue: "Overdue",
    upcoming: "Upcoming",
    taken: "Dose taken",
    patient: "Patient update",
    system: "System",
  };

  return labels[type];
}

function getPriorityLabel(priority: NotificationPriority) {
  const labels: Record<NotificationPriority, string> = {
    high: "High priority",
    medium: "Medium priority",
    low: "Low priority",
  };

  return labels[priority];
}

/* ============================================================
   SMALL COMPONENTS
============================================================ */

function PriorityBadge({
  priority,
}: {
  priority: NotificationPriority;
}) {
  const styles: Record<NotificationPriority, string> = {
    high: "bg-rose-50 text-rose-700",
    medium: "bg-amber-50 text-amber-700",
    low: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[priority]}`}
    >
      {getPriorityLabel(priority)}
    </span>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  detail: string;
  icon: React.ElementType;
  tone: "rose" | "amber" | "green" | "blue";
}) {
  const styles = {
    rose: "bg-rose-50 text-rose-700",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-emerald-50 text-emerald-700",
    blue: "bg-sky-50 text-sky-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${styles[tone]}`}>
          <Icon size={19} />
        </span>
      </div>
      <p className="mt-3 text-3xl font-black text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

function NotificationCard({
  notification,
  onRead,
  onDelete,
}: {
  notification: PillboxNotification;
  onRead: () => void;
  onDelete: () => void;
}) {
  const Icon = getNotificationIcon(notification.type);
  const tone = getNotificationTone(notification.type);

  return (
    <article
      className={`group relative rounded-2xl border border-slate-200 border-l-4 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5 ${tone.border} ${
        !notification.read ? "bg-emerald-50/20" : ""
      }`}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone.icon}`}>
          <Icon size={20} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  {notification.title}
                </h3>
                {!notification.read && (
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                )}
              </div>

              <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {notification.message}
              </p>
            </div>

            <span className="shrink-0 text-[11px] text-slate-400">
              {formatTime(notification.createdAt)}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${tone.label}`}>
              {getTypeLabel(notification.type)}
            </span>

            <PriorityBadge priority={notification.priority} />

            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <UserRound size={12} />
              {notification.patientName}
            </span>

            {notification.scheduledTime && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Clock size={12} />
                {notification.scheduledTime}
              </span>
            )}
          </div>

          {notification.medicineName && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Pill size={13} className="text-emerald-700" />
              {notification.medicineName}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {notification.actionHref && notification.actionLabel && (
              <Link
                href={notification.actionHref}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
              >
                {notification.actionLabel}
                <ChevronRight size={13} />
              </Link>
            )}

            {!notification.read && (
              <button
                type="button"
                onClick={onRead}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-[11px] font-bold text-slate-500 hover:bg-slate-100 hover:text-emerald-700"
              >
                <Check size={13} />
                Mark as read
              </button>
            )}

            <button
              type="button"
              onClick={onDelete}
              aria-label="Delete notification"
              className="ml-auto rounded-lg p-2 text-slate-300 transition hover:bg-rose-50 hover:text-rose-600 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   MAIN PAGE
============================================================ */

export default function NotificationsPage() {
  const [notifications, setNotifications] =
    useState<PillboxNotification[]>(INITIAL_NOTIFICATIONS);

  const [ready, setReady] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [priority, setPriority] = useState<"all" | NotificationPriority>(
    "all"
  );
  const [patient, setPatient] = useState("all");
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState("");
  const [browserPermission, setBrowserPermission] =
    useState<NotificationPermission | "unsupported">("unsupported");

  /* ------------------------------------------------------------
     INITIALISE
  ------------------------------------------------------------ */

  useEffect(() => {
    const mergeSharedNotifications = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const localItems = stored ? JSON.parse(stored) as PillboxNotification[] : INITIAL_NOTIFICATIONS;
        const shared = readAppData();
        const sharedItems: PillboxNotification[] = shared.notifications.map((item) => {
          const patientName = shared.patients.find((patient) => patient.id === item.patient_id)?.name || "Family";
          const medicineName = shared.medicines.find((medicine) => medicine.id === item.medicine_id)?.name;
          const type: NotificationType =
            item.type === "dose_taken" ? "taken" :
            item.type === "dose_missed" ? "missed" :
            item.type === "dose_reminder" ? "upcoming" : "system";
          return {
            id: item.id, type,
            priority: item.priority === "urgent" || item.priority === "high" ? "high" : item.priority === "low" ? "low" : "medium",
            title: item.title, message: item.message, patientName, medicineName,
            createdAt: item.created_at, read: item.is_read,
            actionLabel: "View dashboard", actionHref: item.patient_id ? "/dashboard" : "/notifications",
          };
        });
        const byId = new Map<string, PillboxNotification>();
        [...sharedItems, ...localItems].forEach((item) => byId.set(item.id, item));
        setNotifications([...byId.values()].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      } catch (error) {
        console.error("Unable to load notifications:", error);
      } finally {
        setReady(true);
      }
    };
    mergeSharedNotifications();
    const unsubscribe = subscribeToStorageChanges(mergeSharedNotifications);
    if ("Notification" in window) setBrowserPermission(Notification.permission);
    return unsubscribe;
  }, []);

  /* ------------------------------------------------------------
     PERSISTENCE
  ------------------------------------------------------------ */

  const persist = useCallback((next: PillboxNotification[]) => {
    setNotifications(next);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.error("Unable to save notifications:", error);
      setToast("Unable to save notification changes.");
    }
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /* ------------------------------------------------------------
     COUNTS
  ------------------------------------------------------------ */

  const counts = useMemo(() => {
    return {
      total: notifications.length,
      unread: notifications.filter((n) => !n.read).length,
      missed: notifications.filter(
        (n) => n.type === "missed" || n.type === "overdue"
      ).length,
      upcoming: notifications.filter((n) => n.type === "upcoming").length,
      taken: notifications.filter((n) => n.type === "taken").length,
    };
  }, [notifications]);

  const patients = useMemo(() => {
    return Array.from(
      new Set(notifications.map((n) => n.patientName))
    ).sort();
  }, [notifications]);

  /* ------------------------------------------------------------
     FILTERS
  ------------------------------------------------------------ */

  const filteredNotifications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return notifications
      .filter((item) => {
        const matchesSearch =
          !query ||
          [
            item.title,
            item.message,
            item.patientName,
            item.medicineName ?? "",
            getTypeLabel(item.type),
          ]
            .join(" ")
            .toLowerCase()
            .includes(query);

        const matchesFilter = (() => {
          switch (filter) {
            case "unread":
              return !item.read;
            case "missed":
              return item.type === "missed" || item.type === "overdue";
            case "upcoming":
              return item.type === "upcoming";
            case "taken":
              return item.type === "taken";
            case "system":
              return item.type === "system" || item.type === "patient";
            default:
              return true;
          }
        })();

        const matchesPriority =
          priority === "all" || item.priority === priority;

        const matchesPatient =
          patient === "all" || item.patientName === patient;

        return (
          matchesSearch &&
          matchesFilter &&
          matchesPriority &&
          matchesPatient
        );
      })
      .sort(
        (a, b) =>
          safeDate(b.createdAt).getTime() -
          safeDate(a.createdAt).getTime()
      );
  }, [notifications, search, filter, priority, patient]);

  /* ------------------------------------------------------------
     GROUP BY DATE
  ------------------------------------------------------------ */

  const groupedNotifications = useMemo(() => {
    const groups: Record<string, PillboxNotification[]> = {};

    filteredNotifications.forEach((item) => {
      const key = dateGroup(item.createdAt);

      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });

    return groups;
  }, [filteredNotifications]);

  /* ------------------------------------------------------------
     ACTIONS
  ------------------------------------------------------------ */

  function markAsRead(id: string) {
    const next = notifications.map((item) =>
      item.id === id ? { ...item, read: true } : item
    );

    persist(next);
    setToast("Notification marked as read.");
  }

  function markAllAsRead() {
    if (!counts.unread) {
      setToast("You're all caught up.");
      return;
    }

    persist(notifications.map((item) => ({ ...item, read: true })));
    setToast("All notifications marked as read.");
  }

  function deleteNotification(id: string) {
    persist(notifications.filter((item) => item.id !== id));
    setToast("Notification deleted.");
  }

  function clearRead() {
    const readCount = notifications.filter((item) => item.read).length;

    if (!readCount) {
      setToast("There are no read notifications to clear.");
      return;
    }

    if (!window.confirm(`Delete ${readCount} read notifications?`)) return;

    persist(notifications.filter((item) => !item.read));
    setToast("Read notifications cleared.");
  }

  function clearAll() {
    if (!notifications.length) return;

    if (!window.confirm("Delete all notifications from this demo browser?")) {
      return;
    }

    persist([]);
    setToast("All notifications cleared.");
  }

  function resetDemo() {
    if (!window.confirm("Restore the original demo notifications?")) return;

    persist(INITIAL_NOTIFICATIONS);
    setSearch("");
    setFilter("all");
    setPriority("all");
    setPatient("all");
    setToast("Demo notifications restored.");
  }

  /* ------------------------------------------------------------
     CREATE DEMO NOTIFICATION
  ------------------------------------------------------------ */

  function createDemoNotification() {
    const now = new Date();

    const newNotification: PillboxNotification = {
      id: `notification-${Date.now()}`,
      type: "upcoming",
      priority: "medium",
      title: "New demo reminder",
      message:
        "This is a sample reminder created to demonstrate the notification system.",
      patientName: "Paati",
      medicineName: "Demo medicine",
      scheduledTime: now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      createdAt: now.toISOString(),
      read: false,
      actionLabel: "View medicines",
      actionHref: "/dashboard/medicines",
    };

    persist([newNotification, ...notifications]);
    setToast("Demo reminder created.");
  }

  /* ------------------------------------------------------------
     BROWSER NOTIFICATION PERMISSION
  ------------------------------------------------------------ */

  async function requestBrowserPermission() {
    if (!("Notification" in window)) {
      setBrowserPermission("unsupported");
      setToast("This browser does not support notifications.");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setBrowserPermission(permission);

      if (permission === "granted") {
        if ("serviceWorker" in navigator) {
          const registration = await navigator.serviceWorker.ready;
          await registration.showNotification("Paati's Pillbox alerts enabled", {
            body: "This device can now alert you when a dose needs review.",
            icon: "/icons/icon-192.png",
            tag: "paati-notification-permission-test",
          });
        }
        setToast("Browser alerts enabled on this device.");
      } else if (permission === "denied") {
        setToast("Browser notifications were blocked.");
      } else {
        setToast("Notification permission was not granted.");
      }
    } catch (error) {
      console.error("Notification permission error:", error);
      setToast("Could not request notification permission.");
    }
  }

  /* ------------------------------------------------------------
     CSV EXPORT
  ------------------------------------------------------------ */

  function exportCsv() {
    const header = [
      "Title",
      "Type",
      "Priority",
      "Patient",
      "Medicine",
      "Scheduled time",
      "Created at",
      "Read",
      "Message",
    ];

    const rows = filteredNotifications.map((item) => [
      item.title,
      item.type,
      item.priority,
      item.patientName,
      item.medicineName ?? "",
      item.scheduledTime ?? "",
      item.createdAt,
      item.read ? "Yes" : "No",
      item.message,
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `paatis-pillbox-notifications-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    setToast("Notifications exported.");
  }

  /* ============================================================
     RENDER
  ============================================================ */

  return (
    <main className="min-h-screen bg-[#f6f9f7] text-slate-800">
      <div className="mx-auto max-w-[1450px] px-4 py-5 sm:px-6 lg:px-8">

        {/* HEADER */}
        <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/dashboard"
              className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-700"
            >
              <ArrowLeft size={15} />
              Back to dashboard
            </Link>

            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <BellRing size={23} />
              </span>

              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Notifications
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Stay updated on medicine schedules and family care activity.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowSettings((value) => !value)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <Settings size={15} />
              Notification settings
            </button>

            <button
              type="button"
              onClick={markAllAsRead}
              disabled={!counts.unread}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck size={15} />
              Mark all as read
            </button>
          </div>
        </header>

        {/* SUMMARY */}
        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total notifications"
            value={counts.total}
            detail="Stored in this demo browser"
            icon={Bell}
            tone="blue"
          />
          <StatCard
            label="Unread"
            value={counts.unread}
            detail="Notifications to review"
            icon={BellRing}
            tone="amber"
          />
          <StatCard
            label="Missed / overdue"
            value={counts.missed}
            detail="Check with the patient"
            icon={AlertTriangle}
            tone="rose"
          />
          <StatCard
            label="Upcoming"
            value={counts.upcoming}
            detail="Scheduled reminders"
            icon={CalendarClock}
            tone="green"
          />
        </section>

        {/* URGENT NOTICE */}
        {counts.missed > 0 && (
          <section className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-rose-700">
                <AlertTriangle size={20} />
              </span>

              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-black text-rose-900">
                  {counts.missed} missed or overdue alert
                  {counts.missed === 1 ? "" : "s"} need review
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-rose-800">
                  Check the patient's status before assuming a dose was missed.
                  Contact them or their caregiver when appropriate.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setFilter("missed")}
                className="shrink-0 rounded-lg bg-white px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                Review
              </button>
            </div>
          </section>
        )}

        {/* SETTINGS PANEL */}
        {showSettings && (
          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  Browser notification settings
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Manage permission for this browser.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowSettings(false)}
                aria-label="Close settings"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex flex-col gap-4 rounded-xl bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-700">
                  <Smartphone size={19} />
                </span>

                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Browser notifications
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Permission:{" "}
                    <strong className="capitalize">
                      {browserPermission}
                    </strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={requestBrowserPermission}
                disabled={browserPermission === "granted"}
                className="rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {browserPermission === "granted"
                  ? "Permission enabled"
                  : "Enable browser notifications"}
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              While this app is open, it creates today's dose records and checks for doses that pass the 30-minute grace period. If permission is granted, this device receives a private alert that does not expose medicine or patient names on the lock screen. Alerts cannot run reliably after every device closes the app; that requires a hosted scheduler and push service.
            </p>
          </section>
        )}

        {/* FILTER BAR */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-md">
                <Search
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search notifications..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  value={priority}
                  onChange={(event) =>
                    setPriority(
                      event.target.value as
                        | "all"
                        | NotificationPriority
                    )
                  }
                  className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 outline-none focus:border-emerald-400"
                  aria-label="Filter by priority"
                >
                  <option value="all">All priorities</option>
                  <option value="high">High priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="low">Low priority</option>
                </select>

                <select
                  value={patient}
                  onChange={(event) => setPatient(event.target.value)}
                  className="h-11 max-w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 outline-none focus:border-emerald-400"
                  aria-label="Filter by patient"
                >
                  <option value="all">All patients</option>
                  {patients.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {FILTERS.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  onClick={() => setFilter(item.value)}
                  className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    filter === item.value
                      ? "bg-emerald-700 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
                  }`}
                >
                  {item.label}
                  {item.value === "unread" && counts.unread > 0 && (
                    <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5">
                      {counts.unread}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* LIST TOOLBAR */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Your activity
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredNotifications.length} of {notifications.length} notifications
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <Download size={14} />
              Export
            </button>

            <button
              type="button"
              onClick={clearRead}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 size={14} />
              Clear read
            </button>
          </div>
        </div>

        {/* NOTIFICATION GROUPS */}
        {!ready ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading notifications...
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <BellOff size={25} />
            </span>

            <h3 className="mt-4 text-lg font-black text-slate-900">
              No notifications found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              There are no notifications matching your current filters.
              Try changing your search or filter.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("all");
                setPriority("all");
                setPatient("all");
              }}
              className="mt-5 rounded-xl bg-emerald-700 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-800"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-7">
            {Object.entries(groupedNotifications).map(([group, items]) => (
              <section key={group}>
                <div className="mb-3 flex items-center gap-2">
                  <CalendarDays size={15} className="text-slate-400" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                    {group}
                  </h3>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {items.map((item) => (
                    <NotificationCard
                      key={item.id}
                      notification={item}
                      onRead={() => markAsRead(item.id)}
                      onDelete={() => deleteNotification(item.id)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* BOTTOM ACTIONS */}
        <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles size={17} className="text-emerald-700" />
                <h2 className="text-sm font-black text-slate-900">
                  Notification tools
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Test the notification interface with sample activity.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={createDemoNotification}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-800"
              >
                <Plus size={15} />
                Create demo alert
              </button>

              <button
                type="button"
                onClick={resetDemo}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw size={14} />
                Reset demo
              </button>

              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-xs font-bold text-rose-700 hover:bg-rose-50"
              >
                <Trash2 size={14} />
                Clear all
              </button>
            </div>
          </div>
        </section>

        {/* SAFETY / DEMO NOTICE */}
        <section className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck size={19} className="mt-0.5 shrink-0 text-blue-700" />
            <div>
              <h3 className="text-xs font-black text-blue-900">
                About these notifications
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-blue-800">
                The notifications displayed here are sample demo records
                stored in this browser. They are not generated from live
                patient dose records. A production version must connect this
                page to the backend dose log system and use a server-side
                scheduler for overdue alerts. A notification is not proof
                that a patient has or has not taken a medicine.
              </p>
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-8 flex flex-col gap-2 border-t border-slate-200 py-5 text-center text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p>Paati's Pillbox · Family medication care</p>
          <p>Demo notification centre</p>
        </footer>
      </div>

      {/* TOAST */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[100] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xl"
        >
          <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast("")}
            aria-label="Dismiss message"
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </main>
  );
}
