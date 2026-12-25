"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { updateAppData } from "@/lib/storage";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  ClipboardList,
  CloudUpload,
  Download,
  Eye,
  FileCheck2,
  FileImage,
  FilePlus2,
  FileText,
  Filter,
  FolderOpen,
  Heart,
  Info,
  Languages,
  LoaderCircle,
  Menu,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  Upload,
  UserRound,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

/* ========================================================================== *
 * PAATI'S PILLBOX — PRESCRIPTION CENTRE
 * -------------------------------------------------------------------------- *
 * This is a frontend-first prescription workspace for the caregiver.
 *
 * Current demo behaviour:
 * - Upload and preview image/PDF prescription files in the browser.
 * - Keep a local, editable review draft.
 * - Run browser-side OCR for uploaded prescription images.
 * - Keep extracted text editable for caregiver verification.
 * - Save reviewed records locally and add verified medicines to shared app data.
 * - Search, filter, inspect, and remove local demo records.
 *
 * Production integration still required:
 * - Secure file storage and access policies.
 * - PDF OCR is not currently supported; upload an image of the prescription.
 * - Clinician/pharmacist verification workflow where appropriate.
 * - Database persistence and audit logging.
 * - Signed URLs and server-side file validation.
 *
 * IMPORTANT: OCR output is not a diagnosis or prescribing instruction.
 * Users must compare every extracted value with the original prescription.
 * ========================================================================== */

/* -------------------------------------------------------------------------- */
/* TYPES                                                                      */
/* -------------------------------------------------------------------------- */

type PrescriptionStatus = "needs-review" | "reviewed" | "archived";
type FileKind = "image" | "pdf";
type Frequency = "Once daily" | "Twice daily" | "Three times daily" | "As needed" | "Other";
type Language = "en" | "ta";
type ToastTone = "success" | "error" | "info";
type TabKey = "all" | "needs-review" | "reviewed" | "archived";

type Patient = {
  id: string;
  name: string;
  age: number;
  location: string;
  relationship: string;
  initials: string;
};

type MedicineDraft = {
  id: string;
  name: string;
  dosage: string;
  frequency: Frequency;
  time: string;
  instructions: string;
  confidence: "high" | "medium" | "low";
  verified: boolean;
};

type PrescriptionRecord = {
  id: string;
  patientId: string;
  patientName: string;
  fileName: string;
  fileKind: FileKind;
  uploadedAt: string;
  doctorName: string;
  clinicName: string;
  prescriptionDate: string;
  status: PrescriptionStatus;
  notes: string;
  medicines: MedicineDraft[];
  source: "demo" | "upload";
};

type ToastMessage = {
  id: number;
  tone: ToastTone;
  title: string;
  message?: string;
};

type UploadDraft = {
  file: File;
  previewUrl: string;
  kind: FileKind;
};

type SessionShape = {
  role?: string;
  name?: string;
  email?: string;
  isDemo?: boolean;
};

/* -------------------------------------------------------------------------- */
/* CONSTANTS                                                                  */
/* -------------------------------------------------------------------------- */

const STORAGE_KEY = "paati-prescription-demo-records";
const SESSION_KEY = "paati-demo-session";
const MAX_FILE_SIZE = 12 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

const PATIENTS: Patient[] = [
  {
    id: "patient-paati-001",
    name: "Paati",
    age: 72,
    location: "Madurai",
    relationship: "Grandmother",
    initials: "P",
  },
  {
    id: "patient-raman-002",
    name: "Raman",
    age: 68,
    location: "Chennai",
    relationship: "Father",
    initials: "R",
  },
  {
    id: "patient-lakshmi-003",
    name: "Lakshmi",
    age: 65,
    location: "Coimbatore",
    relationship: "Mother",
    initials: "L",
  },
];

const FREQUENCIES: Frequency[] = [
  "Once daily",
  "Twice daily",
  "Three times daily",
  "As needed",
  "Other",
];

const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    title: "Prescription centre",
    subtitle: "Keep prescriptions organised and review every detail with care.",
    upload: "Upload prescription",
    all: "All prescriptions",
    review: "Needs review",
    reviewed: "Reviewed",
    archived: "Archived",
    patients: "Patients",
    search: "Search prescriptions, doctors or patients...",
    recent: "Recent prescriptions",
    noRecords: "No prescriptions found",
    noRecordsHint: "Upload a prescription to start a review.",
    chooseFile: "Choose a file",
    dropFile: "Drop your prescription here",
    fileHint: "JPG, PNG, WEBP or PDF · Up to 12 MB",
    reviewTitle: "Review extracted details",
    verify: "Please verify every field against the original prescription.",
    save: "Save reviewed prescription",
    cancel: "Cancel",
    doctor: "Doctor name",
    clinic: "Clinic / hospital",
    date: "Prescription date",
    medicine: "Medicine name",
    dosage: "Dosage",
    frequency: "Frequency",
    time: "Time",
    instructions: "Instructions",
    verified: "I checked this medicine against the original",
    addMedicine: "Add medicine",
    remove: "Remove",
    back: "Back to dashboard",
  },
  ta: {
    title: "மருந்துச் சீட்டு மையம்",
    subtitle: "மருந்துச் சீட்டுகளை ஒழுங்குபடுத்தி ஒவ்வொரு விவரத்தையும் கவனமாகச் சரிபார்க்கவும்.",
    upload: "மருந்துச் சீட்டை பதிவேற்றவும்",
    all: "அனைத்து மருந்துச் சீட்டுகள்",
    review: "சரிபார்க்க வேண்டும்",
    reviewed: "சரிபார்க்கப்பட்டது",
    archived: "காப்பகத்தில்",
    patients: "நோயாளிகள்",
    search: "மருந்து, மருத்துவர் அல்லது நோயாளியைத் தேடுங்கள்...",
    recent: "சமீபத்திய மருந்துச் சீட்டுகள்",
    noRecords: "மருந்துச் சீட்டுகள் இல்லை",
    noRecordsHint: "சரிபார்ப்பைத் தொடங்க ஒரு மருந்துச் சீட்டை பதிவேற்றவும்.",
    chooseFile: "கோப்பைத் தேர்ந்தெடுக்கவும்",
    dropFile: "மருந்துச் சீட்டை இங்கே விடவும்",
    fileHint: "JPG, PNG, WEBP அல்லது PDF · அதிகபட்சம் 12 MB",
    reviewTitle: "எடுக்கப்பட்ட விவரங்களைச் சரிபார்க்கவும்",
    verify: "அசல் மருந்துச் சீட்டுடன் ஒவ்வொரு விவரத்தையும் சரிபார்க்கவும்.",
    save: "சரிபார்த்த மருந்துச் சீட்டைச் சேமிக்கவும்",
    cancel: "ரத்து செய்",
    doctor: "மருத்துவர் பெயர்",
    clinic: "மருத்துவமனை",
    date: "மருந்துச் சீட்டு தேதி",
    medicine: "மருந்தின் பெயர்",
    dosage: "அளவு",
    frequency: "எத்தனை முறை",
    time: "நேரம்",
    instructions: "வழிமுறைகள்",
    verified: "அசல் மருந்துச் சீட்டுடன் இதைச் சரிபார்த்தேன்",
    addMedicine: "மருந்தைச் சேர்க்கவும்",
    remove: "நீக்கு",
    back: "டாஷ்போர்டுக்குத் திரும்பு",
  },
};

const DEMO_RECORDS: PrescriptionRecord[] = [
  {
    id: "rx-demo-001",
    patientId: "patient-paati-001",
    patientName: "Paati",
    fileName: "paati-family-clinic-sample.pdf",
    fileKind: "pdf",
    uploadedAt: "2026-12-20T09:30:00.000Z",
    doctorName: "Dr. Kavitha (sample)",
    clinicName: "Family Care Clinic (sample)",
    prescriptionDate: "2026-12-19",
    status: "needs-review",
    notes: "Sample record for interface testing. Confirm all details with the original document.",
    source: "demo",
    medicines: [
      {
        id: "med-demo-001",
        name: "Sample medicine A",
        dosage: "As written on prescription",
        frequency: "Once daily",
        time: "08:00",
        instructions: "Confirm instructions from the original prescription.",
        confidence: "medium",
        verified: false,
      },
      {
        id: "med-demo-002",
        name: "Sample medicine B",
        dosage: "As written on prescription",
        frequency: "Twice daily",
        time: "08:00, 20:00",
        instructions: "Sample only — do not use as a real medication instruction.",
        confidence: "low",
        verified: false,
      },
    ],
  },
  {
    id: "rx-demo-002",
    patientId: "patient-raman-002",
    patientName: "Raman",
    fileName: "raman-checkup-sample.jpg",
    fileKind: "image",
    uploadedAt: "2026-12-17T06:15:00.000Z",
    doctorName: "Not entered",
    clinicName: "Not entered",
    prescriptionDate: "2026-12-16",
    status: "reviewed",
    notes: "Demo history entry. No real prescription details are stored.",
    source: "demo",
    medicines: [
      {
        id: "med-demo-003",
        name: "Sample medicine C",
        dosage: "Not specified in demo",
        frequency: "Other",
        time: "Not specified",
        instructions: "Demo record only.",
        confidence: "high",
        verified: true,
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatDate(value: string) {
  if (!value) return "Date not entered";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getFileKind(file: File): FileKind | null {
  if (file.type === "application/pdf") return "pdf";
  if (file.type.startsWith("image/")) return "image";
  return null;
}

function safeParseRecords(raw: string | null): PrescriptionRecord[] {
  if (!raw) return DEMO_RECORDS;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEMO_RECORDS;
    return parsed as PrescriptionRecord[];
  } catch {
    return DEMO_RECORDS;
  }
}

function confidenceLabel(confidence: MedicineDraft["confidence"]) {
  if (confidence === "high") return "Looks readable";
  if (confidence === "medium") return "Please double-check";
  return "Unclear — verify manually";
}

function statusLabel(status: PrescriptionStatus) {
  if (status === "needs-review") return "Needs review";
  if (status === "reviewed") return "Reviewed";
  return "Archived";
}

function statusClasses(status: PrescriptionStatus) {
  if (status === "needs-review") return "border-amber-200 bg-amber-50 text-amber-800";
  if (status === "reviewed") return "border-emerald-200 bg-emerald-50 text-emerald-800";
  return "border-slate-200 bg-slate-100 text-slate-600";
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

/* -------------------------------------------------------------------------- */
/* REUSABLE UI                                                                */
/* -------------------------------------------------------------------------- */

function BrandMark() {
  return (
    <Link href="/" aria-label="Paati's Pillbox home" className="inline-flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-800 text-white shadow-lg shadow-emerald-950/10">
        <Stethoscope size={20} />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-extrabold tracking-tight text-slate-900">Paati&apos;s <span className="text-emerald-700">Pillbox</span></span>
        <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">Family care workspace</span>
      </span>
    </Link>
  );
}

function IconButton({
  label,
  onClick,
  children,
  className = "",
  disabled = false,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {eyebrow && <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">{eyebrow}</p>}
        <h2 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">{title}</h2>
        {description && <p className="mt-1 max-w-2xl text-xs leading-6 text-slate-500 sm:text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon,
  tone = "emerald",
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: ReactNode;
  tone?: "emerald" | "amber" | "blue" | "slate";
}) {
  const tones = {
    emerald: "bg-emerald-50 text-emerald-800 ring-emerald-100",
    amber: "bg-amber-50 text-amber-800 ring-amber-100",
    blue: "bg-sky-50 text-sky-800 ring-sky-100",
    slate: "bg-slate-100 text-slate-700 ring-slate-200",
  };
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">{value}</p>
          <p className="mt-1 text-[10px] leading-5 text-slate-400 sm:text-xs">{detail}</p>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${tones[tone]}`}>{icon}</span>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: PrescriptionStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusClasses(status)}`}>
      {status === "reviewed" ? <CheckCircle2 size={12} /> : status === "needs-review" ? <AlertCircle size={12} /> : <FolderOpen size={12} />}
      {statusLabel(status)}
    </span>
  );
}

function PatientAvatar({ patient, size = "md" }: { patient: Patient; size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
  };
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-2xl bg-emerald-100 font-extrabold text-emerald-800 ${sizes[size]}`}>
      {patient.initials}
    </span>
  );
}

function ToastStack({ items, onDismiss }: { items: ToastMessage[]; onDismiss: (id: number) => void }) {
  if (!items.length) return null;
  return (
    <div className="fixed right-3 top-3 z-[100] flex w-[calc(100%-24px)] max-w-sm flex-col gap-2 sm:right-6 sm:top-6" aria-live="polite">
      {items.map((toast) => (
        <div key={toast.id} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10">
          <span className={`mt-0.5 ${toast.tone === "success" ? "text-emerald-600" : toast.tone === "error" ? "text-red-600" : "text-sky-600"}`}>
            {toast.tone === "success" ? <CheckCircle2 size={18} /> : toast.tone === "error" ? <AlertCircle size={18} /> : <Info size={18} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-slate-900">{toast.title}</p>
            {toast.message && <p className="mt-1 text-xs leading-5 text-slate-500">{toast.message}</p>}
          </div>
          <button type="button" onClick={() => onDismiss(toast.id)} aria-label="Dismiss notification" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X size={15} /></button>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onUpload, filtered }: { onUpload: () => void; filtered: boolean }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center sm:py-16">
      <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-700"><FileText size={29} /></span>
      <h3 className="mt-5 text-base font-extrabold text-slate-900">{filtered ? "No matching prescriptions" : "No prescriptions yet"}</h3>
      <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500">{filtered ? "Try changing the search term or filter." : "Upload a prescription image or PDF to organise it for a family member."}</p>
      {!filtered && <button type="button" onClick={onUpload} className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-xs font-bold text-white shadow-lg shadow-emerald-900/10 hover:bg-emerald-900"><Upload size={15} /> Upload prescription</button>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* UPLOAD PANEL                                                               */
/* -------------------------------------------------------------------------- */

function UploadPanel({
  patientId,
  onPatientChange,
  onFile,
  onClose,
  patients,
  language,
}: {
  patientId: string;
  onPatientChange: (id: string) => void;
  onFile: (file: File) => void;
  onClose: () => void;
  patients: Patient[];
  language: Language;
}) {
  const t = TRANSLATIONS[language];
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const processFile = (file?: File) => {
    if (!file) return;
    const kind = getFileKind(file);
    if (!kind) {
      setError("Please select a JPG, PNG, WEBP or PDF file.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("This file is larger than 12 MB. Choose a smaller file.");
      return;
    }
    setError("");
    onFile(file);
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    processFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    processFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-labelledby="upload-title">
      <div className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-[28px] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">New document</p>
            <h2 id="upload-title" className="mt-1 text-xl font-extrabold tracking-tight text-slate-950">{t.upload}</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">Add a prescription for the correct family member.</p>
          </div>
          <IconButton label="Close upload" onClick={onClose}><X size={18} /></IconButton>
        </div>

        <div className="mt-6">
          <label htmlFor="upload-patient" className="mb-2 block text-xs font-bold text-slate-700">Patient</label>
          <select id="upload-patient" value={patientId} onChange={(event) => onPatientChange(event.target.value)} className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50">
            {patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name} · {patient.age} · {patient.location}</option>)}
          </select>
        </div>

        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={handleInput} className="sr-only" aria-label="Choose prescription file" />
        <div
          onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`mt-5 rounded-3xl border-2 border-dashed px-5 py-9 text-center transition sm:py-12 ${dragging ? "border-emerald-500 bg-emerald-50" : "border-emerald-200 bg-emerald-50/40"}`}
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm"><CloudUpload size={27} /></span>
          <h3 className="mt-4 text-sm font-extrabold text-slate-900">{dragging ? t.dropFile : "Drag and drop your prescription"}</h3>
          <p className="mt-2 text-xs text-slate-500">{t.fileHint}</p>
          <button type="button" onClick={() => inputRef.current?.click()} className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-xs font-bold text-white transition hover:bg-emerald-900"><FolderOpen size={15} /> {t.chooseFile}</button>
        </div>

        {error && <p role="alert" className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700"><AlertCircle size={15} />{error}</p>}

        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <ShieldAlert size={19} className="mt-0.5 shrink-0 text-amber-700" />
          <div>
            <p className="text-xs font-extrabold text-amber-900">Your review is important</p>
            <p className="mt-1 text-[11px] leading-5 text-amber-800">OCR extracts text from the selected image, but it does not verify medical instructions. Always compare every detail with the original prescription and ask a qualified healthcare professional if anything is unclear.</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="h-11 rounded-xl border border-slate-200 px-5 text-xs font-bold text-slate-600 hover:bg-slate-50">{t.cancel}</button>
          <button type="button" onClick={() => inputRef.current?.click()} className="h-11 rounded-xl bg-emerald-800 px-5 text-xs font-bold text-white hover:bg-emerald-900"><Upload size={14} className="mr-2 inline" />Choose prescription</button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* FILE PREVIEW                                                               */
/* -------------------------------------------------------------------------- */

function FilePreview({
  upload,
  onRemove,
}: {
  upload: UploadDraft;
  onRemove: () => void;
}) {
  const [zoom, setZoom] = useState(1);
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">{upload.kind === "pdf" ? <FileText size={18} /> : <FileImage size={18} />}</span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-800">{upload.file.name}</p>
            <p className="text-[10px] text-slate-400">{(upload.file.size / 1024 / 1024).toFixed(2)} MB · Original file preview</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {upload.kind === "image" && <>
            <IconButton label="Zoom out" onClick={() => setZoom((value) => Math.max(0.6, value - 0.2))}><ZoomOut size={16} /></IconButton>
            <IconButton label="Zoom in" onClick={() => setZoom((value) => Math.min(2, value + 0.2))}><ZoomIn size={16} /></IconButton>
          </>}
          <IconButton label="Remove selected file" onClick={onRemove}><Trash2 size={16} /></IconButton>
        </div>
      </div>
      <div className="flex max-h-[420px] min-h-[240px] items-center justify-center overflow-auto p-3 sm:p-5">
        {upload.kind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={upload.previewUrl} alt="Uploaded prescription preview" style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }} className="max-h-[360px] max-w-full rounded-lg object-contain shadow-md transition-transform" />
        ) : (
          <div className="flex w-full flex-col items-center justify-center gap-3 py-8 text-center">
            <FileText size={48} className="text-emerald-700" />
            <p className="text-sm font-bold text-slate-800">PDF selected</p>
            <p className="max-w-xs text-xs leading-5 text-slate-500">The PDF is ready for review. Your browser may display it in a separate tab.</p>
            <a href={upload.previewUrl} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50"><Eye size={14} /> Open PDF preview</a>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MEDICINE EDITOR                                                            */
/* -------------------------------------------------------------------------- */

function MedicineEditor({
  medicine,
  index,
  onChange,
  onRemove,
  canRemove,
}: {
  medicine: MedicineDraft;
  index: number;
  onChange: (id: string, patch: Partial<MedicineDraft>) => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
}) {
  const confidenceStyle = medicine.confidence === "high" ? "bg-emerald-50 text-emerald-700" : medicine.confidence === "medium" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700";
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-xs font-extrabold text-emerald-800">{index + 1}</span>
          <div>
            <p className="text-xs font-extrabold text-slate-900">Medicine {index + 1}</p>
            <p className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold ${confidenceStyle}`}>{confidenceLabel(medicine.confidence)}</p>
          </div>
        </div>
        {canRemove && <button type="button" onClick={() => onRemove(medicine.id)} className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-[10px] font-bold text-red-600 hover:bg-red-50"><Trash2 size={13} /> Remove</button>}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-[10px] font-bold text-slate-600">Medicine name *</span>
          <input value={medicine.name} onChange={(event) => onChange(medicine.id, { name: event.target.value, verified: false })} placeholder="Enter exactly as written" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" />
        </label>
        <label>
          <span className="mb-1.5 block text-[10px] font-bold text-slate-600">Dosage *</span>
          <input value={medicine.dosage} onChange={(event) => onChange(medicine.id, { dosage: event.target.value, verified: false })} placeholder="e.g. As written" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" />
        </label>
        <label>
          <span className="mb-1.5 block text-[10px] font-bold text-slate-600">Frequency</span>
          <select value={medicine.frequency} onChange={(event) => onChange(medicine.id, { frequency: event.target.value as Frequency, verified: false })} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500">
            {FREQUENCIES.map((frequency) => <option key={frequency}>{frequency}</option>)}
          </select>
        </label>
        <label>
          <span className="mb-1.5 block text-[10px] font-bold text-slate-600">Time (if specified)</span>
          <input value={medicine.time} onChange={(event) => onChange(medicine.id, { time: event.target.value, verified: false })} placeholder="Only if written" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500" />
        </label>
        <label>
          <span className="mb-1.5 block text-[10px] font-bold text-slate-600">Instructions</span>
          <input value={medicine.instructions} onChange={(event) => onChange(medicine.id, { instructions: event.target.value, verified: false })} placeholder="e.g. Follow prescriber's directions" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-emerald-500" />
        </label>
      </div>

      <label className={`mt-4 flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${medicine.verified ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50/70"}`}>
        <input type="checkbox" checked={medicine.verified} onChange={(event) => onChange(medicine.id, { verified: event.target.checked })} className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-700" />
        <span>
          <span className="block text-[11px] font-extrabold text-slate-800">I checked this medicine against the original prescription</span>
          <span className="mt-1 block text-[10px] leading-4 text-slate-500">Tick only after comparing the name, dosage and instructions with the uploaded document.</span>
        </span>
      </label>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* REVIEW WORKSPACE                                                           */
/* -------------------------------------------------------------------------- */

function ReviewWorkspace({
  upload,
  patient,
  onCancel,
  onSave,
  onToast,
}: {
  upload: UploadDraft;
  patient: Patient;
  onCancel: () => void;
  onSave: (record: PrescriptionRecord) => void;
  onToast: (tone: ToastTone, title: string, message?: string) => void;
}) {
  const [doctorName, setDoctorName] = useState("");
  const [clinicName, setClinicName] = useState("");
  const [prescriptionDate, setPrescriptionDate] = useState("");
  const [notes, setNotes] = useState("");
  const [medicines, setMedicines] = useState<MedicineDraft[]>([]);
  const [extractState, setExtractState] = useState<"idle" | "running" | "done" | "error">("idle");
  const [extractedText, setExtractedText] = useState("");
  const [showSafety, setShowSafety] = useState(true);
  const [saving, setSaving] = useState(false);

  // Browser-only OCR: the selected image is processed locally with Tesseract.js.
  useEffect(() => {
    let cancelled = false;
    const runOcr = async () => {
      setExtractState("running");
      setExtractedText("");
      setMedicines([{
        id: makeId("medicine"), name: "", dosage: "", frequency: "Other",
        time: "", instructions: "", confidence: "low", verified: false,
      }]);

      if (upload.kind !== "image") {
        setExtractedText("OCR currently supports JPG, PNG and WEBP images. For a PDF, take a screenshot or export the prescription page as an image.");
        setExtractState("error");
        return;
      }

      try {
        type OcrApi = { recognize: (image: File, language: string) => Promise<{ data: { text: string } }> };
        const win = window as Window & { Tesseract?: OcrApi };
        if (!win.Tesseract) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Could not load OCR. Check your internet connection and retry."));
            document.head.appendChild(script);
          });
        }
        if (cancelled) return;
        if (!win.Tesseract) throw new Error("OCR engine is unavailable.");
        const result = await win.Tesseract.recognize(upload.file, "eng+tam");
        if (cancelled) return;
        setExtractedText(result.data.text.trim() || "No readable text detected. Try a clearer, well-lit image.");
        setExtractState("done");
      } catch (error) {
        if (cancelled) return;
        setExtractedText(error instanceof Error ? error.message : "OCR failed. Please try another image.");
        setExtractState("error");
      }
    };
    void runOcr();
    return () => { cancelled = true; };
  }, [upload.file, upload.kind]);

  const updateMedicine = (id: string, patch: Partial<MedicineDraft>) => {
    setMedicines((current) => current.map((medicine) => medicine.id === id ? { ...medicine, ...patch } : medicine));
  };

  const addMedicine = () => {
    setMedicines((current) => [...current, {
      id: makeId("medicine"),
      name: "",
      dosage: "",
      frequency: "Other",
      time: "",
      instructions: "",
      confidence: "low",
      verified: false,
    }]);
  };

  const removeMedicine = (id: string) => {
    setMedicines((current) => current.filter((medicine) => medicine.id !== id));
  };

  const incomplete = medicines.some((medicine) => !medicine.name.trim() || !medicine.dosage.trim());
  const unverified = medicines.some((medicine) => !medicine.verified);
  const canSave = medicines.length > 0 && !incomplete && !unverified && !saving;

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (incomplete) {
      onToast("error", "Some medicine details are missing", "Enter the medicine name and dosage for each item.");
      return;
    }
    if (unverified) {
      onToast("error", "Review confirmation required", "Compare every medicine with the original prescription and tick its verification box.");
      return;
    }
    setSaving(true);
    await new Promise((resolve) => window.setTimeout(resolve, 300));
    const record: PrescriptionRecord = {
      id: makeId("rx"),
      patientId: patient.id,
      patientName: patient.name,
      fileName: upload.file.name,
      fileKind: upload.kind,
      uploadedAt: new Date().toISOString(),
      doctorName: doctorName.trim() || "Not entered",
      clinicName: clinicName.trim() || "Not entered",
      prescriptionDate,
      status: "reviewed",
      notes: notes.trim(),
      medicines,
      source: "upload",
    };
    onSave(record);
    setSaving(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <button type="button" onClick={onCancel} className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-emerald-800"><ArrowLeft size={14} /> Back to prescriptions</button>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">Prescription review</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">Review extracted details</h1>
          <p className="mt-2 text-xs leading-5 text-slate-500">For <strong className="text-slate-700">{patient.name}</strong>. Check each field against the original document.</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] font-bold text-amber-800"><AlertTriangle size={13} /> Manual review required</span>
      </div>

      {showSafety && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <ShieldAlert size={20} className="mt-0.5 shrink-0 text-amber-700" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-amber-950">This is not a real OCR result</p>
            <p className="mt-1 text-[11px] leading-5 text-amber-800">The demo creates blank editable fields. It does not read or interpret your prescription. Do not guess missing medicine names, strengths, timing or instructions. Ask the prescribing clinician or pharmacist if anything is unclear.</p>
          </div>
          <button type="button" onClick={() => setShowSafety(false)} aria-label="Dismiss safety note" className="rounded-lg p-1 text-amber-700 hover:bg-amber-100"><X size={15} /></button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <SectionHeading title="Original prescription" description="Keep the original visible while reviewing the details." />
          <FilePreview upload={upload} onRemove={onCancel} />
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2"><Info size={16} className="text-sky-700" /><p className="text-xs font-extrabold text-slate-800">Review checklist</p></div>
            <ul className="mt-3 space-y-2 text-[11px] leading-5 text-slate-600">
              <li className="flex gap-2"><Check size={13} className="mt-0.5 shrink-0 text-emerald-600" /> Confirm the patient is correct.</li>
              <li className="flex gap-2"><Check size={13} className="mt-0.5 shrink-0 text-emerald-600" /> Compare medicine name and strength.</li>
              <li className="flex gap-2"><Check size={13} className="mt-0.5 shrink-0 text-emerald-600" /> Check frequency, timing and instructions.</li>
              <li className="flex gap-2"><Check size={13} className="mt-0.5 shrink-0 text-emerald-600" /> Ask a healthcare professional about unclear writing.</li>
            </ul>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div><h2 className="text-sm font-extrabold text-slate-900">Prescription information</h2><p className="mt-1 text-[10px] text-slate-500">Enter only what is clearly available.</p></div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-500">Optional fields</span>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label><span className="mb-1.5 block text-[10px] font-bold text-slate-600">Doctor name</span><input value={doctorName} onChange={(event) => setDoctorName(event.target.value)} placeholder="As printed" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-emerald-500" /></label>
              <label><span className="mb-1.5 block text-[10px] font-bold text-slate-600">Clinic / hospital</span><input value={clinicName} onChange={(event) => setClinicName(event.target.value)} placeholder="Clinic name" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-emerald-500" /></label>
              <label className="sm:col-span-2"><span className="mb-1.5 block text-[10px] font-bold text-slate-600">Prescription date</span><input type="date" value={prescriptionDate} onChange={(event) => setPrescriptionDate(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-emerald-500" /></label>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div><h2 className="text-sm font-extrabold text-slate-900">Medicine details</h2><p className="mt-1 text-[10px] text-slate-500">Add each prescribed medicine separately.</p></div>
              <button type="button" onClick={addMedicine} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-[10px] font-extrabold text-emerald-800 hover:bg-emerald-100"><Plus size={14} /> Add medicine</button>
            </div>
            {extractState === "running" && <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-500"><LoaderCircle size={15} className="animate-spin text-emerald-700" /> Reading prescription in your browser…</div>}
            {extractState !== "running" && <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="mb-2 flex items-center justify-between gap-2"><p className="text-xs font-extrabold text-slate-800">OCR extracted text</p><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${extractState === "done" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{extractState === "done" ? "Extraction complete" : "Needs attention"}</span></div>
              <textarea value={extractedText} onChange={(event) => setExtractedText(event.target.value)} rows={6} placeholder="Extracted prescription text will appear here…" className="w-full rounded-lg border border-slate-200 p-3 text-xs leading-5 outline-none focus:border-emerald-500" />
              <p className="mt-2 text-[10px] leading-4 text-slate-500">OCR can misread medicine names, strengths and numbers. Compare everything with the original prescription and enter verified values below. OCR does not prescribe or clinically validate medicines.</p>
            </div>}
            {medicines.map((medicine, index) => <MedicineEditor key={medicine.id} medicine={medicine} index={index} onChange={updateMedicine} onRemove={removeMedicine} canRemove={medicines.length > 1} />)}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <label className="block"><span className="mb-1.5 block text-[10px] font-bold text-slate-600">Additional notes</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} placeholder="Add non-medical administrative notes, if needed…" className="w-full resize-y rounded-xl border border-slate-200 p-3 text-xs leading-5 outline-none focus:border-emerald-500" /></label>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-700" /><p className="text-[10px] leading-5 text-slate-500">Saving marks this demo record as reviewed by the caregiver. It does not mean the prescription has been clinically validated or that a medicine schedule has been activated.</p></div>
          </section>

          <div className="sticky bottom-2 z-10 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl shadow-slate-900/10 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] leading-4 text-slate-500">{incomplete ? "Complete required medicine fields." : unverified ? "Verify every medicine before saving." : "All medicine entries have been checked."}</p>
            <button type="submit" disabled={!canSave} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-xs font-extrabold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300"><SaveIcon />{saving ? "Saving…" : "Save reviewed prescription"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SaveIcon() {
  return <FileCheck2 size={16} />;
}

/* -------------------------------------------------------------------------- */
/* PRESCRIPTION DETAIL DRAWER                                                 */
/* -------------------------------------------------------------------------- */

function PrescriptionDetail({
  record,
  onClose,
  onStatusChange,
  onDelete,
}: {
  record: PrescriptionRecord;
  onClose: () => void;
  onStatusChange: (id: string, status: PrescriptionStatus) => void;
  onDelete: (id: string) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <button type="button" aria-label="Close details" onClick={onClose} className="absolute inset-0 cursor-default" />
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
          <div className="min-w-0"><p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">Prescription details</p><h2 id="detail-title" className="mt-1 truncate text-lg font-extrabold text-slate-950">{record.fileName}</h2><p className="mt-1 text-xs text-slate-500">Uploaded {formatDateTime(record.uploadedAt)}</p></div>
          <IconButton label="Close details" onClick={onClose}><X size={18} /></IconButton>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm"><UserRound size={20} /></span><div><p className="text-sm font-extrabold text-slate-900">{record.patientName}</p><p className="text-[10px] text-slate-500">Patient profile</p></div><div className="ml-auto"><StatusPill status={record.status} /></div></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 p-3"><p className="text-[10px] text-slate-400">Doctor</p><p className="mt-1 text-xs font-bold text-slate-800">{record.doctorName || "Not entered"}</p></div>
            <div className="rounded-xl border border-slate-200 p-3"><p className="text-[10px] text-slate-400">Prescription date</p><p className="mt-1 text-xs font-bold text-slate-800">{formatDate(record.prescriptionDate)}</p></div>
            <div className="col-span-2 rounded-xl border border-slate-200 p-3"><p className="text-[10px] text-slate-400">Clinic / hospital</p><p className="mt-1 text-xs font-bold text-slate-800">{record.clinicName || "Not entered"}</p></div>
          </div>
          <section><h3 className="text-xs font-extrabold text-slate-900">Medicines listed ({record.medicines.length})</h3><div className="mt-3 space-y-2">{record.medicines.map((medicine) => <div key={medicine.id} className="rounded-xl border border-slate-200 p-3"><div className="flex items-start justify-between gap-2"><p className="text-xs font-extrabold text-slate-800">{medicine.name}</p>{medicine.verified ? <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700"><BadgeCheck size={12} /> Checked</span> : <span className="text-[9px] font-bold text-amber-700">Unverified</span>}</div><div className="mt-2 grid grid-cols-2 gap-2 text-[10px]"><p><span className="text-slate-400">Dosage: </span><strong className="text-slate-700">{medicine.dosage || "Not entered"}</strong></p><p><span className="text-slate-400">Frequency: </span><strong className="text-slate-700">{medicine.frequency}</strong></p><p><span className="text-slate-400">Time: </span><strong className="text-slate-700">{medicine.time || "Not entered"}</strong></p></div>{medicine.instructions && <p className="mt-2 text-[10px] leading-5 text-slate-500">{medicine.instructions}</p>}</div>)}</div></section>
          {record.notes && <section className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] font-bold text-slate-600">Notes</p><p className="mt-1 text-xs leading-5 text-slate-600">{record.notes}</p></section>}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3"><p className="flex items-center gap-2 text-[10px] font-extrabold text-amber-900"><AlertTriangle size={14} /> Medical safety reminder</p><p className="mt-1 text-[10px] leading-5 text-amber-800">This record is an organisational aid. It does not replace the original prescription or professional advice.</p></div>
        </div>
        <div className="border-t border-slate-100 p-4 sm:p-5">
          <div className="grid grid-cols-2 gap-2">
            {record.status !== "reviewed" && <button type="button" onClick={() => onStatusChange(record.id, "reviewed")} className="col-span-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-800 text-xs font-extrabold text-white hover:bg-emerald-900"><CheckCircle2 size={15} /> Mark as reviewed</button>}
            {record.status !== "archived" ? <button type="button" onClick={() => onStatusChange(record.id, "archived")} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"><FolderOpen size={14} /> Archive</button> : <button type="button" onClick={() => onStatusChange(record.id, "needs-review")} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"><RefreshCw size={14} /> Restore</button>}
            <button type="button" onClick={() => setConfirmDelete(true)} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50"><Trash2 size={14} /> Delete</button>
          </div>
          {confirmDelete && <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3"><p className="text-xs font-extrabold text-red-800">Delete this demo record?</p><p className="mt-1 text-[10px] text-red-700">This removes it from this browser's local demo storage.</p><div className="mt-3 flex gap-2"><button type="button" onClick={() => setConfirmDelete(false)} className="h-9 flex-1 rounded-lg border border-red-200 bg-white text-[10px] font-bold text-red-700">Keep record</button><button type="button" onClick={() => onDelete(record.id)} className="h-9 flex-1 rounded-lg bg-red-700 text-[10px] font-bold text-white">Delete record</button></div></div>}
        </div>
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* HELP / SAFETY PANEL                                                        */
/* -------------------------------------------------------------------------- */

function SafetyGuide() {
  const [open, setOpen] = useState<string | null>("accuracy");
  const items = [
    { id: "accuracy", title: "What if the handwriting is unclear?", body: "Do not guess. Contact the prescribing clinic or ask a pharmacist to clarify the medicine name, strength, dose, frequency or timing." },
    { id: "changes", title: "Can I change a medicine from this page?", body: "This page is for organising prescription information. Do not start, stop, change or reschedule a medicine based only on this interface. Follow the clinician's instructions." },
    { id: "privacy", title: "Where is the uploaded file stored?", body: "In this demo, the file preview exists in the browser session only. Production storage, encryption, access controls and retention rules must be implemented by the backend." },
    { id: "ocr", title: "Does this page use real OCR?", body: "Yes. Prescription images are processed in the browser with Tesseract.js (English and Tamil language data). OCR output can be inaccurate; check every field against the original prescription before saving." },
  ];
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><CircleHelp size={18} /></span><div><h2 className="text-sm font-extrabold text-slate-900">Prescription safety guide</h2><p className="text-[10px] text-slate-500">Quick answers for caregivers</p></div></div>
      <div className="mt-3 divide-y divide-slate-100">{items.map((item) => <div key={item.id} className="py-3"><button type="button" onClick={() => setOpen((current) => current === item.id ? null : item.id)} aria-expanded={open === item.id} className="flex w-full items-center justify-between gap-3 text-left"><span className="text-xs font-bold text-slate-700">{item.title}</span><ChevronDown size={15} className={`shrink-0 text-slate-400 transition-transform ${open === item.id ? "rotate-180" : ""}`} /></button>{open === item.id && <p className="mt-2 pr-5 text-[11px] leading-6 text-slate-500">{item.body}</p>}</div>)}</div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN PAGE                                                                  */
/* -------------------------------------------------------------------------- */

export default function PrescriptionsPage() {
  const [records, setRecords] = useState<PrescriptionRecord[]>(DEMO_RECORDS);
  const [patientFilter, setPatientFilter] = useState("all");
  const [tab, setTab] = useState<TabKey>("all");
  const [search, setSearch] = useState("");
  const [showUpload, setShowUpload] = useState(false);
  const [upload, setUpload] = useState<UploadDraft | null>(null);
  const [uploadPatientId, setUploadPatientId] = useState(PATIENTS[0].id);
  const [selectedRecord, setSelectedRecord] = useState<PrescriptionRecord | null>(null);
  const [language, setLanguage] = useState<Language>("en");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastItems, setToastItems] = useState<ToastMessage[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [session, setSession] = useState<SessionShape | null>(null);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      setRecords(safeParseRecords(raw));
      const rawSession = window.localStorage.getItem(SESSION_KEY);
      if (rawSession) setSession(JSON.parse(rawSession) as SessionShape);
    } catch {
      setRecords(DEMO_RECORDS);
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // The interface remains usable if browser storage is unavailable.
    }
  }, [records, storageReady]);

  useEffect(() => {
    return () => {
      if (upload?.previewUrl) URL.revokeObjectURL(upload.previewUrl);
    };
  }, [upload]);

  const addToast = useCallback((tone: ToastTone, title: string, message?: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToastItems((current) => [...current, { id, tone, title, message }]);
    window.setTimeout(() => setToastItems((current) => current.filter((item) => item.id !== id)), 4500);
  }, []);

  const dismissToast = (id: number) => setToastItems((current) => current.filter((item) => item.id !== id));

  const selectedPatient = PATIENTS.find((patient) => patient.id === uploadPatientId) ?? PATIENTS[0];

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((record) => {
      const matchesPatient = patientFilter === "all" || record.patientId === patientFilter;
      const matchesTab = tab === "all" || record.status === tab;
      const matchesSearch = !query || [record.fileName, record.patientName, record.doctorName, record.clinicName, ...record.medicines.map((medicine) => medicine.name)].some((value) => value.toLowerCase().includes(query));
      return matchesPatient && matchesTab && matchesSearch;
    }).sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  }, [records, patientFilter, tab, search]);

  const counts = useMemo(() => ({
    all: records.length,
    review: records.filter((record) => record.status === "needs-review").length,
    reviewed: records.filter((record) => record.status === "reviewed").length,
    archived: records.filter((record) => record.status === "archived").length,
    medicines: records.reduce((total, record) => total + record.medicines.length, 0),
  }), [records]);

  const handleFile = (file: File) => {
    const kind = getFileKind(file);
    if (!kind) return;
    if (upload?.previewUrl) URL.revokeObjectURL(upload.previewUrl);
    const previewUrl = URL.createObjectURL(file);
    setUpload({ file, previewUrl, kind });
    setShowUpload(false);
  };

  const closeReview = () => {
    if (upload?.previewUrl) URL.revokeObjectURL(upload.previewUrl);
    setUpload(null);
  };

  const saveRecord = (record: PrescriptionRecord) => {
    setRecords((current) => [record, ...current]);

    // Persist the prescription itself in the shared family store so the
    // patient dashboard can display the same caregiver-uploaded document.
    updateAppData((current) => {
      const sharedPrescription = {
        id: record.id,
        patient_id: record.patientId,
        file_name: record.fileName,
        file_type: record.fileKind === "pdf" ? "application/pdf" : "image/jpeg",
        doctor_name: record.doctorName || "Not specified",
        clinic_name: record.clinicName || undefined,
        prescription_date: record.prescriptionDate || null,
        uploaded_at: record.uploadedAt,
        status: record.status === "reviewed" ? "verified" as const : record.status === "archived" ? "archived" as const : "under_review" as const,
        medicines: record.medicines.map((item) => ({
          id: item.id, name: item.name, dosage: item.dosage,
          frequency: item.frequency, time: item.time,
          instructions: item.instructions, verified: item.verified,
          warning: item.verified ? undefined : "Caregiver review required",
        })),
        notes: record.notes || undefined,
      };
      return {
        ...current,
        prescriptions: [
          sharedPrescription,
          ...current.prescriptions.filter((item) => item.id !== record.id),
        ],
        notifications: [{
          id: `prescription-uploaded-${record.id}`,
          type: "prescription_uploaded" as const,
          title: "Prescription uploaded",
          message: `${record.fileName} was added for ${record.patientName}.`,
          priority: "normal" as const,
          patient_id: record.patientId,
          is_read: false,
          created_at: new Date().toISOString(),
        }, ...current.notifications].slice(0, 100),
      };
    });

    // Only caregiver-verified OCR entries are copied into the shared medicine
    // schedule. Unverified OCR text remains a prescription review record only.
    const approved = record.medicines.filter(
      (item) => item.verified && item.name.trim() && item.dosage.trim()
    );

    if (approved.length > 0) {
      updateAppData((current) => {
        const patientExists = current.patients.some(
          (patient) => patient.id === record.patientId
        );
        if (!patientExists) return current;

        const additions = approved.map((item) => ({
          id: `medicine-ocr-${record.id}-${item.id}`,
          patient_id: record.patientId,
          name: item.name.trim(),
          dosage: item.dosage.trim(),
          frequency: item.frequency,
          time: item.time.trim() || "Not specified",
          instructions: item.instructions.trim(),
          start_date: record.prescriptionDate || new Date().toISOString().slice(0, 10),
          end_date: null,
          created_at: new Date().toISOString(),
          status: "active" as const,
          category: "Prescription",
          prescribed_by: record.doctorName || undefined,
          prescription_id: record.id,
        }));

        const existingIds = new Set(current.medicines.map((item) => item.id));
        const addedMedicines = additions.filter((item) => !existingIds.has(item.id));
        const notification = {
          id: `prescription-reviewed-${record.id}`,
          type: "prescription_review" as const,
          title: "Prescription reviewed",
          message: `${addedMedicines.length} verified medicine(s) were added for ${record.patientName}.`,
          priority: "normal" as const,
          patient_id: record.patientId,
          is_read: false,
          created_at: new Date().toISOString(),
        };
        return {
          ...current,
          medicines: [...current.medicines, ...addedMedicines],
          notifications: addedMedicines.length
            ? [notification, ...current.notifications.filter((item) => item.id !== notification.id)].slice(0, 100)
            : current.notifications,
        };
      });
    }

    closeReview();
    setPatientFilter(record.patientId);
    setTab("all");
    addToast("success", "Prescription saved", approved.length
      ? `${approved.length} verified medicine(s) were also added to the medicine schedule.`
      : "Prescription saved. Verify medicine details before adding them to the schedule.");
  };

  const changeStatus = (id: string, status: PrescriptionStatus) => {
    setRecords((current) => current.map((record) => record.id === id ? { ...record, status } : record));
    updateAppData((current) => ({
      ...current,
      prescriptions: current.prescriptions.map((item) => item.id === id
        ? { ...item, status: status === "reviewed" ? "verified" : status === "archived" ? "archived" : "under_review" }
        : item),
    }));
    setSelectedRecord((current) => current ? { ...current, status } : current);
    addToast("success", "Prescription updated", `Status changed to ${statusLabel(status).toLowerCase()}.`);
  };

  const deleteRecord = (id: string) => {
    setRecords((current) => current.filter((record) => record.id !== id));
    updateAppData((current) => ({
      ...current,
      prescriptions: current.prescriptions.filter((item) => item.id !== id),
    }));
    setSelectedRecord(null);
    addToast("success", "Demo record deleted", "The record was removed from this browser.");
  };

  const resetDemo = () => {
    setRecords(DEMO_RECORDS);
    setPatientFilter("all");
    setTab("all");
    setSearch("");
    addToast("info", "Demo data restored", "The original sample prescription records are back.");
  };

  const exportCsv = () => {
    const rows = [
      ["Prescription ID", "Patient", "File", "Doctor", "Clinic", "Prescription date", "Status", "Medicine count"],
      ...filteredRecords.map((record) => [record.id, record.patientName, record.fileName, record.doctorName, record.clinicName, record.prescriptionDate, record.status, String(record.medicines.length)]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "paatis-pillbox-prescriptions-demo.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    addToast("success", "CSV exported", "The currently filtered prescription list was downloaded.");
  };

  const tabs: { id: TabKey; label: string; count: number }[] = [
    { id: "all", label: t.all, count: counts.all },
    { id: "needs-review", label: t.review, count: counts.review },
    { id: "reviewed", label: t.reviewed, count: counts.reviewed },
    { id: "archived", label: t.archived, count: counts.archived },
  ];

  if (upload) {
    return <>
      <ReviewWorkspace upload={upload} patient={selectedPatient} onCancel={closeReview} onSave={saveRecord} onToast={addToast} />
      <ToastStack items={toastItems} onDismiss={dismissToast} />
    </>;
  }

  return (
    <div className="min-h-screen bg-[#f6faf8] text-slate-900">
      <ToastStack items={toastItems} onDismiss={dismissToast} />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-slate-200/80 bg-white px-5 py-6 lg:flex">
        <BrandMark />
        <div className="mt-9">
          <p className="mb-3 px-3 text-[9px] font-extrabold uppercase tracking-[0.2em] text-slate-400">Workspace</p>
          <nav className="space-y-1">
            <Link href="/dashboard" className="flex h-11 items-center gap-3 rounded-xl px-3 text-xs font-bold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"><Activity size={17} /> Overview</Link>
            <Link href="/dashboard/patients" className="flex h-11 items-center gap-3 rounded-xl px-3 text-xs font-bold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"><Users size={17} /> Family members</Link>
            <Link href="/dashboard" className="flex h-11 items-center gap-3 rounded-xl px-3 text-xs font-bold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"><ClipboardList size={17} /> Medicines</Link>
            <span className="flex h-11 items-center gap-3 rounded-xl bg-emerald-50 px-3 text-xs font-extrabold text-emerald-800"><FileText size={17} /> Prescriptions <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[9px]">{counts.review}</span></span>
            <Link href="/analytics" className="flex h-11 items-center gap-3 rounded-xl px-3 text-xs font-bold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"><CalendarDays size={17} /> Analytics</Link>
          </nav>
        </div>
        <div className="mt-auto space-y-3">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-emerald-700"><Heart size={18} /></span><p className="mt-3 text-xs font-extrabold text-emerald-950">Care beyond distance</p><p className="mt-1 text-[10px] leading-5 text-emerald-800/70">A little organisation can make family care easier.</p></div>
          <Link href="/" className="flex h-10 items-center gap-2 rounded-xl px-3 text-[11px] font-bold text-slate-400 hover:bg-slate-50 hover:text-slate-700"><ArrowLeft size={14} /> Back to home</Link>
        </div>
      </aside>

      {/* Main content */}
      <div className="min-h-screen lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
          <div className="mx-auto flex h-[68px] max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" onClick={() => setMobileMenuOpen((value) => !value)} aria-label="Toggle navigation" aria-expanded={mobileMenuOpen} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 lg:hidden"><Menu size={18} /></button>
              <div className="min-w-0"><p className="truncate text-sm font-extrabold text-slate-900">Prescription centre</p><p className="hidden text-[10px] text-slate-400 sm:block">Caregiver workspace · Demo mode</p></div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setLanguage((value) => value === "en" ? "ta" : "en")} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 text-[10px] font-extrabold text-slate-600 hover:bg-slate-50"><Languages size={14} /> {language === "en" ? "தமிழ்" : "English"}</button>
              <span className="hidden h-9 items-center gap-2 rounded-xl bg-emerald-50 px-3 text-[10px] font-bold text-emerald-800 sm:inline-flex"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Local demo</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-xs font-extrabold text-white">{initials(session?.name || "Meena") || "M"}</span>
            </div>
          </div>
          {mobileMenuOpen && <nav className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden"><div className="grid grid-cols-2 gap-2"><Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="rounded-xl bg-slate-50 p-3 text-xs font-bold text-slate-600">Overview</Link><Link href="/dashboard/patients" onClick={() => setMobileMenuOpen(false)} className="rounded-xl bg-slate-50 p-3 text-xs font-bold text-slate-600">Family members</Link><Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="rounded-xl bg-slate-50 p-3 text-xs font-bold text-slate-600">Medicines</Link><span className="rounded-xl bg-emerald-50 p-3 text-xs font-extrabold text-emerald-800">Prescriptions</span></div></nav>}
        </header>

        <main className="mx-auto max-w-[1500px] space-y-6 px-4 py-5 pb-28 sm:px-6 sm:py-7 lg:px-8 lg:pb-10">
          {/* Welcome / actions */}
          <section className="flex flex-col justify-between gap-4 rounded-[26px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-800 p-5 text-white shadow-xl shadow-emerald-950/10 sm:p-7 xl:flex-row xl:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.18em] text-emerald-100"><Sparkles size={12} /> Family medication organisation</span>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">{t.title}</h1>
              <p className="mt-2 max-w-xl text-xs leading-6 text-emerald-100/75 sm:text-sm">{t.subtitle}</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row xl:shrink-0">
              <button type="button" onClick={exportCsv} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-bold text-white transition hover:bg-white/15"><Download size={15} /> Export list</button>
              <button type="button" onClick={() => { setUploadPatientId(patientFilter === "all" ? PATIENTS[0].id : patientFilter); setShowUpload(true); }} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-xs font-extrabold text-emerald-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-50"><Plus size={16} /> {t.upload}</button>
            </div>
          </section>

          {/* Stats */}
          <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard label="Total prescriptions" value={counts.all} detail="Across family profiles" icon={<FileText size={19} />} tone="emerald" />
            <StatCard label="Needs review" value={counts.review} detail="Check the original document" icon={<AlertCircle size={19} />} tone="amber" />
            <StatCard label="Reviewed" value={counts.reviewed} detail="Caregiver marked as checked" icon={<FileCheck2 size={19} />} tone="blue" />
            <StatCard label="Medicine entries" value={counts.medicines} detail="Listed across all records" icon={<PillIcon />} tone="slate" />
          </section>

          {/* Patient filter */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div><h2 className="text-sm font-extrabold text-slate-900">Family members</h2><p className="mt-1 text-[10px] text-slate-500">Filter prescriptions by the person they belong to.</p></div>
              <button type="button" onClick={() => setPatientFilter("all")} className={`h-9 rounded-xl px-3 text-[10px] font-bold ${patientFilter === "all" ? "bg-emerald-800 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}>All family members</button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {PATIENTS.map((patient) => {
                const active = patientFilter === patient.id;
                const patientCount = records.filter((record) => record.patientId === patient.id).length;
                return <button key={patient.id} type="button" onClick={() => setPatientFilter(active ? "all" : patient.id)} aria-pressed={active} className={`flex min-w-0 items-center gap-3 rounded-2xl border p-3 text-left transition ${active ? "border-emerald-300 bg-emerald-50 ring-2 ring-emerald-100" : "border-slate-200 bg-white hover:border-emerald-200 hover:bg-emerald-50/30"}`}><PatientAvatar patient={patient} /><span className="min-w-0 flex-1"><span className="block truncate text-xs font-extrabold text-slate-900">{patient.name}</span><span className="mt-0.5 block truncate text-[10px] text-slate-400">{patient.relationship} · {patient.location}</span></span><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-500">{patientCount}</span>{active && <CheckCircle2 size={15} className="text-emerald-700" />}</button>;
              })}
            </div>
          </section>

          {/* Records list */}
          <section className="space-y-4">
            <SectionHeading eyebrow="Document library" title={t.recent} description="Search, review and organise uploaded prescription documents." action={<button type="button" onClick={resetDemo} className="inline-flex h-9 items-center gap-1.5 self-start rounded-xl px-3 text-[10px] font-bold text-slate-400 hover:bg-white hover:text-slate-700"><RefreshCw size={13} /> Reset demo data</button>} />

            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative min-w-0 flex-1">
                  <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.search} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-xs outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50" />
                </div>
                <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
                  {tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[10px] font-extrabold transition ${tab === item.id ? "bg-white text-emerald-800 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>{item.label}<span className={`rounded-full px-1.5 py-0.5 text-[9px] ${tab === item.id ? "bg-emerald-50 text-emerald-800" : "bg-white/70 text-slate-400"}`}>{item.count}</span></button>)}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 text-[10px] text-slate-400"><span>{filteredRecords.length} result{filteredRecords.length === 1 ? "" : "s"}</span><span className="inline-flex items-center gap-1"><Filter size={12} /> Filters apply instantly</span></div>
            </div>

            {filteredRecords.length === 0 ? <EmptyState onUpload={() => setShowUpload(true)} filtered={Boolean(search || tab !== "all" || patientFilter !== "all")} /> : (
              <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                {filteredRecords.map((record) => {
                  const patient = PATIENTS.find((item) => item.id === record.patientId) ?? PATIENTS[0];
                  return <article key={record.id} className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md sm:p-5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">{record.fileKind === "pdf" ? <FileText size={21} /> : <FileImage size={21} />}</span>
                      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><StatusPill status={record.status} />{record.source === "demo" && <span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold text-slate-500">Sample</span>}</div><h3 className="mt-2 truncate text-sm font-extrabold text-slate-900">{record.fileName}</h3><p className="mt-1 text-[10px] text-slate-400">Uploaded {formatDateTime(record.uploadedAt)}</p></div>
                      <button type="button" onClick={() => setSelectedRecord(record)} aria-label={`Open ${record.fileName}`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-800"><MoreHorizontal size={19} /></button>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-[10px] text-slate-500"><span className="inline-flex items-center gap-1.5"><PatientAvatar patient={patient} size="sm" /> <strong className="text-slate-700">{record.patientName}</strong></span><span className="inline-flex items-center gap-1"><Stethoscope size={12} /> {record.doctorName}</span><span className="inline-flex items-center gap-1"><Calendar size={12} /> {formatDate(record.prescriptionDate)}</span></div>
                    <div className="mt-4 flex items-center justify-between gap-3"><p className="text-[10px] text-slate-400">{record.medicines.length} medicine entr{record.medicines.length === 1 ? "y" : "ies"}</p><button type="button" onClick={() => setSelectedRecord(record)} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-[10px] font-extrabold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800">View details <ArrowRight size={13} /></button></div>
                  </article>;
                })}
              </div>
            )}
          </section>

          {/* Safety and workflow info */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_0.9fr]">
            <SafetyGuide />
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 sm:p-5">
              <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-emerald-800"><ClipboardCheck size={18} /></span><div><h2 className="text-sm font-extrabold text-emerald-950">How the review flow works</h2><p className="text-[10px] text-emerald-800/70">A simple, careful process</p></div></div>
              <ol className="mt-4 space-y-3">
                {["Upload a clear prescription image or PDF.", "Select the family member the document belongs to.", "Compare every medicine detail with the original.", "Save the reviewed record for your family's reference."].map((step, index) => <li key={step} className="flex items-start gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-emerald-800">{index + 1}</span><p className="pt-1 text-[10px] leading-5 text-emerald-950/80">{step}</p></li>)}
              </ol>
              <div className="mt-4 rounded-xl bg-white/80 p-3"><p className="flex items-center gap-2 text-[10px] font-extrabold text-emerald-900"><ShieldCheck size={13} /> Human review stays in control</p><p className="mt-1 text-[10px] leading-5 text-emerald-800/70">A scanned document should never silently create or change a medication schedule.</p></div>
            </div>
          </section>

          <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-[10px] text-slate-400 sm:flex-row sm:items-center"><p>Paati&apos;s Pillbox · Prescription organisation demo</p><p className="inline-flex items-center gap-1"><ShieldCheck size={12} /> Keep the original prescription for reference</p></footer>
        </main>
      </div>

      {/* Mobile quick action */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 p-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"><button type="button" onClick={() => { setUploadPatientId(patientFilter === "all" ? PATIENTS[0].id : patientFilter); setShowUpload(true); }} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 text-xs font-extrabold text-white shadow-lg shadow-emerald-950/15"><Plus size={17} /> {t.upload}</button></div>

      {showUpload && <UploadPanel patientId={uploadPatientId} onPatientChange={setUploadPatientId} onFile={handleFile} onClose={() => setShowUpload(false)} patients={PATIENTS} language={language} />}
      {selectedRecord && <PrescriptionDetail record={selectedRecord} onClose={() => setSelectedRecord(null)} onStatusChange={changeStatus} onDelete={deleteRecord} />}
    </div>
  );
}

function PillIcon() {
  return <span className="inline-flex h-5 w-5 items-center justify-center text-slate-700"><FilePlus2 size={19} /></span>;
}
