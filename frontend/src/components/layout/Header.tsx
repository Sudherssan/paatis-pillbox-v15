
"use client";

/* ============================================================
   PAATI'S PILLBOX
   FILE 10: APPLICATION HEADER

   Location: src/components/layout/Header.tsx

   Features:
   - Dynamic route-aware heading
   - Role-specific greetings
   - Patient context
   - Notification menu
   - Language selector
   - Accessibility shortcuts
   - Profile dropdown
   - Search interface
   - Responsive mobile layout
   - Logout integration

   ============================================================ */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  Activity,
  Bell,
  Check,
  CheckCheck,
  ChevronDown,
  Clock3,
  Eye,
  Globe2,
  Heart,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  User,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

import { useAppContext } from "@/context/AppContext";

import type {
  AppNotification,
  Language,
  UserRole,
} from "@/types";

// ============================================================
// PROPS
// ============================================================

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showSearch?: boolean;
  showNotifications?: boolean;
  showLanguageSelector?: boolean;
  showAccessibility?: boolean;
  onMenuClick?: () => void;
  onSearch?: (query: string) => void;
  className?: string;
}

// ============================================================
// PAGE CONFIGURATION
// ============================================================

interface PageInformation {
  title: string;
  subtitle: string;
  tamilTitle: string;
  tamilSubtitle: string;
}

const PAGE_INFORMATION: Record<string, PageInformation> = {
  "/dashboard": {
    title: "Caregiver Dashboard",
    subtitle: "Here's an overview of your family's medication care.",
    tamilTitle: "பராமரிப்பாளர் முகப்பு",
    tamilSubtitle: "உங்கள் குடும்பத்தின் மருந்து பராமரிப்பு விவரங்கள்.",
  },

  "/dashboard/patients": {
    title: "Patient Management",
    subtitle: "Manage the people connected to your care account.",
    tamilTitle: "நோயாளிகள் மேலாண்மை",
    tamilSubtitle: "உங்கள் பராமரிப்பு கணக்குடன் இணைக்கப்பட்டவர்களை நிர்வகிக்கவும்.",
  },

  "/analytics": {
    title: "Adherence Analytics",
    subtitle: "Understand medication adherence and weekly progress.",
    tamilTitle: "மருந்து புள்ளிவிவரங்கள்",
    tamilSubtitle: "மருந்து எடுத்துக்கொள்ளும் முன்னேற்றத்தைப் பாருங்கள்.",
  },

  "/prescriptions": {
    title: "Prescription Manager",
    subtitle: "Upload, review and manage prescription records.",
    tamilTitle: "மருந்துச் சீட்டு மேலாண்மை",
    tamilSubtitle: "மருந்துச் சீட்டுகளைப் பதிவேற்றி சரிபார்க்கவும்.",
  },

  "/patient": {
    title: "My Medicine Dashboard",
    subtitle: "Your medicines, your schedule, your health.",
    tamilTitle: "எனது மருந்து முகப்பு",
    tamilSubtitle: "உங்கள் மருந்துகள், உங்கள் அட்டவணை, உங்கள் உடல்நலம்.",
  },

  "/settings": {
    title: "Settings",
    subtitle: "Personalise your Paati's Pillbox experience.",
    tamilTitle: "அமைப்புகள்",
    tamilSubtitle: "உங்கள் பயன்பாட்டு விருப்பங்களை மாற்றவும்.",
  },

  "/notifications": {
    title: "Notifications",
    subtitle: "Stay informed about your medication care.",
    tamilTitle: "அறிவிப்புகள்",
    tamilSubtitle: "மருந்து பராமரிப்பு குறித்த தகவல்களைப் பாருங்கள்.",
  },

  "/help": {
    title: "Help & Support",
    subtitle: "We're here to make medication care easier.",
    tamilTitle: "உதவி மற்றும் ஆதரவு",
    tamilSubtitle: "மருந்து பராமரிப்பை எளிதாக்க நாங்கள் உதவுகிறோம்.",
  },
};

// ============================================================
// HELPERS
// ============================================================

function getPageInformation(pathname: string): PageInformation {
  if (PAGE_INFORMATION[pathname]) {
    return PAGE_INFORMATION[pathname];
  }

  const matchingRoute = Object.keys(PAGE_INFORMATION)
    .sort((a, b) => b.length - a.length)
    .find((route) => pathname.startsWith(`${route}/`));

  if (matchingRoute) {
    return PAGE_INFORMATION[matchingRoute];
  }

  return {
    title: "Paati's Pillbox",
    subtitle: "Care beyond distance. One dose at a time.",
    tamilTitle: "பாட்டியின் மருந்துப் பெட்டி",
    tamilSubtitle: "தூரத்தையும் தாண்டிய அக்கறை.",
  };
}

function formatHeaderDate(date: Date, language: Language): string {
  return new Intl.DateTimeFormat(
    language === "ta" ? "ta-IN" : "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  ).format(date);
}

function formatRelativeTime(
  timestamp: string,
  language: Language
): string {
  const date = new Date(timestamp);
  const now = Date.now();

  const difference = Math.max(
    0,
    Math.floor((now - date.getTime()) / 1000)
  );

  if (Number.isNaN(date.getTime())) return "";

  if (difference < 60) {
    return language === "ta" ? "இப்போது" : "Just now";
  }

  const minutes = Math.floor(difference / 60);

  if (minutes < 60) {
    return language === "ta"
      ? `${minutes} நிமிடங்களுக்கு முன்`
      : `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return language === "ta"
      ? `${hours} மணி நேரத்திற்கு முன்`
      : `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  return language === "ta"
    ? `${days} நாட்களுக்கு முன்`
    : `${days}d ago`;
}

function getNotificationHref(
  notification: AppNotification,
  role: UserRole
): string {
  if (notification.type === "dose_missed") {
    return role === "patient" ? "/patient" : "/dashboard";
  }

  if (notification.type === "prescription_uploaded") {
    return "/prescriptions";
  }

  return role === "patient" ? "/patient" : "/dashboard";
}

// ============================================================
// HEADER COMPONENT
// ============================================================

export default function Header({
  title,
  subtitle,
  showSearch = false,
  showNotifications = true,
  showLanguageSelector = true,
  showAccessibility = true,
  onMenuClick,
  onSearch,
  className = "",
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();

  const {
    user,
    session,
    selectedPatient,
    notifications,
    preferences,
    updatePreferences,
    setLanguage,
    markNotificationRead,
    markAllNotificationsRead,
    logout,
  } = useAppContext();

  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [searchQuery, setSearchQuery] = useState("");
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const languageRef = useRef<HTMLDivElement>(null);
  const accessibilityRef = useRef<HTMLDivElement>(null);

  // ----------------------------------------------------------
  // USER DETAILS
  // ----------------------------------------------------------

  const role: UserRole =
    user?.role ?? session?.role ?? "caregiver";

  const language = preferences.language;

  const userName =
    user?.name ?? session?.name ?? "Guest User";

  const userEmail =
    user?.email ?? session?.email ?? "";

  const userInitials = useMemo(() => {
    return userName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U";
  }, [userName]);

  // ----------------------------------------------------------
  // PAGE INFORMATION
  // ----------------------------------------------------------

  const pageInformation = getPageInformation(pathname);

  const pageTitle =
    title ??
    (language === "ta"
      ? pageInformation.tamilTitle
      : pageInformation.title);

  const pageSubtitle =
    subtitle ??
    (language === "ta"
      ? pageInformation.tamilSubtitle
      : pageInformation.subtitle);

  // ----------------------------------------------------------
  // NOTIFICATIONS
  // ----------------------------------------------------------

  const unreadNotifications = useMemo(
    () =>
      notifications
        .filter((notification) => !notification.is_read)
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
        ),
    [notifications]
  );

  const recentNotifications = useMemo(
    () => notifications.slice(0, 6),
    [notifications]
  );

  const unreadCount = unreadNotifications.length;

  // ----------------------------------------------------------
  // CURRENT DATE
  // ----------------------------------------------------------

  useEffect(() => {
    setCurrentDate(new Date());

    const interval = window.setInterval(() => {
      setCurrentDate(new Date());
    }, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  // ----------------------------------------------------------
  // OUTSIDE CLICK
  // ----------------------------------------------------------

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setNotificationOpen(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setProfileOpen(false);
      }

      if (
        languageRef.current &&
        !languageRef.current.contains(target)
      ) {
        setLanguageOpen(false);
      }

      if (
        accessibilityRef.current &&
        !accessibilityRef.current.contains(target)
      ) {
        setAccessibilityOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // ----------------------------------------------------------
  // ESCAPE KEY
  // ----------------------------------------------------------

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      setNotificationOpen(false);
      setProfileOpen(false);
      setLanguageOpen(false);
      setAccessibilityOpen(false);
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // ----------------------------------------------------------
  // SEARCH
  // ----------------------------------------------------------

  const handleSearchSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const query = searchQuery.trim();

      if (!query) return;

      if (onSearch) {
        onSearch(query);
      } else {
        router.push(
          `/dashboard?search=${encodeURIComponent(query)}`
        );
      }
    },
    [searchQuery, onSearch, router]
  );

  // ----------------------------------------------------------
  // LANGUAGE
  // ----------------------------------------------------------

  const handleLanguageChange = (nextLanguage: Language) => {
    setLanguage(nextLanguage);
    setLanguageOpen(false);
  };

  // ----------------------------------------------------------
  // ACCESSIBILITY
  // ----------------------------------------------------------

  const toggleLargeText = () => {
    updatePreferences({
      accessibility: {
        ...preferences.accessibility,
        large_text: !preferences.accessibility.large_text,
      },
    });
  };

  const toggleHighContrast = () => {
    updatePreferences({
      accessibility: {
        ...preferences.accessibility,
        high_contrast: !preferences.accessibility.high_contrast,
      },
    });
  };

  const toggleReadAloud = () => {
    updatePreferences({
      accessibility: {
        ...preferences.accessibility,
        read_aloud: !preferences.accessibility.read_aloud,
      },
    });
  };

  // ----------------------------------------------------------
  // THEME
  // ----------------------------------------------------------

  const toggleTheme = () => {
    updatePreferences({
      theme: preferences.theme === "light" ? "dark" : "light",
    });
  };

  // ----------------------------------------------------------
  // NOTIFICATION ACTIONS
  // ----------------------------------------------------------

  const handleNotificationClick = (
    notification: AppNotification
  ) => {
    if (!notification.is_read) {
      markNotificationRead(notification.id);
    }

    setNotificationOpen(false);

    router.push(getNotificationHref(notification, role));
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead();
  };

  // ----------------------------------------------------------
  // LOGOUT
  // ----------------------------------------------------------

  const handleLogout = () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      logout();
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  // ----------------------------------------------------------
  // TEXT LABELS
  // ----------------------------------------------------------

  const labels = {
    greeting: language === "ta" ? "வணக்கம்" : "Hello",
    today: language === "ta" ? "இன்று" : "Today",
    notifications:
      language === "ta" ? "அறிவிப்புகள்" : "Notifications",
    markAllRead:
      language === "ta" ? "அனைத்தையும் படித்ததாகக் குறிக்கவும்" : "Mark all as read",
    noNotifications:
      language === "ta" ? "புதிய அறிவிப்புகள் இல்லை" : "You're all caught up",
    search:
      language === "ta" ? "தேடுங்கள்..." : "Search patients, medicines...",
    accessibility:
      language === "ta" ? "அணுகல்தன்மை" : "Accessibility",
    largeText:
      language === "ta" ? "பெரிய எழுத்துகள்" : "Large text",
    highContrast:
      language === "ta" ? "அதிக நிற வேறுபாடு" : "High contrast",
    readAloud:
      language === "ta" ? "சத்தமாகப் படிக்கவும்" : "Read aloud",
    profile:
      language === "ta" ? "எனது கணக்கு" : "My profile",
    settings:
      language === "ta" ? "அமைப்புகள்" : "Settings",
    signOut:
      language === "ta" ? "வெளியேறு" : "Sign out",
    connected:
      language === "ta" ? "இணைக்கப்பட்ட நோயாளி" : "Selected patient",
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <header
      className={[
        "relative z-30 flex min-h-[84px] w-full items-center",
        "justify-between gap-4 border-b border-slate-200",
        "bg-white px-4 py-3 sm:px-6 lg:px-8",
        className,
      ].join(" ")}
    >
      {/* ======================================================
          LEFT: MENU + PAGE TITLE
         ====================================================== */}

      <div className="flex min-w-0 items-center gap-3">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 lg:hidden"
          >
            <Menu size={21} />
          </button>
        )}

        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              {pageTitle}
            </h1>

            {role === "caregiver" && (
              <span className="hidden rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-800 sm:inline-flex">
                CAREGIVER
              </span>
            )}

            {role === "patient" && (
              <span className="hidden rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-800 sm:inline-flex">
                PATIENT
              </span>
            )}
          </div>

          <p className="hidden max-w-[440px] truncate text-xs text-slate-500 sm:block">
            {pageSubtitle}
          </p>

          {currentDate && (
            <p className="mt-1 flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
              <Clock3 size={11} />
              {formatHeaderDate(currentDate, language)}
            </p>
          )}
        </div>
      </div>

      {/* ======================================================
          RIGHT: ACTIONS
         ====================================================== */}

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">

        {/* DESKTOP SEARCH */}

        {showSearch && (
          <form
            onSubmit={handleSearchSubmit}
            className="mr-2 hidden w-[190px] lg:block xl:w-[240px]"
          >
            <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 transition focus-within:border-emerald-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-100">
              <Search
                size={16}
                className="shrink-0 text-slate-400"
              />

              <input
                type="search"
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
                placeholder={labels.search}
                aria-label="Search"
                className="min-w-0 flex-1 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </form>
        )}

        {/* SELECTED PATIENT */}

        {role === "caregiver" && selectedPatient && (
          <div className="hidden items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2 xl:flex">
            <Heart
              size={15}
              className="text-emerald-700"
            />

            <div className="max-w-[120px]">
              <p className="text-[9px] font-semibold uppercase tracking-wide text-emerald-700">
                {labels.connected}
              </p>

              <p className="truncate text-xs font-bold text-slate-800">
                {selectedPatient.name}
              </p>
            </div>
          </div>
        )}

        {/* LANGUAGE SELECTOR */}

        {showLanguageSelector && (
          <div className="relative" ref={languageRef}>
            <button
              type="button"
              onClick={() => {
                setLanguageOpen((value) => !value);
                setAccessibilityOpen(false);
                setNotificationOpen(false);
              }}
              aria-label="Change language"
              aria-expanded={languageOpen}
              className="flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-slate-600 transition hover:bg-slate-100"
            >
              <Globe2 size={17} />

              <span className="hidden text-xs font-bold sm:inline">
                {language === "ta" ? "தமிழ்" : "EN"}
              </span>

              <ChevronDown
                size={13}
                className="hidden sm:block"
              />
            </button>

            {languageOpen && (
              <div className="absolute right-0 top-12 z-50 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => handleLanguageChange("en")}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  English
                  {language === "en" && (
                    <Check size={15} className="text-emerald-700" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleLanguageChange("ta")}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  தமிழ்
                  {language === "ta" && (
                    <Check size={15} className="text-emerald-700" />
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* ACCESSIBILITY */}

        {showAccessibility && (
          <div className="relative" ref={accessibilityRef}>
            <button
              type="button"
              onClick={() => {
                setAccessibilityOpen((value) => !value);
                setLanguageOpen(false);
                setNotificationOpen(false);
              }}
              aria-label={labels.accessibility}
              aria-expanded={accessibilityOpen}
              title={labels.accessibility}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100"
            >
              <Eye size={18} />
            </button>

            {accessibilityOpen && (
              <div className="absolute right-0 top-12 z-50 w-[260px] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                <h3 className="mb-3 text-sm font-bold text-slate-900">
                  {labels.accessibility}
                </h3>

                <div className="space-y-3">
                  <label className="flex cursor-pointer items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-700">
                      {labels.largeText}
                    </span>

                    <input
                      type="checkbox"
                      checked={preferences.accessibility.large_text}
                      onChange={toggleLargeText}
                      className="h-4 w-4 accent-emerald-700"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-700">
                      {labels.highContrast}
                    </span>

                    <input
                      type="checkbox"
                      checked={preferences.accessibility.high_contrast}
                      onChange={toggleHighContrast}
                      className="h-4 w-4 accent-emerald-700"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-700">
                      {labels.readAloud}
                    </span>

                    <input
                      type="checkbox"
                      checked={preferences.accessibility.read_aloud}
                      onChange={toggleReadAloud}
                      className="h-4 w-4 accent-emerald-700"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        )}

        {/* THEME TOGGLE */}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title="Toggle theme"
          className="hidden h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100 sm:flex"
        >
          {preferences.theme === "light" ? (
            <Moon size={18} />
          ) : (
            <Sun size={18} />
          )}
        </button>

        {/* NOTIFICATIONS */}

        {showNotifications && (
          <div className="relative" ref={notificationRef}>
            <button
              type="button"
              onClick={() => {
                setNotificationOpen((value) => !value);
                setProfileOpen(false);
                setLanguageOpen(false);
                setAccessibilityOpen(false);
              }}
              aria-label={`${labels.notifications}, ${unreadCount} unread`}
              aria-expanded={notificationOpen}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100"
            >
              <Bell size={19} />

              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {notificationOpen && (
              <div className="absolute right-0 top-12 z-50 w-[min(92vw,360px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {labels.notifications}
                    </h3>

                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {unreadCount} unread
                    </p>
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="flex items-center gap-1 text-[10px] font-semibold text-emerald-700 hover:text-emerald-900"
                    >
                      <CheckCheck size={13} />
                      {labels.markAllRead}
                    </button>
                  )}
                </div>

                <div className="max-h-[360px] overflow-y-auto">
                  {recentNotifications.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                      <Bell
                        size={25}
                        className="mx-auto mb-3 text-slate-300"
                      />

                      <p className="text-sm font-semibold text-slate-700">
                        {labels.noNotifications}
                      </p>
                    </div>
                  ) : (
                    recentNotifications.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() =>
                          handleNotificationClick(notification)
                        }
                        className={[
                          "flex w-full gap-3 border-b border-slate-50 px-4 py-3 text-left transition hover:bg-slate-50",
                          !notification.is_read
                            ? "bg-emerald-50/40"
                            : "",
                        ].join(" ")}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                          {notification.type === "dose_missed" ? (
                            <Clock3 size={17} />
                          ) : notification.type === "dose_taken" ? (
                            <Check size={17} />
                          ) : (
                            <Activity size={17} />
                          )}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800">
                              {notification.title}
                            </span>

                            {!notification.is_read && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                            )}
                          </span>

                          <span className="mt-1 block text-[11px] leading-relaxed text-slate-500">
                            {notification.message}
                          </span>

                          <span className="mt-1.5 block text-[10px] text-slate-400">
                            {formatRelativeTime(
                              notification.created_at,
                              language
                            )}
                          </span>
                        </span>
                      </button>
                    ))
                  )}
                </div>

                <Link
                  href="/notifications"
                  onClick={() => setNotificationOpen(false)}
                  className="block border-t border-slate-100 px-4 py-3 text-center text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
                >
                  View all notifications
                </Link>
              </div>
            )}
          </div>
        )}

        {/* PROFILE */}

        <div className="relative ml-1" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((value) => !value);
              setNotificationOpen(false);
              setLanguageOpen(false);
              setAccessibilityOpen(false);
            }}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-extrabold text-emerald-800">
              {userInitials}
            </span>

            <span className="hidden max-w-[100px] text-left lg:block">
              <span className="block truncate text-xs font-bold text-slate-800">
                {userName}
              </span>

              <span className="block text-[10px] text-slate-500">
                {role === "patient" ? "Patient" : "Caregiver"}
              </span>
            </span>

            <ChevronDown
              size={14}
              className="hidden text-slate-400 lg:block"
            />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
              <div className="border-b border-slate-100 px-3 py-2">
                <p className="truncate text-sm font-bold text-slate-900">
                  {userName}
                </p>

                <p className="truncate text-xs text-slate-500">
                  {userEmail}
                </p>
              </div>

              <Link
                href="/settings"
                onClick={() => setProfileOpen(false)}
                className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Settings size={16} />
                {labels.settings}
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <LogOut size={16} />
                {loggingOut ? "Signing out..." : labels.signOut}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
