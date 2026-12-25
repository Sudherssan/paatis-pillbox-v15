
"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarClock,
  ClipboardCheck,
  Download,
  Filter,
  MessageCircle,
  Phone,
  RefreshCw,
  Sparkles,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  Heart,
  Home,
  LogOut,
  Menu,
  MoreHorizontal,
  Pill,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/* ============================================================
   TYPES
============================================================ */

type DoseStatus = "taken" | "pending" | "missed";

type Patient = {
  id: string;
  name: string;
  age: number;
  relationship: string;
  location: string;
  initials: string;
  color: string;
  status: "healthy" | "attention";
  adherence: number;
  totalDoses: number;
  takenDoses: number;
  pendingDoses: number;
  missedDoses: number;
  lastActive: string;
};

type Medicine = {
  id: string;
  patientId: string;
  name: string;
  dosage: string;
  time: string;
  period: string;
  instructions: string;
  status: DoseStatus;
};

type ActivityItem = {
  id: string;
  patientName: string;
  patientInitials: string;
  message: string;
  time: string;
  type: "taken" | "missed" | "added" | "updated";
};

type ChartPoint = {
  day: string;
  adherence: number;
};

/* ============================================================
   MOCK DATA

   Replace these mock records with Supabase service calls
   when the backend integration is ready.
============================================================ */

const INITIAL_PATIENTS: Patient[] = [
  {
    id: "patient-001",
    name: "Paati",
    age: 72,
    relationship: "Grandmother",
    location: "Madurai, Tamil Nadu",
    initials: "P",
    color: "bg-rose-100 text-rose-700",
    status: "attention",
    adherence: 86,
    totalDoses: 35,
    takenDoses: 30,
    pendingDoses: 3,
    missedDoses: 2,
    lastActive: "12 minutes ago",
  },
  {
    id: "patient-002",
    name: "Raman",
    age: 68,
    relationship: "Grandfather",
    location: "Chennai, Tamil Nadu",
    initials: "R",
    color: "bg-sky-100 text-sky-700",
    status: "healthy",
    adherence: 96,
    totalDoses: 28,
    takenDoses: 27,
    pendingDoses: 1,
    missedDoses: 0,
    lastActive: "5 minutes ago",
  },
  {
    id: "patient-003",
    name: "Lakshmi",
    age: 65,
    relationship: "Mother",
    location: "Coimbatore, Tamil Nadu",
    initials: "L",
    color: "bg-violet-100 text-violet-700",
    status: "healthy",
    adherence: 93,
    totalDoses: 21,
    takenDoses: 19,
    pendingDoses: 2,
    missedDoses: 0,
    lastActive: "1 hour ago",
  },
];

const INITIAL_MEDICINES: Medicine[] = [
  {
    id: "dose-001",
    patientId: "patient-001",
    name: "Metformin",
    dosage: "500 mg",
    time: "08:00",
    period: "Morning",
    instructions: "After breakfast",
    status: "taken",
  },
  {
    id: "dose-002",
    patientId: "patient-001",
    name: "Amlodipine",
    dosage: "5 mg",
    time: "09:00",
    period: "Morning",
    instructions: "After breakfast",
    status: "taken",
  },
  {
    id: "dose-003",
    patientId: "patient-001",
    name: "Vitamin D3",
    dosage: "1000 IU",
    time: "13:00",
    period: "Afternoon",
    instructions: "After lunch",
    status: "pending",
  },
  {
    id: "dose-004",
    patientId: "patient-001",
    name: "Calcium",
    dosage: "500 mg",
    time: "14:00",
    period: "Afternoon",
    instructions: "After lunch",
    status: "missed",
  },
  {
    id: "dose-005",
    patientId: "patient-001",
    name: "Atorvastatin",
    dosage: "10 mg",
    time: "20:00",
    period: "Evening",
    instructions: "As prescribed",
    status: "pending",
  },
  {
    id: "dose-006",
    patientId: "patient-002",
    name: "Vitamin B12",
    dosage: "500 mcg",
    time: "08:30",
    period: "Morning",
    instructions: "After breakfast",
    status: "taken",
  },
  {
    id: "dose-007",
    patientId: "patient-002",
    name: "Multivitamin",
    dosage: "1 tablet",
    time: "13:00",
    period: "Afternoon",
    instructions: "After lunch",
    status: "pending",
  },
  {
    id: "dose-008",
    patientId: "patient-003",
    name: "Calcium",
    dosage: "500 mg",
    time: "09:00",
    period: "Morning",
    instructions: "After breakfast",
    status: "taken",
  },
];

const WEEKLY_DATA: ChartPoint[] = [
  { day: "Mon", adherence: 78 },
  { day: "Tue", adherence: 85 },
  { day: "Wed", adherence: 82 },
  { day: "Thu", adherence: 91 },
  { day: "Fri", adherence: 88 },
  { day: "Sat", adherence: 95 },
  { day: "Sun", adherence: 86 },
];

const INITIAL_ACTIVITY: ActivityItem[] = [
  {
    id: "activity-001",
    patientName: "Paati",
    patientInitials: "P",
    message: "confirmed Metformin 500 mg",
    time: "Today, 8:05 AM",
    type: "taken",
  },
  {
    id: "activity-002",
    patientName: "Raman",
    patientInitials: "R",
    message: "confirmed Vitamin B12",
    time: "Today, 8:34 AM",
    type: "taken",
  },
  {
    id: "activity-003",
    patientName: "Paati",
    patientInitials: "P",
    message: "missed the scheduled Calcium dose",
    time: "Today, 2:30 PM",
    type: "missed",
  },
  {
    id: "activity-004",
    patientName: "Lakshmi",
    patientInitials: "L",
    message: "confirmed Calcium 500 mg",
    time: "Today, 9:10 AM",
    type: "taken",
  },
];

/* ============================================================
   HELPERS
============================================================ */

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getStatusLabel(status: DoseStatus) {
  if (status === "taken") return "Taken";
  if (status === "missed") return "Missed";
  return "Pending";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/* ============================================================
   SIDEBAR NAVIGATION
============================================================ */

const NAVIGATION = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: Home,
    active: true,
  },
  {
    label: "Patients",
    href: "/dashboard/patients",
    icon: Users,
    active: false,
  },
  {
    label: "Medicines",
    href: "/dashboard/medicines",
    icon: Pill,
    active: false,
  },
  {
    label: "Prescriptions",
    href: "/prescriptions",
    icon: FileText,
    active: false,
  },
  {
    label: "Analytics",
    href: "/analytics",
    icon: Activity,
    active: false,
  },
];

/* ============================================================
   SIDEBAR
============================================================ */

function Sidebar({
  mobileOpen,
  onClose,
  onLogout,
}: {
  mobileOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}) {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-800 text-white">
              <Pill size={21} />
            </span>

            <div>
              <p className="text-[15px] font-extrabold tracking-tight text-slate-900">
                Paati&apos;s Pillbox
              </p>
              <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.17em] text-emerald-700">
                Caregiver portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.17em] text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {NAVIGATION.map((item) => {
              const Icon = item.icon;

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={onClose}
                  className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition ${
                    item.active
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    size={18}
                    className={
                      item.active
                        ? "text-emerald-700"
                        : "text-slate-400 group-hover:text-slate-700"
                    }
                  />
                  {item.label}

                  {item.label === "Prescriptions" && (
                    <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-700">
                      1
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="mt-9 px-5">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.17em] text-slate-400">
            Preferences
          </p>

          <a
            href="/settings"
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <Settings size={18} className="text-slate-400" />
            Settings
          </a>

          <a
            href="/help"
            className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <Heart size={18} className="text-slate-400" />
            Help & support
          </a>
        </div>

        <div className="mt-auto p-5">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-emerald-700" />
              <p className="text-xs font-bold text-emerald-950">
                Care connection
              </p>
            </div>

            <p className="mt-2 text-[11px] leading-5 text-emerald-800/75">
              Your family&apos;s care dashboard is ready. Keep everyone
              connected, one dose at a time.
            </p>

            <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Demo environment
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-700"
          >
            <LogOut size={18} />
            Sign out
          </button>

          <p className="mt-4 px-3 text-[10px] text-slate-400">
            Paati&apos;s Pillbox · Demo 2026
          </p>
        </div>
      </aside>
    </>
  );
}

/* ============================================================
   TOP BAR
============================================================ */

function TopBar({
  onMenu,
  onLogout,
  dateLabel,
}: {
  onMenu: () => void;
  onLogout: () => void;
  dateLabel: string;
}) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open navigation"
          className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div>
          <p className="text-sm font-bold text-slate-900">
            Caregiver overview
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {dateLabel || "Your family's care at a glance"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="text-[11px] font-semibold text-slate-600">
            Demo mode
          </span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((value) => !value)}
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50"
          >
            <Bell size={18} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 top-12 z-50 w-[290px] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-slate-900">
                  Notifications
                </p>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Close notifications"
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mt-4 flex gap-3 rounded-xl bg-red-50 p-3">
                <AlertTriangle
                  size={17}
                  className="mt-0.5 shrink-0 text-red-600"
                />
                <div>
                  <p className="text-xs font-bold text-red-800">
                    Missed dose alert
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-red-700">
                    Paati&apos;s Calcium dose needs attention.
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[10px] leading-5 text-slate-400">
                Demo notification. Real-time alerts will be connected
                during backend integration.
              </p>
            </div>
          )}
        </div>

        <div className="hidden h-9 w-px bg-slate-200 sm:block" />

        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-2 rounded-xl px-2 py-2 transition hover:bg-slate-50"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-extrabold text-emerald-800">
            M
          </span>
          <span className="hidden text-left sm:block">
            <span className="block text-xs font-bold text-slate-800">
              Meena
            </span>
            <span className="mt-0.5 block text-[10px] text-slate-400">
              Caregiver
            </span>
          </span>
          <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
        </button>
      </div>
    </header>
  );
}

/* ============================================================
   STAT CARD
============================================================ */

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
  trend,
  trendPositive,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: typeof Users;
  iconClass: string;
  trend?: string;
  trendPositive?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_5px_25px_-18px_rgba(15,23,42,0.2)] transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">{title}</p>
          <p className="mt-3 text-[30px] font-extrabold tracking-tight text-slate-950">
            {value}
          </p>
        </div>

        <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon size={20} />
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-[10px] text-slate-400">{description}</p>

        {trend && (
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-bold ${
              trendPositive ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {trendPositive ? (
              <ArrowUpRight size={12} />
            ) : (
              <ArrowDownRight size={12} />
            )}
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   PATIENT SELECTOR
============================================================ */

function PatientSelector({
  patients,
  selectedId,
  onSelect,
}: {
  patients: Patient[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState(false);

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedPatient = patients.find(
    (patient) => patient.id === selectedId
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left transition hover:border-emerald-300 sm:w-[230px]"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${selectedPatient?.color ?? "bg-slate-100 text-slate-600"}`}>
            {selectedPatient?.initials ?? "?"}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-bold text-slate-800">
              {selectedPatient?.name ?? "Select patient"}
            </span>
            <span className="block text-[10px] text-slate-400">
              {selectedPatient?.relationship ?? "Family member"}
            </span>
          </span>
        </span>
        <ChevronDown size={15} className="shrink-0 text-slate-400" />
      </button>

      {expanded && (
        <div className="absolute left-0 top-[calc(100%+8px)] z-40 w-full min-w-[260px] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          <div className="relative mb-2">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search family members"
              className="h-9 w-full rounded-lg bg-slate-50 pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          {filteredPatients.length === 0 ? (
            <p className="p-3 text-center text-xs text-slate-400">
              No family members found.
            </p>
          ) : (
            filteredPatients.map((patient) => (
              <button
                key={patient.id}
                type="button"
                onClick={() => {
                  onSelect(patient.id);
                  setExpanded(false);
                  setSearch("");
                }}
                className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition hover:bg-emerald-50 ${
                  selectedId === patient.id ? "bg-emerald-50" : ""
                }`}
              >
                <span className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${patient.color}`}>
                  {patient.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-slate-800">
                    {patient.name}
                  </span>
                  <span className="block text-[10px] text-slate-400">
                    {patient.location}
                  </span>
                </span>
                {selectedId === patient.id && (
                  <Check size={15} className="text-emerald-700" />
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   ADHERENCE CHART
============================================================ */

function AdherenceChart() {
  return (
    <div className="h-[245px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={WEEKLY_DATA}
          margin={{ top: 12, right: 8, left: -24, bottom: 0 }}
        >
          <defs>
            <linearGradient id="adherenceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#059669" stopOpacity={0.01} />
            </linearGradient>
          </defs>

          <CartesianGrid
            stroke="#eef2f0"
            strokeDasharray="4 5"
            vertical={false}
          />

          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            dy={10}
          />

          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#94a3b8", fontSize: 10 }}
            tickFormatter={(value: number) => `${value}%`}
          />

          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #e2e8f0",
              boxShadow: "0 8px 25px rgba(15,23,42,0.08)",
              fontSize: 12,
            }}
            formatter={(value) => [`${value}%`, "Adherence"]}
          />

          <Area
            type="monotone"
            dataKey="adherence"
            stroke="#047857"
            strokeWidth={2.5}
            fill="url(#adherenceGradient)"
            activeDot={{
              r: 5,
              fill: "#047857",
              stroke: "#ffffff",
              strokeWidth: 2,
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ============================================================
   STATUS BADGE
============================================================ */

function StatusBadge({ status }: { status: DoseStatus }) {
  const styles = {
    taken: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    pending: "bg-amber-50 text-amber-700 ring-amber-100",
    missed: "bg-red-50 text-red-700 ring-red-100",
  };

  const Icon =
    status === "taken"
      ? CheckCircle2
      : status === "missed"
        ? AlertCircle
        : Clock3;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${styles[status]}`}>
      <Icon size={11} />
      {getStatusLabel(status)}
    </span>
  );
}

/* ============================================================
   MEDICINE SCHEDULE
============================================================ */

function MedicineSchedule({
  medicines,
  selectedPatient,
  onMarkTaken,
}: {
  medicines: Medicine[];
  selectedPatient: Patient;
  onMarkTaken: (id: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | DoseStatus>("all");

  const patientMedicines = medicines
    .filter((medicine) => medicine.patientId === selectedPatient.id)
    .filter((medicine) => filter === "all" || medicine.status === filter)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_5px_25px_-18px_rgba(15,23,42,0.2)] sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">
            Today&apos;s medicine schedule
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Medicine activity for {selectedPatient.name}
          </p>
        </div>

        <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
          {(["all", "taken", "pending", "missed"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-lg px-3 py-1.5 text-[10px] font-bold capitalize transition ${
                filter === item
                  ? "bg-white text-emerald-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 divide-y divide-slate-100">
        {patientMedicines.length === 0 ? (
          <div className="py-10 text-center">
            <Pill size={26} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-600">
              No medicines in this filter
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try selecting another status.
            </p>
          </div>
        ) : (
          patientMedicines.map((medicine) => (
            <div
              key={medicine.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  medicine.status === "missed"
                    ? "bg-red-50 text-red-600"
                    : medicine.status === "taken"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                }`}>
                  <Pill size={19} />
                </span>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {medicine.name}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {medicine.dosage} · {medicine.instructions}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <div className="text-left sm:text-right">
                  <p className="text-xs font-bold text-slate-700">
                    {formatTime(medicine.time)}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {medicine.period}
                  </p>
                </div>

                <StatusBadge status={medicine.status} />

                {medicine.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => onMarkTaken(medicine.id)}
                    className="rounded-lg border border-emerald-200 px-2.5 py-2 text-[10px] font-bold text-emerald-800 transition hover:bg-emerald-50"
                  >
                    Demo confirm
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 border-t border-slate-100 pt-4">
        <a
          href="/dashboard/medicines"
          className="inline-flex items-center gap-2 text-xs font-bold text-emerald-800 transition hover:text-emerald-950"
        >
          View all medicines
          <ArrowRight size={14} />
        </a>
      </div>
    </section>
  );
}

/* ============================================================
   PATIENT SUMMARY CARD
============================================================ */

function PatientSummaryCard({
  patient,
  selected,
  onClick,
}: {
  patient: Patient;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
        selected
          ? "border-emerald-300 bg-emerald-50/50 shadow-sm"
          : "border-slate-200 bg-white hover:border-emerald-200"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-extrabold ${patient.color}`}>
          {patient.initials}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-slate-900">
            {patient.name}
          </p>
          <p className="mt-1 truncate text-[10px] text-slate-400">
            {patient.relationship} · {patient.age} years
          </p>
        </div>

        {selected && (
          <CheckCircle2 size={17} className="shrink-0 text-emerald-700" />
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[10px] font-medium text-slate-400">
          Weekly adherence
        </span>
        <span className="text-sm font-extrabold text-slate-800">
          {patient.adherence}%
        </span>
      </div>

      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-emerald-600 transition-all"
          style={{ width: `${patient.adherence}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-[10px]">
        <span className="text-slate-400">{patient.location}</span>
        <span
          className={
            patient.status === "attention"
              ? "font-bold text-amber-700"
              : "font-bold text-emerald-700"
          }
        >
          {patient.status === "attention" ? "Needs attention" : "On track"}
        </span>
      </div>
    </button>
  );
}

/* ============================================================
   ALERT PANEL
============================================================ */

function AlertPanel({ patient }: { patient: Patient }) {
  if (patient.missedDoses === 0) {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 size={19} className="mt-0.5 text-emerald-700" />
          <div>
            <p className="text-sm font-bold text-emerald-950">
              Everything looks good
            </p>
            <p className="mt-1 text-xs leading-5 text-emerald-800/75">
              No missed doses are recorded for {patient.name} in this demo
              schedule.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-red-100 bg-red-50/70 p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
          <AlertTriangle size={18} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-red-950">
              Missed dose needs attention
            </p>
            <span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-bold text-red-700 ring-1 ring-red-100">
              {patient.missedDoses} missed
            </span>
          </div>

          <p className="mt-2 text-xs leading-5 text-red-800/80">
            {patient.name} has a missed medicine in the current demo
            schedule. Please check in and follow the prescribed instructions.
          </p>

          <p className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold text-red-700">
            <Clock3 size={12} />
            Demo alert · Not a live notification
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   RECENT ACTIVITY
============================================================ */

function RecentActivity({ activities }: { activities: ActivityItem[] }) {
  const iconStyles = {
    taken: "bg-emerald-100 text-emerald-700",
    missed: "bg-red-100 text-red-700",
    added: "bg-sky-100 text-sky-700",
    updated: "bg-violet-100 text-violet-700",
  };

  const ActivityIcon = {
    taken: CheckCircle2,
    missed: AlertCircle,
    added: Plus,
    updated: Activity,
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_5px_25px_-18px_rgba(15,23,42,0.2)] sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">
            Recent activity
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Latest updates from your family
          </p>
        </div>

        <button
          type="button"
          aria-label="More activity options"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-50"
        >
          <MoreHorizontal size={19} />
        </button>
      </div>

      <div className="mt-5 space-y-5">
        {activities.map((activity) => {
          const Icon = ActivityIcon[activity.type];

          return (
            <div key={activity.id} className="flex gap-3">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconStyles[activity.type]}`}>
                <Icon size={16} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-xs leading-5 text-slate-700">
                  <span className="font-bold text-slate-900">
                    {activity.patientName}
                  </span>{" "}
                  {activity.message}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  {activity.time}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ============================================================
   QUICK ACTIONS
============================================================ */

function QuickActions() {
  const actions = [
    {
      title: "Add a patient",
      description: "Connect another family member",
      icon: Users,
      href: "/dashboard/patients",
      style: "bg-emerald-50 text-emerald-800",
    },
    {
      title: "Add medicine",
      description: "Create a medicine schedule",
      icon: Pill,
      href: "/dashboard/medicines",
      style: "bg-sky-50 text-sky-800",
    },
    {
      title: "Review prescription",
      description: "Upload and verify a prescription",
      icon: FileText,
      href: "/prescriptions",
      style: "bg-violet-50 text-violet-800",
    },
  ];

  return (
    <section>
      <h3 className="mb-4 text-base font-extrabold text-slate-900">
        Quick actions
      </h3>

      <div className="grid gap-3 sm:grid-cols-3">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <a
              key={action.title}
              href={action.href}
              className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${action.style}`}>
                <Icon size={19} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-slate-800">
                  {action.title}
                </span>
                <span className="mt-1 block text-[10px] leading-4 text-slate-400">
                  {action.description}
                </span>
              </span>

              <ArrowRight
                size={15}
                className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-emerald-700"
              />
            </a>
          );
        })}
      </div>
    </section>
  );
}


/* ============================================================
   EXTENDED CARE WORKSPACE
   These panels are local-demo interactions. Replace their data
   handlers with API/Supabase services during backend integration.
============================================================ */

function MiniMetric({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Activity;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold text-slate-500">{label}</p>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <Icon size={16} />
        </span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950">{value}</p>
      <p className="mt-1 text-[10px] leading-4 text-slate-400">{detail}</p>
    </div>
  );
}

function CareChecklist({
  patient,
  onOpenMedicines,
}: {
  patient: Patient;
  onOpenMedicines: () => void;
}) {
  const checks = [
    {
      title: "Review today's medicine schedule",
      detail: "Check the timing and confirmation status.",
      done: patient.pendingDoses === 0 && patient.missedDoses === 0,
    },
    {
      title: "Follow up on missed doses",
      detail: "Contact the patient and follow the prescription instructions.",
      done: patient.missedDoses === 0,
    },
    {
      title: "Check in with your family member",
      detail: "A quick call can help you stay connected.",
      done: false,
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">Care checklist</h3>
          <p className="mt-1 text-xs text-slate-400">A simple daily routine for {patient.name}</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-800">
          Daily care
        </span>
      </div>
      <div className="mt-5 space-y-3">
        {checks.map((item) => (
          <div key={item.title} className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5">
            <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${item.done ? "bg-emerald-100 text-emerald-700" : "bg-white text-slate-300 ring-1 ring-slate-200"}`}>
              {item.done ? <Check size={13} /> : <Clock3 size={13} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-800">{item.title}</p>
              <p className="mt-1 text-[10px] leading-4 text-slate-400">{item.detail}</p>
            </div>
            {!item.done && (
              <button type="button" onClick={onOpenMedicines} className="shrink-0 text-[10px] font-bold text-emerald-800 hover:underline">
                Review
              </button>
            )}
          </div>
        ))}
      </div>
      <p className="mt-4 text-[10px] leading-5 text-slate-400">
        Checklist suggestions are organizational prompts, not medical instructions.
      </p>
    </section>
  );
}

function FamilyCareTips({ patient }: { patient: Patient }) {
  const [expanded, setExpanded] = useState(false);
  const tips = [
    "Keep the medicine list and prescription details up to date.",
    "If a dose is missed, contact the patient and follow the clinician's or prescription's instructions. Do not double a dose unless specifically directed by a qualified clinician.",
    "Make sure the patient can read the medicine name, dose and timing comfortably.",
  ];

  return (
    <section className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Sparkles size={17} className="text-emerald-700" />
        <h3 className="text-sm font-extrabold text-emerald-950">A little care guidance</h3>
      </div>
      <p className="mt-3 text-xs leading-6 text-emerald-900/75">
        {patient.name}'s dashboard is a helpful place to stay organized. Keep communication simple, kind and consistent.
      </p>
      {expanded && (
        <ul className="mt-3 space-y-2.5">
          {tips.map((tip) => (
            <li key={tip} className="flex gap-2 text-[11px] leading-5 text-emerald-900/80">
              <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-700" />
              {tip}
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={() => setExpanded((value) => !value)} className="mt-4 text-[11px] font-bold text-emerald-800 hover:underline">
        {expanded ? "Show less" : "Read care tips"}
      </button>
    </section>
  );
}

function AddPatientDialog({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (patient: { name: string; age: number; relationship: string; location: string }) => void;
}) {
  const [name, setName] = useState("");
  const [age, setAge] = useState("65");
  const [relationship, setRelationship] = useState("Family member");
  const [location, setLocation] = useState("");

  useEffect(() => {
    if (!open) {
      setName("");
      setAge("65");
      setRelationship("Family member");
      setLocation("");
    }
  }, [open]);

  if (!open) return null;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAge = Number(age);
    if (!name.trim() || !Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) return;
    onAdd({ name: name.trim(), age: parsedAge, relationship, location: location.trim() || "Location not added" });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="add-patient-title">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">Family workspace</p>
            <h2 id="add-patient-title" className="mt-2 text-xl font-extrabold text-slate-950">Connect a family member</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">Add a demo profile to this local dashboard.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
        </div>
        <div className="mt-5 space-y-4">
          <label className="block text-xs font-bold text-slate-700">Full name
            <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter family member's name" className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-bold text-slate-700">Age
              <input required type="number" min="1" max="120" value={age} onChange={(event) => setAge(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-emerald-500" />
            </label>
            <label className="block text-xs font-bold text-slate-700">Relationship
              <select value={relationship} onChange={(event) => setRelationship(event.target.value)} className="mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:border-emerald-500">
                <option>Grandmother</option><option>Grandfather</option><option>Mother</option><option>Father</option><option>Spouse</option><option>Sibling</option><option>Family member</option>
              </select>
            </label>
          </div>
          <label className="block text-xs font-bold text-slate-700">City / location
            <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="e.g. Madurai, Tamil Nadu" className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm font-normal outline-none focus:border-emerald-500" />
          </label>
        </div>
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onClose} className="h-11 flex-1 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
          <button type="submit" className="h-11 flex-1 rounded-xl bg-emerald-800 text-xs font-bold text-white hover:bg-emerald-900">Add member</button>
        </div>
        <p className="mt-4 text-[10px] leading-5 text-slate-400">Demo only: this profile is stored in the page state and is not yet saved to a server.</p>
      </form>
    </div>
  );
}

function DashboardSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative w-full sm:max-w-sm">
      <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search family, medicines or activity..."
        aria-label="Search dashboard"
        className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-xs outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-50"
      />
    </div>
  );
}

/* ============================================================
   DASHBOARD PAGE
============================================================ */

export default function CaregiverDashboardPage() {
  const router = useRouter();

  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [medicines, setMedicines] = useState(INITIAL_MEDICINES);
  const [activities, setActivities] = useState(INITIAL_ACTIVITY);
  const [selectedPatientId, setSelectedPatientId] = useState("patient-001");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dateLabel, setDateLabel] = useState("");
  const [userName, setUserName] = useState("Meena");
  const [sessionReady, setSessionReady] = useState(false);
  const [dashboardSearch, setDashboardSearch] = useState("");
  const [addPatientOpen, setAddPatientOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [lastUpdated, setLastUpdated] = useState("Just now");

  /* ----------------------------------------------------------
     DEMO SESSION CHECK
  ---------------------------------------------------------- */

  useEffect(() => {
    const storedSession = localStorage.getItem("paati-demo-session");

    if (!storedSession) {
      router.replace("/login?role=caregiver");
      return;
    }

    try {
      const session = JSON.parse(storedSession);

      if (session.role !== "caregiver") {
        router.replace("/login?role=caregiver");
        return;
      }

      setUserName(session.name || "Meena");
      setSessionReady(true);
    } catch {
      localStorage.removeItem("paati-demo-session");
      router.replace("/login?role=caregiver");
    }

    setDateLabel(
      new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date())
    );
  }, [router]);

  /* ----------------------------------------------------------
     SELECTED PATIENT
  ---------------------------------------------------------- */

  const selectedPatient = useMemo(
    () =>
      patients.find((patient) => patient.id === selectedPatientId) ??
      patients[0],
    [patients, selectedPatientId]
  );

  /* ----------------------------------------------------------
     OVERALL STATS
  ---------------------------------------------------------- */

  const stats = useMemo(() => {
    const totalPatients = patients.length;

    const totalTaken = patients.reduce(
      (sum, patient) => sum + patient.takenDoses,
      0
    );

    const totalPending = patients.reduce(
      (sum, patient) => sum + patient.pendingDoses,
      0
    );

    const totalMissed = patients.reduce(
      (sum, patient) => sum + patient.missedDoses,
      0
    );

    const totalScheduled = totalTaken + totalPending + totalMissed;

    const adherence =
      totalScheduled === 0
        ? 0
        : Math.round((totalTaken / totalScheduled) * 100);

    return {
      totalPatients,
      totalTaken,
      totalPending,
      totalMissed,
      adherence,
    };
  }, [patients]);

  /* ----------------------------------------------------------
     MARK A DOSE TAKEN - LOCAL DEMO INTERACTION
  ---------------------------------------------------------- */

  const markDoseTaken = useCallback(
    (medicineId: string) => {
      const medicine = medicines.find((item) => item.id === medicineId);

      if (!medicine || medicine.status !== "pending") return;

      setMedicines((previous) =>
        previous.map((item) =>
          item.id === medicineId ? { ...item, status: "taken" } : item
        )
      );

      setPatients((previous) =>
        previous.map((patient) =>
          patient.id === medicine.patientId
            ? {
                ...patient,
                takenDoses: patient.takenDoses + 1,
                pendingDoses: Math.max(0, patient.pendingDoses - 1),
              }
            : patient
        )
      );

      const patient = patients.find(
        (item) => item.id === medicine.patientId
      );

      setActivities((previous) => [
        {
          id: `activity-${Date.now()}`,
          patientName: patient?.name ?? "Patient",
          patientInitials: patient?.initials ?? "?",
          message: `was marked as taken for ${medicine.name}`,
          time: "Just now",
          type: "taken",
        },
        ...previous,
      ]);
    },
    [medicines, patients]
  );

  /* ----------------------------------------------------------
     ADD FAMILY MEMBER + EXPORT + DEMO UTILITIES
  ---------------------------------------------------------- */

  const addPatient = useCallback(
    (details: { name: string; age: number; relationship: string; location: string }) => {
      const patient: Patient = {
        id: `patient-${Date.now()}`,
        name: details.name,
        age: details.age,
        relationship: details.relationship,
        location: details.location,
        initials: getInitials(details.name),
        color: "bg-amber-100 text-amber-800",
        status: "healthy",
        adherence: 100,
        totalDoses: 0,
        takenDoses: 0,
        pendingDoses: 0,
        missedDoses: 0,
        lastActive: "Just added",
      };
      setPatients((previous) => [...previous, patient]);
      setSelectedPatientId(patient.id);
      setActivities((previous) => [{
        id: `activity-${Date.now()}`,
        patientName: patient.name,
        patientInitials: patient.initials,
        message: "was added to your family care workspace",
        time: "Just now",
        type: "added",
      }, ...previous]);
      setToastMessage(`${patient.name} added to the demo workspace`);
      setLastUpdated("Just now");
    },
    []
  );

  const exportDashboardCsv = useCallback(() => {
    const rows = [
      ["Patient", "Medicine", "Dosage", "Scheduled time", "Instructions", "Status"],
      ...medicines.map((medicine) => {
        const patient = patients.find((item) => item.id === medicine.patientId);
        return [patient?.name ?? "Unknown", medicine.name, medicine.dosage, medicine.time, medicine.instructions, medicine.status];
      }),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `paatis-pillbox-demo-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setToastMessage("Medicine schedule exported as CSV");
  }, [medicines, patients]);

  const resetDemoData = useCallback(() => {
    setPatients(INITIAL_PATIENTS);
    setMedicines(INITIAL_MEDICINES);
    setActivities(INITIAL_ACTIVITY);
    setSelectedPatientId("patient-001");
    setDashboardSearch("");
    setToastMessage("Demo dashboard has been reset");
    setLastUpdated("Just now");
  }, []);

  /* ----------------------------------------------------------
     LOGOUT
  ---------------------------------------------------------- */

  const handleLogout = useCallback(() => {
    localStorage.removeItem("paati-demo-session");
    router.replace("/login?role=caregiver");
  }, [router]);

  useEffect(() => {
    if (!toastMessage) return;
    const timeout = window.setTimeout(() => setToastMessage(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [toastMessage]);

  const searchTerm = dashboardSearch.trim().toLowerCase();
  const matchingPatients = patients.filter((patient) =>
    `${patient.name} ${patient.relationship} ${patient.location}`.toLowerCase().includes(searchTerm)
  );
  const matchingMedicines = medicines.filter((medicine) => {
    const patient = patients.find((item) => item.id === medicine.patientId);
    return `${medicine.name} ${medicine.dosage} ${patient?.name ?? ""} ${medicine.instructions}`.toLowerCase().includes(searchTerm);
  });

  if (!sessionReady || !selectedPatient) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7faf8]">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
            <Pill size={23} />
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-600">
            Preparing your care dashboard...
          </p>
        </div>
      </main>
    );
  }

  /* ----------------------------------------------------------
     RENDER
  ---------------------------------------------------------- */

  return (
    <div className="min-h-screen bg-[#f7faf8]">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      <div className="min-h-screen lg:pl-[260px]">
        <TopBar
          onMenu={() => setMobileMenuOpen(true)}
          onLogout={handleLogout}
          dateLabel={dateLabel}
        />

        <main className="mx-auto max-w-[1600px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
          {/* Page introduction */}

          <div className="mb-8 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-emerald-800">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Family care dashboard
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-[34px]">
                Good day, {userName} <span aria-hidden="true">👋</span>
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
                Here&apos;s how your family is doing today. Every
                reminder, confirmation and little check-in makes a
                difference.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <PatientSelector
                patients={patients}
                selectedId={selectedPatientId}
                onSelect={setSelectedPatientId}
              />

              <button
                type="button"
                onClick={() => setAddPatientOpen(true)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 text-xs font-bold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-900"
              >
                <Plus size={15} />
                Add patient
              </button>
            </div>
          </div>

          {/* Dashboard tools */}
          <section className="mb-7 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <DashboardSearch value={dashboardSearch} onChange={setDashboardSearch} />
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[10px] text-slate-400">Updated {lastUpdated}</span>
              <button type="button" onClick={exportDashboardCsv} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-[11px] font-bold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800">
                <Download size={14} /> Export CSV
              </button>
              <button type="button" onClick={resetDemoData} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-[11px] font-bold text-slate-600 transition hover:bg-slate-50">
                <RefreshCw size={14} /> Reset demo
              </button>
            </div>
          </section>

          {/* Statistics */}

          <section className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Connected patients"
              value={stats.totalPatients}
              description="Family members in your care"
              icon={Users}
              iconClass="bg-sky-50 text-sky-700"
            />

            <StatCard
              title="Doses taken"
              value={stats.totalTaken}
              description="Recorded in the demo schedule"
              icon={CheckCircle2}
              iconClass="bg-emerald-50 text-emerald-700"
              trend="On track"
              trendPositive
            />

            <StatCard
              title="Pending doses"
              value={stats.totalPending}
              description="Awaiting confirmation"
              icon={Clock3}
              iconClass="bg-amber-50 text-amber-700"
            />

            <StatCard
              title="Missed doses"
              value={stats.totalMissed}
              description="Need caregiver attention"
              icon={AlertTriangle}
              iconClass="bg-red-50 text-red-700"
              trend={stats.totalMissed > 0 ? "Review needed" : "None"}
              trendPositive={stats.totalMissed === 0}
            />
          </section>

          {/* At-a-glance care metrics */}
          <section className="mb-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MiniMetric label="Taken today" value={`${stats.totalTaken}`} detail="Confirmed doses in this demo" icon={ClipboardCheck} />
            <MiniMetric label="Awaiting confirmation" value={`${stats.totalPending}`} detail="Check in when appropriate" icon={CalendarClock} />
            <MiniMetric label="Family members" value={`${stats.totalPatients}`} detail="Profiles in this workspace" icon={Users} />
            <MiniMetric label="Care status" value={stats.totalMissed > 0 ? "Review" : "On track"} detail="Based on illustrative demo records" icon={ShieldCheck} />
          </section>

          {/* Main dashboard grid */}

          <section className="mb-7 grid gap-5 xl:grid-cols-[1.5fr_0.9fr]">
            {/* Adherence chart */}

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_5px_25px_-18px_rgba(15,23,42,0.2)] sm:p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Weekly adherence
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Medicine confirmation trends over the last seven days
                  </p>
                </div>

                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-800">
                  <Activity size={12} />
                  Family overview
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400">
                    Overall adherence
                  </p>
                  <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-950">
                    {stats.adherence}%
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold text-slate-400">
                    Doses taken
                  </p>
                  <p className="mt-1 text-3xl font-extrabold tracking-tight text-emerald-700">
                    {stats.totalTaken}
                  </p>
                </div>

                <div className="hidden sm:block">
                  <p className="text-[10px] font-semibold text-slate-400">
                    Doses missed
                  </p>
                  <p className="mt-1 text-3xl font-extrabold tracking-tight text-red-600">
                    {stats.totalMissed}
                  </p>
                </div>
              </div>

              <div className="mt-3">
                <AdherenceChart />
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-4 text-[10px] text-slate-400">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-700" />
                  Doses confirmed
                </span>
                <span>Illustrative demo data</span>
              </div>
            </div>

            {/* Alert panel */}

            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_5px_25px_-18px_rgba(15,23,42,0.2)]">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Care alerts
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Keep an eye on your family
                    </p>
                  </div>

                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-700">
                    <Bell size={17} />
                  </span>
                </div>

                <AlertPanel patient={selectedPatient} />
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-800 to-teal-900 p-5 text-white shadow-lg shadow-emerald-900/10">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-emerald-50">
                    A little reminder
                  </span>
                  <Heart size={18} className="text-emerald-200" />
                </div>

                <p className="mt-5 max-w-[260px] text-lg font-extrabold leading-7">
                  Care is not measured in kilometres. It&apos;s measured
                  in the little things we remember.
                </p>

                <p className="mt-3 text-[11px] text-emerald-100/75">
                  Care beyond distance. One dose at a time.
                </p>
              </div>
            </div>
          </section>

          {/* Medicine schedule */}

          <section className="mb-7">
            <MedicineSchedule
              medicines={medicines}
              selectedPatient={selectedPatient}
              onMarkTaken={markDoseTaken}
            />
          </section>

          {/* Patient list and recent activity */}

          <section className="mb-7 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_5px_25px_-18px_rgba(15,23,42,0.2)] sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Your family
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Select a family member to view their schedule
                  </p>
                </div>

                <a
                  href="/dashboard/patients"
                  className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950"
                >
                  View all
                </a>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {patients.map((patient) => (
                  <PatientSummaryCard
                    key={patient.id}
                    patient={patient}
                    selected={patient.id === selectedPatientId}
                    onClick={() => setSelectedPatientId(patient.id)}
                  />
                ))}
              </div>
            </div>

            <RecentActivity activities={activities} />
          </section>

          {/* Quick actions */}

          <QuickActions />

          {/* Extended care tools */}
          <section className="mt-7 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
            <CareChecklist
              patient={selectedPatient}
              onOpenMedicines={() => router.push("/dashboard/medicines")}
            />
            <div className="space-y-5">
              <FamilyCareTips patient={selectedPatient} />
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2">
                  <MessageCircle size={17} className="text-emerald-700" />
                  <h3 className="text-sm font-extrabold text-slate-900">Stay connected</h3>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">A quick check-in can make a long-distance care routine feel closer.</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <a href="tel:" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-50 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100">
                    <Phone size={14} /> Call
                  </a>
                  <a href="mailto:" className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-50 text-[11px] font-bold text-slate-700 hover:bg-slate-100">
                    <MessageCircle size={14} /> Message
                  </a>
                </div>
                <p className="mt-3 text-[9px] text-slate-400">Add a real contact number or email during account setup. These demo links are placeholders.</p>
              </div>
            </div>
          </section>

          {dashboardSearch && (
            <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <Filter size={16} className="text-emerald-700" />
                <h3 className="text-sm font-extrabold text-slate-900">Search results</h3>
                <span className="text-[10px] text-slate-400">for “{dashboardSearch}”</span>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Family members ({matchingPatients.length})</p>
                  {matchingPatients.length ? matchingPatients.map((patient) => (
                    <button key={patient.id} type="button" onClick={() => setSelectedPatientId(patient.id)} className="mb-2 flex w-full items-center gap-3 rounded-xl bg-slate-50 p-3 text-left hover:bg-emerald-50">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${patient.color}`}>{patient.initials}</span>
                      <span><span className="block text-xs font-bold text-slate-800">{patient.name}</span><span className="text-[10px] text-slate-400">{patient.location}</span></span>
                    </button>
                  )) : <p className="text-xs text-slate-400">No matching family members.</p>}
                </div>
                <div>
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Medicines ({matchingMedicines.length})</p>
                  {matchingMedicines.length ? matchingMedicines.map((medicine) => (
                    <div key={medicine.id} className="mb-2 flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
                      <span><span className="block text-xs font-bold text-slate-800">{medicine.name}</span><span className="text-[10px] text-slate-400">{medicine.dosage} · {medicine.time}</span></span>
                      <StatusBadge status={medicine.status} />
                    </div>
                  )) : <p className="text-xs text-slate-400">No matching medicines.</p>}
                </div>
              </div>
            </section>
          )}

          {/* Footer */}

          <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-[10px] text-slate-400 sm:flex-row">
            <p>
              © 2026 Paati&apos;s Pillbox. Built with care.
            </p>
            <p>
              Demo dashboard · Data is illustrative and not a medical record.
            </p>
          </footer>
        </main>
      </div>

      <AddPatientDialog
        open={addPatientOpen}
        onClose={() => setAddPatientOpen(false)}
        onAdd={addPatient}
      />

      {toastMessage && (
        <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-[120] flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-2xl bg-slate-950 px-4 py-3 text-xs font-semibold text-white shadow-2xl">
          <CheckCircle2 size={17} className="shrink-0 text-emerald-400" />
          {toastMessage}
          <button type="button" onClick={() => setToastMessage("")} aria-label="Dismiss message" className="ml-1 text-slate-400 hover:text-white"><X size={14} /></button>
        </div>
      )}
    </div>
  );
}
