import type { AppNotification, DoseLog, Medicine } from "@/types";
import { createLocalId, getCurrentTimestamp } from "@/types";
import { readAppData, updateAppData } from "@/lib/storage";

export const DOSE_GRACE_MINUTES = 30;

function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseMedicineTimes(value: string): Array<{ hours: number; minutes: number }> {
  return value.split(/[,;]/).flatMap((part) => {
    const match = part.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return [];
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours < 1 || hours > 12 || minutes > 59) return [];
    const meridiem = match[3].toUpperCase();
    hours = (hours % 12) + (meridiem === "PM" ? 12 : 0);
    return [{ hours, minutes }];
  });
}

function isMedicineScheduledToday(medicine: Medicine, today: Date): boolean {
  const key = localDateKey(today);
  if (medicine.is_active === false || medicine.status === "paused" || medicine.status === "completed" || medicine.status === "discontinued") return false;
  if (medicine.start_date && medicine.start_date > key) return false;
  if (medicine.end_date && medicine.end_date < key) return false;
  const frequency = medicine.frequency.toLowerCase();
  if (frequency.includes("weekly")) return false; // No weekday is stored; never guess one.
  if (frequency.includes("every other day")) {
    const start = new Date(`${medicine.start_date || key}T12:00:00`);
    const current = new Date(`${key}T12:00:00`);
    const days = Math.floor((current.getTime() - start.getTime()) / 86_400_000);
    return days >= 0 && days % 2 === 0;
  }
  return true;
}

/** Creates today's dose records from the single explicit time stored on each medicine. Safe to run repeatedly. */
export function ensureTodayDoseRecords(now = new Date()): number {
  const data = readAppData();
  const today = localDateKey(now);
  const additions: DoseLog[] = [];

  for (const medicine of data.medicines) {
    if (!isMedicineScheduledToday(medicine, now)) continue;
    const times = parseMedicineTimes(medicine.time);
    for (const parsed of times) {
      const scheduled = new Date(now.getFullYear(), now.getMonth(), now.getDate(), parsed.hours, parsed.minutes, 0, 0);
      const iso = scheduled.toISOString();
      const exists = data.dose_logs.some((dose) =>
        dose.medicine_id === medicine.id && localDateKey(new Date(dose.scheduled_at)) === today &&
        new Date(dose.scheduled_at).getHours() === parsed.hours && new Date(dose.scheduled_at).getMinutes() === parsed.minutes
      );
      if (exists || additions.some((dose) => dose.medicine_id === medicine.id && new Date(dose.scheduled_at).getTime() === scheduled.getTime())) continue;
      additions.push({ id: createLocalId("dose"), medicine_id: medicine.id, status: "pending", taken_at: null, scheduled_at: iso, created_at: getCurrentTimestamp() });
    }
  }

  if (additions.length) {
    updateAppData((current) => ({ ...current, dose_logs: [...current.dose_logs, ...additions], updated_at: getCurrentTimestamp() }));
  }
  return additions.length;
}

/** Converts pending doses to missed after the 30-minute grace period and creates one alert per dose. */
export function processMissedDoseAlerts(now = new Date()): number {
  const data = readAppData();
  const threshold = now.getTime() - DOSE_GRACE_MINUTES * 60_000;
  const medicineById = new Map(data.medicines.map((medicine) => [medicine.id, medicine]));
  const pending = data.dose_logs.filter((dose) => dose.status === "pending" && new Date(dose.scheduled_at).getTime() < threshold);
  if (!pending.length) return 0;

  const missedIds = new Set(pending.map((dose) => dose.id));
  const existingAlerts = new Set(data.notifications.filter((item) => item.type === "dose_missed").map((item) => item.dose_id).filter(Boolean));
  const alerts: AppNotification[] = pending.filter((dose) => !existingAlerts.has(dose.id)).map((dose) => {
    const medicine = medicineById.get(dose.medicine_id);
    return {
      id: createLocalId("notification"), type: "dose_missed", title: "Missed medicine dose",
      message: medicine ? `${medicine.name} was not confirmed within 30 minutes of its scheduled time.` : "A scheduled medicine dose was not confirmed.",
      priority: "high", patient_id: medicine?.patient_id, medicine_id: dose.medicine_id,
      dose_id: dose.id, is_read: false, created_at: getCurrentTimestamp(),
    };
  });

  updateAppData((current) => ({
    ...current,
    dose_logs: current.dose_logs.map((dose) => missedIds.has(dose.id) ? { ...dose, status: "missed", taken_at: null } : dose),
    notifications: [...alerts, ...current.notifications],
    updated_at: getCurrentTimestamp(),
  }));
  return alerts.length;
}

/** Runs the two idempotent maintenance tasks used by the foreground app. */
export function runDoseAutomation(now = new Date()): { created: number; alerts: number } {
  const created = ensureTodayDoseRecords(now);
  const alerts = processMissedDoseAlerts(now);
  return { created, alerts };
}
