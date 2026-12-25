
import type {
  Medicine,
  MedicineFormData,
  MedicineStatus,
} from "@/types";

import {
  readAppData,
  updateAppData,
} from "@/lib/storage";

import {
  createLocalId,
  getCurrentTimestamp,
} from "@/types";

/**
 * Paati's Pillbox — Medicine Service
 *
 * Centralizes medicine CRUD operations.
 *
 * All operations use the shared local demo storage.
 * Replace the implementation with Supabase queries when
 * the backend is integrated.
 */

export interface MedicineServiceResult<T> {
  success: boolean;
  data: T | null;
  message: string;
}

export interface MedicineSearchOptions {
  patientId?: string;
  search?: string;
  includeInactive?: boolean;
}

type MedicineStatusFilter = MedicineStatus | "all";

/**
 * Return a consistent success response.
 */
function success<T>(
  data: T,
  message: string,
): MedicineServiceResult<T> {
  return {
    success: true,
    data,
    message,
  };
}

/**
 * Return a consistent error response.
 */
function failure<T>(
  message: string,
): MedicineServiceResult<T> {
  return {
    success: false,
    data: null,
    message,
  };
}

/**
 * Normalize text before searching.
 */
function normalize(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Determine whether a medicine is active.
 *
 * Older demo records may not have a status field.
 * Those records are treated as active for compatibility.
 */
function isActiveMedicine(medicine: Medicine): boolean {
  return (
    medicine.status === undefined ||
    medicine.status === "active"
  );
}

/**
 * Get every medicine in the application.
 */
export function getAllMedicines(): Medicine[] {
  return readAppData().medicines;
}

/**
 * Get all medicines belonging to one patient.
 *
 * By default, only active medicines are returned.
 * Set includeInactive to true to include paused,
 * completed and discontinued medicines as well.
 */
export function getMedicinesByPatient(
  patientId: string,
  options: { includeInactive?: boolean } = {},
): Medicine[] {
  if (!patientId) {
    return [];
  }

  const medicines = readAppData().medicines.filter(
    (medicine) => medicine.patient_id === patientId,
  );

  if (options.includeInactive) {
    return medicines;
  }

  return medicines.filter(isActiveMedicine);
}

/**
 * Find one medicine by its ID.
 */
export function getMedicineById(
  medicineId: string,
): Medicine | null {
  if (!medicineId) {
    return null;
  }

  return (
    readAppData().medicines.find(
      (medicine) => medicine.id === medicineId,
    ) ?? null
  );
}

/**
 * Search medicines by name, dosage, or instructions.
 *
 * A patient ID can optionally restrict the search.
 */
export function searchMedicines(
  options: MedicineSearchOptions = {},
): Medicine[] {
  const query = normalize(options.search ?? "");

  let medicines = readAppData().medicines;

  if (options.patientId) {
    medicines = medicines.filter(
      (medicine) => medicine.patient_id === options.patientId,
    );
  }

  if (!options.includeInactive) {
    medicines = medicines.filter(isActiveMedicine);
  }

  if (!query) {
    return medicines;
  }

  return medicines.filter((medicine) => {
    const searchableText = [
      medicine.name,
      medicine.dosage,
      medicine.frequency,
      medicine.time,
      medicine.instructions,
    ]
      .filter(Boolean)
      .join(" ");

    return normalize(searchableText).includes(query);
  });
}

/**
 * Add a medicine for a patient.
 *
 * The patient ID is passed separately so that a form cannot
 * accidentally create a medicine under the wrong patient.
 */
export function addMedicine(
  patientId: string,
  formData: MedicineFormData,
): MedicineServiceResult<Medicine> {
  if (!patientId) {
    return failure("Please select a patient.");
  }

  if (!formData.name?.trim()) {
    return failure("Please enter the medicine name.");
  }

  if (!formData.dosage?.trim()) {
    return failure("Please enter the medicine dosage.");
  }

  if (!formData.frequency?.trim()) {
    return failure("Please select the medicine frequency.");
  }

  if (!formData.time?.trim()) {
    return failure("Please select the medicine time.");
  }

  const currentData = readAppData();

  const normalizedPatientId = String(patientId).trim();
  const patientExists = currentData.patients.some(
    (patient) => String(patient.id).trim() === normalizedPatientId,
  );

  if (!patientExists) {
    return failure("The selected patient could not be found.");
  }

  const timestamp = getCurrentTimestamp();

  const medicine: Medicine = {
    id: createLocalId("medicine"),
    patient_id: patientId,
    name: formData.name.trim(),
    dosage: formData.dosage.trim(),
    frequency: formData.frequency,
    time: formData.time,
    instructions: formData.instructions?.trim() ?? "",
    start_date: formData.start_date,
    end_date: formData.end_date,
    created_at: timestamp,
    status: "active",
    category: formData.category,
    food_instruction: formData.food_instruction,
    prescribed_by: formData.prescribed_by,
    notes: formData.notes,
  };

  updateAppData((data) => ({
    ...data,
    medicines: [
      ...data.medicines,
      medicine,
    ],
  }));

  return success(
    medicine,
    "Medicine added successfully.",
  );
}

/**
 * Update an existing medicine.
 */
export function updateMedicine(
  medicineId: string,
  changes: Partial<MedicineFormData>,
): MedicineServiceResult<Medicine> {
  if (!medicineId) {
    return failure("A medicine ID is required.");
  }

  const currentData = readAppData();
  const existingMedicine = currentData.medicines.find(
    (medicine) => String(medicine.id) === String(medicineId),
  );

  if (!existingMedicine) {
    return failure("Medicine not found.");
  }

  if (
    changes.name !== undefined &&
    !changes.name.trim()
  ) {
    return failure("Medicine name cannot be empty.");
  }

  if (
    changes.dosage !== undefined &&
    !changes.dosage.trim()
  ) {
    return failure("Medicine dosage cannot be empty.");
  }

  const updatedMedicine: Medicine = {
    ...existingMedicine,
    ...changes,
    name:
      changes.name !== undefined
        ? changes.name.trim()
        : existingMedicine.name,
    dosage:
      changes.dosage !== undefined
        ? changes.dosage.trim()
        : existingMedicine.dosage,
    instructions:
      changes.instructions !== undefined
        ? changes.instructions.trim()
        : existingMedicine.instructions,
  };

  updateAppData((data) => ({
    ...data,
    medicines: data.medicines.map((medicine) =>
      medicine.id === medicineId
        ? updatedMedicine
        : medicine,
    ),
  }));

  return success(
    updatedMedicine,
    "Medicine details updated successfully.",
  );
}

/**
 * Pause a medicine instead of permanently deleting it.
 *
 * This preserves historical dose logs and analytics.
 */
export function deactivateMedicine(
  medicineId: string,
): MedicineServiceResult<Medicine> {
  const medicine = getMedicineById(medicineId);

  if (!medicine) {
    return failure("Medicine not found.");
  }

  if (medicine.status === "paused") {
    return success(
      medicine,
      "This medicine is already paused.",
    );
  }

  const updatedMedicine: Medicine = {
    ...medicine,
    status: "paused",
  };

  updateAppData((data) => ({
    ...data,
    medicines: data.medicines.map((item) =>
      item.id === medicineId
        ? updatedMedicine
        : item,
    ),
  }));

  return success(
    updatedMedicine,
    "Medicine has been paused.",
  );
}

/**
 * Reactivate a previously paused medicine.
 */
export function reactivateMedicine(
  medicineId: string,
): MedicineServiceResult<Medicine> {
  const medicine = getMedicineById(medicineId);

  if (!medicine) {
    return failure("Medicine not found.");
  }

  if (
    medicine.status === "completed" ||
    medicine.status === "discontinued"
  ) {
    return failure(
      "Completed or discontinued medicines cannot be automatically reactivated. Please create a new medicine record after verifying the prescription.",
    );
  }

  if (medicine.status === "active" || !medicine.status) {
    return success(
      medicine,
      "This medicine is already active.",
    );
  }

  const updatedMedicine: Medicine = {
    ...medicine,
    status: "active",
  };

  updateAppData((data) => ({
    ...data,
    medicines: data.medicines.map((item) =>
      item.id === medicineId
        ? updatedMedicine
        : item,
    ),
  }));

  return success(
    updatedMedicine,
    "Medicine has been reactivated.",
  );
}

/**
 * Update the status of a medicine.
 */
export function updateMedicineStatus(
  medicineId: string,
  status: MedicineStatus,
): MedicineServiceResult<Medicine> {
  const medicine = getMedicineById(medicineId);

  if (!medicine) {
    return failure("Medicine not found.");
  }

  const updatedMedicine: Medicine = {
    ...medicine,
    status,
  };

  updateAppData((data) => ({
    ...data,
    medicines: data.medicines.map((item) =>
      item.id === medicineId
        ? updatedMedicine
        : item,
    ),
  }));

  return success(
    updatedMedicine,
    `Medicine status updated to ${status}.`,
  );
}

/**
 * Permanently delete a medicine.
 *
 * This also deletes its associated dose logs in the demo.
 * Use deactivateMedicine() when historical records should remain.
 */
export function deleteMedicine(
  medicineId: string,
): MedicineServiceResult<string> {
  if (!medicineId) {
    return failure("A medicine ID is required.");
  }

  const currentData = readAppData();

  const exists = currentData.medicines.some(
    (medicine) => medicine.id === medicineId,
  );

  if (!exists) {
    return failure("Medicine not found.");
  }

  updateAppData((data) => ({
    ...data,
    medicines: data.medicines.filter(
      (medicine) => medicine.id !== medicineId,
    ),
    dose_logs: data.dose_logs.filter(
      (dose) => dose.medicine_id !== medicineId,
    ),
  }));

  return success(
    medicineId,
    "Medicine and its demo dose records were deleted.",
  );
}

/**
 * Count active medicines for a patient.
 */
export function getActiveMedicineCount(
  patientId: string,
): number {
  return getMedicinesByPatient(patientId).length;
}

/**
 * Get the number of active medicines across all patients.
 */
export function getTotalMedicineCount(): number {
  return getAllMedicines().filter(isActiveMedicine).length;
}

/**
 * Check whether a patient already has a medicine
 * with the same name and dosage.
 *
 * This is a warning helper, not a medical interaction checker.
 */
export function hasDuplicateMedicine(
  patientId: string,
  name: string,
  dosage: string,
  excludeMedicineId?: string,
): boolean {
  const normalizedName = normalize(name);
  const normalizedDosage = normalize(dosage);

  return getMedicinesByPatient(patientId).some(
    (medicine) =>
      medicine.id !== excludeMedicineId &&
      normalize(medicine.name) === normalizedName &&
      normalize(medicine.dosage) === normalizedDosage,
  );
}

/**
 * Get medicines scheduled for a particular time.
 *
 * The time value must match the format stored in Medicine.
 */
export function getMedicinesByTime(
  patientId: string,
  time: string,
): Medicine[] {
  return getMedicinesByPatient(patientId).filter(
    (medicine) => medicine.time === time,
  );
}

/**
 * Return the medicines currently due for a patient.
 *
 * This only compares the stored time string with the supplied
 * time. It does not create dose logs or send notifications.
 */
export function getMedicinesDueAt(
  patientId: string,
  time: string,
): Medicine[] {
  return getMedicinesByTime(patientId, time);
}

/**
 * Return medicines whose end date has passed.
 */
export function getExpiredMedicines(
  patientId: string,
  referenceDate = new Date(),
): Medicine[] {
  const today = referenceDate.toISOString().slice(0, 10);

  return getMedicinesByPatient(
    patientId,
    { includeInactive: true },
  ).filter((medicine) => {
    if (!medicine.end_date) {
      return false;
    }

    return medicine.end_date < today;
  });
}

/**
 * Return medicines that are currently within their date range.
 */
export function getCurrentMedicines(
  patientId: string,
  referenceDate = new Date(),
): Medicine[] {
  const today = referenceDate.toISOString().slice(0, 10);

  return getMedicinesByPatient(patientId).filter(
    (medicine) => {
      const startsOn =
        !medicine.start_date ||
        medicine.start_date <= today;

      const hasNotEnded =
        !medicine.end_date ||
        medicine.end_date >= today;

      return startsOn && hasNotEnded;
    },
  );
}

/**
 * Return a simple medicine summary for a patient.
 */
export function getMedicineSummary(patientId: string) {
  const medicines = getMedicinesByPatient(
    patientId,
    { includeInactive: true },
  );

  const active = medicines.filter(isActiveMedicine);

  const paused = medicines.filter(
    (medicine) => medicine.status === "paused",
  );

  const completed = medicines.filter(
    (medicine) => medicine.status === "completed",
  );

  const discontinued = medicines.filter(
    (medicine) => medicine.status === "discontinued",
  );

  return {
    total: medicines.length,
    active: active.length,
    paused: paused.length,
    completed: completed.length,
    discontinued: discontinued.length,
    // Kept for compatibility with the earlier summary shape.
    inactive: paused.length + completed.length + discontinued.length,
  };
}

/**
 * Filter medicines by a specific status.
 */
export function getMedicinesByStatus(
  patientId: string,
  status: MedicineStatusFilter,
): Medicine[] {
  const medicines = getMedicinesByPatient(
    patientId,
    { includeInactive: true },
  );

  if (status === "all") {
    return medicines;
  }

  return medicines.filter(
    (medicine) =>
      (medicine.status ?? "active") === status,
  );
}
