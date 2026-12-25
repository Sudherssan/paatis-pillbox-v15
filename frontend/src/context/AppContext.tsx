
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  AppContextValue,
  AppNotification,
  AppState,
  AppUser,
  DemoSession,
  DoseSummary,
  ID,
  Language,
  Medicine,
  MedicineFormData,
  Patient,
  PatientFormData,
  UserPreferences,
} from "@/types";

import {
  DEFAULT_USER_PREFERENCES,
  createLocalId,
  getCurrentTimestamp,
} from "@/types";

import {
  readAppData,
  updateAppData,
  subscribeToStorageChanges,
} from "@/lib/storage";

import {
  getDemoSession,
  logoutDemo,
} from "@/lib/auth";
import { backendApi, clearBackendAccessToken, getBackendAccessToken } from "@/lib/backend-api";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

import {
  addMedicine as serviceAddMedicine,
  updateMedicine as serviceUpdateMedicine,
  deleteMedicine as serviceDeleteMedicine,
} from "@/lib/services/medicine-service";

import {
  confirmDose as serviceConfirmDose,
  getDailyDoseSummary,
} from "@/lib/services/dose-service";

// ============================================================
// CONTEXT
// ============================================================

const AppContext = createContext<AppContextValue | undefined>(
  undefined
);

// ============================================================
// CONSTANTS
// ============================================================

const PREFERENCES_STORAGE_KEY = "paati-pillbox-preferences";

function isAuthenticatedBackendSession(): boolean {
  const session = getDemoSession() as (DemoSession & { isDemo?: boolean }) | null;
  return Boolean(session && !session.isDemo && getBackendAccessToken());
}

function mapBackendMedicine(item: import("@/lib/backend-api").BackendMedicine): Medicine {
  return {
    id: item.id,
    patient_id: item.patient_id,
    name: item.name,
    dosage: item.dosage,
    frequency: item.frequency,
    time: item.time,
    instructions: item.instructions ?? "",
    start_date: item.start_date ?? new Date().toISOString().slice(0, 10),
    end_date: item.end_date,
    created_at: new Date().toISOString(),
    is_active: true,
  };
}

function mapBackendDose(item: import("@/lib/backend-api").BackendDose): import("@/types").DoseLog {
  return {
    id: item.id,
    medicine_id: item.medicine_id,
    scheduled_at: item.scheduled_at,
    status: item.status,
    taken_at: item.taken_at,
    created_at: item.scheduled_at,
  };
}


const DEFAULT_APP_STATE: AppState = {
  user: null,
  session: null,
  patients: [],
  selectedPatient: null,
  medicines: [],
  doseLogs: [],
  prescriptions: [],
  notifications: [],
  preferences: DEFAULT_USER_PREFERENCES,
  isLoading: true,
  error: null,
};

// ============================================================
// INTERNAL HELPERS
// ============================================================

function createUserFromSession(
  session: DemoSession | null
): AppUser | null {
  if (!session) return null;

  return {
    id: session.id,
    name: session.name,
    email: session.email,
    role: session.role,
  };
}

function loadPreferences(): UserPreferences {
  if (typeof window === "undefined") {
    return DEFAULT_USER_PREFERENCES;
  }

  try {
    const stored = localStorage.getItem(
      PREFERENCES_STORAGE_KEY
    );

    if (!stored) return DEFAULT_USER_PREFERENCES;

    const parsed = JSON.parse(stored) as Partial<UserPreferences>;

    return {
      ...DEFAULT_USER_PREFERENCES,
      ...parsed,
      accessibility: {
        ...DEFAULT_USER_PREFERENCES.accessibility,
        ...(parsed.accessibility ?? {}),
      },
    };
  } catch {
    return DEFAULT_USER_PREFERENCES;
  }
}

function savePreferences(
  preferences: UserPreferences
): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify(preferences)
    );

    window.dispatchEvent(
      new CustomEvent("paati-preferences-updated", {
        detail: preferences,
      })
    );
  } catch (error) {
    console.error("Could not save preferences:", error);
  }
}

function getInitialSelectedPatient(
  patients: Patient[],
  session: DemoSession | null
): Patient | null {
  if (patients.length === 0) return null;

  if (session?.patient_id) {
    const linkedPatient = patients.find(
      (patient) => patient.id === session.patient_id
    );

    if (linkedPatient) return linkedPatient;
  }

  return patients[0];
}

function createNotification(
  type: AppNotification["type"],
  title: string,
  message: string,
  patientId?: ID,
  medicineId?: ID
): AppNotification {
  return {
    id: createLocalId("notification"),
    type,
    title,
    message,
    priority:
      type === "dose_missed" ? "high" : "normal",
    patient_id: patientId,
    medicine_id: medicineId,
    is_read: false,
    created_at: getCurrentTimestamp(),
  };
}


function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof Error) return error.message;

  return fallback;
}

// ============================================================
// PROVIDER PROPS
// ============================================================

interface AppProviderProps {
  children: ReactNode;
}

// ============================================================
// APP PROVIDER
// ============================================================

export function AppProvider({
  children,
}: AppProviderProps) {
  const [state, setState] = useState<AppState>(
    DEFAULT_APP_STATE
  );

  // ----------------------------------------------------------
  // INITIALIZATION
  // ----------------------------------------------------------

  const refreshData = useCallback(async () => {
    try {
      const storedData = readAppData();

      const rawSession = getDemoSession();

      // The auth service stores a demo session.
      // Its structure is aligned with DemoSession.
      const session = rawSession
        ? (rawSession as DemoSession)
        : null;

      const user = createUserFromSession(session);

      const preferences = loadPreferences();

      let patients = storedData.patients;
      let medicines = storedData.medicines;
      let doseLogs = storedData.dose_logs;

      // In backend-auth mode, the authenticated API is the source of truth.
      // Keep local demo storage untouched so switching modes cannot mix accounts.
      if (session && !session.isDemo && getBackendAccessToken()) {
        const remotePatients = await backendApi.patients();
        patients = remotePatients.patients.map((item) => ({
          id: item.id, name: item.name, age: item.age ?? 0,
          owner_id: item.owner_id, created_at: new Date().toISOString(), is_active: true,
        }));
        const preferred = session.patient_id
          ? patients.find((item) => item.id === session.patient_id)
          : undefined;
        const target = preferred ?? patients[0];
        if (target) {
          const dashboard = await backendApi.dashboard(target.id);
          medicines = dashboard.medicines.map((item) => ({
            id: item.id, patient_id: item.patient_id, name: item.name,
            dosage: item.dosage, frequency: item.frequency, time: item.time,
            instructions: item.instructions ?? "", start_date: item.start_date ?? new Date().toISOString().slice(0,10),
            end_date: item.end_date, created_at: new Date().toISOString(), is_active: true,
          }));
          doseLogs = dashboard.doses.map((item) => ({
            id: item.id, medicine_id: item.medicine_id, scheduled_at: item.scheduled_at,
            status: item.status, taken_at: item.taken_at,
            created_at: item.scheduled_at,
          }));
        } else {
          medicines = [];
          doseLogs = [];
        }
      }

      const selectedPatient = getInitialSelectedPatient(patients, session);

      setState((previous) => ({
        ...previous,
        user,
        session,
        patients,
        selectedPatient,
        medicines,
        doseLogs,
        prescriptions: storedData.prescriptions,
        notifications: storedData.notifications,
        preferences,
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      console.error("App initialization failed:", error);

      setState((previous) => ({
        ...previous,
        isLoading: false,
        error: getErrorMessage(
          error,
          "Unable to load application data."
        ),
      }));
    }
  }, []);

  useEffect(() => {
    refreshData();

    const unsubscribe = subscribeToStorageChanges(() => {
      void refreshData();
    });
    const refreshRemote = () => {
      const session = getDemoSession();
      if (session && !session.isDemo && document.visibilityState === "visible") void refreshData();
    };
    const poll = window.setInterval(refreshRemote, 30000);
    window.addEventListener("focus", refreshRemote);
    window.addEventListener("paati-auth-changed", refreshRemote);

    const handlePreferencesUpdate = () => {
      setState((previous) => ({
        ...previous,
        preferences: loadPreferences(),
      }));
    };

    window.addEventListener(
      "paati-preferences-updated",
      handlePreferencesUpdate
    );

    return () => {
      unsubscribe();
      window.clearInterval(poll);
      window.removeEventListener("focus", refreshRemote);
      window.removeEventListener("paati-auth-changed", refreshRemote);
      window.removeEventListener(
        "paati-preferences-updated",
        handlePreferencesUpdate
      );
    };
  }, [refreshData]);

  // Realtime: update both caregiver and patient screens when shared rows change.
  // The backend remains the source of truth; each event triggers a fresh, authorized API read.
  useEffect(() => {
    if (!state.user || state.session?.isDemo || !getBackendAccessToken()) return;
    const patientId = state.selectedPatient?.id;
    if (!patientId) return;
    const supabase = getSupabaseBrowserClient();
    const accessToken = getBackendAccessToken();
    if (!supabase || !accessToken) return;
    // Wait until the backend-issued Supabase JWT is installed before joining a channel.
    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;
    void supabase.realtime.setAuth(accessToken).then(() => {
      if (cancelled) return;
      channel = supabase.channel(`paati-live-${patientId}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "patients", filter: `id=eq.${patientId}` }, () => { void refreshData(); })
        .on("postgres_changes", { event: "*", schema: "public", table: "medicines", filter: `patient_id=eq.${patientId}` }, () => { void refreshData(); })
        .on("postgres_changes", { event: "*", schema: "public", table: "dose_logs" }, () => {
          // Dose logs are refreshed through the secured dashboard endpoint.
          void refreshData();
        })
        .subscribe((status) => {
          if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            console.warn("Paati Realtime unavailable; 30-second refresh fallback remains active.");
          }
        });
    }).catch((error: unknown) => {
      console.warn("Could not initialize Supabase Realtime:", error);
    });

    return () => {
      cancelled = true;
      if (channel) void supabase.removeChannel(channel);
    };
  }, [state.user?.id, state.session?.isDemo, state.selectedPatient?.id, refreshData]);

  // ----------------------------------------------------------
  // PATIENT OPERATIONS
  // ----------------------------------------------------------

  const selectPatient = useCallback(
    (patientId: ID) => {
      setState((previous) => {
        const patient = previous.patients.find(
          (item) => item.id === patientId
        );

        if (!patient) return previous;

        return {
          ...previous,
          selectedPatient: patient,
        };
      });
    },
    []
  );

  const addPatient = useCallback(
    async (formData: PatientFormData): Promise<Patient> => {
      const name = formData.name.trim();

      if (!name) {
        throw new Error("Patient name is required.");
      }

      if (
        !Number.isFinite(formData.age) ||
        formData.age < 1 ||
        formData.age > 120
      ) {
        throw new Error("Enter a valid patient age.");
      }

      const now = getCurrentTimestamp();

      if (isAuthenticatedBackendSession()) {
        const response = await backendApi.createPatient(name, formData.age);
        const patient: Patient = {
          id: response.patient.id, name: response.patient.name, age: response.patient.age ?? 0,
          owner_id: response.patient.owner_id, created_at: now, is_active: true,
          relationship: formData.relationship?.trim() || undefined,
          location: formData.location?.trim() || undefined, phone: formData.phone?.trim() || undefined,
          email: formData.email?.trim() || undefined,
        };
        setState((previous) => ({ ...previous, patients: [patient, ...previous.patients], selectedPatient: patient, error: null }));
        return patient;
      }

      const patient: Patient = {
        id: createLocalId("patient"),
        name,
        age: formData.age,
        owner_id: state.user?.id ?? "demo-owner",
        created_at: now,
        relationship: formData.relationship?.trim() || undefined,
        location: formData.location?.trim() || undefined,
        phone: formData.phone?.trim() || undefined,
        email: formData.email?.trim() || undefined,
        is_active: true,
      };

      updateAppData((current) => ({
        ...current,
        patients: [...current.patients, patient],
        updated_at: now,
      }));

      setState((previous) => ({
        ...previous,
        patients: [...previous.patients, patient],
        selectedPatient: patient,
        error: null,
      }));

      return patient;
    },
    [state.user?.id]
  );

  const updatePatient = useCallback(
    async (patientId: ID, changes: Partial<Patient>): Promise<void> => {
      const now = getCurrentTimestamp();
      if (isAuthenticatedBackendSession()) {
        const response = await backendApi.updatePatient(patientId, { name: changes.name, age: changes.age });
        const updated: Patient = { id: response.patient.id, name: response.patient.name, age: response.patient.age ?? 0, owner_id: response.patient.owner_id, created_at: now, is_active: true };
        setState((previous) => {
          const patients = previous.patients.map((item) => item.id === patientId ? { ...item, ...updated, ...changes } : item);
          return { ...previous, patients, selectedPatient: previous.selectedPatient?.id === patientId ? (patients.find((item) => item.id === patientId) ?? null) : previous.selectedPatient, error: null };
        });
        return;
      }

      updateAppData((current) => ({
        ...current,
        patients: current.patients.map((patient) =>
          patient.id === patientId
            ? {
                ...patient,
                ...changes,
                id: patient.id,
                owner_id: patient.owner_id,
              }
            : patient
        ),
        updated_at: now,
      }));

      setState((previous) => {
        const patients = previous.patients.map((patient) =>
          patient.id === patientId
            ? {
                ...patient,
                ...changes,
                id: patient.id,
                owner_id: patient.owner_id,
              }
            : patient
        );

        const selectedPatient =
          previous.selectedPatient?.id === patientId
            ? patients.find(
                (patient) => patient.id === patientId
              ) ?? null
            : previous.selectedPatient;

        return {
          ...previous,
          patients,
          selectedPatient,
        };
      });
    },
    []
  );

  const deletePatient = useCallback(async (patientId: ID): Promise<void> => {
    if (isAuthenticatedBackendSession()) await backendApi.deletePatient(patientId);
    else updateAppData((current) => ({ ...current, patients: current.patients.filter((item) => item.id !== patientId), updated_at: getCurrentTimestamp() }));
    setState((previous) => {
      const patients = previous.patients.filter((item) => item.id !== patientId);
      return { ...previous, patients, selectedPatient: previous.selectedPatient?.id === patientId ? (patients[0] ?? null) : previous.selectedPatient, medicines: previous.medicines.filter((item) => item.patient_id !== patientId), error: null };
    });
  }, []);

  const createPatientInvite = useCallback(async (patientId: ID) => {
    if (!isAuthenticatedBackendSession()) throw new Error("Patient invitations require a signed-in caregiver account.");
    const result = await backendApi.createPatientInvite(patientId);
    return result.invite;
  }, []);

  const acceptPatientInvite = useCallback(async (code: string): Promise<Patient> => {
    if (!isAuthenticatedBackendSession()) throw new Error("Sign in with the patient account before accepting an invitation.");
    const result = await backendApi.acceptPatientInvite(code.trim());
    const patient: Patient = { id: result.patient.id, name: result.patient.name, age: result.patient.age ?? 0, owner_id: result.patient.owner_id, created_at: getCurrentTimestamp(), is_active: true };
    await refreshData();
    return patient;
  }, []);

  // ----------------------------------------------------------
  // MEDICINE OPERATIONS
  // ----------------------------------------------------------

  const addMedicine = useCallback(
    async (formData: MedicineFormData): Promise<Medicine> => {
      if (!formData.patient_id) throw new Error("Select a patient first.");
      if (!formData.name.trim()) throw new Error("Medicine name is required.");
      if (!formData.dosage.trim()) throw new Error("Medicine dosage is required.");

      const selectedPatientRecord = state.patients.find(
        (patient) => String(patient.id).trim() === String(formData.patient_id).trim()
      );
      if (!selectedPatientRecord) throw new Error("The selected patient is no longer available. Refresh and try again.");

      let medicine: Medicine;
      if (isAuthenticatedBackendSession()) {
        const response = await backendApi.createMedicine({
          patient_id: formData.patient_id,
          name: formData.name.trim(),
          dosage: formData.dosage.trim(),
          frequency: formData.frequency,
          time: formData.time,
          instructions: formData.instructions || null,
          start_date: formData.start_date || null,
          end_date: formData.end_date || null,
        });
        medicine = mapBackendMedicine(response.medicine);
      } else {
        const result = serviceAddMedicine(formData.patient_id, formData);
        if (!result.success || !result.data) throw new Error(result.message ?? "Could not add medicine.");
        medicine = result.data;
      }

      setState((previous) => ({
        ...previous,
        medicines: [...previous.medicines.filter((item) => item.id !== medicine.id), medicine],
        error: null,
      }));

      if (!isAuthenticatedBackendSession()) {
        updateAppData((current) => ({
          ...current,
          patients: current.patients.some((patient) => patient.id === selectedPatientRecord.id)
            ? current.patients : [...current.patients, selectedPatientRecord],
          updated_at: getCurrentTimestamp(),
        }));
        const notification = createNotification("medicine_added", "Medicine added",
          `${medicine.name} was added to the medicine schedule.`, medicine.patient_id, medicine.id);
        updateAppData((current) => ({
          ...current, notifications: [notification, ...current.notifications],
          updated_at: getCurrentTimestamp(),
        }));
      }
      return medicine;
    },
    [state.patients]
  );

  const updateMedicine = useCallback(
    async (medicineId: ID, changes: Partial<Medicine>): Promise<void> => {
      let medicine: Medicine;
      if (isAuthenticatedBackendSession()) {
        const response = await backendApi.updateMedicine(medicineId, {
          name: changes.name,
          dosage: changes.dosage,
          frequency: changes.frequency,
          time: changes.time,
          instructions: changes.instructions ?? null,
          start_date: changes.start_date ?? null,
          end_date: changes.end_date ?? null,
        });
        medicine = mapBackendMedicine(response.medicine);
      } else {
        const result = serviceUpdateMedicine(medicineId, changes);
        if (!result.success || !result.data) throw new Error(result.message ?? "Could not update medicine.");
        medicine = result.data;
      }
      setState((previous) => ({
        ...previous,
        medicines: previous.medicines.map((item) => item.id === medicineId ? medicine : item),
        error: null,
      }));
      if (!isAuthenticatedBackendSession()) {
        const notification = createNotification("medicine_updated", "Medicine updated",
          `${medicine.name} was updated.`, medicine.patient_id, medicine.id);
        updateAppData((current) => ({
          ...current, notifications: [notification, ...current.notifications],
          updated_at: getCurrentTimestamp(),
        }));
      }
    },
    []
  );

  const deleteMedicine = useCallback(
    async (medicineId: ID): Promise<void> => {
      const existingMedicine = state.medicines.find((medicine) => medicine.id === medicineId);
      if (!existingMedicine) throw new Error("Medicine not found.");
      if (isAuthenticatedBackendSession()) {
        await backendApi.deleteMedicine(medicineId);
      } else {
        const result = serviceDeleteMedicine(medicineId);
        if (!result.success) throw new Error(result.message ?? "Could not delete medicine.");
      }
      setState((previous) => ({
        ...previous,
        medicines: previous.medicines.filter((medicine) => medicine.id !== medicineId),
        doseLogs: previous.doseLogs.filter((dose) => dose.medicine_id !== medicineId),
        error: null,
      }));
    },
    [state.medicines]
  );

  const confirmDose = useCallback(
    async (doseId: ID): Promise<void> => {
      const existingDose = state.doseLogs.find((dose) => dose.id === doseId);
      if (!existingDose) throw new Error("Dose record not found.");

      let updatedDose: import("@/types").DoseLog;
      if (isAuthenticatedBackendSession()) {
        const response = await backendApi.confirmDose(doseId);
        updatedDose = mapBackendDose(response.dose);
      } else {
        const result = serviceConfirmDose(doseId);
        if (!result.success || !result.data) throw new Error(result.error ?? "Could not confirm dose.");
        updatedDose = result.data;
      }

      const medicine = state.medicines.find((item) => item.id === updatedDose.medicine_id);
      const notification = createNotification("dose_taken", "Dose confirmed",
        medicine ? `${medicine.name} has been marked as ${updatedDose.status}.` : "A medicine dose has been confirmed.",
        medicine?.patient_id, medicine?.id);

      if (!isAuthenticatedBackendSession()) {
        updateAppData((current) => ({
          ...current,
          notifications: [notification, ...current.notifications.map((item) =>
            item.dose_id === doseId ? { ...item, is_read: true } : item)],
          updated_at: getCurrentTimestamp(),
        }));
      }
      setState((previous) => ({
        ...previous,
        doseLogs: previous.doseLogs.map((dose) => dose.id === doseId ? updatedDose : dose),
        notifications: isAuthenticatedBackendSession()
          ? [notification, ...previous.notifications]
          : [notification, ...previous.notifications.map((item) =>
              item.dose_id === doseId ? { ...item, is_read: true } : item)],
        error: null,
      }));
    },
    [state.doseLogs, state.medicines]
  );

    const getDoseSummary = useCallback(
    (patientId: ID): DoseSummary => {
      const summary = getDailyDoseSummary(patientId);

      return {
        total: summary.total,
        taken: summary.taken,
        pending: summary.pending,
        missed: summary.missed,
        late: summary.late,
        skipped: summary.skipped,
        percentage: summary.percentage,
      };
    },
    []
  );

  // ----------------------------------------------------------
  // USER PREFERENCES
  // ----------------------------------------------------------

  const updatePreferences = useCallback(
    (changes: Partial<UserPreferences>) => {
      setState((previous) => {
        const preferences: UserPreferences = {
          ...previous.preferences,
          ...changes,
          accessibility: {
            ...previous.preferences.accessibility,
            ...(changes.accessibility ?? {}),
          },
        };

        savePreferences(preferences);

        return {
          ...previous,
          preferences,
        };
      });
    },
    []
  );

  const setLanguage = useCallback(
    (language: Language) => {
      updatePreferences({ language });
    },
    [updatePreferences]
  );

  // ----------------------------------------------------------
  // NOTIFICATIONS
  // ----------------------------------------------------------

  const markNotificationRead = useCallback(
    (notificationId: ID) => {
      const now = getCurrentTimestamp();

      updateAppData((current) => ({
        ...current,
        notifications: current.notifications.map(
          (notification) =>
            notification.id === notificationId
              ? { ...notification, is_read: true }
              : notification
        ),
        updated_at: now,
      }));

      setState((previous) => ({
        ...previous,
        notifications: previous.notifications.map(
          (notification) =>
            notification.id === notificationId
              ? { ...notification, is_read: true }
              : notification
        ),
      }));
    },
    []
  );

  const markAllNotificationsRead = useCallback(() => {
    const now = getCurrentTimestamp();

    updateAppData((current) => ({
      ...current,
      notifications: current.notifications.map(
        (notification) => ({
          ...notification,
          is_read: true,
        })
      ),
      updated_at: now,
    }));

    setState((previous) => ({
      ...previous,
      notifications: previous.notifications.map(
        (notification) => ({
          ...notification,
          is_read: true,
        })
      ),
    }));
  }, []);

  // ----------------------------------------------------------
  // SESSION
  // ----------------------------------------------------------

  const logout = useCallback(() => {
    if (getBackendAccessToken()) {
      void backendApi.logout().catch((error) => console.warn("Backend logout could not be confirmed:", error));
    } else {
      clearBackendAccessToken();
    }
    logoutDemo();

    setState((previous) => ({
      ...previous,
      user: null,
      session: null,
      selectedPatient: null,
      error: null,
    }));
  }, []);

  // ----------------------------------------------------------
  // CONTEXT VALUE
  // ----------------------------------------------------------

  const contextValue = useMemo<AppContextValue>(
    () => ({
      ...state,

      selectPatient,
      addPatient,
      updatePatient,
      deletePatient,
      createPatientInvite,
      acceptPatientInvite,

      addMedicine,
      updateMedicine,
      deleteMedicine,

      confirmDose,
      getDoseSummary,

      updatePreferences,
      setLanguage,

      markNotificationRead,
      markAllNotificationsRead,

      logout,
      refreshData,
    }),
    [
      state,
      selectPatient,
      addPatient,
      updatePatient,
      deletePatient,
      createPatientInvite,
      acceptPatientInvite,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      confirmDose,
      getDoseSummary,
      updatePreferences,
      setLanguage,
      markNotificationRead,
      markAllNotificationsRead,
      logout,
      refreshData,
    ]
  );

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

// ============================================================
// CUSTOM HOOK
// ============================================================

export function useAppContext(): AppContextValue {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error(
      "useAppContext must be used inside an AppProvider."
    );
  }

  return context;
}

// ============================================================
// OPTIONAL PROVIDER STATUS HOOK
// ============================================================

export function useAppReady(): boolean {
  const { isLoading } = useAppContext();

  return !isLoading;
}

// ============================================================
// OPTIONAL ROLE HELPERS
// ============================================================

export function useIsCaregiver(): boolean {
  const { user } = useAppContext();

  return user?.role === "caregiver";
}

export function useIsPatient(): boolean {
  const { user } = useAppContext();

  return user?.role === "patient";
}
