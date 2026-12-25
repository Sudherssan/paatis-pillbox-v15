
"use client";

/* ============================================================
   PAATI'S PILLBOX
   FILE 8: APPLICATION HOOKS

   Location: src/hooks/useApp.ts

   Purpose:
   - Provide reusable access to AppContext.
   - Simplify patient and medicine lookups.
   - Provide role and authentication helpers.
   - Provide dose and adherence selectors.
   - Provide notification and accessibility helpers.

   These hooks do not create a second source of state.
   All application data comes from AppContext.
   ============================================================ */

import { useMemo } from "react";

import {
  useAppContext,
  useAppReady,
  useIsCaregiver,
  useIsPatient,
} from "@/context/AppContext";

import type {
  AppNotification,
  AppUser,
  DoseLog,
  DoseSummary,
  ID,
  Language,
  Medicine,
  Patient,
  UserPreferences,
} from "@/types";

// ============================================================
// 1. MAIN APPLICATION HOOK
// ============================================================

/**
 * Main hook for accessing the complete application context.
 *
 * Usage:
 * const { patients, medicines, addMedicine } = useApp();
 */
export function useApp() {
  return useAppContext();
}

// ============================================================
// 2. APPLICATION READINESS
// ============================================================

/**
 * Returns whether the application has completed initialization.
 */
export function useApplicationReady(): boolean {
  return useAppReady();
}

/**
 * Returns whether application data is currently loading.
 */
export function useAppLoading(): boolean {
  const { isLoading } = useAppContext();

  return isLoading;
}

/**
 * Returns the current application error, if any.
 */
export function useAppError(): string | null {
  const { error } = useAppContext();

  return error;
}

// ============================================================
// 3. AUTHENTICATION AND ROLE HOOKS
// ============================================================

/**
 * Returns the currently logged-in user.
 */
export function useCurrentUser(): AppUser | null {
  const { user } = useAppContext();

  return user;
}

/**
 * Returns the current session.
 */
export function useCurrentSession() {
  const { session } = useAppContext();

  return session;
}

/**
 * Returns whether a user is logged in.
 */
export function useIsAuthenticated(): boolean {
  const { user, session } = useAppContext();

  return Boolean(user && session);
}

/**
 * Returns whether the logged-in user is a caregiver.
 */
export function useCaregiverRole(): boolean {
  return useIsCaregiver();
}

/**
 * Returns whether the logged-in user is a patient.
 */
export function usePatientRole(): boolean {
  return useIsPatient();
}

/**
 * Returns the user's display name.
 */
export function useUserName(): string {
  const { user } = useAppContext();

  return user?.name ?? "Guest";
}

/**
 * Returns the user's email address.
 */
export function useUserEmail(): string {
  const { user } = useAppContext();

  return user?.email ?? "";
}

// ============================================================
// 4. PATIENT HOOKS
// ============================================================

/**
 * Returns all patients available in the current application.
 */
export function usePatients(): Patient[] {
  const { patients } = useAppContext();

  return patients;
}

/**
 * Returns the currently selected patient.
 */
export function useSelectedPatient(): Patient | null {
  const { selectedPatient } = useAppContext();

  return selectedPatient;
}

/**
 * Returns a patient using their ID.
 */
export function usePatientById(
  patientId: ID | null | undefined
): Patient | null {
  const { patients } = useAppContext();

  return useMemo(() => {
    if (!patientId) return null;

    return (
      patients.find((patient) => patient.id === patientId) ?? null
    );
  }, [patients, patientId]);
}

/**
 * Returns the number of registered patients.
 */
export function usePatientCount(): number {
  const { patients } = useAppContext();

  return patients.length;
}

/**
 * Returns the selected patient's ID.
 */
export function useSelectedPatientId(): ID | null {
  const { selectedPatient } = useAppContext();

  return selectedPatient?.id ?? null;
}

/**
 * Returns patient selection and management actions.
 */
export function usePatientActions() {
  const {
    selectPatient,
    addPatient,
    updatePatient,
    patients,
    selectedPatient,
  } = useAppContext();

  return {
    patients,
    selectedPatient,
    selectPatient,
    addPatient,
    updatePatient,
  };
}

// ============================================================
// 5. MEDICINE HOOKS
// ============================================================

/**
 * Returns every medicine in the application.
 */
export function useMedicines(): Medicine[] {
  const { medicines } = useAppContext();

  return medicines;
}

/**
 * Returns medicines belonging to a particular patient.
 */
export function usePatientMedicines(
  patientId: ID | null | undefined
): Medicine[] {
  const { medicines } = useAppContext();

  return useMemo(() => {
    if (!patientId) return [];

    return medicines.filter(
      (medicine) => medicine.patient_id === patientId
    );
  }, [medicines, patientId]);
}

/**
 * Returns medicines belonging to the currently selected patient.
 */
export function useSelectedPatientMedicines(): Medicine[] {
  const { medicines, selectedPatient } = useAppContext();

  return useMemo(() => {
    if (!selectedPatient) return [];

    return medicines.filter(
      (medicine) => medicine.patient_id === selectedPatient.id
    );
  }, [medicines, selectedPatient]);
}

/**
 * Returns a medicine using its ID.
 */
export function useMedicineById(
  medicineId: ID | null | undefined
): Medicine | null {
  const { medicines } = useAppContext();

  return useMemo(() => {
    if (!medicineId) return null;

    return (
      medicines.find((medicine) => medicine.id === medicineId) ?? null
    );
  }, [medicines, medicineId]);
}

/**
 * Returns only active medicines for a patient.
 *
 * Medicines without an explicit status are treated as active
 * for compatibility with older demo records.
 */
export function useActiveMedicines(
  patientId: ID | null | undefined
): Medicine[] {
  const patientMedicines = usePatientMedicines(patientId);

  return useMemo(() => {
    return patientMedicines.filter(
      (medicine) =>
        !medicine.status || medicine.status === "active"
    );
  }, [patientMedicines]);
}

/**
 * Returns the number of medicines for a patient.
 */
export function useMedicineCount(
  patientId: ID | null | undefined
): number {
  return usePatientMedicines(patientId).length;
}

/**
 * Returns medicine management actions.
 */
export function useMedicineActions() {
  const {
    addMedicine,
    updateMedicine,
    deleteMedicine,
  } = useAppContext();

  return {
    addMedicine,
    updateMedicine,
    deleteMedicine,
  };
}

// ============================================================
// 6. DOSE HOOKS
// ============================================================

/**
 * Returns all dose logs.
 */
export function useDoseLogs(): DoseLog[] {
  const { doseLogs } = useAppContext();

  return doseLogs;
}

/**
 * Returns dose logs belonging to a patient.
 *
 * The patient relationship is determined through the medicine
 * associated with each dose.
 */
export function usePatientDoseLogs(
  patientId: ID | null | undefined
): DoseLog[] {
  const { doseLogs, medicines } = useAppContext();

  return useMemo(() => {
    if (!patientId) return [];

    const patientMedicineIds = new Set(
      medicines
        .filter((medicine) => medicine.patient_id === patientId)
        .map((medicine) => medicine.id)
    );

    return doseLogs.filter((dose) =>
      patientMedicineIds.has(dose.medicine_id)
    );
  }, [doseLogs, medicines, patientId]);
}

/**
 * Returns dose logs for the currently selected patient.
 */
export function useSelectedPatientDoseLogs(): DoseLog[] {
  const { selectedPatient } = useAppContext();

  return usePatientDoseLogs(selectedPatient?.id);
}

/**
 * Returns a dose using its ID.
 */
export function useDoseById(
  doseId: ID | null | undefined
): DoseLog | null {
  const { doseLogs } = useAppContext();

  return useMemo(() => {
    if (!doseId) return null;

    return doseLogs.find((dose) => dose.id === doseId) ?? null;
  }, [doseLogs, doseId]);
}

/**
 * Returns the dose confirmation action.
 */
export function useDoseActions() {
  const { confirmDose } = useAppContext();

  return {
    confirmDose,
  };
}

/**
 * Returns the daily dose summary for a patient.
 */
export function usePatientDoseSummary(
  patientId: ID | null | undefined
): DoseSummary {
  const { getDoseSummary } = useAppContext();

  return useMemo(() => {
    if (!patientId) {
      return {
        total: 0,
        taken: 0,
        pending: 0,
        missed: 0,
        late: 0,
        skipped: 0,
        percentage: 0,
      };
    }

    return getDoseSummary(patientId);
  }, [getDoseSummary, patientId]);
}

/**
 * Returns the daily dose summary for the selected patient.
 */
export function useSelectedPatientDoseSummary(): DoseSummary {
  const { selectedPatient, getDoseSummary } = useAppContext();

  return useMemo(() => {
    if (!selectedPatient) {
      return {
        total: 0,
        taken: 0,
        pending: 0,
        missed: 0,
        late: 0,
        skipped: 0,
        percentage: 0,
      };
    }

    return getDoseSummary(selectedPatient.id);
  }, [getDoseSummary, selectedPatient]);
}

/**
 * Returns the number of pending doses for a patient.
 */
export function usePendingDoseCount(
  patientId: ID | null | undefined
): number {
  return usePatientDoseSummary(patientId).pending;
}

/**
 * Returns the number of missed doses for a patient.
 */
export function useMissedDoseCount(
  patientId: ID | null | undefined
): number {
  return usePatientDoseSummary(patientId).missed;
}

/**
 * Returns the adherence percentage for a patient.
 */
export function useAdherencePercentage(
  patientId: ID | null | undefined
): number {
  return usePatientDoseSummary(patientId).percentage;
}

// ============================================================
// 7. NOTIFICATION HOOKS
// ============================================================

/**
 * Returns all notifications.
 */
export function useNotifications(): AppNotification[] {
  const { notifications } = useAppContext();

  return notifications;
}

/**
 * Returns unread notifications.
 */
export function useUnreadNotifications(): AppNotification[] {
  const { notifications } = useAppContext();

  return useMemo(
    () => notifications.filter((notification) => !notification.is_read),
    [notifications]
  );
}

/**
 * Returns the number of unread notifications.
 */
export function useUnreadNotificationCount(): number {
  return useUnreadNotifications().length;
}

/**
 * Returns notifications associated with a patient.
 *
 * Notifications without a patient ID are excluded.
 */
export function usePatientNotifications(
  patientId: ID | null | undefined
): AppNotification[] {
  const { notifications } = useAppContext();

  return useMemo(() => {
    if (!patientId) return [];

    return notifications.filter(
      (notification) => notification.patient_id === patientId
    );
  }, [notifications, patientId]);
}

/**
 * Returns notification actions.
 */
export function useNotificationActions() {
  const {
    markNotificationRead,
    markAllNotificationsRead,
  } = useAppContext();

  return {
    markNotificationRead,
    markAllNotificationsRead,
  };
}

// ============================================================
// 8. LANGUAGE AND ACCESSIBILITY HOOKS
// ============================================================

/**
 * Returns the user's complete preference object.
 */
export function usePreferences(): UserPreferences {
  const { preferences } = useAppContext();

  return preferences;
}

/**
 * Returns the current language.
 */
export function useLanguage(): Language {
  const { preferences } = useAppContext();

  return preferences.language;
}

/**
 * Returns whether Tamil is currently selected.
 */
export function useIsTamil(): boolean {
  return useLanguage() === "ta";
}

/**
 * Returns accessibility preferences.
 */
export function useAccessibilitySettings() {
  const { preferences } = useAppContext();

  return preferences.accessibility;
}

/**
 * Returns whether large text is enabled.
 */
export function useLargeText(): boolean {
  const { preferences } = useAppContext();

  return preferences.accessibility.large_text;
}

/**
 * Returns whether high contrast is enabled.
 */
export function useHighContrast(): boolean {
  const { preferences } = useAppContext();

  return preferences.accessibility.high_contrast;
}

/**
 * Returns whether read-aloud is enabled.
 */
export function useReadAloudEnabled(): boolean {
  const { preferences } = useAppContext();

  return preferences.accessibility.read_aloud;
}

/**
 * Returns preference update actions.
 */
export function usePreferenceActions() {
  const { updatePreferences, setLanguage } = useAppContext();

  return {
    updatePreferences,
    setLanguage,
  };
}

// ============================================================
// 9. SELECTED PATIENT OVERVIEW
// ============================================================

/**
 * A combined overview for selected-patient dashboard widgets.
 */
export function useSelectedPatientOverview() {
  const {
    selectedPatient,
    medicines,
    doseLogs,
    getDoseSummary,
  } = useAppContext();

  return useMemo(() => {
    if (!selectedPatient) {
      return {
        patient: null,
        medicines: [],
        activeMedicines: [],
        doseSummary: {
          total: 0,
          taken: 0,
          pending: 0,
          missed: 0,
          late: 0,
          skipped: 0,
          percentage: 0,
        } satisfies DoseSummary,
        doseLogs: [],
        medicineCount: 0,
        activeMedicineCount: 0,
      };
    }

    const patientMedicines = medicines.filter(
      (medicine) => medicine.patient_id === selectedPatient.id
    );

    const activeMedicines = patientMedicines.filter(
      (medicine) =>
        !medicine.status || medicine.status === "active"
    );

    const medicineIds = new Set(
      patientMedicines.map((medicine) => medicine.id)
    );

    const patientDoses = doseLogs.filter((dose) =>
      medicineIds.has(dose.medicine_id)
    );

    return {
      patient: selectedPatient,
      medicines: patientMedicines,
      activeMedicines,
      doseSummary: getDoseSummary(selectedPatient.id),
      doseLogs: patientDoses,
      medicineCount: patientMedicines.length,
      activeMedicineCount: activeMedicines.length,
    };
  }, [
    selectedPatient,
    medicines,
    doseLogs,
    getDoseSummary,
  ]);
}

// ============================================================
// 10. CAREGIVER DASHBOARD OVERVIEW
// ============================================================

/**
 * Returns aggregate information for caregiver dashboard cards.
 *
 * This is a summary of currently loaded demo/application data.
 * It does not replace server-side analytics.
 */
export function useCaregiverOverview() {
  const {
    patients,
    medicines,
    doseLogs,
    notifications,
  } = useAppContext();

  return useMemo(() => {
    const patientIds = new Set(
      patients.map((patient) => patient.id)
    );

    const caregiverMedicines = medicines.filter((medicine) =>
      patientIds.has(medicine.patient_id)
    );

    const medicineIds = new Set(
      caregiverMedicines.map((medicine) => medicine.id)
    );

    const caregiverDoses = doseLogs.filter((dose) =>
      medicineIds.has(dose.medicine_id)
    );

    const taken = caregiverDoses.filter(
      (dose) => dose.status === "taken" || dose.status === "late"
    ).length;

    const missed = caregiverDoses.filter(
      (dose) => dose.status === "missed"
    ).length;

    const pending = caregiverDoses.filter(
      (dose) => dose.status === "pending"
    ).length;

    const completed = caregiverDoses.filter(
      (dose) =>
        dose.status === "taken" ||
        dose.status === "late" ||
        dose.status === "missed" ||
        dose.status === "skipped"
    ).length;

    const adherence = completed > 0
      ? Math.round((taken / completed) * 100)
      : 0;

    const unreadNotifications = notifications.filter(
      (notification) => !notification.is_read
    ).length;

    return {
      patientCount: patients.length,
      medicineCount: caregiverMedicines.length,
      doseCount: caregiverDoses.length,
      takenCount: taken,
      missedCount: missed,
      pendingCount: pending,
      adherencePercentage: adherence,
      unreadNotificationCount: unreadNotifications,
    };
  }, [patients, medicines, doseLogs, notifications]);
}

// ============================================================
// 11. QUICK ACTION HOOKS
// ============================================================

/**
 * Convenient collection of common dashboard actions.
 */
export function useDashboardActions() {
  const {
    selectPatient,
    addPatient,
    updatePatient,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    confirmDose,
    markNotificationRead,
    markAllNotificationsRead,
    refreshData,
    logout,
  } = useAppContext();

  return {
    selectPatient,
    addPatient,
    updatePatient,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    confirmDose,
    markNotificationRead,
    markAllNotificationsRead,
    refreshData,
    logout,
  };
}

// ============================================================
// 12. SAFE EMPTY-STATE HELPERS
// ============================================================

/**
 * Returns whether a patient has any medicines configured.
 */
export function useHasMedicines(
  patientId: ID | null | undefined
): boolean {
  return usePatientMedicines(patientId).length > 0;
}

/**
 * Returns whether a patient has any dose history.
 */
export function useHasDoseHistory(
  patientId: ID | null | undefined
): boolean {
  return usePatientDoseLogs(patientId).length > 0;
}

/**
 * Returns whether there are unread notifications.
 */
export function useHasUnreadNotifications(): boolean {
  return useUnreadNotificationCount() > 0;
}
