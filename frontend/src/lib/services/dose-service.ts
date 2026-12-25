
import type {
  DoseLog,
  DoseStatus,
  Medicine,
  DoseWithMedicine,
} from "@/types";

import {
  readAppData,
  updateAppData,
} from "@/lib/storage";

import {
  createLocalId,
  getCurrentTimestamp,
  getLocalDateString,
} from "@/types";

// ============================================================
// TYPES
// ============================================================

export interface DoseServiceResult<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export interface DoseSearchOptions {
  patient_id?: string;
  medicine_id?: string;
  status?: DoseStatus;
  from_date?: string;
  to_date?: string;
  limit?: number;
}

export interface DailyDoseSummary {
  date: string;
  total: number;
  taken: number;
  pending: number;
  missed: number;
  late: number;
  skipped: number;
  percentage: number;
}

export interface WeeklyDoseSummary {
  from_date: string;
  to_date: string;
  total: number;
  taken: number;
  pending: number;
  missed: number;
  late: number;
  skipped: number;
  percentage: number;
  daily: DailyDoseSummary[];
}

export interface DoseWithMedicineDetails extends DoseWithMedicine {
  medicine: Medicine;
}

// ============================================================
// CONSTANTS
// ============================================================

/**
 * A dose becomes overdue 30 minutes after its scheduled time.
 *
 * This function only processes overdue records when called.
 * A backend scheduler is required for reliable alerts when
 * the application is closed.
 */
export const DOSE_GRACE_PERIOD_MINUTES = 30;

const VALID_DOSE_STATUSES: DoseStatus[] = [
  "pending",
  "taken",
  "missed",
  "late",
  "skipped",
];

// ============================================================
// INTERNAL HELPERS
// ============================================================

function success<T>(data: T): DoseServiceResult<T> {
  return {
    success: true,
    data,
    error: null,
  };
}

function failure<T>(message: string): DoseServiceResult<T> {
  return {
    success: false,
    data: null,
    error: message,
  };
}

function isValidDate(value: string): boolean {
  return !Number.isNaN(new Date(value).getTime());
}

function getPercentage(
  completed: number,
  total: number
): number {
  if (total === 0) return 0;

  return Math.round((completed / total) * 100);
}

function getDateKey(value: string): string {
  return value.slice(0, 10);
}

function isWithinDateRange(
  scheduledAt: string,
  fromDate?: string,
  toDate?: string
): boolean {
  const date = getDateKey(scheduledAt);

  if (fromDate && date < fromDate) return false;
  if (toDate && date > toDate) return false;

  return true;
}

function getDoseStatusCounts(doses: DoseLog[]) {
  return {
    total: doses.length,
    taken: doses.filter((dose) => dose.status === "taken").length,
    pending: doses.filter((dose) => dose.status === "pending").length,
    missed: doses.filter((dose) => dose.status === "missed").length,
    late: doses.filter((dose) => dose.status === "late").length,
    skipped: doses.filter((dose) => dose.status === "skipped").length,
  };
}

function sortByScheduledTime(doses: DoseLog[]): DoseLog[] {
  return [...doses].sort(
    (a, b) =>
      new Date(a.scheduled_at).getTime() -
      new Date(b.scheduled_at).getTime()
  );
}

function getMedicineForDose(
  dose: DoseLog,
  medicines: Medicine[]
): Medicine | undefined {
  return medicines.find(
    (medicine) => medicine.id === dose.medicine_id
  );
}

function enrichDose(
  dose: DoseLog,
  medicines: Medicine[]
): DoseWithMedicine | null {
  const medicine = getMedicineForDose(dose, medicines);

  if (!medicine) return null;

  return {
    ...dose,
    medicine,
    patient_id: medicine.patient_id,
  };
}

// ============================================================
// BASIC DOSE RETRIEVAL
// ============================================================

export function getAllDoseLogs(): DoseLog[] {
  const data = readAppData();

  return sortByScheduledTime(data.dose_logs);
}

export function getDoseById(
  doseId: string
): DoseLog | null {
  const data = readAppData();

  return (
    data.dose_logs.find((dose) => dose.id === doseId) ?? null
  );
}

export function getDosesByMedicine(
  medicineId: string
): DoseLog[] {
  const data = readAppData();

  return sortByScheduledTime(
    data.dose_logs.filter(
      (dose) => dose.medicine_id === medicineId
    )
  );
}

export function getDosesByPatient(
  patientId: string
): DoseWithMedicine[] {
  const data = readAppData();

  return data.dose_logs
    .map((dose) => enrichDose(dose, data.medicines))
    .filter(
      (dose): dose is DoseWithMedicine =>
        dose !== null && dose.patient_id === patientId
    )
    .sort(
      (a, b) =>
        new Date(a.scheduled_at).getTime() -
        new Date(b.scheduled_at).getTime()
    );
}

// ============================================================
// DOSE SEARCH
// ============================================================

export function searchDoseLogs(
  options: DoseSearchOptions = {}
): DoseLog[] {
  const data = readAppData();

  let results = [...data.dose_logs];

  if (options.medicine_id) {
    results = results.filter(
      (dose) => dose.medicine_id === options.medicine_id
    );
  }

  if (options.status) {
    results = results.filter(
      (dose) => dose.status === options.status
    );
  }

  if (options.from_date || options.to_date) {
    results = results.filter((dose) =>
      isWithinDateRange(
        dose.scheduled_at,
        options.from_date,
        options.to_date
      )
    );
  }

  if (options.patient_id) {
    const patientMedicineIds = new Set(
      data.medicines
        .filter(
          (medicine) => medicine.patient_id === options.patient_id
        )
        .map((medicine) => medicine.id)
    );

    results = results.filter((dose) =>
      patientMedicineIds.has(dose.medicine_id)
    );
  }

  results = sortByScheduledTime(results);

  if (options.limit !== undefined && options.limit >= 0) {
    results = results.slice(0, options.limit);
  }

  return results;
}

// ============================================================
// DOSES WITH MEDICINE DETAILS
// ============================================================

export function getDosesWithMedicines(): DoseWithMedicine[] {
  const data = readAppData();

  return data.dose_logs
    .map((dose) => enrichDose(dose, data.medicines))
    .filter(
      (dose): dose is DoseWithMedicine => dose !== null
    )
    .sort(
      (a, b) =>
        new Date(a.scheduled_at).getTime() -
        new Date(b.scheduled_at).getTime()
    );
}

export function getTodayDoses(
  patientId?: string
): DoseWithMedicine[] {
  const today = getLocalDateString();

  return getDosesWithMedicines().filter((dose) => {
    const isToday = getDateKey(dose.scheduled_at) === today;

    if (!isToday) return false;

    if (patientId && dose.patient_id !== patientId) {
      return false;
    }

    return true;
  });
}

// ============================================================
// CONFIRM A DOSE
// ============================================================

export function confirmDose(
  doseId: string
): DoseServiceResult<DoseLog> {
  const data = readAppData();

  const existingDose = data.dose_logs.find(
    (dose) => dose.id === doseId
  );

  if (!existingDose) {
    return failure("Dose record not found.");
  }

  if (existingDose.status === "taken") {
    return failure("This dose has already been confirmed.");
  }

  if (existingDose.status === "skipped") {
    return failure("This dose was skipped and cannot be confirmed.");
  }

  const now = getCurrentTimestamp();

  const scheduledTime = new Date(
    existingDose.scheduled_at
  ).getTime();

  const currentTime = new Date(now).getTime();

  const isLate =
    currentTime >
    scheduledTime + DOSE_GRACE_PERIOD_MINUTES * 60 * 1000;

  const updatedDose: DoseLog = {
    ...existingDose,
    status: isLate ? "late" : "taken",
    taken_at: now,
  };

  updateAppData((current) => ({
    ...current,
    dose_logs: current.dose_logs.map((dose) =>
      dose.id === doseId ? updatedDose : dose
    ),
    updated_at: now,
  }));

  return success(updatedDose);
}

// ============================================================
// MARK DOSE AS MISSED
// ============================================================

export function markDoseMissed(
  doseId: string
): DoseServiceResult<DoseLog> {
  const data = readAppData();

  const existingDose = data.dose_logs.find(
    (dose) => dose.id === doseId
  );

  if (!existingDose) {
    return failure("Dose record not found.");
  }

  if (existingDose.status !== "pending") {
    return failure(
      "Only pending doses can be marked as missed."
    );
  }

  const updatedDose: DoseLog = {
    ...existingDose,
    status: "missed",
    taken_at: null,
  };

  const now = getCurrentTimestamp();

  updateAppData((current) => ({
    ...current,
    dose_logs: current.dose_logs.map((dose) =>
      dose.id === doseId ? updatedDose : dose
    ),
    updated_at: now,
  }));

  return success(updatedDose);
}

// ============================================================
// PROCESS OVERDUE DOSES
// ============================================================

export function processOverdueDoses(
  patientId?: string
): DoseServiceResult<DoseLog[]> {
  const data = readAppData();

  const now = new Date();
  const nowTimestamp = now.getTime();

  const overdueDoses = data.dose_logs.filter((dose) => {
    if (dose.status !== "pending") return false;

    const medicine = data.medicines.find(
      (item) => item.id === dose.medicine_id
    );

    if (!medicine) return false;

    if (patientId && medicine.patient_id !== patientId) {
      return false;
    }

    const scheduledTime = new Date(
      dose.scheduled_at
    ).getTime();

    if (Number.isNaN(scheduledTime)) return false;

    const deadline =
      scheduledTime +
      DOSE_GRACE_PERIOD_MINUTES * 60 * 1000;

    return nowTimestamp > deadline;
  });

  if (overdueDoses.length === 0) {
    return success([]);
  }

  const overdueIds = new Set(
    overdueDoses.map((dose) => dose.id)
  );

  const updatedDoses = data.dose_logs.map((dose) => {
    if (!overdueIds.has(dose.id)) return dose;

    return {
      ...dose,
      status: "missed" as DoseStatus,
      taken_at: null,
    };
  });

  const nowIso = getCurrentTimestamp();

  updateAppData((current) => ({
    ...current,
    dose_logs: updatedDoses,
    updated_at: nowIso,
  }));

  return success(
    updatedDoses.filter((dose) => overdueIds.has(dose.id))
  );
}

// ============================================================
// CREATE DOSE
// ============================================================

export function createDose(
  medicineId: string,
  scheduledAt: string
): DoseServiceResult<DoseLog> {
  if (!isValidDate(scheduledAt)) {
    return failure("Invalid scheduled date or time.");
  }

  const data = readAppData();

  const medicine = data.medicines.find(
    (item) => item.id === medicineId
  );

  if (!medicine) {
    return failure("Medicine not found.");
  }

  const duplicate = data.dose_logs.some(
    (dose) =>
      dose.medicine_id === medicineId &&
      dose.scheduled_at === scheduledAt
  );

  if (duplicate) {
    return failure(
      "A dose already exists for this medicine and time."
    );
  }

  const newDose: DoseLog = {
    id: createLocalId(),
    medicine_id: medicineId,
    status: "pending",
    taken_at: null,
    scheduled_at: new Date(scheduledAt).toISOString(),
    created_at: getCurrentTimestamp(),
  };

  updateAppData((current) => ({
    ...current,
    dose_logs: [...current.dose_logs, newDose],
    updated_at: getCurrentTimestamp(),
  }));

  return success(newDose);
}

// ============================================================
// DAILY ADHERENCE SUMMARY
// ============================================================

export function getDailyDoseSummary(
  patientId: string,
  date: string = getLocalDateString()
): DailyDoseSummary {
  const doses = getDosesByPatient(patientId).filter(
    (dose) => getDateKey(dose.scheduled_at) === date
  );

  const counts = getDoseStatusCounts(doses);

  const completed = counts.taken + counts.late;

  return {
    date,
    ...counts,
    percentage: getPercentage(completed, counts.total),
  };
}

// ============================================================
// WEEKLY ADHERENCE SUMMARY
// ============================================================

export function getWeeklyDoseSummary(
  patientId: string,
  referenceDate: Date = new Date()
): WeeklyDoseSummary {
  const endDate = new Date(referenceDate);
  endDate.setHours(0, 0, 0, 0);

  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 6);

  const fromDate = getLocalDateString(startDate);
  const toDate = getLocalDateString(endDate);

  const daily: DailyDoseSummary[] = [];

  for (let index = 0; index < 7; index++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);

    const dateString = getLocalDateString(date);

    daily.push(
      getDailyDoseSummary(patientId, dateString)
    );
  }

  const allDoses = getDosesByPatient(patientId).filter(
    (dose) =>
      isWithinDateRange(
        dose.scheduled_at,
        fromDate,
        toDate
      )
  );

  const counts = getDoseStatusCounts(allDoses);

  const completed = counts.taken + counts.late;

  return {
    from_date: fromDate,
    to_date: toDate,
    ...counts,
    percentage: getPercentage(completed, counts.total),
    daily,
  };
}

// ============================================================
// MEDICINE ADHERENCE
// ============================================================

export function getMedicineAdherence(
  medicineId: string,
  fromDate?: string,
  toDate?: string
): number {
  const doses = getDosesByMedicine(medicineId).filter(
    (dose) =>
      isWithinDateRange(
        dose.scheduled_at,
        fromDate,
        toDate
      )
  );

  const completed = doses.filter(
    (dose) =>
      dose.status === "taken" || dose.status === "late"
  ).length;

  return getPercentage(completed, doses.length);
}

// ============================================================
// PATIENT ADHERENCE
// ============================================================

export function getPatientAdherence(
  patientId: string,
  fromDate?: string,
  toDate?: string
): number {
  const doses = getDosesByPatient(patientId).filter(
    (dose) =>
      isWithinDateRange(
        dose.scheduled_at,
        fromDate,
        toDate
      )
  );

  const completed = doses.filter(
    (dose) =>
      dose.status === "taken" || dose.status === "late"
  ).length;

  return getPercentage(completed, doses.length);
}

// ============================================================
// DOSE COUNTS
// ============================================================

export function getPendingDoseCount(
  patientId?: string
): number {
  const doses = patientId
    ? getDosesByPatient(patientId)
    : getAllDoseLogs();

  return doses.filter(
    (dose) => dose.status === "pending"
  ).length;
}

export function getMissedDoseCount(
  patientId?: string
): number {
  const doses = patientId
    ? getDosesByPatient(patientId)
    : getAllDoseLogs();

  return doses.filter(
    (dose) => dose.status === "missed"
  ).length;
}

export function getTodayDoseCounts(patientId: string) {
  const doses = getTodayDoses(patientId);

  return getDoseStatusCounts(doses);
}

// ============================================================
// RECENT DOSE ACTIVITY
// ============================================================

export function getRecentDoseActivity(
  patientId: string,
  limit: number = 10
): DoseWithMedicine[] {
  return getDosesByPatient(patientId)
    .filter((dose) => dose.status !== "pending")
    .sort((a, b) => {
      const aTime = a.taken_at
        ? new Date(a.taken_at).getTime()
        : new Date(a.scheduled_at).getTime();

      const bTime = b.taken_at
        ? new Date(b.taken_at).getTime()
        : new Date(b.scheduled_at).getTime();

      return bTime - aTime;
    })
    .slice(0, limit);
}

// ============================================================
// DOSE STATUS LABELS
// ============================================================

export function getDoseStatusText(
  status: DoseStatus
): string {
  const labels: Record<DoseStatus, string> = {
    pending: "Pending",
    taken: "Taken",
    missed: "Missed",
    late: "Taken late",
    skipped: "Skipped",
  };

  return labels[status];
}

// ============================================================
// GRACE PERIOD HELPERS
// ============================================================

export function getDoseDeadline(
  scheduledAt: string
): Date {
  const scheduled = new Date(scheduledAt);

  return new Date(
    scheduled.getTime() +
      DOSE_GRACE_PERIOD_MINUTES * 60 * 1000
  );
}

export function getGracePeriodRemaining(
  scheduledAt: string
): number {
  const deadline = getDoseDeadline(scheduledAt);
  const remaining = deadline.getTime() - Date.now();

  return Math.max(0, Math.ceil(remaining / 60000));
}

export function isDoseOverdue(
  dose: DoseLog,
  referenceTime: Date = new Date()
): boolean {
  if (dose.status !== "pending") return false;

  const scheduled = new Date(
    dose.scheduled_at
  ).getTime();

  if (Number.isNaN(scheduled)) return false;

  const deadline =
    scheduled +
    DOSE_GRACE_PERIOD_MINUTES * 60 * 1000;

  return referenceTime.getTime() > deadline;
}

// ============================================================
// VALIDATION HELPERS
// ============================================================

export function isValidDoseStatus(
  status: string
): status is DoseStatus {
  return VALID_DOSE_STATUSES.includes(
    status as DoseStatus
  );
}

export function canConfirmDose(
  dose: DoseLog
): boolean {
  return (
    dose.status === "pending" ||
    dose.status === "late"
  );
}

export function canMarkDoseMissed(
  dose: DoseLog
): boolean {
  return dose.status === "pending";
}
