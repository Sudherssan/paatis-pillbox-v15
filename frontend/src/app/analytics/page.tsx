"use client";

import Link from "next/link";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  FileSpreadsheet,
  Filter,
  Heart,
  HelpCircle,
  Info,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Pill,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

type DoseStatus = "taken" | "missed" | "pending" | "late";
type RangeKey = "7d" | "30d" | "90d";
type Patient = {
  id: string;
  name: string;
  age: number;
  city: string;
  relationship: string;
  adherence: number;
  avatar: string;
  color: string;
};
type DoseRecord = {
  id: string;
  patientId: string;
  medicine: string;
  dosage: string;
  scheduledAt: string;
  status: DoseStatus;
  takenAt?: string;
};

const STORAGE_KEY = "paati-analytics-demo-records";

const PATIENTS: Patient[] = [
  {
    id: "paati",
    name: "Paati",
    age: 72,
    city: "Madurai",
    relationship: "Grandmother",
    adherence: 86,
    avatar: "P",
    color: "#0f766e",
  },
  {
    id: "raman",
    name: "Raman",
    age: 68,
    city: "Chennai",
    relationship: "Father",
    adherence: 96,
    avatar: "R",
    color: "#2563eb",
  },
  {
    id: "lakshmi",
    name: "Lakshmi",
    age: 65,
    city: "Coimbatore",
    relationship: "Aunt",
    adherence: 93,
    avatar: "L",
    color: "#9333ea",
  },
];



const DAYS_30 = [
  "Dec 01", "Dec 02", "Dec 03", "Dec 04", "Dec 05",
  "Dec 06", "Dec 07", "Dec 08", "Dec 09", "Dec 10",
  "Dec 11", "Dec 12", "Dec 13", "Dec 14", "Dec 15",
  "Dec 16", "Dec 17", "Dec 18", "Dec 19", "Dec 20",
  "Dec 21", "Dec 22", "Dec 23", "Dec 24", "Dec 25",
  "Dec 26", "Dec 27", "Dec 28", "Dec 29", "Dec 30",
];

const WEEKLY_DATA = [
  { day: "Mon", taken: 18, missed: 2, pending: 1 },
  { day: "Tue", taken: 20, missed: 1, pending: 0 },
  { day: "Wed", taken: 17, missed: 3, pending: 1 },
  { day: "Thu", taken: 19, missed: 1, pending: 1 },
  { day: "Fri", taken: 21, missed: 0, pending: 0 },
  { day: "Sat", taken: 18, missed: 2, pending: 1 },
  { day: "Sun", taken: 20, missed: 1, pending: 0 },
];



const HOURLY_DATA = [
  { time: "6 AM", taken: 9, missed: 1 },
  { time: "8 AM", taken: 28, missed: 3 },
  { time: "10 AM", taken: 13, missed: 1 },
  { time: "12 PM", taken: 18, missed: 2 },
  { time: "2 PM", taken: 8, missed: 1 },
  { time: "6 PM", taken: 22, missed: 3 },
  { time: "8 PM", taken: 31, missed: 4 },
  { time: "10 PM", taken: 11, missed: 1 },
];

const MEDICINE_DATA = [
  { name: "Blood Pressure", taken: 96, missed: 4 },
  { name: "Vitamin D", taken: 92, missed: 8 },
  { name: "Calcium", taken: 88, missed: 12 },
  { name: "Diabetes", taken: 95, missed: 5 },
  { name: "Heart Care", taken: 84, missed: 16 },
];

const RADAR_DATA = [
  { subject: "Morning", adherence: 94, fullMark: 100 },
  { subject: "Afternoon", adherence: 86, fullMark: 100 },
  { subject: "Evening", adherence: 91, fullMark: 100 },
  { subject: "Night", adherence: 82, fullMark: 100 },
  { subject: "Weekends", adherence: 89, fullMark: 100 },
];

const INITIAL_RECORDS: DoseRecord[] = [
  { id: "d1", patientId: "paati", medicine: "Blood Pressure Tablet", dosage: "1 tablet", scheduledAt: "2026-12-22T08:00:00", status: "taken", takenAt: "2026-12-22T08:04:00" },
  { id: "d2", patientId: "paati", medicine: "Vitamin D", dosage: "1 capsule", scheduledAt: "2026-12-22T10:00:00", status: "taken", takenAt: "2026-12-22T10:12:00" },
  { id: "d3", patientId: "paati", medicine: "Calcium", dosage: "1 tablet", scheduledAt: "2026-12-22T14:00:00", status: "missed" },
  { id: "d4", patientId: "paati", medicine: "Heart Care Tablet", dosage: "1 tablet", scheduledAt: "2026-12-22T20:00:00", status: "pending" },
  { id: "d5", patientId: "raman", medicine: "Diabetes Tablet", dosage: "1 tablet", scheduledAt: "2026-12-22T08:00:00", status: "taken", takenAt: "2026-12-22T08:02:00" },
  { id: "d6", patientId: "raman", medicine: "Blood Pressure Tablet", dosage: "1 tablet", scheduledAt: "2026-12-22T20:00:00", status: "taken", takenAt: "2026-12-22T20:01:00" },
  { id: "d7", patientId: "lakshmi", medicine: "Calcium", dosage: "1 tablet", scheduledAt: "2026-12-22T09:00:00", status: "taken", takenAt: "2026-12-22T09:08:00" },
  { id: "d8", patientId: "lakshmi", medicine: "Vitamin D", dosage: "1 capsule", scheduledAt: "2026-12-22T19:00:00", status: "late", takenAt: "2026-12-22T20:15:00" },
];

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Patients", href: "/dashboard/patients", icon: Users },
  { label: "Prescriptions", href: "/prescriptions", icon: Pill },
  { label: "Analytics", href: "/analytics", icon: Activity },
];

function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}


function getPatientName(patientId: string) {
  return PATIENTS.find((patient) => patient.id === patientId)?.name ?? "Family member";
}

function downloadCsv(filename: string, rows: Array<Record<string, string | number>>) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escapeCsv = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`;
  const csv = [
    headers.map(escapeCsv).join(","),
    ...rows.map((row) => headers.map((header) => escapeCsv(row[header] ?? "")).join(",")),
  ].join("\r\n");
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-700">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500 sm:text-sm">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-3xl border border-slate-100 bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.035)] sm:p-5 ${className}`}>
      {children}
    </section>
  );
}

function StatCard({
  label,
  value,
  change,
  detail,
  icon: Icon,
  tone = "green",
  direction = "up",
}: {
  label: string;
  value: string;
  change: string;
  detail: string;
  icon: React.ElementType;
  tone?: "green" | "blue" | "amber" | "violet";
  direction?: "up" | "down" | "neutral";
}) {
  const tones = {
    green: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    violet: "bg-violet-50 text-violet-700",
  };
  const TrendIcon = direction === "down" ? ArrowDownRight : direction === "neutral" ? Activity : ArrowUpRight;

  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-4 shadow-[0_8px_30px_rgba(15,23,42,0.035)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{value}</p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${tones[tone]}`}>
          <Icon size={19} />
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1 text-xs font-bold ${
          direction === "down" ? "text-rose-600" : direction === "neutral" ? "text-slate-500" : "text-emerald-700"
        }`}>
          <TrendIcon size={13} />
          {change}
        </span>
        <span className="text-[11px] text-slate-400">{detail}</span>
      </div>
    </div>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-3 py-2.5 shadow-xl">
      <p className="mb-2 text-xs font-bold text-slate-700">{label}</p>
      {payload.map((item, index) => (
        <div key={`${item.name}-${index}`} className="flex items-center gap-2 py-0.5 text-xs">
          <span className="h-2 w-2 rounded-full" style={{ background: item.color }} />
          <span className="text-slate-500">{item.name}</span>
          <span className="ml-auto font-bold text-slate-800">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

function EmptyState({
  title,
  detail,
  icon: Icon = Activity,
}: {
  title: string;
  detail: string;
  icon?: React.ElementType;
}) {
  return (
    <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
        <Icon size={20} />
      </span>
      <p className="mt-3 text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">{detail}</p>
    </div>
  );
}

function PatientAvatar({ patient, size = "md" }: { patient: Patient; size?: "sm" | "md" | "lg" }) {
  const dimensions = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl font-bold text-white ${dimensions[size]}`}
      style={{ backgroundColor: patient.color }}
      aria-label={patient.name}
    >
      {patient.avatar}
    </span>
  );
}

function FilterChip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
        active
          ? "bg-emerald-700 text-white shadow-sm"
          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
      }`}
    >
      {children}
    </button>
  );
}

function InsightCard({
  icon: Icon,
  title,
  description,
  tone,
  tag,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  tone: "green" | "amber" | "blue" | "violet";
  tag: string;
}) {
  const styles = {
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
  };
  return (
    <div className="flex gap-3 rounded-2xl border border-slate-100 bg-white p-4">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles[tone]}`}>
        <Icon size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold text-slate-800">{title}</p>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">{tag}</span>
        </div>
        <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function DoseStatusBadge({ status }: { status: DoseStatus }) {
  const styles: Record<DoseStatus, string> = {
    taken: "bg-emerald-50 text-emerald-700",
    late: "bg-amber-50 text-amber-700",
    missed: "bg-rose-50 text-rose-700",
    pending: "bg-blue-50 text-blue-700",
  };
  const labels: Record<DoseStatus, string> = {
    taken: "Taken",
    late: "Taken late",
    missed: "Missed",
    pending: "Pending",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function buildTrend(range: RangeKey, patientId: string) {
  const count = range === "7d" ? 7 : range === "30d" ? 30 : 12;
  const base = patientId === "paati" ? 85 : patientId === "raman" ? 95 : patientId === "lakshmi" ? 92 : 91;
  return Array.from({ length: count }, (_, index) => {
    const label =
      range === "7d"
        ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][index]
        : range === "30d"
          ? DAYS_30[index]
          : `Week ${index + 1}`;
    const wave = Math.sin(index * 1.25) * 4 + Math.cos(index * 0.63) * 2;
    const value = Math.max(55, Math.min(100, Math.round(base + wave + (index % 5 === 0 ? -3 : 1))));
    return { label, adherence: value, target: 90 };
  });
}

function createDemoRecords(): DoseRecord[] {
  return INITIAL_RECORDS.map((record) => ({ ...record }));
}

export default function AnalyticsPage() {
  const [selectedPatient, setSelectedPatient] = useState("all");
  const [range, setRange] = useState<RangeKey>("7d");
  const [activeTab, setActiveTab] = useState<"overview" | "medicines" | "activity">("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [records, setRecords] = useState<DoseRecord[]>([]);
  const [mounted, setMounted] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("Demo data");
  const [toast, setToast] = useState("");
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as DoseRecord[];
        if (Array.isArray(parsed)) setRecords(parsed);
        else setRecords(createDemoRecords());
      } else {
        setRecords(createDemoRecords());
      }
    } catch {
      setRecords(createDemoRecords());
    }
    setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Analytics remains usable with in-memory demo data if storage is unavailable.
    }
  }, [records, mounted]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const filteredRecords = useMemo(() => {
    let result = records;
    if (selectedPatient !== "all") {
      result = result.filter((record) => record.patientId === selectedPatient);
    }
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter((record) =>
        `${record.medicine} ${getPatientName(record.patientId)} ${record.status}`.toLowerCase().includes(query),
      );
    }
    return result;
  }, [records, selectedPatient, searchQuery]);

  const totals = useMemo(() => {
    const taken = filteredRecords.filter((record) => record.status === "taken" || record.status === "late").length;
    const missed = filteredRecords.filter((record) => record.status === "missed").length;
    const pending = filteredRecords.filter((record) => record.status === "pending").length;
    const due = taken + missed + pending;
    const adherence = due > 0 ? (taken / due) * 100 : 0;
    const onTime = filteredRecords.filter((record) => record.status === "taken").length;
    const late = filteredRecords.filter((record) => record.status === "late").length;
    return { taken, missed, pending, due, adherence, onTime, late };
  }, [filteredRecords]);

  const patientRows = useMemo(() => {
    return PATIENTS.filter((patient) => selectedPatient === "all" || patient.id === selectedPatient).map((patient) => {
      const patientRecords = records.filter((record) => record.patientId === patient.id);
      const taken = patientRecords.filter((record) => record.status === "taken" || record.status === "late").length;
      const missed = patientRecords.filter((record) => record.status === "missed").length;
      const due = patientRecords.length;
      const rate = due ? Math.round((taken / due) * 100) : patient.adherence;
      return { ...patient, taken, missed, due, rate };
    });
  }, [records, selectedPatient]);

  const trendData = useMemo(() => buildTrend(range, selectedPatient), [range, selectedPatient]);

  const pieData = [
    { name: "Taken", value: totals.taken, color: "#059669" },
    { name: "Missed", value: totals.missed, color: "#f43f5e" },
    { name: "Pending", value: totals.pending, color: "#60a5fa" },
  ].filter((item) => item.value > 0);

  const medicineRows = useMemo(() => {
    const names = Array.from(new Set(filteredRecords.map((record) => record.medicine)));
    return names.map((name) => {
      const items = filteredRecords.filter((record) => record.medicine === name);
      const taken = items.filter((record) => record.status === "taken" || record.status === "late").length;
      const missed = items.filter((record) => record.status === "missed").length;
      const pending = items.filter((record) => record.status === "pending").length;
      return {
        name,
        taken,
        missed,
        pending,
        total: items.length,
        rate: items.length ? Math.round((taken / items.length) * 100) : 0,
      };
    });
  }, [filteredRecords]);

  const recentActivity = useMemo(() => {
    return [...filteredRecords]
      .sort((a, b) => new Date(b.takenAt || b.scheduledAt).getTime() - new Date(a.takenAt || a.scheduledAt).getTime())
      .slice(0, 8);
  }, [filteredRecords]);

  const selectedPatientName =
    selectedPatient === "all" ? "All family members" : getPatientName(selectedPatient);

  const handleExport = () => {
    const rows = filteredRecords.map((record) => ({
      Patient: getPatientName(record.patientId),
      Medicine: record.medicine,
      Dosage: record.dosage,
      "Scheduled at": record.scheduledAt,
      Status: record.status,
      "Confirmed at": record.takenAt || "",
    }));
    downloadCsv("paatis-pillbox-adherence-report.csv", rows);
    setToast("Your analytics CSV has been prepared.");
  };

  const resetDemo = () => {
    const fresh = createDemoRecords();
    setRecords(fresh);
    setSearchQuery("");
    setSelectedPatient("all");
    setRange("7d");
    setToast("Analytics demo data has been reset.");
  };

  const markPendingTaken = (recordId: string) => {
    const timestamp = new Date().toISOString();
    setRecords((current) =>
      current.map((record) =>
        record.id === recordId
          ? { ...record, status: "taken", takenAt: timestamp }
          : record,
      ),
    );
    setToast("Dose confirmation added to the local demo data.");
  };

  const renderTopHeader = () => (
    <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between border-b border-slate-100 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">Analytics & insights</p>
          <p className="hidden text-[11px] text-slate-400 sm:block">Understand your family&apos;s medication routine</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => setShowHelp(true)}
          className="hidden rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 sm:inline-flex"
          aria-label="Analytics help"
        >
          <HelpCircle size={18} />
        </button>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 sm:px-4"
        >
          <Download size={15} />
          <span className="hidden sm:inline">Export report</span>
          <span className="sm:hidden">Export</span>
        </button>
        <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800 sm:flex">
          ME
        </div>
      </div>
    </header>
  );

  const renderSidebar = () => (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-slate-100 bg-white lg:flex">
        <div className="flex h-[70px] items-center gap-3 border-b border-slate-100 px-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-700 text-white">
            <Heart size={20} />
          </span>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-slate-900">Paati&apos;s Pillbox</p>
            <p className="text-[10px] font-medium text-slate-400">Care beyond distance</p>
          </div>
        </div>
        <div className="px-4 pt-7">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
          <nav className="mt-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = item.label === "Analytics";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                  {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-600" /> : null}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="mt-auto p-4">
          <div className="rounded-2xl bg-[#103d32] p-4 text-white">
            <div className="flex items-center gap-2 text-emerald-200">
              <ShieldCheck size={17} />
              <span className="text-xs font-bold">Family care tip</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-emerald-50/75">
              Use trends to spot routines that may need a friendly check-in.
            </p>
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-white hover:text-emerald-200"
            >
              Learn more <ArrowRight size={13} />
            </button>
          </div>
          <Link href="/login" className="mt-3 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50">
            <Settings size={17} />
            Account settings
          </Link>
        </div>
      </aside>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/40"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation overlay"
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(84vw,300px)] flex-col bg-white shadow-2xl">
            <div className="flex h-[70px] items-center justify-between border-b border-slate-100 px-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-700 text-white"><Heart size={20} /></span>
                <span className="text-sm font-extrabold text-slate-900">Paati&apos;s Pillbox</span>
              </div>
              <button type="button" onClick={() => setSidebarOpen(false)} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100" aria-label="Close menu"><X size={18} /></button>
            </div>
            <nav className="space-y-1 p-4">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${
                    item.label === "Analytics" ? "bg-emerald-50 text-emerald-800" : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <item.icon size={18} /> {item.label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      ) : null}
    </>
  );

  return (
    <main className="min-h-screen bg-[#f7faf8] text-slate-800">
      {renderSidebar()}
      <div className="min-h-screen lg:pl-[248px]">
        {renderTopHeader()}

        <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
                <Link href="/dashboard" className="hover:text-emerald-700">Dashboard</Link>
                <ChevronRight size={13} />
                <span className="font-semibold text-emerald-700">Analytics</span>
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Family adherence overview
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                A clear picture of medicine confirmations, missed doses and daily routines.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Users size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={selectedPatient}
                  onChange={(event) => setSelectedPatient(event.target.value)}
                  className="min-h-11 w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-9 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500 sm:w-[190px]"
                  aria-label="Filter by patient"
                >
                  <option value="all">All family members</option>
                  {PATIENTS.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}
                </select>
                <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
                {(["7d", "30d", "90d"] as RangeKey[]).map((item) => (
                  <FilterChip key={item} active={range === item} onClick={() => setRange(item)}>
                    {item === "7d" ? "7 days" : item === "30d" ? "30 days" : "12 weeks"}
                  </FilterChip>
                ))}
              </div>
            </div>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard label="Overall adherence" value={formatPercent(totals.adherence)} change="+4.8%" detail="vs previous period" icon={Target} tone="green" />
            <StatCard label="Doses confirmed" value={String(totals.taken)} change={`${totals.onTime} on time`} detail={`${totals.late} late confirmations`} icon={CheckCircle2} tone="blue" />
            <StatCard label="Missed doses" value={String(totals.missed)} change={totals.missed ? "Needs attention" : "No missed doses"} detail="in selected records" icon={AlertCircle} tone="amber" direction={totals.missed ? "down" : "neutral"} />
            <StatCard label="Family members" value={String(patientRows.length)} change="Connected profiles" detail="demo family accounts" icon={Users} tone="violet" direction="neutral" />
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-emerald-700"><Activity size={16} /></span>
              <div>
                <p className="text-xs font-bold text-emerald-900">Viewing: {selectedPatientName}</p>
                <p className="text-[11px] text-emerald-800/70">Showing {filteredRecords.length} demo dose records · Updated {lastUpdated || "—"}</p>
              </div>
            </div>
            <button type="button" onClick={resetDemo} className="text-xs font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-950">
              Reset demo data
            </button>
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-slate-200">
            {([
              ["overview", "Overview"],
              ["medicines", "Medicine insights"],
              ["activity", "Dose activity"],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`-mb-px border-b-2 px-3 py-3 text-xs font-bold transition ${
                  activeTab === key ? "border-emerald-600 text-emerald-800" : "border-transparent text-slate-400 hover:text-slate-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === "overview" ? (
            <div className="space-y-6">
              <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
                <Panel>
                  <SectionHeading
                    eyebrow="Adherence trend"
                    title="How the routine is progressing"
                    description="Illustrative trend for the selected reporting window. The target line represents a 90% adherence goal."
                    action={
                      <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" /> Target 90%
                      </span>
                    }
                  />
                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                        <defs>
                          <linearGradient id="adherenceFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" stopOpacity={0.22} />
                            <stop offset="100%" stopColor="#10b981" stopOpacity={0.015} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#eef2f5" strokeDasharray="4 4" vertical={false} />
                        <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} interval={range === "30d" ? 4 : range === "90d" ? 1 : 0} />
                        <YAxis domain={[50, 100]} tickFormatter={(value) => `${value}%`} tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Area type="monotone" dataKey="adherence" name="Adherence" stroke="#059669" strokeWidth={2.5} fill="url(#adherenceFill)" />
                        <Line type="monotone" dataKey="target" name="Target" stroke="#f59e0b" strokeDasharray="5 5" strokeWidth={1.5} dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-600" /> Recorded adherence</span>
                    <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-amber-500" /> Target</span>
                  </div>
                </Panel>

                <Panel>
                  <SectionHeading
                    eyebrow="Dose distribution"
                    title="Confirmation breakdown"
                    description="A snapshot of taken, missed and still-pending records."
                  />
                  {pieData.length ? (
                    <>
                      <div className="relative h-[210px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={86} paddingAngle={4} stroke="none">
                              {pieData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-3xl font-extrabold text-slate-900">{formatPercent(totals.adherence)}</span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Adherence</span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        {[
                          { label: "Taken", value: totals.taken, color: "bg-emerald-500" },
                          { label: "Missed", value: totals.missed, color: "bg-rose-500" },
                          { label: "Pending", value: totals.pending, color: "bg-blue-400" },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-2 text-slate-500"><span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />{item.label}</span>
                            <span className="font-bold text-slate-800">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <EmptyState title="No dose records yet" detail="Dose distribution will appear when records are available." />
                  )}
                </Panel>
              </div>

              <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
                <Panel>
                  <SectionHeading
                    eyebrow="Family comparison"
                    title="Adherence by family member"
                    description="Compare the current demo records across linked profiles."
                  />
                  <div className="space-y-4">
                    {patientRows.map((patient) => (
                      <div key={patient.id}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <PatientAvatar patient={patient} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-slate-800">{patient.name}</p>
                              <p className="text-[10px] text-slate-400">{patient.city} · {patient.age} years</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-extrabold text-slate-900">{patient.rate}%</p>
                            <p className="text-[10px] text-slate-400">{patient.taken}/{patient.due} confirmed</p>
                          </div>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full transition-all" style={{ width: `${patient.rate}%`, backgroundColor: patient.color }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 rounded-2xl bg-slate-50 px-4 py-3 text-[11px] leading-5 text-slate-500">
                    Rates in this panel are calculated from the local sample records when available. They are not a medical assessment.
                  </div>
                </Panel>

                <Panel>
                  <SectionHeading
                    eyebrow="Weekly pattern"
                    title="Dose confirmations by day"
                    description="Number of confirmations and missed doses in the sample week."
                  />
                  <div className="h-[245px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={WEEKLY_DATA} margin={{ top: 8, right: 0, left: -25, bottom: 0 }}>
                        <CartesianGrid stroke="#eef2f5" strokeDasharray="4 4" vertical={false} />
                        <XAxis dataKey="day" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend wrapperStyle={{ fontSize: 10, color: "#64748b" }} />
                        <Bar dataKey="taken" name="Taken" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                        <Bar dataKey="missed" name="Missed" stackId="a" fill="#fb7185" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Panel>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="space-y-3">
                  <SectionHeading eyebrow="Helpful observations" title="Insights for your next check-in" description="Simple prompts based on the illustrative analytics shown here." />
                  <InsightCard icon={TrendingUp} tone="green" title="Morning routine looks consistent" description="The sample data shows stronger confirmations around morning medicine times. Keep the routine predictable." tag="Positive pattern" />
                  <InsightCard icon={Clock3} tone="amber" title="Evening doses may need a reminder" description="Evening records show more missed or late confirmations in the sample trend. Consider checking whether the reminder is easy to notice." tag="Check-in idea" />
                  <InsightCard icon={Heart} tone="blue" title="A quick family check-in helps" description="If a dose is not confirmed, contact the patient to understand what happened. A missing tap does not prove a medicine was not taken." tag="Care reminder" />
                </div>

                <Panel>
                  <SectionHeading eyebrow="Routine balance" title="Adherence by time of day" description="Illustrative adherence pattern across daily time windows." />
                  <div className="h-[270px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={RADAR_DATA} outerRadius="72%">
                        <PolarGrid stroke="#e2e8f0" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: 10 }} />
                        <Tooltip />
                        <Radar name="Adherence" dataKey="adherence" stroke="#059669" fill="#10b981" fillOpacity={0.2} strokeWidth={2} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </Panel>
              </div>
            </div>
          ) : null}

          {activeTab === "medicines" ? (
            <div className="space-y-6">
              <Panel>
                <SectionHeading
                  eyebrow="Medicine-level view"
                  title="Which medicines need more attention?"
                  description="Compare confirmation rates across medicines in the selected patient scope."
                  action={<span className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-bold text-slate-500">{medicineRows.length} medicines</span>}
                />
                {medicineRows.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[620px] text-left">
                      <thead>
                        <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <th className="px-3 py-3">Medicine</th>
                          <th className="px-3 py-3">Adherence</th>
                          <th className="px-3 py-3">Taken</th>
                          <th className="px-3 py-3">Missed</th>
                          <th className="px-3 py-3">Pending</th>
                          <th className="px-3 py-3">Records</th>
                        </tr>
                      </thead>
                      <tbody>
                        {medicineRows.map((item) => (
                          <tr key={item.name} className="border-b border-slate-50 last:border-0">
                            <td className="px-3 py-4">
                              <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><Pill size={16} /></span>
                                <span className="text-xs font-bold text-slate-800">{item.name}</span>
                              </div>
                            </td>
                            <td className="px-3 py-4">
                              <div className="flex min-w-[130px] items-center gap-2">
                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${item.rate}%` }} /></div>
                                <span className="w-9 text-xs font-bold text-slate-700">{item.rate}%</span>
                              </div>
                            </td>
                            <td className="px-3 py-4 text-xs font-semibold text-emerald-700">{item.taken}</td>
                            <td className="px-3 py-4 text-xs font-semibold text-rose-600">{item.missed}</td>
                            <td className="px-3 py-4 text-xs font-semibold text-blue-600">{item.pending}</td>
                            <td className="px-3 py-4 text-xs text-slate-500">{item.total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <EmptyState title="No medicine records match" detail="Try another patient or clear the search field." icon={Pill} />
                )}
              </Panel>

              <div className="grid gap-5 xl:grid-cols-2">
                <Panel>
                  <SectionHeading eyebrow="Medicine comparison" title="Taken vs missed" description="Sample breakdown by medicine name." />
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={medicineRows} layout="vertical" margin={{ top: 4, right: 16, left: 18, bottom: 0 }}>
                        <CartesianGrid stroke="#eef2f5" strokeDasharray="4 4" horizontal={false} />
                        <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="name" width={105} tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend wrapperStyle={{ fontSize: 10 }} />
                        <Bar dataKey="taken" name="Taken" stackId="a" fill="#10b981" />
                        <Bar dataKey="missed" name="Missed" stackId="a" fill="#fb7185" radius={[0, 5, 5, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Panel>
                <Panel>
                  <SectionHeading eyebrow="Suggested review" title="Medicine routine checklist" description="Use these prompts during a caregiver check-in." />
                  <div className="space-y-3">
                    {[
                      "Are the medicine names and instructions still current?",
                      "Are scheduled times practical for the patient's daily routine?",
                      "Can the patient read the medicine name and dosage clearly?",
                      "Does the patient know how to confirm a dose?",
                      "Have missed confirmations been followed up with the patient?",
                    ].map((item, index) => (
                      <div key={item} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-[10px] font-bold text-emerald-700 shadow-sm">{index + 1}</span>
                        <p className="text-xs leading-5 text-slate-600">{item}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-[10px] leading-5 text-slate-400">These are general workflow prompts, not clinical recommendations. Follow the prescriber's instructions.</p>
                </Panel>
              </div>
            </div>
          ) : null}

          {activeTab === "activity" ? (
            <div className="space-y-6">
              <Panel>
                <SectionHeading
                  eyebrow="Dose log"
                  title="Recent dose activity"
                  description="Review the latest confirmations and outstanding records in the selected scope."
                  action={
                    <div className="relative w-full sm:w-[230px]">
                      <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Search medicine or patient"
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none focus:border-emerald-500"
                      />
                    </div>
                  }
                />
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="px-3 py-3">Patient</th>
                        <th className="px-3 py-3">Medicine</th>
                        <th className="px-3 py-3">Scheduled</th>
                        <th className="px-3 py-3">Confirmation</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentActivity.map((record) => {
                        const patient = PATIENTS.find((item) => item.id === record.patientId) || PATIENTS[0];
                        return (
                          <tr key={record.id} className="border-b border-slate-50 last:border-0">
                            <td className="px-3 py-4">
                              <div className="flex items-center gap-2">
                                <PatientAvatar patient={patient} size="sm" />
                                <span className="text-xs font-semibold text-slate-700">{patient.name}</span>
                              </div>
                            </td>
                            <td className="px-3 py-4">
                              <p className="text-xs font-semibold text-slate-800">{record.medicine}</p>
                              <p className="mt-0.5 text-[10px] text-slate-400">{record.dosage}</p>
                            </td>
                            <td className="px-3 py-4 text-xs text-slate-500">{new Date(record.scheduledAt).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</td>
                            <td className="px-3 py-4 text-xs text-slate-500">{record.takenAt ? new Date(record.takenAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                            <td className="px-3 py-4"><DoseStatusBadge status={record.status} /></td>
                            <td className="px-3 py-4">
                              {record.status === "pending" ? (
                                <button type="button" onClick={() => markPendingTaken(record.id)} className="text-[10px] font-bold text-emerald-700 hover:underline">Mark demo taken</button>
                              ) : <span className="text-[10px] text-slate-300">—</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {!recentActivity.length ? <div className="py-8"><EmptyState title="No matching activity" detail="Try a different search term or patient filter." /></div> : null}
                </div>
              </Panel>

              <Panel>
                <SectionHeading eyebrow="Time-of-day analysis" title="When are doses usually confirmed?" description="An illustrative distribution to help understand routine patterns." />
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={HOURLY_DATA} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                      <CartesianGrid stroke="#eef2f5" strokeDasharray="4 4" vertical={false} />
                      <XAxis dataKey="time" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 10 }} />
                      <Bar dataKey="taken" name="Taken" fill="#10b981" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="missed" name="Missed" fill="#fb7185" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Panel>
            </div>
          ) : null}

          <div className="mt-7 grid gap-4 lg:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-700" />
              <div>
                <p className="text-xs font-bold text-amber-900">A note about missed confirmations</p>
                <p className="mt-1 text-[11px] leading-5 text-amber-900/70">
                  A missed or pending record only means that a confirmation was not recorded in this demo. It does not establish whether a medicine was actually taken. Check with the patient before drawing conclusions.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-sky-100 bg-sky-50/70 p-4">
              <Info size={18} className="mt-0.5 shrink-0 text-sky-700" />
              <div>
                <p className="text-xs font-bold text-sky-900">Demo analytics notice</p>
                <p className="mt-1 text-[11px] leading-5 text-sky-900/70">
                  Charts combine sample visualisations with locally stored demo dose records. They are not connected to Supabase or live patient data yet.
                </p>
              </div>
            </div>
          </div>

          <footer className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-5 text-[10px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 Paati&apos;s Pillbox · Care beyond distance</span>
            <span>Analytics are informational and do not provide medical advice.</span>
          </footer>
        </div>
      </div>

      {toast ? (
        <div className="fixed bottom-5 right-4 z-[70] flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white shadow-2xl sm:right-6">
          <CheckCircle2 size={17} className="shrink-0 text-emerald-300" />
          {toast}
          <button type="button" onClick={() => setToast("")} className="ml-2 text-slate-400 hover:text-white" aria-label="Dismiss notification"><X size={15} /></button>
        </div>
      ) : null}

      {showHelp ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true" aria-labelledby="analytics-help-title">
          <div className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><HelpCircle size={20} /></span>
                <h2 id="analytics-help-title" className="mt-4 text-lg font-bold text-slate-900">Understanding your analytics</h2>
              </div>
              <button type="button" onClick={() => setShowHelp(false)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100" aria-label="Close help"><X size={18} /></button>
            </div>
            <div className="mt-4 space-y-3 text-xs leading-6 text-slate-600">
              <p><strong className="text-slate-800">Adherence:</strong> the share of dose records marked as taken or taken late out of the records currently included in the calculation.</p>
              <p><strong className="text-slate-800">Missed:</strong> a record marked missed by the app workflow. Please follow up with the patient rather than assuming the medicine was not taken.</p>
              <p><strong className="text-slate-800">Pending:</strong> a dose record that has not been confirmed or otherwise resolved.</p>
              <p><strong className="text-slate-800">Data source:</strong> this page currently uses demo data and browser local storage. Live analytics will be connected to dose_logs after backend integration.</p>
            </div>
            <button type="button" onClick={() => setShowHelp(false)} className="mt-5 w-full rounded-2xl bg-emerald-700 py-3 text-xs font-bold text-white hover:bg-emerald-800">Got it</button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
