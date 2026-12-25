
/**
 * PAATI'S PILLBOX
 * ============================================================
 * FILE 2: SHARED MOCK DATA
 * Location: src/lib/mock-data.ts
 *
 * One shared source of demo data for:
 * - Caregiver dashboard
 * - Patient dashboard
 * - Medicine management
 * - Dose tracking
 * - Prescriptions
 * - Analytics
 *
 * This is temporary local demo data.
 * Replace the data provider with Supabase services later.
 *
 * Do not treat sample medicines or schedules as real medical
 * recommendations. They are fictional demonstration records.
 * ============================================================
 */

import type {
  Patient,
  Medicine,
  DoseLog,
  Prescription,
  AppNotification,
  ActivityItem,
  StoredAppData,
  DoseStatus,
} from "@/types";

import {
  getLocalDateString,
  getCurrentTimestamp,
} from "@/types";

/* ============================================================
   1. DEMO CONFIGURATION
   ============================================================ */

export const DEMO_OWNER_ID = "demo-caregiver-meena";

export const DEMO_PATIENT_IDS = {
  paati: "patient-paati-001",
  raman: "patient-raman-002",
  lakshmi: "patient-lakshmi-003",
} as const;

export const DEMO_MEDICINE_IDS = {
  paatiMorning: "medicine-paati-001",
  paatiAfternoon: "medicine-paati-002",
  paatiEvening: "medicine-paati-003",
  ramanMorning: "medicine-raman-001",
  ramanNight: "medicine-raman-002",
  lakshmiMorning: "medicine-lakshmi-001",
  lakshmiNight: "medicine-lakshmi-002",
} as const;

/* ============================================================
   2. DEMO PATIENTS
   ============================================================ */

export const DEMO_PATIENTS: Patient[] = [
  {
    id: DEMO_PATIENT_IDS.paati,
    name: "Paati",
    age: 72,
    owner_id: DEMO_OWNER_ID,
    created_at: "2026-12-01T08:00:00.000Z",
    relationship: "Grandmother",
    location: "Madurai",
    phone: "",
    is_active: true,
  },
  {
    id: DEMO_PATIENT_IDS.raman,
    name: "Raman",
    age: 68,
    owner_id: DEMO_OWNER_ID,
    created_at: "2026-12-02T08:00:00.000Z",
    relationship: "Grandfather",
    location: "Chennai",
    phone: "",
    is_active: true,
  },
  {
    id: DEMO_PATIENT_IDS.lakshmi,
    name: "Lakshmi",
    age: 65,
    owner_id: DEMO_OWNER_ID,
    created_at: "2026-12-03T08:00:00.000Z",
    relationship: "Mother",
    location: "Coimbatore",
    phone: "",
    is_active: true,
  },
];

/* ============================================================
   3. DEMO MEDICINES
   ============================================================ */

/**
 * All medicine names, strengths and schedules below are
 * fictional placeholders for demonstrating the application.
 *
 * A caregiver must enter the actual prescribed information.
 */

export const DEMO_MEDICINES: Medicine[] = [
  {
    id: DEMO_MEDICINE_IDS.paatiMorning,
    patient_id: DEMO_PATIENT_IDS.paati,
    name: "Morning Tablet A",
    dosage: "1 tablet",
    frequency: "Once daily",
    time: "08:00 AM",
    instructions: "After breakfast",
    start_date: "2026-12-01",
    end_date: null,
    created_at: "2026-12-01T08:00:00.000Z",
    status: "active",
    category: "Daily medicine",
    food_instruction: "after_food",
    prescribed_by: "Demo Doctor",
    is_active: true,
  },
  {
    id: DEMO_MEDICINE_IDS.paatiAfternoon,
    patient_id: DEMO_PATIENT_IDS.paati,
    name: "Afternoon Tablet B",
    dosage: "1 tablet",
    frequency: "Once daily",
    time: "01:00 PM",
    instructions: "Follow the verified prescription instructions",
    start_date: "2026-12-01",
    end_date: null,
    created_at: "2026-12-01T08:00:00.000Z",
    status: "active",
    category: "Daily medicine",
    food_instruction: "after_food",
    prescribed_by: "Demo Doctor",
    is_active: true,
  },
  {
    id: DEMO_MEDICINE_IDS.paatiEvening,
    patient_id: DEMO_PATIENT_IDS.paati,
    name: "Evening Tablet C",
    dosage: "1 tablet",
    frequency: "Once daily",
    time: "08:00 PM",
    instructions: "Follow the verified prescription instructions",
    start_date: "2026-12-01",
    end_date: null,
    created_at: "2026-12-01T08:00:00.000Z",
    status: "active",
    category: "Daily medicine",
    food_instruction: "after_food",
    prescribed_by: "Demo Doctor",
    is_active: true,
  },
  {
    id: DEMO_MEDICINE_IDS.ramanMorning,
    patient_id: DEMO_PATIENT_IDS.raman,
    name: "Morning Tablet D",
    dosage: "1 tablet",
    frequency: "Once daily",
    time: "09:00 AM",
    instructions: "After breakfast",
    start_date: "2026-12-01",
    end_date: null,
    created_at: "2026-12-01T08:00:00.000Z",
    status: "active",
    category: "Daily medicine",
    food_instruction: "after_food",
    prescribed_by: "Demo Doctor",
    is_active: true,
  },
  {
    id: DEMO_MEDICINE_IDS.ramanNight,
    patient_id: DEMO_PATIENT_IDS.raman,
    name: "Night Tablet E",
    dosage: "1 tablet",
    frequency: "Once daily",
    time: "09:00 PM",
    instructions: "Follow the verified prescription instructions",
    start_date: "2026-12-01",
    end_date: null,
    created_at: "2026-12-01T08:00:00.000Z",
    status: "active",
    category: "Daily medicine",
    food_instruction: "after_food",
    prescribed_by: "Demo Doctor",
    is_active: true,
  },
  {
    id: DEMO_MEDICINE_IDS.lakshmiMorning,
    patient_id: DEMO_PATIENT_IDS.lakshmi,
    name: "Morning Tablet F",
    dosage: "1 tablet",
    frequency: "Once daily",
    time: "08:30 AM",
    instructions: "After breakfast",
    start_date: "2026-12-01",
    end_date: null,
    created_at: "2026-12-01T08:00:00.000Z",
    status: "active",
    category: "Daily medicine",
    food_instruction: "after_food",
    prescribed_by: "Demo Doctor",
    is_active: true,
  },
  {
    id: DEMO_MEDICINE_IDS.lakshmiNight,
    patient_id: DEMO_PATIENT_IDS.lakshmi,
    name: "Night Tablet G",
    dosage: "1 tablet",
    frequency: "Once daily",
    time: "08:30 PM",
    instructions: "Follow the verified prescription instructions",
    start_date: "2026-12-01",
    end_date: null,
    created_at: "2026-12-01T08:00:00.000Z",
    status: "active",
    category: "Daily medicine",
    food_instruction: "after_food",
    prescribed_by: "Demo Doctor",
    is_active: true,
  },
];

/* ============================================================
   4. DATE AND TIME HELPERS
   ============================================================ */

/**
 * Converts a display time such as "08:00 AM" into an ISO
 * timestamp for the given local calendar date.
 */
function makeScheduledDateTime(
  date: string,
  displayTime: string
): string {
  const match = displayTime.trim().match(
    /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i
  );

  if (!match) {
    return `${date}T12:00:00.000`;
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3].toUpperCase();

  if (meridiem === "PM" && hours !== 12) {
    hours += 12;
  }

  if (meridiem === "AM" && hours === 12) {
    hours = 0;
  }

  const localDate = new Date(
    Number(date.slice(0, 4)),
    Number(date.slice(5, 7)) - 1,
    Number(date.slice(8, 10)),
    hours,
    minutes,
    0,
    0
  );

  return localDate.toISOString();
}

/**
 * Returns a date offset from today.
 */
function getDateOffset(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return getLocalDateString(date);
}

/* ============================================================
   5. DEMO DOSE LOG GENERATOR
   ============================================================ */

/**
 * Generate a demonstration history for the last seven days.
 *
 * Status patterns are only sample records. They are not
 * evidence of actual medicine intake.
 *
 * The current day has a mix of taken and pending doses so
 * the one-tap confirmation workflow can be demonstrated.
 */

function createDemoDoseLogs(): DoseLog[] {
  const logs: DoseLog[] = [];

  const patientMedicines = DEMO_MEDICINES;

  patientMedicines.forEach((medicine, medicineIndex) => {
    for (let day = 6; day >= 0; day -= 1) {
      const date = getDateOffset(day);

      const scheduledAt = makeScheduledDateTime(
        date,
        medicine.time
      );

      let status: DoseStatus;

      if (day === 0) {
        // Leave some doses pending on the current day.
        if (medicineIndex % 3 === 0) {
          status = "taken";
        } else {
          status = "pending";
        }
      } else {
        const pattern = (medicineIndex + day) % 5;

        if (pattern === 0) {
          status = "missed";
        } else if (pattern === 1) {
          status = "late";
        } else {
          status = "taken";
        }
      }

      const takenAt =
        status === "taken" || status === "late"
          ? new Date(
              new Date(scheduledAt).getTime() +
                (status === "late" ? 18 : -8) * 60000
            ).toISOString()
          : null;

      logs.push({
        id: `dose-${medicine.id}-${date}`,
        medicine_id: medicine.id,
        status,
        taken_at: takenAt,
        scheduled_at: scheduledAt,
        created_at: takenAt ?? scheduledAt,
      });
    }
  });

  return logs;
}

export const DEMO_DOSE_LOGS: DoseLog[] = createDemoDoseLogs();

/* ============================================================
   6. DEMO PRESCRIPTIONS
   ============================================================ */

export const DEMO_PRESCRIPTIONS: Prescription[] = [
  {
    id: "prescription-paati-001",
    patient_id: DEMO_PATIENT_IDS.paati,
    file_name: "sample-prescription-paati.pdf",
    file_type: "application/pdf",
    doctor_name: "Demo Doctor",
    clinic_name: "Sample Family Clinic",
    prescription_date: "2026-12-01",
    uploaded_at: "2026-12-01T09:00:00.000Z",
    status: "verified",
    medicines: [
      {
        id: "prescription-medicine-001",
        name: "Morning Tablet A",
        dosage: "1 tablet",
        frequency: "Once daily",
        time: "08:00 AM",
        instructions: "After breakfast",
        verified: true,
      },
    ],
    notes: "Fictional demonstration prescription.",
  },
  {
    id: "prescription-raman-001",
    patient_id: DEMO_PATIENT_IDS.raman,
    file_name: "sample-prescription-raman.pdf",
    file_type: "application/pdf",
    doctor_name: "Demo Doctor",
    clinic_name: "Sample Family Clinic",
    prescription_date: "2026-12-02",
    uploaded_at: "2026-12-02T09:00:00.000Z",
    status: "under_review",
    medicines: [],
    notes: "Sample record awaiting manual review.",
  },
];

/* ============================================================
   7. DEMO NOTIFICATIONS
   ============================================================ */

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notification-001",
    type: "dose_taken",
    title: "Dose confirmed",
    message: "Paati confirmed a medicine dose.",
    priority: "normal",
    patient_id: DEMO_PATIENT_IDS.paati,
    medicine_id: DEMO_MEDICINE_IDS.paatiMorning,
    is_read: false,
    created_at: "2026-12-22T03:00:00.000Z",
  },
  {
    id: "notification-002",
    type: "dose_reminder",
    title: "Upcoming medicine",
    message: "A scheduled medicine needs attention.",
    priority: "normal",
    patient_id: DEMO_PATIENT_IDS.paati,
    medicine_id: DEMO_MEDICINE_IDS.paatiAfternoon,
    is_read: false,
    created_at: "2026-12-22T07:00:00.000Z",
  },
  {
    id: "notification-003",
    type: "prescription_review",
    title: "Prescription review",
    message: "A sample prescription is waiting for review.",
    priority: "low",
    patient_id: DEMO_PATIENT_IDS.raman,
    is_read: true,
    created_at: "2026-12-20T10:00:00.000Z",
  },
];

/* ============================================================
   8. DEMO ACTIVITY
   ============================================================ */

export const DEMO_ACTIVITIES: ActivityItem[] = [
  {
    id: "activity-001",
    type: "dose_taken",
    title: "Medicine confirmed",
    description: "Paati confirmed Morning Tablet A.",
    patient_id: DEMO_PATIENT_IDS.paati,
    medicine_id: DEMO_MEDICINE_IDS.paatiMorning,
    created_at: "2026-12-22T03:00:00.000Z",
    actor_name: "Paati",
  },
  {
    id: "activity-002",
    type: "prescription_uploaded",
    title: "Prescription uploaded",
    description: "A sample prescription was added for Raman.",
    patient_id: DEMO_PATIENT_IDS.raman,
    created_at: "2026-12-21T10:00:00.000Z",
    actor_name: "Meena",
  },
  {
    id: "activity-003",
    type: "medicine_added",
    title: "Medicine schedule created",
    description: "A sample daily schedule was created for Lakshmi.",
    patient_id: DEMO_PATIENT_IDS.lakshmi,
    medicine_id: DEMO_MEDICINE_IDS.lakshmiMorning,
    created_at: "2026-12-20T09:00:00.000Z",
    actor_name: "Meena",
  },
];

/* ============================================================
   9. DATA LOOKUP HELPERS
   ============================================================ */

export function getDemoPatientById(
  patientId: string
): Patient | undefined {
  return DEMO_PATIENTS.find(
    (patient) => patient.id === patientId
  );
}

export function getDemoMedicineById(
  medicineId: string
): Medicine | undefined {
  return DEMO_MEDICINES.find(
    (medicine) => medicine.id === medicineId
  );
}

export function getDemoMedicinesByPatient(
  patientId: string
): Medicine[] {
  return DEMO_MEDICINES.filter(
    (medicine) => medicine.patient_id === patientId
  );
}

export function getDemoDosesByMedicine(
  medicineId: string
): DoseLog[] {
  return DEMO_DOSE_LOGS.filter(
    (dose) => dose.medicine_id === medicineId
  );
}

export function getDemoDosesByPatient(
  patientId: string
): DoseLog[] {
  const medicineIds = DEMO_MEDICINES
    .filter((medicine) => medicine.patient_id === patientId)
    .map((medicine) => medicine.id);

  return DEMO_DOSE_LOGS.filter(
    (dose) => medicineIds.includes(dose.medicine_id)
  );
}

export function getDemoPrescriptionsByPatient(
  patientId: string
): Prescription[] {
  return DEMO_PRESCRIPTIONS.filter(
    (prescription) => prescription.patient_id === patientId
  );
}

export function getDemoNotificationsByPatient(
  patientId: string
): AppNotification[] {
  return DEMO_NOTIFICATIONS.filter(
    (notification) => notification.patient_id === patientId
  );
}

/* ============================================================
   10. INITIAL DATA FACTORY
   ============================================================ */

/**
 * Returns a fresh copy of demo data.
 *
 * Always use this function for reset operations so that
 * mutations in the running application do not affect the
 * original demo arrays.
 */

export function createInitialMockData(): StoredAppData {
  const now = getCurrentTimestamp();

  return {
    version: 1,

    patients: DEMO_PATIENTS.map((item) => ({ ...item })),

    medicines: DEMO_MEDICINES.map((item) => ({ ...item })),

    dose_logs: DEMO_DOSE_LOGS.map((item) => ({ ...item })),

    prescriptions: DEMO_PRESCRIPTIONS.map((item) => ({
      ...item,
      medicines: item.medicines.map((medicine) => ({
        ...medicine,
      })),
    })),

    notifications: DEMO_NOTIFICATIONS.map((item) => ({
      ...item,
    })),

    activities: DEMO_ACTIVITIES.map((item) => ({
      ...item,
    })),

    updated_at: now,
  };
}

/* ============================================================
   11. PATIENT DASHBOARD HELPERS
   ============================================================ */

/**
 * Get today's doses for one patient.
 */
export function getTodayDosesForPatient(
  patientId: string
): DoseLog[] {
  const today = getLocalDateString();

  const medicineIds = getDemoMedicinesByPatient(patientId)
    .map((medicine) => medicine.id);

  return DEMO_DOSE_LOGS.filter((dose) => {
    const scheduledDate = getLocalDateString(
      new Date(dose.scheduled_at)
    );

    return (
      medicineIds.includes(dose.medicine_id) &&
      scheduledDate === today
    );
  });
}

/**
 * Get a medicine and its dose record together.
 */
export function getDoseMedicineDetails(
  dose: DoseLog
): {
  dose: DoseLog;
  medicine: Medicine | undefined;
  patient: Patient | undefined;
} {
  const medicine = getDemoMedicineById(dose.medicine_id);

  const patient = medicine
    ? getDemoPatientById(medicine.patient_id)
    : undefined;

  return {
    dose,
    medicine,
    patient,
  };
}

/* ============================================================
   12. CAREGIVER DASHBOARD HELPERS
   ============================================================ */

export function getPatientMedicineCount(
  patientId: string
): number {
  return getDemoMedicinesByPatient(patientId).length;
}

export function getPatientTodaySummary(patientId: string) {
  const doses = getTodayDosesForPatient(patientId);

  const taken = doses.filter(
    (dose) => dose.status === "taken" || dose.status === "late"
  ).length;

  const pending = doses.filter(
    (dose) => dose.status === "pending"
  ).length;

  const missed = doses.filter(
    (dose) => dose.status === "missed"
  ).length;

  const total = doses.length;

  return {
    total,
    taken,
    pending,
    missed,
    adherence_percentage:
      total > 0 ? Math.round((taken / total) * 100) : 0,
  };
}

/* ============================================================
   13. DEMO RESET
   ============================================================ */

/**
 * Returns a completely fresh initial state.
 *
 * The storage service will use this when the caregiver
 * presses the Reset Demo button.
 */
export function resetDemoData(): StoredAppData {
  return createInitialMockData();
}

/* ============================================================
   14. DEVELOPMENT HELPERS
   ============================================================ */

export function getAllDemoPatientNames(): string[] {
  return DEMO_PATIENTS.map((patient) => patient.name);
}

export function getAllDemoMedicineNames(): string[] {
  return DEMO_MEDICINES.map((medicine) => medicine.name);
}

export function getDemoDataCounts() {
  return {
    patients: DEMO_PATIENTS.length,
    medicines: DEMO_MEDICINES.length,
    dose_logs: DEMO_DOSE_LOGS.length,
    prescriptions: DEMO_PRESCRIPTIONS.length,
    notifications: DEMO_NOTIFICATIONS.length,
    activities: DEMO_ACTIVITIES.length,
  };
}

/* ============================================================
   END OF FILE 2
   ============================================================ */
