
"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  User,
  Bell,
  Shield,
  Eye,
  Globe,
  Heart,
  Database,
  Save,
  RotateCcw,
  Check,
  ChevronRight,
  Moon,
  Sun,
  Type,
  Volume2,
  Mail,
  Smartphone,
  Clock,
  Lock,
  Download,
  Trash2,
  Languages,
  Accessibility,
  AlertTriangle,
  Pill,
  Users,
  Calendar,
  Info,
  X,
} from "lucide-react";

type SettingsData = {
  name: string;
  email: string;
  phone: string;
  language: string;
  dateFormat: string;
  timezone: string;
  theme: string;
  medicineReminders: boolean;
  missedDoseAlerts: boolean;
  weeklyReports: boolean;
  emailNotifications: boolean;
  smsNotifications: boolean;
  soundNotifications: boolean;
  largeText: boolean;
  highContrast: boolean;
  readAloud: boolean;
  reduceMotion: boolean;
  caregiverUpdates: boolean;
  prescriptionUpdates: boolean;
  defaultReminder: string;
  autoLogout: boolean;
};

const defaultSettings: SettingsData = {
  name: "Meena",
  email: "meena@paatispillbox.demo",
  phone: "",
  language: "English",
  dateFormat: "DD/MM/YYYY",
  timezone: "Asia/Kolkata",
  theme: "light",
  medicineReminders: true,
  missedDoseAlerts: true,
  weeklyReports: true,
  emailNotifications: false,
  smsNotifications: false,
  soundNotifications: true,
  largeText: false,
  highContrast: false,
  readAloud: false,
  reduceMotion: false,
  caregiverUpdates: true,
  prescriptionUpdates: true,
  defaultReminder: "10",
  autoLogout: true,
};

const STORAGE_KEY = "paati-pillbox-settings";

const sections = [
  { id: "profile", label: "Profile", icon: User },
  { id: "general", label: "General", icon: Globe },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "accessibility", label: "Accessibility", icon: Accessibility },
  { id: "care", label: "Care preferences", icon: Heart },
  { id: "privacy", label: "Privacy & Security", icon: Shield },
  { id: "data", label: "Data management", icon: Database },
];

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

function SettingRow({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-slate-100 py-5 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
          <Icon size={19} />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">{title}</p>
          <p className="mt-1 max-w-md text-xs leading-5 text-slate-500">
            {description}
          </p>
        </div>
      </div>
      <div className="sm:min-w-[180px] sm:text-right">{children}</div>
    </div>
  );
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
        checked ? "bg-emerald-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("profile");
  const [settings, setSettings] =
    useState<SettingsData>(defaultSettings);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [message, setMessage] = useState("");
  const [backendStatus, setBackendStatus] = useState<"idle" | "checking" | "online" | "offline">("idle");
  const [backendMessage, setBackendMessage] = useState("Not checked yet.");
  const [backendCheckedAt, setBackendCheckedAt] = useState<string | null>(null);

  const checkBackend = async () => {
    setBackendStatus("checking");
    setBackendMessage("Checking the Express API health endpoint…");
    try {
      // Same-origin Next.js proxy keeps the backend URL server-side and avoids browser CORS issues.
      const response = await fetch("/api/backend-health", { cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success) throw new Error(payload?.message || `HTTP ${response.status}`);
      const integrations = payload.integrations || {};
      setBackendStatus("online");
      setBackendMessage(`API online. Supabase: ${integrations.supabaseConfigured ? "configured" : "not configured"}; Gemini: ${integrations.geminiConfigured ? "configured" : "not configured"}.`);
      setBackendCheckedAt(new Date().toLocaleTimeString());
    } catch (error) {
      setBackendStatus("offline");
      setBackendMessage(error instanceof Error ? error.message : "Could not reach the backend. Check that it is running and BACKEND_API_URL is correct.");
      setBackendCheckedAt(new Date().toLocaleTimeString());
    }
  };

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(stored),
        });
      }
    } catch {
      console.warn("Could not load saved settings.");
    }
    setLoaded(true);
  }, []);

  const update = <K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K]
  ) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSaved(false);
    setMessage("");
  };

  const saveSettings = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSaved(true);
      setMessage("Your preferences have been saved successfully.");
      window.setTimeout(() => setSaved(false), 3000);
    } catch {
      setMessage("Unable to save settings in this browser.");
    }
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSettings));
    setShowReset(false);
    setSaved(true);
    setMessage("Settings restored to their defaults.");
  };

  const exportSettings = () => {
    const blob = new Blob(
      [JSON.stringify(settings, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "paatis-pillbox-settings.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-sm text-slate-500">
          Loading your settings...
        </div>
      </div>
    );
  }

  const active = sections.find((item) => item.id === activeSection);

  return (
    <main className="min-h-screen bg-[#f6faf8] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-emerald-700">
              <Settings size={16} />
              Account configuration
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Settings
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage your account, preferences and care experience.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowReset(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw size={16} />
              Reset
            </button>
            <button
              onClick={saveSettings}
              className="flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
            >
              {saved ? <Check size={17} /> : <Save size={17} />}
              {saved ? "Saved" : "Save changes"}
            </button>
          </div>
        </div>

        {message && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <Check size={18} />
            {message}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="h-fit rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
            <div className="mb-3 px-3 py-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Preferences
              </p>
            </div>

            <nav className="space-y-1">
              {sections.map((section) => {
                const Icon = section.icon;
                const selected = activeSection === section.id;

                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                      selected
                        ? "bg-emerald-50 text-emerald-800"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={18} />
                      {section.label}
                    </span>
                    <ChevronRight size={16} />
                  </button>
                );
              })}
            </nav>

            <div className="mt-6 rounded-xl bg-emerald-50 p-4">
              <div className="mb-2 flex items-center gap-2 text-emerald-800">
                <Heart size={17} />
                <span className="text-sm font-bold">Care comes first</span>
              </div>
              <p className="text-xs leading-5 text-emerald-800/80">
                Your preferences help make Paati&apos;s Pillbox simpler and
                more comfortable to use.
              </p>
            </div>
          </aside>

          <section className="min-w-0 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-7 flex items-center gap-3 border-b border-slate-100 pb-6">
              <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                {active && <active.icon size={23} />}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {active?.label}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Customize your Paati&apos;s Pillbox experience.
                </p>
              </div>
            </div>

            {activeSection === "profile" && (
              <>
                <SectionHeading
                  title="Personal information"
                  description="Manage the details associated with your account."
                />

                <div className="mb-7 flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-700 text-xl font-bold text-white">
                    {settings.name.charAt(0).toUpperCase() || "U"}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">
                      {settings.name || "Your profile"}
                    </p>
                    <p className="text-sm text-slate-500">
                      Caregiver account
                    </p>
                    <p className="mt-1 text-xs text-emerald-700">
                      Local demo profile
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Full name"
                    value={settings.name}
                    onChange={(v) => update("name", v)}
                    placeholder="Enter your name"
                  />
                  <Field
                    label="Email address"
                    value={settings.email}
                    onChange={(v) => update("email", v)}
                    placeholder="name@example.com"
                    type="email"
                  />
                  <Field
                    label="Phone number"
                    value={settings.phone}
                    onChange={(v) => update("phone", v)}
                    placeholder="Enter phone number"
                    type="tel"
                  />
                </div>

                <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
                  <Info size={17} className="mb-2" />
                  These profile changes are currently saved in this
                  browser only. They are not yet synchronized with a
                  backend account.
                </div>
              </>
            )}

            {activeSection === "general" && (
              <>
                <SectionHeading
                  title="General preferences"
                  description="Choose how dates, language and appearance are displayed."
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <SelectField
                    label="Application language"
                    value={settings.language}
                    options={["English", "Tamil", "Hindi"]}
                    onChange={(v) => update("language", v)}
                  />
                  <SelectField
                    label="Date format"
                    value={settings.dateFormat}
                    options={["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"]}
                    onChange={(v) => update("dateFormat", v)}
                  />
                  <SelectField
                    label="Timezone"
                    value={settings.timezone}
                    options={[
                      "Asia/Kolkata",
                      "Asia/Dubai",
                      "Asia/Singapore",
                      "Europe/London",
                      "America/New_York",
                    ]}
                    onChange={(v) => update("timezone", v)}
                  />
                  <SelectField
                    label="Appearance"
                    value={settings.theme}
                    options={["light", "dark", "system"]}
                    onChange={(v) => update("theme", v)}
                  />
                </div>

                <div className="mt-7">
                  <SettingRow
                    icon={Moon}
                    title="Reduce motion"
                    description="Preference for minimizing animated transitions."
                  >
                    <Toggle
                      checked={settings.reduceMotion}
                      onChange={(v) => update("reduceMotion", v)}
                    />
                  </SettingRow>
                </div>

                <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                  Language and theme selections are stored as preferences.
                  They will not automatically translate or recolor every
                  screen until the application-wide theme and language
                  systems are connected.
                </div>
              </>
            )}

            {activeSection === "notifications" && (
              <>
                <SectionHeading
                  title="Notification preferences"
                  description="Choose which updates you want to receive."
                />

                <SettingRow
                  icon={Pill}
                  title="Medicine reminders"
                  description="Reminders for scheduled medicines."
                >
                  <Toggle
                    checked={settings.medicineReminders}
                    onChange={(v) => update("medicineReminders", v)}
                  />
                </SettingRow>

                <SettingRow
                  icon={AlertTriangle}
                  title="Missed-dose alerts"
                  description="Alerts when a scheduled dose has not been confirmed."
                >
                  <Toggle
                    checked={settings.missedDoseAlerts}
                    onChange={(v) => update("missedDoseAlerts", v)}
                  />
                </SettingRow>

                <SettingRow
                  icon={Calendar}
                  title="Weekly adherence reports"
                  description="A weekly summary of medicine adherence."
                >
                  <Toggle
                    checked={settings.weeklyReports}
                    onChange={(v) => update("weeklyReports", v)}
                  />
                </SettingRow>

                <SettingRow
                  icon={Mail}
                  title="Email notifications"
                  description="Receive updates by email when email delivery is configured."
                >
                  <Toggle
                    checked={settings.emailNotifications}
                    onChange={(v) => update("emailNotifications", v)}
                  />
                </SettingRow>

                <SettingRow
                  icon={Smartphone}
                  title="SMS notifications"
                  description="Receive text alerts when an SMS provider is connected."
                >
                  <Toggle
                    checked={settings.smsNotifications}
                    onChange={(v) => update("smsNotifications", v)}
                  />
                </SettingRow>

                <SettingRow
                  icon={Volume2}
                  title="Sound notifications"
                  description="Enable sound preference for in-app notification experiences."
                >
                  <Toggle
                    checked={settings.soundNotifications}
                    onChange={(v) => update("soundNotifications", v)}
                  />
                </SettingRow>
              </>
            )}

            {activeSection === "accessibility" && (
              <>
                <SectionHeading
                  title="Accessibility"
                  description="Make the application easier and more comfortable to use."
                />

                <SettingRow
                  icon={Type}
                  title="Large text"
                  description="Preference for larger text across the application."
                >
                  <Toggle
                    checked={settings.largeText}
                    onChange={(v) => update("largeText", v)}
                  />
                </SettingRow>

                <SettingRow
                  icon={Eye}
                  title="High contrast"
                  description="Preference for stronger visual contrast."
                >
                  <Toggle
                    checked={settings.highContrast}
                    onChange={(v) => update("highContrast", v)}
                  />
                </SettingRow>

                <SettingRow
                  icon={Volume2}
                  title="Read aloud"
                  description="Preference for spoken instructions where supported."
                >
                  <Toggle
                    checked={settings.readAloud}
                    onChange={(v) => update("readAloud", v)}
                  />
                </SettingRow>

                <SettingRow
                  icon={Accessibility}
                  title="Reduce motion"
                  description="Reduce animations and movement where supported."
                >
                  <Toggle
                    checked={settings.reduceMotion}
                    onChange={(v) => update("reduceMotion", v)}
                  />
                </SettingRow>

                <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                  <p className="text-sm font-semibold text-emerald-900">
                    Designed for everyone
                  </p>
                  <p className="mt-1 text-xs leading-5 text-emerald-800">
                    These preferences are saved locally. Application-wide
                    accessibility effects need to be connected to the
                    relevant components.
                  </p>
                </div>
              </>
            )}

            {activeSection === "care" && (
              <>
                <SectionHeading
                  title="Care preferences"
                  description="Configure your preferred caregiver experience."
                />

                <SettingRow
                  icon={Users}
                  title="Caregiver updates"
                  description="Preference for updates about connected patients."
                >
                  <Toggle
                    checked={settings.caregiverUpdates}
                    onChange={(v) => update("caregiverUpdates", v)}
                  />
                </SettingRow>

                <SettingRow
                  icon={Pill}
                  title="Prescription updates"
                  description="Preference for updates related to prescriptions."
                >
                  <Toggle
                    checked={settings.prescriptionUpdates}
                    onChange={(v) => update("prescriptionUpdates", v)}
                  />
                </SettingRow>

                <div className="mt-6 max-w-sm">
                  <SelectField
                    label="Default reminder lead time"
                    value={settings.defaultReminder}
                    options={["5", "10", "15", "30", "60"]}
                    onChange={(v) => update("defaultReminder", v)}
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Minutes before a scheduled dose. This is a saved
                    preference and does not yet change the reminder engine.
                  </p>
                </div>
              </>
            )}

            {activeSection === "privacy" && (
              <>
                <SectionHeading
                  title="Privacy & security"
                  description="Review account security and privacy-related preferences."
                />

                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      className="mt-0.5 text-amber-700"
                      size={20}
                    />
                    <div>
                      <p className="text-sm font-semibold text-amber-900">
                        Demo environment
                      </p>
                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        This page does not change your actual password or
                        backend security settings. Connect authentication
                        before enabling account-security controls.
                      </p>
                    </div>
                  </div>
                </div>

                <SettingRow
                  icon={Lock}
                  title="Automatic logout"
                  description="Preference to sign out after inactivity, when session handling supports it."
                >
                  <Toggle
                    checked={settings.autoLogout}
                    onChange={(v) => update("autoLogout", v)}
                  />
                </SettingRow>

                <div className="mt-6 space-y-3">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                      <Shield className="text-emerald-700" size={20} />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Account protection
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Authentication security is managed by the
                          connected backend.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                      <Lock className="text-emerald-700" size={20} />
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Password management
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Password changes are not available in this
                          local settings page.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeSection === "data" && (
              <>
                <SectionHeading
                  title="Data management"
                  description="Export your local preferences or restore their defaults."
                />

                <div className="mb-5 rounded-xl border border-slate-200 p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Backend connection</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">Check whether the separate Express API is reachable from this frontend.</p>
                    </div>
                    <button type="button" onClick={checkBackend} disabled={backendStatus === "checking"} className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
                      {backendStatus === "checking" ? "Checking…" : "Test connection"}
                    </button>
                  </div>
                  <div className="mt-3 flex items-start gap-2 text-xs">
                    <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${backendStatus === "online" ? "bg-emerald-500" : backendStatus === "checking" ? "bg-amber-400" : backendStatus === "offline" ? "bg-red-500" : "bg-slate-300"}`} />
                    <div><p className="font-semibold text-slate-700">{backendStatus === "online" ? "Connected" : backendStatus === "checking" ? "Connecting" : backendStatus === "offline" ? "Not connected" : "Connection not tested"}</p><p className="mt-1 leading-5 text-slate-500">{backendMessage}{backendCheckedAt ? ` Last checked ${backendCheckedAt}.` : ""}</p></div>
                  </div>
                  <p className="mt-3 text-[11px] leading-5 text-amber-700">A successful health check confirms network access only. The current demo sign-in and medicine store still use browser-local data; full cross-device sync requires connecting Supabase Auth and database operations.</p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                        <Download size={21} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Export settings
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Download your preferences as a JSON file.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={exportSettings}
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Export JSON
                    </button>
                  </div>

                  <div className="flex flex-col justify-between gap-4 rounded-xl border border-red-100 p-5 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <div className="rounded-xl bg-red-50 p-3 text-red-600">
                        <Trash2 size={21} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Reset preferences
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Restore this settings page to its default values.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowReset(true)}
                      className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      Reset settings
                    </button>
                  </div>
                </div>

                <div className="mt-6 rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Database size={17} />
                    Storage information
                  </p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Settings are currently stored in your browser using
                    localStorage. They are not automatically backed up or
                    synchronized between devices.
                  </p>
                </div>
              </>
            )}

            <div className="mt-8 flex flex-col justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
              <p className="text-xs text-slate-400">
                Your changes are not saved until you select Save changes.
              </p>
              <button
                onClick={saveSettings}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <Save size={17} />
                Save preferences
              </button>
            </div>
          </section>
        </div>

        <footer className="mt-7 flex flex-col justify-between gap-2 text-xs text-slate-400 sm:flex-row">
          <p>Paati&apos;s Pillbox · Care beyond distance, one dose at a time.</p>
          <p>Settings version 1.0 · Local preferences</p>
        </footer>
      </div>

      {showReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <AlertTriangle size={22} />
              </div>
              <button
                onClick={() => setShowReset(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close dialog"
              >
                <X size={19} />
              </button>
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              Reset your settings?
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              This will restore all preferences on this page to their
              default values. Your patients and medicines will not be
              deleted.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowReset(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={resetSettings}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Reset preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
