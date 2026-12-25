
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useAppContext } from "@/context/AppContext";
import Link from "next/link";
import {
  ArrowLeft,
  Users,
  UserPlus,
  Search,
  MapPin,
  Calendar,
  Activity,
  HeartPulse,
  AlertCircle,
  CheckCircle2,
  Clock,
  Edit3,
  Trash2,
  X,
  Plus,
  Download,
  ChevronRight,
  Phone,
  Mail,
  ShieldCheck,
  ClipboardList,
  Pill,
  MoreHorizontal,
  Filter,
  Eye,
  Save,
  UserRound,
  TrendingUp,
  Info,
} from "lucide-react";

type PatientStatus = "healthy" | "attention";
type PatientFilter = "all" | "healthy" | "attention";

interface Patient {
  id: string;
  name: string;
  age: number;
  relationship: string;
  location: string;
  initials: string;
  color: string;
  status: PatientStatus;
  adherence: number;
  totalDoses: number;
  takenDoses: number;
  pendingDoses: number;
  missedDoses: number;
  lastActive: string;
  phone?: string;
  email?: string;
  notes?: string;
}

interface PatientFormData {
  name: string;
  age: string;
  relationship: string;
  location: string;
  phone: string;
  email: string;
  notes: string;
}

const STORAGE_KEY = "paati-pillbox-patients";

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

const EMPTY_FORM: PatientFormData = {
  name: "",
  age: "",
  relationship: "Grandmother",
  location: "",
  phone: "",
  email: "",
  notes: "",
};

const AVATAR_COLORS = [
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-amber-100 text-amber-800",
  "bg-emerald-100 text-emerald-700",
  "bg-pink-100 text-pink-700",
];

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function getRandomColor(index: number) {
  return AVATAR_COLORS[index % AVATAR_COLORS.length];
}

function getStatus(adherence: number): PatientStatus {
  return adherence >= 90 ? "healthy" : "attention";
}

function getAdherenceColor(value: number) {
  if (value >= 90) return "bg-emerald-500";
  if (value >= 75) return "bg-amber-500";
  return "bg-rose-500";
}

function StatusBadge({ status }: { status: PatientStatus }) {
  return status === "healthy" ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
      <CheckCircle2 size={13} />
      On track
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
      <AlertCircle size={13} />
      Needs attention
    </span>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
  tone: "green" | "blue" | "amber" | "rose";
}) {
  const tones = {
    green: "bg-emerald-50 text-emerald-700",
    blue: "bg-sky-50 text-sky-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {title}
        </p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={19} />
        </span>
      </div>
      <p className="mt-3 text-3xl font-black tracking-tight text-slate-900">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}

function PatientCard({
  patient,
  selected,
  onSelect,
  onEdit,
  onDelete,
}: {
  patient: Patient;
  selected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        selected
          ? "border-emerald-400 ring-2 ring-emerald-50"
          : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={onSelect}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-black ${patient.color}`}>
            {patient.initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-base font-black text-slate-900">
              {patient.name}
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              {patient.relationship} · {patient.age} years
            </span>
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${patient.name}`}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-700"
          >
            <Edit3 size={16} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete ${patient.name}`}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <StatusBadge status={patient.status} />
        <span className="text-[11px] text-slate-400">
          Active: {patient.lastActive}
        </span>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600">
            Dose adherence
          </span>
          <span className="text-sm font-black text-slate-900">
            {patient.adherence}%
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${getAdherenceColor(patient.adherence)}`}
            style={{
              width: `${Math.min(100, Math.max(0, patient.adherence))}%`,
            }}
          />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-emerald-50 p-3 text-center">
          <p className="text-lg font-black text-emerald-700">
            {patient.takenDoses}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-emerald-700">
            Taken
          </p>
        </div>
        <div className="rounded-xl bg-amber-50 p-3 text-center">
          <p className="text-lg font-black text-amber-700">
            {patient.pendingDoses}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-amber-700">
            Pending
          </p>
        </div>
        <div className="rounded-xl bg-rose-50 p-3 text-center">
          <p className="text-lg font-black text-rose-700">
            {patient.missedDoses}
          </p>
          <p className="mt-0.5 text-[10px] font-semibold text-rose-700">
            Missed
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-slate-500">
          <MapPin size={13} className="shrink-0" />
          {patient.location || "Location not added"}
        </span>
        <button
          type="button"
          onClick={onSelect}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900"
        >
          Details
          <ChevronRight size={14} />
        </button>
      </div>
    </article>
  );
}

function PatientForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Patient | null;
  onSave: (data: PatientFormData) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<PatientFormData>(() =>
    initial
      ? {
          name: initial.name,
          age: String(initial.age),
          relationship: initial.relationship,
          location: initial.location,
          phone: initial.phone ?? "",
          email: initial.email ?? "",
          notes: initial.notes ?? "",
        }
      : EMPTY_FORM
  );

  const [error, setError] = useState("");

  function update<K extends keyof PatientFormData>(
    key: K,
    value: PatientFormData[K]
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const age = Number(form.age);

    if (!form.name.trim()) {
      setError("Please enter the patient's name.");
      return;
    }

    if (!Number.isInteger(age) || age < 1 || age > 120) {
      setError("Please enter a valid age.");
      return;
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    onSave({ ...form, name: form.name.trim(), age: String(age) });
  }

  const fieldClass =
    "mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50";

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-bold text-slate-600">
          Patient's full name *
          <input
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Enter full name"
            className={fieldClass}
          />
        </label>

        <label className="text-xs font-bold text-slate-600">
          Age *
          <input
            required
            type="number"
            min="1"
            max="120"
            value={form.age}
            onChange={(e) => update("age", e.target.value)}
            placeholder="Enter age"
            className={fieldClass}
          />
        </label>

        <label className="text-xs font-bold text-slate-600">
          Relationship *
          <select
            value={form.relationship}
            onChange={(e) => update("relationship", e.target.value)}
            className={fieldClass}
          >
            {[
              "Grandmother",
              "Grandfather",
              "Mother",
              "Father",
              "Spouse",
              "Sibling",
              "Child",
              "Relative",
              "Friend",
              "Other",
            ].map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs font-bold text-slate-600">
          Location
          <input
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
            placeholder="City, State"
            className={fieldClass}
          />
        </label>

        <label className="text-xs font-bold text-slate-600">
          Phone number
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="Contact number"
            className={fieldClass}
          />
        </label>

        <label className="text-xs font-bold text-slate-600">
          Email address
          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="Email address"
            className={fieldClass}
          />
        </label>
      </div>

      <label className="block text-xs font-bold text-slate-600">
        Care notes
        <textarea
          rows={3}
          value={form.notes}
          onChange={(e) => update("notes", e.target.value)}
          placeholder="Optional notes for the caregiver..."
          className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm outline-none focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50"
        />
      </label>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"
        >
          <Save size={16} />
          {initial ? "Save changes" : "Add patient"}
        </button>
      </div>
    </form>
  );
}

export default function PatientsPage() {
  const { patients: appPatients, isLoading, addPatient, updatePatient, deletePatient, createPatientInvite, session } = useAppContext();
  const backendMode = Boolean(session && !session.isDemo);
  const [patients, setPatients] = useState<Patient[]>([]);
  const ready = !isLoading;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<PatientFilter>("all");
  const [selected, setSelected] = useState<Patient | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Patient | null>(null);
  const [toast, setToast] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [inviteBusy, setInviteBusy] = useState(false);

  useEffect(() => {
    const mapped: Patient[] = appPatients.map((patient, index) => ({
      id: patient.id,
      name: patient.name,
      age: patient.age,
      relationship: patient.relationship || "Family member",
      location: patient.location || "Location not added",
      initials: getInitials(patient.name),
      color: getRandomColor(index),
      status: "healthy",
      adherence: 0,
      totalDoses: 0,
      takenDoses: 0,
      pendingDoses: 0,
      missedDoses: 0,
      lastActive: "Not yet active",
      phone: patient.phone,
      email: patient.email,
      notes: patient.notes,
    }));
    setPatients(mapped);
    setSelected((current) => current ? mapped.find((item) => item.id === current.id) ?? null : null);
  }, [appPatients]);

  const persist = (next: Patient[]) => setPatients(next);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const totals = useMemo(() => {
    const taken = patients.reduce((sum, p) => sum + p.takenDoses, 0);
    const pending = patients.reduce((sum, p) => sum + p.pendingDoses, 0);
    const missed = patients.reduce((sum, p) => sum + p.missedDoses, 0);
    const scheduled = taken + pending + missed;

    return {
      total: patients.length,
      healthy: patients.filter((p) => p.status === "healthy").length,
      attention: patients.filter((p) => p.status === "attention").length,
      adherence: scheduled ? Math.round((taken / scheduled) * 100) : 0,
    };
  }, [patients]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return patients.filter((patient) => {
      const matchesSearch =
        !query ||
        [
          patient.name,
          patient.relationship,
          patient.location,
          patient.phone ?? "",
          patient.email ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesFilter =
        filter === "all" || patient.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [patients, search, filter]);

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(patient: Patient) {
    setEditing(patient);
    setFormOpen(true);
  }

  async function savePatient(data: PatientFormData) {
    const age = Number(data.age);

    if (editing) {
      const updated: Patient = {
        ...editing,
        name: data.name,
        age,
        relationship: data.relationship,
        location: data.location.trim() || "Location not added",
        initials: getInitials(data.name),
        phone: data.phone,
        email: data.email,
        notes: data.notes,
      };

      try {
        await updatePatient(editing.id, { name: data.name, age, relationship: data.relationship, location: data.location, phone: data.phone, email: data.email, notes: data.notes });
        const next = patients.map((p) => p.id === editing.id ? updated : p);
        persist(next);
        if (selected?.id === updated.id) setSelected(updated);
        setToast(`${updated.name}'s profile updated.`);
      } catch (error) {
        setToast(error instanceof Error ? error.message : "Could not update patient.");
        return;
      }
    } else {
      let patient: Patient;
      try {
        const created = await addPatient({ name: data.name, age, relationship: data.relationship, location: data.location, phone: data.phone, email: data.email });
        patient = {
        id: created.id,
        name: data.name,
        age,
        relationship: data.relationship,
        location: data.location.trim() || "Location not added",
        initials: getInitials(data.name),
        color: getRandomColor(patients.length),
        status: "healthy",
        adherence: 100,
        totalDoses: 0,
        takenDoses: 0,
        pendingDoses: 0,
        missedDoses: 0,
        lastActive: "Just added",
        phone: data.phone,
        email: data.email,
        notes: data.notes,
      };
      } catch (error) {
        setToast(error instanceof Error ? error.message : "Could not add patient.");
        return;
      }

      persist([...patients, patient]);
      setSelected(patient);
      setToast(`${patient.name} added to the patient list.`);
    }

    setFormOpen(false);
    setEditing(null);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    try { await deletePatient(deleteTarget.id); } catch (error) { setToast(error instanceof Error ? error.message : "Could not delete patient."); return; }
    const next = patients.filter((p) => p.id !== deleteTarget.id);
    persist(next);

    if (selected?.id === deleteTarget.id) setSelected(null);

    setToast(`${deleteTarget.name} removed from your patient records.`);
    setDeleteTarget(null);
  }

  function exportCsv() {
    const header = [
      "Name",
      "Age",
      "Relationship",
      "Location",
      "Phone",
      "Email",
      "Adherence",
      "Taken",
      "Pending",
      "Missed",
      "Status",
    ];

    const rows = patients.map((p) => [
      p.name,
      p.age,
      p.relationship,
      p.location,
      p.phone ?? "",
      p.email ?? "",
      `${p.adherence}%`,
      p.takenDoses,
      p.pendingDoses,
      p.missedDoses,
      p.status,
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `paatis-pillbox-patients-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setToast("Patient list exported.");
  }


  return (
    <main className="min-h-screen bg-[#f6f9f7] text-slate-800">
      <div className="mx-auto max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8">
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
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Users size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Patient management
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Manage the people connected to your family care workspace.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              <Download size={15} />
              Export CSV
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
            >
              <UserPlus size={17} />
              Add patient
            </button>
          </div>
        </header>

        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total patients"
            value={totals.total}
            description="People in your care workspace"
            icon={Users}
            tone="blue"
          />
          <StatCard
            title="On track"
            value={totals.healthy}
            description="Adherence at or above 90%"
            icon={CheckCircle2}
            tone="green"
          />
          <StatCard
            title="Needs attention"
            value={totals.attention}
            description="Profiles to review"
            icon={AlertCircle}
            tone="amber"
          />
          <StatCard
            title="Overall adherence"
            value={`${totals.adherence}%`}
            description="Based on displayed dose totals"
            icon={TrendingUp}
            tone="rose"
          />
        </section>

        <section className="mb-6 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-white p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
              <HeartPulse size={20} />
            </span>
            <div>
              <h2 className="text-sm font-black text-slate-900">
                Care for everyone, from one place
              </h2>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 sm:text-sm">
                Keep family profiles organised and review their medication
                adherence. Add accurate contact details so caregivers know how
                to reach the right person.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, relationship or location..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                <Filter size={14} />
                Filter
              </span>

              {(["all", "healthy", "attention"] as PatientFilter[]).map(
                (item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setFilter(item)}
                    className={`rounded-xl px-4 py-2.5 text-xs font-bold capitalize transition ${
                      filter === item
                        ? "bg-emerald-700 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
                    }`}
                  >
                    {item === "attention" ? "Needs attention" : item}
                  </button>
                )
              )}
            </div>
          </div>
        </section>

        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Family members
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filtered.length} of {patients.length} profiles
            </p>
          </div>

        </div>

        {!ready ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading patient profiles...
          </div>
        ) : filtered.length ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((patient) => (
              <PatientCard
                key={patient.id}
                patient={patient}
                selected={selected?.id === patient.id}
                onSelect={() => setSelected(patient)}
                onEdit={() => openEdit(patient)}
                onDelete={() => setDeleteTarget(patient)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
            <Users size={32} className="mx-auto text-slate-300" />
            <h3 className="mt-4 text-lg font-black text-slate-900">
              No patients found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try another search or add a new patient profile.
            </p>
            <button
              type="button"
              onClick={openAdd}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"
            >
              <Plus size={16} />
              Add patient
            </button>
          </div>
        )}

        {selected && (
          <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-center gap-3">
                <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-black ${selected.color}`}>
                  {selected.initials}
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    Selected patient
                  </p>
                  <h2 className="mt-1 text-xl font-black text-slate-900">
                    {selected.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {selected.relationship} · {selected.age} years old
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {backendMode && <button
                  type="button"
                  disabled={inviteBusy}
                  onClick={async () => {
                    setInviteBusy(true);
                    try {
                      const invite = await createPatientInvite(selected.id);
                      setInviteCode(invite.code);
                      setToast(`Invite created for ${invite.patient_name}. Share the code privately; it expires in 24 hours.`);
                    } catch (error) {
                      setToast(error instanceof Error ? error.message : "Could not create invite.");
                    } finally { setInviteBusy(false); }
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                >
                  <UserPlus size={14} />
                  {inviteBusy ? "Creating..." : "Create patient invite"}
                </button>}
                <button
                  type="button"
                  onClick={() => openEdit(selected)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  <Edit3 size={14} />
                  Edit profile
                </button>
                <Link
                  href="/dashboard/medicines"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  <Pill size={14} />
                  Manage medicines
                </Link>
              </div>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
              <div className="flex items-start gap-3">
                <MapPin size={17} className="mt-0.5 text-slate-400" />
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Location
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {selected.location || "Not added"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={17} className="mt-0.5 text-slate-400" />
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Phone
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {selected.phone || "Not added"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail size={17} className="mt-0.5 text-slate-400" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Email
                  </p>
                  <p className="mt-1 break-all text-sm font-semibold text-slate-700">
                    {selected.email || "Not added"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock size={17} className="mt-0.5 text-slate-400" />
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Last active
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {selected.lastActive}
                  </p>
                </div>
              </div>
            </div>

            {inviteCode && backendMode && (
              <div className="mx-5 mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 sm:mx-6">
                <p className="text-xs font-black text-emerald-900">One-time patient sign-in code</p>
                <p className="mt-2 break-all font-mono text-sm text-emerald-900">{inviteCode}</p>
                <button type="button" onClick={() => { void navigator.clipboard.writeText(inviteCode); setToast("Invite code copied."); }} className="mt-3 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white">Copy invite code</button>
                <p className="mt-2 text-xs text-emerald-800">Valid for 24 hours and usable once. Share it privately with the patient.</p>
              </div>
            )}
            {selected.notes && (
              <div className="mx-5 mb-5 rounded-xl bg-slate-50 p-4 sm:mx-6">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Care notes
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {selected.notes}
                </p>
              </div>
            )}

            <div className="border-t border-slate-100 bg-slate-50/70 p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <Activity size={17} className="text-emerald-700" />
                <h3 className="text-sm font-black text-slate-900">
                  Adherence overview
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-white p-4">
                  <p className="text-xs font-semibold text-slate-500">
                    Taken doses
                  </p>
                  <p className="mt-2 text-2xl font-black text-emerald-700">
                    {selected.takenDoses}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-4">
                  <p className="text-xs font-semibold text-slate-500">
                    Pending doses
                  </p>
                  <p className="mt-2 text-2xl font-black text-amber-600">
                    {selected.pendingDoses}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-4">
                  <p className="text-xs font-semibold text-slate-500">
                    Missed doses
                  </p>
                  <p className="mt-2 text-2xl font-black text-rose-600">
                    {selected.missedDoses}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="mt-7 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Info size={18} className="mt-0.5 shrink-0 text-blue-700" />
            <div>
              <h3 className="text-xs font-black text-blue-900">
                {backendMode ? "Connected patient records" : "Demo data and privacy"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-blue-800">
                {backendMode ? "Patient profiles are managed through your authenticated backend. Use the invitation action on a patient profile to link their separate patient login." : "Demo patient profiles are stored in this browser only and are not synchronised across devices. Do not enter real sensitive medical information into demo mode."}
              </p>
            </div>
          </div>
        </section>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
          <div className="mx-auto my-5 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  {editing ? "Edit patient profile" : "Add a family member"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the patient's basic details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close form"
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-5 sm:p-7">
              <PatientForm
                key={editing?.id ?? "new-patient"}
                initial={editing}
                onSave={savePatient}
                onCancel={() => {
                  setFormOpen(false);
                  setEditing(null);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-patient-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Trash2 size={22} />
            </div>
            <h2
              id="delete-patient-title"
              className="mt-4 text-lg font-black text-slate-900"
            >
              Remove this patient?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Remove{" "}
              <strong className="text-slate-800">{deleteTarget.name}</strong>{" "}
              from this browser's demo patient list?
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white hover:bg-rose-700"
              >
                Remove patient
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[70] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xl"
        >
          <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
          {toast}
          <button
            type="button"
            onClick={() => setToast("")}
            aria-label="Dismiss notification"
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </main>
  );
}
