
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Search,
  Pill,
  Clock,
  CalendarDays,
  Edit3,
  Trash2,
  X,
  Check,
  AlertCircle,
  Filter,
  RefreshCw,
  ClipboardList,
  HeartPulse,
  ChevronDown,
  Info,
  ShieldCheck,
  Activity,
  Package,
  Utensils,
} from "lucide-react";

import MedicineForm from "@/components/medicines/MedicineForm";
import type { Medicine } from "@/types";
import { readAppData, updateAppData, subscribeToStorageChanges } from "@/lib/storage";

type FilterType = "all" | "active" | "expired";

const DEFAULT_PATIENT_ID = "";

function formatDate(value?: string | null) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getCategoryIcon(category?: string) {
  const value = (category ?? "").toLowerCase();

  if (value.includes("syrup")) return "Syrup";
  if (value.includes("drop")) return "Drops";
  if (value.includes("injection")) return "Injection";
  if (value.includes("capsule")) return "Capsule";
  if (value.includes("inhaler")) return "Inhaler";

  return "Tablet";
}

function isExpired(medicine: Medicine) {
  if (!medicine.end_date) return false;

  const endDate = new Date(medicine.end_date);
  endDate.setHours(23, 59, 59, 999);

  return endDate.getTime() < Date.now();
}

function getTimes(medicine: Medicine): string[] {
  const value = (medicine as Medicine & { times?: string[] }).times;

  if (Array.isArray(value)) return value;

  const singleTime = (medicine as Medicine & { time?: string }).time;

  return singleTime ? [singleTime] : [];
}

function formatTime(time: string) {
  if (!time) return "Time not set";

  const [hours, minutes] = time.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time;

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function MedicineStatus({ expired }: { expired: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
        expired
          ? "bg-rose-50 text-rose-700"
          : "bg-emerald-50 text-emerald-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          expired ? "bg-rose-500" : "bg-emerald-500"
        }`}
      />
      {expired ? "Expired" : "Active"}
    </span>
  );
}

function MedicineCard({
  medicine,
  onEdit,
  onDelete,
}: {
  medicine: Medicine;
  onEdit: (medicine: Medicine) => void;
  onDelete: (medicine: Medicine) => void;
}) {
  const expired = isExpired(medicine);
  const times = getTimes(medicine);

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Pill size={23} />
          </div>

          <div className="min-w-0">
            <h3 className="break-words text-base font-bold text-slate-900">
              {medicine.name}
            </h3>
            <p className="mt-1 text-sm font-semibold text-emerald-700">
              {medicine.dosage}
            </p>
          </div>
        </div>

        <MedicineStatus expired={expired} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
          <RefreshCw size={16} className="mt-0.5 shrink-0 text-slate-500" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Frequency
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {medicine.frequency || "Not specified"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3">
          <Package size={16} className="mt-0.5 shrink-0 text-slate-500" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Medicine type
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {getCategoryIcon(
                (medicine as Medicine & { category?: string }).category
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-500">
          <Clock size={14} />
          Scheduled times
        </p>

        {times.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {times.map((time, index) => (
              <span
                key={`${time}-${index}`}
                className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"
              >
                {formatTime(time)}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No times configured</p>
        )}
      </div>

      {medicine.instructions && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/60 p-3">
          <Info size={15} className="mt-0.5 shrink-0 text-blue-600" />
          <p className="text-xs leading-relaxed text-blue-800">
            {medicine.instructions}
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <CalendarDays size={13} />
          Starts: {formatDate(medicine.start_date)}
        </span>

        {medicine.end_date && (
          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} />
            Ends: {formatDate(medicine.end_date)}
          </span>
        )}
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => onEdit(medicine)}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
        >
          <Edit3 size={14} />
          Edit medicine
        </button>

        <button
          type="button"
          onClick={() => onDelete(medicine)}
          aria-label={`Delete ${medicine.name}`}
          className="flex items-center justify-center rounded-xl border border-rose-100 px-3 py-2.5 text-rose-600 transition hover:bg-rose-50"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </article>
  );
}

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Medicine | null>(null);
  const [toast, setToast] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(DEFAULT_PATIENT_ID);

  useEffect(() => {
    const sync = () => {
      try {
        setMedicines(readAppData().medicines);
      } catch (error) {
        console.error("Unable to load shared medicines:", error);
      } finally {
        setLoading(false);
      }
    };
    sync();
    return subscribeToStorageChanges(sync);
  }, []);

  const saveMedicines = useCallback((next: Medicine[]) => {
    setMedicines(next);
    const saved = updateAppData((current) => ({
      ...current,
      medicines: next,
    }));
    if (!saved) setToast("Unable to save changes in this browser.");
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timeout = window.setTimeout(() => setToast(""), 3000);

    return () => window.clearTimeout(timeout);
  }, [toast]);

  const activeMedicines = useMemo(
    () => medicines.filter((medicine) => !isExpired(medicine)),
    [medicines]
  );

  const expiredMedicines = useMemo(
    () => medicines.filter(isExpired),
    [medicines]
  );

  const filteredMedicines = useMemo(() => {
    const query = search.trim().toLowerCase();

    return medicines.filter((medicine) => {
      const matchesSearch =
        !query ||
        [
          medicine.name,
          medicine.dosage,
          medicine.frequency,
          medicine.instructions,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && !isExpired(medicine)) ||
        (filter === "expired" && isExpired(medicine));

      const medicinePatientId = (
        medicine as Medicine & { patient_id?: string; patientId?: string }
      ).patient_id ||
        (medicine as Medicine & { patientId?: string }).patientId;

      const matchesPatient =
        !selectedPatient || !medicinePatientId || medicinePatientId === selectedPatient;

      return matchesSearch && matchesFilter && matchesPatient;
    });
  }, [medicines, search, filter, selectedPatient]);

  const handleSuccess = useCallback(
    (medicine: Medicine) => {
      const exists = medicines.some((item) => item.id === medicine.id);

      const next = exists
        ? medicines.map((item) =>
            item.id === medicine.id ? medicine : item
          )
        : [medicine, ...medicines];

      saveMedicines(next);
      setFormOpen(false);
      setEditingMedicine(null);
      setToast(exists ? "Medicine updated successfully." : "Medicine added successfully.");
    },
    [medicines, saveMedicines]
  );

  const handleEdit = (medicine: Medicine) => {
    setEditingMedicine(medicine);
    setFormOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;

    const next = medicines.filter(
      (medicine) => medicine.id !== deleteTarget.id
    );

    saveMedicines(next);
    setDeleteTarget(null);
    setToast("Medicine removed from this demo list.");
  };

  const openNewMedicine = () => {
    setEditingMedicine(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingMedicine(null);
  };

  return (
    <main className="min-h-screen bg-[#f6f9f7] text-slate-800">
      <div className="mx-auto w-full max-w-[1500px] px-4 py-5 sm:px-6 lg:px-8">
        <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/dashboard"
              className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-emerald-700"
            >
              <ArrowLeft size={15} />
              Back to dashboard
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Pill size={24} />
              </div>

              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Medicine management
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Manage prescriptions and daily medicine schedules.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openNewMedicine}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <Plus size={18} />
            Add medicine
          </button>
        </header>

        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total medicines
              </span>
              <ClipboardList className="text-slate-400" size={20} />
            </div>
            <p className="mt-3 text-3xl font-black text-slate-900">
              {medicines.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Saved in this browser</p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Active medicines
              </span>
              <ShieldCheck className="text-emerald-600" size={20} />
            </div>
            <p className="mt-3 text-3xl font-black text-emerald-700">
              {activeMedicines.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Currently in schedule</p>
          </div>

          <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Expired medicines
              </span>
              <AlertCircle className="text-rose-500" size={20} />
            </div>
            <p className="mt-3 text-3xl font-black text-rose-600">
              {expiredMedicines.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">Review these prescriptions</p>
          </div>
        </section>

        <section className="mb-6 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-white p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
              <HeartPulse size={20} />
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-900">
                Keep every dose organised
              </h2>
              <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 sm:text-sm">
                Add medicines with their prescribed dosage, schedule and
                instructions. Always follow the prescription provided by the
                treating healthcare professional.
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
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search medicine, dosage or instructions..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                <Filter size={14} />
                Filter:
              </span>

              {(["all", "active", "expired"] as FilterType[]).map((item) => (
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
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Your medicines
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredMedicines.length} medicine
              {filteredMedicines.length === 1 ? "" : "s"} found
            </p>
          </div>

          <span className="rounded-lg bg-white px-3 py-2 text-[11px] font-semibold text-slate-500 shadow-sm">
            <Activity size={13} className="mr-1 inline" />
            Demo storage
          </span>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-100 border-t-emerald-700" />
            <p className="mt-4 text-sm font-semibold text-slate-500">
              Loading medicines...
            </p>
          </div>
        ) : filteredMedicines.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredMedicines.map((medicine) => (
              <MedicineCard
                key={medicine.id}
                medicine={medicine}
                onEdit={handleEdit}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Pill size={30} />
            </div>

            <h3 className="mt-5 text-lg font-black text-slate-900">
              {search || filter !== "all"
                ? "No matching medicines"
                : "No medicines added yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
              {search || filter !== "all"
                ? "Try changing your search or filter."
                : "Add the prescribed medicines to start organising the daily schedule."}
            </p>

            {!search && filter === "all" && (
              <button
                type="button"
                onClick={openNewMedicine}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"
              >
                <Plus size={17} />
                Add first medicine
              </button>
            )}
          </div>
        )}

        <section className="mt-7 rounded-2xl border border-amber-100 bg-amber-50/70 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0 text-amber-700"
            />
            <div>
              <h3 className="text-xs font-black text-amber-900">
                Medication safety reminder
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-amber-800">
                This page helps organise medication information. It does not
                determine doses or replace medical advice. Confirm medicine
                names, dosages and schedules against the original prescription.
                Do not change or stop medication without consulting the
                prescribing healthcare professional.
              </p>
            </div>
          </div>
        </section>
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
          <div className="mx-auto my-4 w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl sm:my-8">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  {editingMedicine ? "Edit medicine" : "Add a medicine"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the details from the prescription.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close medicine form"
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[calc(100vh-150px)] overflow-y-auto p-4 sm:p-7">
              <MedicineForm
                medicine={editingMedicine}
                patientId={selectedPatient}
                onSuccess={handleSuccess}
                onCancel={closeForm}
                submitLabel={
                  editingMedicine ? "Save changes" : "Add medicine"
                }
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
            aria-labelledby="delete-medicine-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Trash2 size={22} />
            </div>

            <h2
              id="delete-medicine-title"
              className="mt-4 text-lg font-black text-slate-900"
            >
              Remove this medicine?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              You are about to remove{" "}
              <strong className="text-slate-800">
                {deleteTarget.name}
              </strong>{" "}
              from this browser's demo list. This does not contact a pharmacy
              or change a real prescription.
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
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white hover:bg-rose-700"
              >
                Remove medicine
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
          <Check size={16} className="shrink-0 text-emerald-400" />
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
