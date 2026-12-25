
"use client";

/* ============================================================
   PAATI'S PILLBOX
   FILE 9: SIDEBAR NAVIGATION

   Location: src/components/layout/Sidebar.tsx

   Features:
   - Caregiver and patient navigation
   - Responsive desktop sidebar
   - Mobile navigation drawer
   - Active route detection
   - Notification indicators
   - User profile section
   - Patient information
   - Language-aware navigation
   - Accessible controls
   - Logout integration with AppContext

   Compatible with:
   - Next.js App Router
   - TypeScript
   - Tailwind CSS
   - Lucide React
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
  ArrowLeft,
  BarChart3,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  Heart,
  HelpCircle,
  Home,
  Languages,
  LogOut,
  Menu,
  Pill,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

import { useAppContext } from "@/context/AppContext";

import type { Language, UserRole } from "@/types";

// ============================================================
// TYPES
// ============================================================

interface SidebarProps {
  /**
   * Whether the sidebar should start collapsed.
   * Applies to desktop layouts.
   */
  defaultCollapsed?: boolean;

  /**
   * Whether the sidebar can be collapsed.
   */
  collapsible?: boolean;

  /**
   * Optional callback when a navigation link is selected.
   */
  onNavigate?: () => void;

  /**
   * Optional class name for parent layout customization.
   */
  className?: string;
}

interface NavigationItem {
  label: string;
  tamilLabel: string;
  href: string;
  icon: typeof Home;
  badge?: number;
  description?: string;
}

interface NavigationSection {
  title: string;
  tamilTitle: string;
  items: NavigationItem[];
}

// ============================================================
// CONSTANTS
// ============================================================

const BRAND_NAME = "Paati's Pillbox";

/**
 * Sidebar preferences are stored locally on this device only.
 * This keeps the component independent from the authentication backend.
 */
const SIDEBAR_COLLAPSE_STORAGE_KEY = "paati-pillbox-sidebar-collapsed";
const SIDEBAR_TOGGLE_SHORTCUT = "b";

const ROLE_LABELS: Record<UserRole, string> = {
  caregiver: "Caregiver",
  patient: "Patient",
};

const ROLE_TAMIL_LABELS: Record<UserRole, string> = {
  caregiver: "பராமரிப்பாளர்",
  patient: "நோயாளி",
};

// ============================================================
// NAVIGATION CONFIGURATION
// ============================================================

const CAREGIVER_NAVIGATION: NavigationSection[] = [
  {
    title: "Overview",
    tamilTitle: "கண்ணோட்டம்",
    items: [
      {
        label: "Dashboard",
        tamilLabel: "முகப்பு",
        href: "/dashboard",
        icon: Home,
        description: "Your care overview",
      },
      {
        label: "Patients",
        tamilLabel: "நோயாளிகள்",
        href: "/dashboard/patients",
        icon: Users,
        description: "Manage connected patients",
      },
      {
        label: "Analytics",
        tamilLabel: "புள்ளிவிவரங்கள்",
        href: "/analytics",
        icon: BarChart3,
        description: "View adherence statistics",
      },
    ],
  },
  {
    title: "Medication",
    tamilTitle: "மருந்துகள்",
    items: [
      {
        label: "Medicines",
        tamilLabel: "மருந்துகள்",
        href: "/dashboard/medicines",
        icon: Pill,
        description: "Manage medicine schedules",
      },
      {
        label: "Prescriptions",
        tamilLabel: "மருந்துச் சீட்டுகள்",
        href: "/prescriptions",
        icon: FileText,
        description: "Review prescriptions",
      },
    ],
  },
];

const PATIENT_NAVIGATION: NavigationSection[] = [
  {
    title: "My Health",
    tamilTitle: "எனது உடல்நலம்",
    items: [
      {
        label: "My Dashboard",
        tamilLabel: "எனது முகப்பு",
        href: "/patient",
        icon: Home,
        description: "Today's medicine schedule",
      },
      {
        label: "My Medicines",
        tamilLabel: "எனது மருந்துகள்",
        href: "/patient#medicines",
        icon: Pill,
        description: "View your medicines",
      },
      {
        label: "My Schedule",
        tamilLabel: "எனது அட்டவணை",
        href: "/patient#schedule",
        icon: CalendarDays,
        description: "View medicine timings",
      },
    ],
  },
];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

function isNavigationItemActive(
  pathname: string,
  href: string
): boolean {
  // Ignore the hash when comparing App Router paths. Hash destinations
  // such as /patient#medicines still belong to the /patient page.
  const route = href.split("#")[0] || "/";

  if (pathname === route) {
    return true;
  }

  // Nested pages should keep their parent navigation item highlighted.
  return route !== "/" && pathname.startsWith(`${route}/`);
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) return "U";

  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function getRoleNavigation(role: UserRole): NavigationSection[] {
  return role === "patient"
    ? PATIENT_NAVIGATION
    : CAREGIVER_NAVIGATION;
}

// ============================================================
// NAVIGATION LINK
// ============================================================

interface SidebarLinkProps {
  item: NavigationItem;
  pathname: string;
  collapsed: boolean;
  language: Language;
  onNavigate?: () => void;
}

function SidebarLink({
  item,
  pathname,
  collapsed,
  language,
  onNavigate,
}: SidebarLinkProps) {
  const Icon = item.icon;

  const active = isNavigationItemActive(
    pathname,
    item.href
  );

  const label =
    language === "ta" ? item.tamilLabel : item.label;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      className={[
        "group relative flex min-h-[46px] items-center gap-3",
        "rounded-xl px-3 py-2.5",
        "text-sm font-medium",
        "transition-all duration-200",
        "focus-visible:outline-none focus-visible:ring-2",
        "focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
        active
          ? "bg-emerald-50 text-emerald-800 shadow-sm"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
        collapsed ? "justify-center px-2" : "",
      ].join(" ")}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-emerald-600"
        />
      )}

      <Icon
        size={20}
        strokeWidth={active ? 2.4 : 1.9}
        className={[
          "shrink-0 transition-colors",
          active
            ? "text-emerald-700"
            : "text-slate-500 group-hover:text-emerald-700",
        ].join(" ")}
      />

      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">
            {label}
          </span>

          {typeof item.badge === "number" && item.badge > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-100 px-1.5 text-[10px] font-bold text-red-700">
              {item.badge > 99 ? "99+" : item.badge}
            </span>
          )}

          {active && (
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600"
            />
          )}
        </>
      )}
    </Link>
  );
}

// ============================================================
// SIDEBAR COMPONENT
// ============================================================

export default function Sidebar({
  defaultCollapsed = false,
  collapsible = true,
  onNavigate,
  className = "",
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const {
    user,
    session,
    selectedPatient,
    notifications,
    preferences,
    logout,
  } = useAppContext();

  // ----------------------------------------------------------
  // LOCAL UI STATE
  // ----------------------------------------------------------

  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [collapsePreferenceLoaded, setCollapsePreferenceLoaded] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  // Restore the user's desktop sidebar preference after hydration.
  // localStorage access is intentionally kept inside an effect so SSR is safe.
  useEffect(() => {
    try {
      const savedPreference = window.localStorage.getItem(
        SIDEBAR_COLLAPSE_STORAGE_KEY
      );

      if (savedPreference === "true") setCollapsed(true);
      if (savedPreference === "false") setCollapsed(false);
    } catch {
      // The sidebar remains fully usable when browser storage is unavailable.
    } finally {
      setCollapsePreferenceLoaded(true);
    }
  }, []);

  // Persist collapse changes so the layout remains familiar on the next visit.
  useEffect(() => {
    if (!collapsePreferenceLoaded) return;

    try {
      window.localStorage.setItem(
        SIDEBAR_COLLAPSE_STORAGE_KEY,
        String(collapsed)
      );
    } catch {
      // Ignore storage restrictions (private browsing / disabled storage).
    }
  }, [collapsed, collapsePreferenceLoaded]);

  // Close the profile popover when the user clicks outside it.
  useEffect(() => {
    if (!profileOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Node &&
        profileMenuRef.current &&
        !profileMenuRef.current.contains(target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [profileOpen]);

  // Keyboard shortcut: Ctrl+B (Windows/Linux) or Cmd+B (macOS) toggles
  // the desktop sidebar. Inputs and text editors are deliberately ignored.
  useEffect(() => {
    if (!collapsible) return;

    const handleSidebarShortcut = (event: KeyboardEvent) => {
      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      if (
        !isTyping &&
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === SIDEBAR_TOGGLE_SHORTCUT
      ) {
        event.preventDefault();
        setCollapsed((value) => !value);
      }
    };

    window.addEventListener("keydown", handleSidebarShortcut);
    return () => window.removeEventListener("keydown", handleSidebarShortcut);
  }, [collapsible]);

  // ----------------------------------------------------------
  // USER INFORMATION
  // ----------------------------------------------------------

  const role: UserRole = user?.role ?? session?.role ?? "caregiver";

  const language: Language = preferences.language;

  const userName =
    user?.name ?? session?.name ?? "Guest User";

  const userEmail =
    user?.email ?? session?.email ?? "";

  const initials = getInitials(userName);

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (notification) => !notification.is_read
      ).length,
    [notifications]
  );

  // ----------------------------------------------------------
  // NAVIGATION
  // ----------------------------------------------------------

  const navigation = useMemo(
    () => getRoleNavigation(role),
    [role]
  );

  // ----------------------------------------------------------
  // MOBILE DRAWER
  // ----------------------------------------------------------

  const closeMobileDrawer = useCallback(() => {
    setMobileOpen(false);
    onNavigate?.();
  }, [onNavigate]);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // ----------------------------------------------------------
  // LOGOUT
  // ----------------------------------------------------------

  const handleLogout = useCallback(() => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      logout();
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }, [logout, router, loggingOut]);

  // ----------------------------------------------------------
  // LANGUAGE LABELS
  // ----------------------------------------------------------

  const labels = {
    collapse: language === "ta" ? "சுருக்குக" : "Collapse",
    expand: language === "ta" ? "விரிவாக்கு" : "Expand",
    notifications:
      language === "ta" ? "அறிவிப்புகள்" : "Notifications",
    settings:
      language === "ta" ? "அமைப்புகள்" : "Settings",
    help: language === "ta" ? "உதவி" : "Help",
    signOut:
      language === "ta" ? "வெளியேறு" : "Sign out",
    connectedPatient:
      language === "ta" ? "இணைக்கப்பட்டவர்" : "Connected patient",
    account:
      language === "ta" ? "கணக்கு" : "Account",
  };

  // ----------------------------------------------------------
  // NAVIGATION CONTENT
  // ----------------------------------------------------------

 const renderNavigation = (isMobile = false) => {
  const isCollapsed = isMobile ? false : collapsed;

  const accountItems = [
    {
      label: labels.notifications,
      href: "/notifications",
      icon: Bell,
      badge: unreadCount,
    },
    {
      label: labels.settings,
      href: "/settings",
      icon: Settings,
      badge: 0,
    },
    {
      label: labels.help,
      href: "/help",
      icon: HelpCircle,
      badge: 0,
    },
  ];

  return (
    <nav
      aria-label="Main navigation"
      className="flex-1 space-y-7 overflow-y-auto px-3 py-5"
    >
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {unreadCount > 0
          ? `${unreadCount} unread notifications`
          : "No unread notifications"}
      </span>
      {/* Main navigation sections */}
      {navigation.map((section) => (
        <section key={section.title}>
          {!isCollapsed && (
            <h2 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
              {language === "ta"
                ? section.tamilTitle
                : section.title}
            </h2>
          )}

          <div className="space-y-1">
            {section.items.map((item) => (
              <SidebarLink
                key={item.href}
                item={item}
                pathname={pathname}
                collapsed={isCollapsed}
                language={language}
                onNavigate={
                  isMobile
                    ? closeMobileDrawer
                    : onNavigate
                }
              />
            ))}
          </div>
        </section>
      ))}

      {/* Account navigation */}
      <section className="border-t border-slate-100 pt-5">
        {!isCollapsed && (
          <h2 className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            {labels.account}
          </h2>
        )}

        <div className="space-y-1">
          {accountItems.map((item) => {
            const Icon = item.icon;

            const active =
              pathname === item.href ||
              (item.href !== "/" &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(event) => {
                  // Keep the click from reaching a parent dashboard/menu handler.
                  // Do not preventDefault: Next.js Link must perform the route change.
                  event.stopPropagation();
                  setProfileOpen(false);

                  if (isMobile) {
                    setMobileOpen(false);
                  }
                }}
                title={isCollapsed ? item.label : undefined}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={[
                  "group relative flex min-h-[46px] items-center gap-3",
                  "rounded-xl px-3 py-2.5 text-sm font-medium",
                  "transition-all duration-200",
                  "focus-visible:outline-none focus-visible:ring-2",
                  "focus-visible:ring-emerald-500",
                  active
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                  isCollapsed ? "justify-center px-2" : "",
                ].join(" ")}
              >
                {active && (
                  <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-emerald-600" />
                )}

                <Icon
                  size={19}
                  className={[
                    "shrink-0",
                    active
                      ? "text-emerald-700"
                      : "text-slate-500 group-hover:text-emerald-700",
                  ].join(" ")}
                />

                {!isCollapsed && (
                  <span className="min-w-0 flex-1 truncate">
                    {item.label}
                  </span>
                )}

                {item.badge > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-100 px-1.5 text-[10px] font-bold text-red-700">
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </section>
    </nav>
  );
};
  // ----------------------------------------------------------
  // BRAND HEADER
  // ----------------------------------------------------------

  const renderBrand = (isMobile = false) => (
    <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-slate-100 px-5">
      <Link
        href={role === "patient" ? "/patient" : "/dashboard"}
        onClick={isMobile ? closeMobileDrawer : onNavigate}
        className="flex min-w-0 items-center gap-3"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-md shadow-emerald-900/10">
          <Pill size={22} strokeWidth={2.2} />
        </span>

        {(!collapsed || isMobile) && (
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-extrabold tracking-tight text-slate-900">
              Paati's <span className="text-emerald-700">Pillbox</span>
            </span>

            <span className="mt-0.5 block text-[10px] font-medium tracking-wide text-slate-400">
              CARE BEYOND DISTANCE
            </span>
          </span>
        )}
      </Link>

      {isMobile ? (
        <button
          type="button"
          onClick={closeMobileDrawer}
          aria-label="Close navigation"
          className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <X size={21} />
        </button>
      ) : (
        collapsible && (
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? labels.expand : labels.collapse}
            title={`${collapsed ? labels.expand : labels.collapse} (Ctrl+B)`}
            className="hidden rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:block"
          >
            {collapsed ? (
              <ChevronRight size={17} />
            ) : (
              <ChevronLeft size={17} />
            )}
          </button>
        )
      )}
    </div>
  );

  // ----------------------------------------------------------
  // PATIENT CONNECTION CARD
  // ----------------------------------------------------------

  const renderPatientConnection = (isMobile = false) => {
    if (role !== "caregiver" || !selectedPatient) {
      return null;
    }

    const isCollapsed = isMobile ? false : collapsed;

    if (isCollapsed) {
      return (
        <div
          className="mx-auto my-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-sm font-bold text-emerald-800"
          title={selectedPatient.name}
        >
          {getInitials(selectedPatient.name)}
        </div>
      );
    }

    return (
      <div className="mx-3 my-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3">
        <div className="mb-2 flex items-center gap-2">
          <Heart size={14} className="text-emerald-700" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
            {labels.connectedPatient}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-xs font-bold text-emerald-800 shadow-sm">
            {getInitials(selectedPatient.name)}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-800">
              {selectedPatient.name}
            </p>

            <p className="truncate text-xs text-slate-500">
              {selectedPatient.age} years old
              {selectedPatient.location
                ? ` · ${selectedPatient.location}`
                : ""}
            </p>
          </div>

          <span
            className="h-2 w-2 shrink-0 rounded-full bg-emerald-500"
            title="Selected patient"
          />
        </div>

        <Link
          href="/dashboard/patients"
          onClick={isMobile ? closeMobileDrawer : onNavigate}
          className="mt-3 flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
        >
          <span>
            {language === "ta"
              ? "நோயாளியைப் பார்க்க"
              : "View patient"}
          </span>
          <ChevronRight size={14} />
        </Link>
      </div>
    );
  };

  // ----------------------------------------------------------
  // PROFILE FOOTER
  // ----------------------------------------------------------

  const renderProfile = (isMobile = false) => {
    const isCollapsed = isMobile ? false : collapsed;

    if (isCollapsed) {
      return (
        <div className="border-t border-slate-100 p-3">
          <button
            type="button"
            onClick={handleLogout}
            title={labels.signOut}
            aria-label={labels.signOut}
            disabled={loggingOut}
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            <LogOut size={19} />
          </button>
        </div>
      );
    }

    return (
      <div
        ref={profileMenuRef}
        className="relative shrink-0 border-t border-slate-100 p-3"
      >
        <button
          type="button"
          onClick={() => setProfileOpen((value) => !value)}
          aria-expanded={profileOpen}
          className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-slate-50"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-800">
              {userName}
            </p>

            <p className="truncate text-[11px] text-slate-500">
              {ROLE_LABELS[role]}
            </p>
          </div>

          <ChevronDown
            size={16}
            className={[
              "shrink-0 text-slate-400 transition-transform",
              profileOpen ? "rotate-180" : "",
            ].join(" ")}
          />
        </button>

        {profileOpen && (
          <div className="absolute bottom-[76px] left-3 right-3 z-30 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
            <div className="border-b border-slate-100 px-3 py-2">
              <p className="truncate text-sm font-semibold text-slate-800">
                {userName}
              </p>

              <p className="truncate text-xs text-slate-500">
                {userEmail}
              </p>

              <p className="mt-1 text-[10px] font-medium text-emerald-700">
                {language === "ta"
                  ? ROLE_TAMIL_LABELS[role]
                  : ROLE_LABELS[role]}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 px-1 pt-2">
              <Link
                href="/settings"
                onClick={(event) => {
                  event.stopPropagation();
                  setProfileOpen(false);
                }}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-50 px-2 py-2 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
              >
                <Settings size={14} />
                {labels.settings}
              </Link>
              <Link
                href="/help"
                onClick={(event) => {
                  event.stopPropagation();
                  setProfileOpen(false);
                }}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-50 px-2 py-2 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800"
              >
                <HelpCircle size={14} />
                {labels.help}
              </Link>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              <LogOut size={17} />
              {loggingOut
                ? "Signing out..."
                : labels.signOut}
            </button>
          </div>
        )}

        <div className="mt-2 flex items-center justify-center gap-1.5 px-2 py-1 text-[10px] text-slate-400">
          <ShieldCheck size={12} />
          <span title="This build currently uses demo application data">
            Paati's Pillbox Demo
          </span>
        </div>
      </div>
    );
  };

  // ----------------------------------------------------------
  // SIDEBAR BEHAVIOUR NOTES
  // ----------------------------------------------------------
  // 1. Desktop width is controlled by `collapsed` and is persisted locally.
  // 2. Mobile navigation always renders expanded so labels remain readable.
  // 3. Route changes close the mobile drawer through the pathname effect.
  // 4. Account destinations use Next.js Link and stop parent click propagation.
  //    They do not prevent the default Link navigation.
  // 5. Escape closes the mobile drawer and any open profile popover.
  // 6. Clicking outside the profile popover dismisses it.
  // 7. Ctrl+B / Cmd+B toggles the desktop sidebar when not typing in a field.
  // 8. Notification counts are announced to assistive technology.
  // 9. Patient and caregiver navigation remain role-specific.
  // 10. Browser storage failures never prevent the navigation from rendering.

  // ==========================================================
  // DESKTOP SIDEBAR
  // ==========================================================

  return (
    <>
      <aside
        className={[
          "hidden h-screen shrink-0 flex-col border-r border-slate-200",
          "bg-white transition-[width] duration-300 lg:flex",
          collapsed ? "w-[82px]" : "w-[270px]",
          className,
        ].join(" ")}
      >
        {renderBrand(false)}

        {renderPatientConnection(false)}

        {renderNavigation(false)}

        {renderProfile(false)}
      </aside>

      {/* ======================================================
          MOBILE TOP BAR
         ====================================================== */}

      <header className="sticky top-0 z-40 flex h-[66px] w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur lg:hidden">
        <Link
          href={role === "patient" ? "/patient" : "/dashboard"}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <Pill size={19} />
          </span>

          <span className="text-sm font-extrabold text-slate-900">
            Paati's <span className="text-emerald-700">Pillbox</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100"
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="rounded-xl p-2 text-slate-700 transition hover:bg-slate-100"
          >
            <Menu size={22} />
          </button>
        </div>
      </header>

      {/* ======================================================
          MOBILE DRAWER OVERLAY
         ====================================================== */}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-[60] flex lg:hidden"
          role="presentation"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMobileDrawer}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="relative z-10 flex h-full w-[min(86vw,320px)] flex-col bg-white shadow-2xl"
          >
            {renderBrand(true)}

            {renderPatientConnection(true)}

            {renderNavigation(true)}

            {renderProfile(true)}
          </aside>
        </div>
      )}
    </>
  );
}
