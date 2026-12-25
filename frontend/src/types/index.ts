
/**
 * PAATI'S PILLBOX
 * ============================================================
 * Central TypeScript models for the entire application.
 *
 * File: src/types/index.ts
 *
 * PURPOSE:
 * - Shared types for caregiver and patient dashboards.
 * - Consistent medicine and dose records.
 * - Prescription review and verification.
 * - Analytics and adherence reporting.
 * - Authentication and family connections.
 * - Local demo storage and future Supabase integration.
 *
 * IMPORTANT:
 * Database table and column names remain consistent with
 * the agreed Supabase schema:
 *
 * patients:
 * id, name, age, owner_id, created_at
 *
 * medicines:
 * id, patient_id, name, dosage, frequency, time,
 * instructions, start_date, end_date, created_at
 *
 * dose_logs:
 * id, medicine_id, status, taken_at, scheduled_at, created_at
 *
 * ============================================================
 */

/* ============================================================
   1. COMMON TYPES
   ============================================================ */

export type ID = string;

export type ISODateString = string;

export type ISODateTimeString = string;

export type UserRole = "caregiver" | "patient";

export type Language = "en" | "ta";

export type ThemeMode = "light" | "dark" | "system";

export type LoadingState =
  | "idle"
  | "loading"
  | "success"
  | "error";

export type SortDirection = "asc" | "desc";

export type DateRange = "7d" | "30d" | "90d" | "custom";

export interface BaseEntity {
  id: ID;
  created_at: ISODateTimeString;
  updated_at?: ISODateTimeString;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface Pagination {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface SelectOption<T = string> {
  label: string;
  value: T;
  disabled?: boolean;
}

/* ============================================================
   2. PATIENT AND FAMILY TYPES
   ============================================================ */

export interface Patient {
  id: ID;
  name: string;
  age: number;
  owner_id: ID;
  created_at: ISODateTimeString;

  // Optional frontend-only details.
  // These are NOT additional Supabase columns.
  relationship?: string;
  location?: string;
  phone?: string;
  email?: string;
  avatar_url?: string;
  notes?: string;
  is_active?: boolean;
}

export interface PatientFormData {
  name: string;
  age: number;
  relationship?: string;
  location?: string;
  phone?: string;
  email?: string;
}

export interface PatientSummary {
  patient: Patient;
  total_medicines: number;
  total_doses_today: number;
  taken_doses_today: number;
  pending_doses_today: number;
  missed_doses_today: number;
  adherence_percentage: number;
  requires_attention: boolean;
  last_activity?: ISODateTimeString;
}

export interface PatientConnection {
  id: ID;
  patient_id: ID;
  caregiver_id: ID;
  status: "pending" | "connected" | "revoked";
  connected_at?: ISODateTimeString;
}

export interface FamilyMember {
  id: ID;
  name: string;
  relationship: string;
  role: UserRole;
  patient_id?: ID;
  avatar_url?: string;
}

/* ============================================================
   3. AUTHENTICATION TYPES
   ============================================================ */

export interface AppUser {
  id: ID;
  name: string;
  email: string;
  role: UserRole;
  avatar_url?: string;
  created_at?: ISODateTimeString;
}

export interface DemoSession {
  id: ID;
  email: string;
  name: string;
  role: UserRole;
  patient_id?: ID;
  isDemo: boolean;
  rememberMe?: boolean;
  loginAt: ISODateTimeString;
}

export interface LoginCredentials {
  email: string;
  password: string;
  role: UserRole;
  rememberMe?: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  age?: number;
}

export interface AuthState {
  user: AppUser | null;
  session: DemoSession | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}


/* ============================================================
   4. MEDICINE TYPES
   ============================================================ */

export type MedicineStatus =
  | "active"
  | "paused"
  | "completed"
  | "discontinued";

export type MedicineFrequency =
  | "once_daily"
  | "twice_daily"
  | "three_times_daily"
  | "four_times_daily"
  | "every_other_day"
  | "weekly"
  | "custom";

export type MedicineTime =
  | "morning"
  | "afternoon"
  | "evening"
  | "night"
  | "custom";

export type MedicineFoodInstruction =
  | "before_food"
  | "after_food"
  | "with_food"
  | "empty_stomach"
  | "anytime"
  | "not_specified";

export interface Medicine {
  id: ID;
  patient_id: ID;
  name: string;
  dosage: string;
  frequency: string;
  time: string;
  instructions: string;
  start_date: ISODateString;
  end_date: ISODateString | null;
  created_at: ISODateTimeString;

  // Optional frontend-only fields.
  status?: MedicineStatus;
  category?: string;
  food_instruction?: MedicineFoodInstruction;
  times_per_day?: number;
  color?: string;
  icon?: string;
  prescribed_by?: string;
  prescription_id?: ID;
  notes?: string;
  is_active?: boolean;
}

export interface MedicineFormData {
  patient_id: ID;
  name: string;
  dosage: string;
  frequency: string;
  time: string;
  instructions: string;
  start_date: ISODateString;
  end_date: ISODateString | null;

  // Optional form fields.
  category?: string;
  food_instruction?: MedicineFoodInstruction;
  prescribed_by?: string;
  notes?: string;
}

export interface MedicineSchedule {
  medicine_id: ID;
  patient_id: ID;
  medicine_name: string;
  dosage: string;
  scheduled_time: string;
  instructions: string;
  food_instruction?: MedicineFoodInstruction;
}


/* ============================================================
   5. DOSE TRACKING TYPES
   ============================================================ */

export type DoseStatus =
  | "pending"
  | "taken"
  | "missed"
  | "late"
  | "skipped";

export interface DoseLog {
  id: ID;
  medicine_id: ID;
  status: DoseStatus;
  taken_at: ISODateTimeString | null;
  scheduled_at: ISODateTimeString;
  created_at: ISODateTimeString;
}

export interface DoseWithMedicine extends DoseLog {
  medicine: Medicine;
  patient_id: ID;
}

export interface DoseConfirmation {
  dose_id: ID;
  medicine_id: ID;
  patient_id: ID;
  status: "taken";
  taken_at: ISODateTimeString;
}

export interface DoseSummary {
  total: number;
  taken: number;
  pending: number;
  missed: number;
  late: number;
  skipped: number;
  percentage: number;
}

export interface DailyDoseSchedule {
  date: ISODateString;
  patient_id: ID;
  doses: DoseWithMedicine[];
  summary: DoseSummary;
}

export interface DoseHistoryEntry {
  id: ID;
  medicine_name: string;
  dosage: string;
  scheduled_at: ISODateTimeString;
  taken_at: ISODateTimeString | null;
  status: DoseStatus;
}

/* ============================================================
   6. ADHERENCE AND ANALYTICS TYPES
   ============================================================ */

export interface DailyAdherence {
  date: ISODateString;
  day_label: string;
  total_doses: number;
  taken_doses: number;
  missed_doses: number;
  pending_doses: number;
  percentage: number;
}

export interface WeeklyAdherence {
  patient_id: ID;
  week_start: ISODateString;
  week_end: ISODateString;
  total_doses: number;
  taken_doses: number;
  missed_doses: number;
  adherence_percentage: number;
  daily_data: DailyAdherence[];
}

export interface MedicineAdherence {
  medicine_id: ID;
  medicine_name: string;
  total_doses: number;
  taken_doses: number;
  missed_doses: number;
  adherence_percentage: number;
}

export interface AnalyticsSummary {
  patient_id: ID;
  period: DateRange;
  total_doses: number;
  taken_doses: number;
  missed_doses: number;
  pending_doses: number;
  adherence_percentage: number;
  best_day?: string;
  needs_attention: boolean;
}

export interface PatientComparison {
  patient_id: ID;
  patient_name: string;
  adherence_percentage: number;
  taken_doses: number;
  missed_doses: number;
  total_doses: number;
}

export interface AnalyticsData {
  summary: AnalyticsSummary;
  daily_adherence: DailyAdherence[];
  medicine_adherence: MedicineAdherence[];
  weekly_adherence?: WeeklyAdherence;
  patient_comparison?: PatientComparison[];
}

/* ============================================================
   7. PRESCRIPTION TYPES
   ============================================================ */

export type PrescriptionStatus =
  | "uploaded"
  | "under_review"
  | "verified"
  | "rejected"
  | "archived";

export type PrescriptionFileType =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "application/pdf";

export interface PrescriptionMedicine {
  id: ID;
  name: string;
  dosage: string;
  frequency: string;
  time: string;
  instructions: string;
  verified: boolean;
  confidence?: number;
  warning?: string;
}

export interface Prescription {
  id: ID;
  patient_id: ID;
  file_name: string;
  file_type: string;
  file_url?: string;
  doctor_name: string;
  clinic_name?: string;
  prescription_date: ISODateString | null;
  uploaded_at: ISODateTimeString;
  status: PrescriptionStatus;
  medicines: PrescriptionMedicine[];
  notes?: string;
  reviewed_by?: ID;
  reviewed_at?: ISODateTimeString;
}

export interface PrescriptionUploadData {
  patient_id: ID;
  file: File;
  doctor_name?: string;
  clinic_name?: string;
  prescription_date?: ISODateString;
}

export interface PrescriptionReview {
  prescription_id: ID;
  medicines: PrescriptionMedicine[];
  doctor_name: string;
  clinic_name?: string;
  prescription_date: ISODateString | null;
  notes?: string;
  all_medicines_verified: boolean;
}

/* ============================================================
   8. NOTIFICATIONS AND ALERTS
   ============================================================ */

export type NotificationType =
  | "dose_taken"
  | "dose_missed"
  | "dose_reminder"
  | "medicine_added"
  | "medicine_updated"
  | "prescription_uploaded"
  | "prescription_review"
  | "patient_connected"
  | "system";

export type NotificationPriority =
  | "low"
  | "normal"
  | "high"
  | "urgent";

export interface AppNotification {
  id: ID;
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  patient_id?: ID;
  medicine_id?: ID;
  dose_id?: ID;
  is_read: boolean;
  created_at: ISODateTimeString;
}

export interface MissedDoseAlert {
  id: ID;
  patient_id: ID;
  medicine_id: ID;
  medicine_name: string;
  scheduled_at: ISODateTimeString;
  minutes_overdue: number;
  status: "active" | "resolved";
  created_at: ISODateTimeString;
}

/* ============================================================
   9. USER PREFERENCES AND ACCESSIBILITY
   ============================================================ */

export interface AccessibilitySettings {
  large_text: boolean;
  high_contrast: boolean;
  reduce_motion: boolean;
  read_aloud: boolean;
}

export interface UserPreferences {
  language: Language;
  theme: ThemeMode;
  accessibility: AccessibilitySettings;
  sound_enabled: boolean;
  notifications_enabled: boolean;
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  large_text: false,
  high_contrast: false,
  reduce_motion: false,
  read_aloud: false,
};

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  language: "en",
  theme: "light",
  accessibility: DEFAULT_ACCESSIBILITY_SETTINGS,
  sound_enabled: true,
  notifications_enabled: true,
};

/* ============================================================
   10. APPLICATION CONTEXT
   ============================================================ */

export interface AppState {
  user: AppUser | null;
  session: DemoSession | null;
  patients: Patient[];
  selectedPatient: Patient | null;
  medicines: Medicine[];
  doseLogs: DoseLog[];
  prescriptions: Prescription[];
  notifications: AppNotification[];
  preferences: UserPreferences;
  isLoading: boolean;
  error: string | null;
}

export interface AppContextValue extends AppState {
  // Patient operations.
  selectPatient: (patientId: ID) => void;
  addPatient: (data: PatientFormData) => Promise<Patient>;
  updatePatient: (patientId: ID, data: Partial<Patient>) => Promise<void>;
  deletePatient: (patientId: ID) => Promise<void>;
  createPatientInvite: (patientId: ID) => Promise<{ code: string; patient_name: string; expires_at: string }>;
  acceptPatientInvite: (code: string) => Promise<Patient>;

  // Medicine operations.
  addMedicine: (data: MedicineFormData) => Promise<Medicine>;
  updateMedicine: (
    medicineId: ID,
    data: Partial<Medicine>
  ) => Promise<void>;
  deleteMedicine: (medicineId: ID) => Promise<void>;

  // Dose operations.
  confirmDose: (doseId: ID) => Promise<void>;
  getDoseSummary: (patientId: ID) => DoseSummary;

  // Preferences.
  updatePreferences: (data: Partial<UserPreferences>) => void;
  setLanguage: (language: Language) => void;

  // Notifications.
  markNotificationRead: (notificationId: ID) => void;
  markAllNotificationsRead: () => void;

  // Session.
  logout: () => void;
  refreshData: () => void;
}

/* ============================================================
   11. FORM AND VALIDATION TYPES
   ============================================================ */

export interface ValidationError {
  field: string;
  message: string;
}

export interface FormValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface SearchFilters {
  query?: string;
  patient_id?: ID;
  status?: string;
  start_date?: ISODateString;
  end_date?: ISODateString;
}

export interface MedicineFilters extends SearchFilters {
  category?: string;
  frequency?: string;
  active_only?: boolean;
}

export interface DoseFilters extends SearchFilters {
  dose_status?: DoseStatus;
}

/* ============================================================
   12. ACTIVITY AND AUDIT TYPES
   ============================================================ */

export type ActivityType =
  | "medicine_added"
  | "medicine_updated"
  | "medicine_deleted"
  | "dose_taken"
  | "dose_missed"
  | "patient_added"
  | "prescription_uploaded"
  | "prescription_verified"
  | "login"
  | "system";

export interface ActivityItem {
  id: ID;
  type: ActivityType;
  title: string;
  description: string;
  patient_id?: ID;
  medicine_id?: ID;
  created_at: ISODateTimeString;
  actor_name?: string;
}

/* ============================================================
   13. DASHBOARD DISPLAY TYPES
   ============================================================ */

export interface DashboardStats {
  total_patients: number;
  total_medicines: number;
  doses_today: number;
  doses_taken: number;
  doses_pending: number;
  doses_missed: number;
  overall_adherence: number;
}

export interface PatientDashboardData {
  patient: Patient;
  today_schedule: DailyDoseSchedule;
  weekly_adherence: WeeklyAdherence;
  notifications: AppNotification[];
}

export interface CaregiverDashboardData {
  stats: DashboardStats;
  patients: PatientSummary[];
  selected_patient: Patient | null;
  recent_activity: ActivityItem[];
  notifications: AppNotification[];
}

/* ============================================================
   14. STORAGE TYPES
   ============================================================ */

export interface StoredAppData {
  version: number;
  patients: Patient[];
  medicines: Medicine[];
  dose_logs: DoseLog[];
  prescriptions: Prescription[];
  notifications: AppNotification[];
  activities: ActivityItem[];
  updated_at: ISODateTimeString;
}

export interface StorageResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export const APP_STORAGE_KEYS = {
  session: "paati-demo-session",
  data: "paati-pillbox-data",
  patients: "paati-pillbox-patients",
  medicines: "paati-pillbox-medicines",
  doses: "paati-pillbox-dose-logs",
  prescriptions: "paati-prescription-demo-records",
  preferences: "paati-pillbox-preferences",
  notifications: "paati-pillbox-notifications",
} as const;

/* ============================================================
   15. CONSTANTS
   ============================================================ */

export const APP_CONFIG = {
  name: "Paati's Pillbox",
  tagline: "Care beyond distance. One dose at a time.",
  version: "1.0.0",
  default_language: "en" as Language,
  supported_languages: ["en", "ta"] as Language[],
  max_prescription_size_mb: 12,
  missed_dose_threshold_minutes: 30,
  default_adherence_target: 90,
} as const;

export const DOSE_STATUS_LABELS: Record<DoseStatus, string> = {
  pending: "Pending",
  taken: "Taken",
  missed: "Missed",
  late: "Taken late",
  skipped: "Skipped",
};

export const DOSE_STATUS_LABELS_TAMIL: Record<DoseStatus, string> = {
  pending: "நிலுவையில்",
  taken: "எடுத்துவிட்டேன்",
  missed: "தவறவிட்டது",
  late: "தாமதமாக எடுத்தது",
  skipped: "தவிர்க்கப்பட்டது",
};

export const MEDICINE_FREQUENCY_LABELS: Record<
  MedicineFrequency,
  string
> = {
  once_daily: "Once daily",
  twice_daily: "Twice daily",
  three_times_daily: "Three times daily",
  four_times_daily: "Four times daily",
  every_other_day: "Every other day",
  weekly: "Once weekly",
  custom: "Custom schedule",
};

export const MEDICINE_TIME_LABELS: Record<MedicineTime, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
  custom: "Custom time",
};

/* ============================================================
   16. SAFE HELPERS
   ============================================================ */

/**
 * Creates a unique ID for local demo records.
 * For production database records, use Supabase-generated IDs.
 */
export function createLocalId(prefix = "local"): ID {
  if (
    typeof globalThis !== "undefined" &&
    globalThis.crypto &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return `${prefix}_${globalThis.crypto.randomUUID()}`;
  }

  return `${prefix}_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

/**
 * Returns an ISO timestamp.
 * Call this inside event handlers or effects, not during
 * server-side module initialization.
 */
export function getCurrentTimestamp(): ISODateTimeString {
  return new Date().toISOString();
}

/**
 * Returns a local calendar date in YYYY-MM-DD format.
 */
export function getLocalDateString(date = new Date()): ISODateString {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Safely calculates a percentage.
 */
export function calculatePercentage(
  numerator: number,
  denominator: number
): number {
  if (denominator <= 0) return 0;

  return Math.round((numerator / denominator) * 100);
}

/**
 * Safely calculates adherence from dose records.
 */
export function calculateDoseAdherence(
  doses: DoseLog[]
): number {
  const completedDoses = doses.filter(
    (dose) => dose.status === "taken" || dose.status === "late"
  ).length;

  const eligibleDoses = doses.filter(
    (dose) =>
      dose.status === "taken" ||
      dose.status === "late" ||
      dose.status === "missed" ||
      dose.status === "skipped"
  ).length;

  return calculatePercentage(completedDoses, eligibleDoses);
}

/**
 * Gets the display name for a dose status in the selected language.
 */
export function getDoseStatusLabel(
  status: DoseStatus,
  language: Language = "en"
): string {
  return language === "ta"
    ? DOSE_STATUS_LABELS_TAMIL[status]
    : DOSE_STATUS_LABELS[status];
}

/**
 * Checks whether a prescription file is supported.
 */
export function isSupportedPrescriptionFile(
  file: File
): boolean {
  const supportedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ];

  return supportedTypes.includes(file.type);
}

/**
 * Checks prescription upload size.
 */
export function isPrescriptionFileWithinLimit(
  file: File
): boolean {
  const maxBytes =
    APP_CONFIG.max_prescription_size_mb * 1024 * 1024;

  return file.size <= maxBytes;
}

/**
 * Checks whether a dose has crossed the configured reminder
 * threshold. This is a calculation helper, not a background
 * scheduler or notification service.
 */
export function isDoseOverdue(
  scheduledAt: ISODateTimeString,
  currentTime = new Date()
): boolean {
  const scheduledTime = new Date(scheduledAt).getTime();

  if (Number.isNaN(scheduledTime)) return false;

  const elapsedMinutes =
    (currentTime.getTime() - scheduledTime) / 60000;

  return (
    elapsedMinutes >= APP_CONFIG.missed_dose_threshold_minutes
  );
}

/* ============================================================
   END OF CENTRAL TYPE DEFINITIONS
   ============================================================ */
