"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  Coffee,
  Heart,
  HeartHandshake,
  Home,
  Info,
  Languages,
  Leaf,
  LifeBuoy,
  LogOut,
  MessageCircle,
  Moon,
  Phone,
  Pill,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
  X,
  type LucideIcon,
} from "lucide-react";

import { readAppData, subscribeToStorageChanges, updateAppData } from "@/lib/storage";
import { DEMO_PATIENT_IDS } from "@/lib/mock/data";

/* ============================================================================
   PAATI'S PILLBOX — PATIENT HOME
   ---------------------------------------------------------------------------
   This is a complete front-end patient experience designed for an older adult.
   It currently runs in DEMO MODE using local state and localStorage.

   Integration contract:
   - Reads the existing `paati-demo-session` key written by login/page.tsx.
   - Expects the patient role to be `patient`.
   - Uses the agreed medicines and dose_logs concepts without changing schema.
   - Does not pretend that a browser-only timer can send background alerts.
   - The data/service functions below can later be replaced with Supabase/API calls.
   ============================================================================ */

type Language = "en" | "ta";
type DoseStatus = "pending" | "taken" | "missed";
type MealInstruction = "Before food" | "After food" | "With food" | "Any time";
type TimeOfDay = "morning" | "afternoon" | "evening" | "night";
type PatientSession = {
  id?: string;
  email?: string;
  name?: string;
  role?: "caregiver" | "patient";
  isDemo?: boolean;
  loginAt?: string;
};
type Medicine = {
  id: string;
  patient_id: string;
  name: string;
  dosage: string;
  frequency: string;
  time: string;
  instructions: string;
  start_date: string;
  end_date: string | null;
  created_at: string;
  icon: string;
  color: "emerald" | "blue" | "amber" | "violet";
  meal: MealInstruction;
  notes: string;
};
type DoseLog = {
  id: string;
  medicine_id: string;
  status: DoseStatus;
  taken_at: string | null;
  scheduled_at: string;
  created_at: string;
};
type ToastMessage = { id: number; title: string; description: string; kind: "success" | "info" | "warning" };
type HelpTopic = "taking" | "missed" | "caregiver" | "medicine" | null;

const SESSION_KEY = "paati-demo-session";
const DOSE_STORAGE_KEY = "paati-demo-dose-logs";
const PATIENT_PREFERENCES_KEY = "paati-patient-preferences";

const COPY = {
  en: {
    greeting: "Vanakkam, Paati!",
    subtitle: "Your health, one little step at a time.",
    today: "Today's medicines",
    progress: "Today's progress",
    taken: "Taken",
    remaining: "Remaining",
    missed: "Missed",
    allDone: "Wonderful! You have completed today's medicines.",
    keepGoing: "You're doing well. Let's keep going!",
    nextDose: "Your next medicine",
    noNextDose: "No more medicines scheduled for today.",
    schedule: "Medicine schedule",
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
    night: "Night",
    takeNow: "I've taken it",
    takenButton: "Marked as taken",
    markTaken: "Mark as taken",
    instructions: "Instructions",
    beforeFood: "Before food",
    afterFood: "After food",
    withFood: "With food",
    anyTime: "Any time",
    caregiver: "Your family caregiver",
    caregiverText: "Your family is here for you, even from far away.",
    call: "Call caregiver",
    message: "Send a message",
    weekly: "This week's progress",
    weeklyText: "Every small step matters.",
    help: "Need a little help?",
    helpText: "It's okay to ask. We're here for you.",
    helpTaking: "How do I take a medicine?",
    helpMissed: "I missed a medicine",
    helpCaregiver: "Contact my caregiver",
    helpMedicine: "I don't recognise this medicine",
    tips: "A few gentle reminders",
    tipWater: "Keep a glass of water nearby.",
    tipLabel: "Read the label and follow the instructions given by your doctor.",
    tipAsk: "If you are unsure, ask your caregiver or pharmacist.",
    language: "Language",
    english: "English",
    tamil: "தமிழ்",
    readAloud: "Read this page aloud",
    stopReading: "Stop reading",
    largerText: "Larger text",
    highContrast: "High contrast",
    settings: "Accessibility",
    logout: "Sign out",
    demo: "Demo mode",
    demoNote: "This is sample information for the app demonstration.",
    takenAt: "Taken at",
    scheduled: "Scheduled",
    completed: "Completed",
    pending: "Waiting",
    missedStatus: "Missed",
    confirmTitle: "Have you taken this medicine?",
    confirmText: "Only mark it as taken after you have actually taken it.",
    confirmYes: "Yes, I've taken it",
    cancel: "Not yet",
    successTitle: "Well done!",
    successText: "Your medicine has been marked as taken.",
    alreadyTaken: "This medicine is already marked as taken.",
    noMedicines: "No medicines are listed for today.",
    noMedicinesText: "Your caregiver can add or update your medicine schedule.",
    todayLabel: "Today",
    dayStreak: "Day streak",
    dosesThisWeek: "Doses this week",
    privacy: "Your information is private to your care team.",
    footer: "Made with care, for the people who matter.",
    close: "Close",
    okay: "Okay",
    callNote: "Your phone's calling app will open if a number is connected.",
    messageNote: "Messaging will be available when your family connection is enabled.",
    notConnected: "Caregiver contact is not connected in this demo.",
    voiceUnavailable: "Voice reading is not available in this browser.",
    voiceStarted: "Reading aloud.",
    voiceStopped: "Voice reading stopped.",
    sessionError: "We couldn't find your patient session. Please sign in again.",
    goLogin: "Go to sign in",
    statusLegend: "Medicine status",
    all: "All",
    filterPending: "To take",
    filterTaken: "Taken",
    filterMissed: "Missed",
    daySummary: "Your day at a glance",
    healthNote: "Medicine information is shown as entered by your caregiver. Do not change your dose without medical advice.",
    reminderTitle: "A gentle reminder",
    reminderBody: "Check your medicine schedule when it is time. Only confirm a dose after taking it.",
    activity: "Recent activity",
    noActivity: "Your medicine activity will appear here.",
    justNow: "Just now",
    chooseLanguage: "Choose your language",
    fontNormal: "Normal text",
    fontLarge: "Large text",
    contrastOn: "High contrast on",
    contrastOff: "High contrast off",
    support: "Help and support",
    supportDescription: "If you feel unwell or are unsure about a medicine, contact your caregiver or healthcare professional.",
    noEmergency: "This app is not an emergency service.",
    date: "Date",
    goodMorning: "Good morning",
    goodAfternoon: "Good afternoon",
    goodEvening: "Good evening",
    goodNight: "Good night",
  },
  ta: {
    greeting: "வணக்கம் பாட்டி!",
    subtitle: "ஒவ்வொரு நாளும் ஆரோக்கியமாக இருப்போம்.",
    today: "இன்றைய மருந்துகள்",
    progress: "இன்றைய முன்னேற்றம்",
    taken: "எடுத்தது",
    remaining: "மீதம்",
    missed: "தவறியது",
    allDone: "அருமை! இன்றைய மருந்துகளை முடித்துவிட்டீர்கள்.",
    keepGoing: "நன்றாகச் செய்கிறீர்கள். தொடர்ந்து செய்வோம்!",
    nextDose: "அடுத்த மருந்து",
    noNextDose: "இன்று வேறு மருந்துகள் இல்லை.",
    schedule: "மருந்து அட்டவணை",
    morning: "காலை",
    afternoon: "மதியம்",
    evening: "மாலை",
    night: "இரவு",
    takeNow: "மருந்தை எடுத்துவிட்டேன்",
    takenButton: "எடுத்ததாகக் குறிக்கப்பட்டது",
    markTaken: "எடுத்ததாகக் குறிக்கவும்",
    instructions: "வழிமுறைகள்",
    beforeFood: "சாப்பிடுவதற்கு முன்",
    afterFood: "சாப்பிட்ட பின்",
    withFood: "உணவுடன்",
    anyTime: "எந்த நேரமும்",
    caregiver: "உங்கள் குடும்ப பராமரிப்பாளர்",
    caregiverText: "குடும்பத்தினர் தொலைவில் இருந்தாலும் உங்களுடன் இருக்கிறார்கள்.",
    call: "அழைக்கவும்",
    message: "செய்தி அனுப்பவும்",
    weekly: "இந்த வார முன்னேற்றம்",
    weeklyText: "ஒவ்வொரு சிறிய முயற்சியும் முக்கியம்.",
    help: "உதவி வேண்டுமா?",
    helpText: "கேட்பதில் தவறில்லை. நாங்கள் உதவுகிறோம்.",
    helpTaking: "மருந்தை எப்படி எடுத்துக்கொள்வது?",
    helpMissed: "மருந்தைத் தவறவிட்டுவிட்டேன்",
    helpCaregiver: "குடும்பத்தினரைத் தொடர்புகொள்ளவும்",
    helpMedicine: "இந்த மருந்து எனக்குத் தெரியவில்லை",
    tips: "சில நினைவூட்டல்கள்",
    tipWater: "அருகில் ஒரு குவளை தண்ணீர் வைத்துக்கொள்ளுங்கள்.",
    tipLabel: "மருத்துவர் கூறிய வழிமுறைகளைப் பின்பற்றுங்கள்.",
    tipAsk: "சந்தேகம் இருந்தால் குடும்பத்தினரிடம் அல்லது மருந்தாளரிடம் கேளுங்கள்.",
    language: "மொழி",
    english: "English",
    tamil: "தமிழ்",
    readAloud: "இந்தப் பக்கத்தைப் படித்துக் கேளுங்கள்",
    stopReading: "வாசிப்பதை நிறுத்தவும்",
    largerText: "பெரிய எழுத்து",
    highContrast: "அதிக தெளிவு",
    settings: "அணுகல் வசதிகள்",
    logout: "வெளியேறு",
    demo: "செயல்விளக்கம்",
    demoNote: "இது செயலி விளக்கத்திற்கான மாதிரி தகவல்.",
    takenAt: "எடுத்த நேரம்",
    scheduled: "திட்டமிட்ட நேரம்",
    completed: "முடிந்தது",
    pending: "காத்திருக்கிறது",
    missedStatus: "தவறியது",
    confirmTitle: "இந்த மருந்தை எடுத்துவிட்டீர்களா?",
    confirmText: "உண்மையாக எடுத்த பிறகே இதை உறுதிப்படுத்தவும்.",
    confirmYes: "ஆம், எடுத்துவிட்டேன்",
    cancel: "இன்னும் இல்லை",
    successTitle: "மிக நன்று!",
    successText: "மருந்து எடுத்ததாகக் குறிக்கப்பட்டது.",
    alreadyTaken: "இந்த மருந்து ஏற்கனவே எடுத்ததாகக் குறிக்கப்பட்டுள்ளது.",
    noMedicines: "இன்றைக்கு மருந்துகள் பட்டியலிடப்படவில்லை.",
    noMedicinesText: "உங்கள் பராமரிப்பாளர் மருந்து அட்டவணையைச் சேர்க்கலாம்.",
    todayLabel: "இன்று",
    dayStreak: "தொடர்ச்சியான நாட்கள்",
    dosesThisWeek: "இந்த வார மருந்துகள்",
    privacy: "உங்கள் தகவல்கள் பராமரிப்புக் குழுவிற்குள் பாதுகாக்கப்படும்.",
    footer: "அன்புடன் உருவாக்கப்பட்டது.",
    close: "மூடு",
    okay: "சரி",
    callNote: "தொலைபேசி எண் இணைக்கப்பட்டிருந்தால் அழைப்பு செயலி திறக்கும்.",
    messageNote: "குடும்ப இணைப்பு செயல்படுத்தப்பட்டதும் செய்தி வசதி கிடைக்கும்.",
    notConnected: "இந்த செயல்விளக்கத்தில் தொடர்பு இணைக்கப்படவில்லை.",
    voiceUnavailable: "இந்த உலாவியில் குரல் வாசிப்பு இல்லை.",
    voiceStarted: "வாசிக்கப்படுகிறது.",
    voiceStopped: "வாசிப்பு நிறுத்தப்பட்டது.",
    sessionError: "நோயாளர் உள்நுழைவு கிடைக்கவில்லை. மீண்டும் உள்நுழையவும்.",
    goLogin: "உள்நுழையவும்",
    statusLegend: "மருந்து நிலை",
    all: "அனைத்தும்",
    filterPending: "எடுக்க வேண்டியது",
    filterTaken: "எடுத்தது",
    filterMissed: "தவறியது",
    daySummary: "இன்றைய சுருக்கம்",
    healthNote: "மருந்து விவரங்களை உங்கள் பராமரிப்பாளர் உள்ளிட்டுள்ளார். மருத்துவரின் ஆலோசனையின்றி அளவை மாற்ற வேண்டாம்.",
    reminderTitle: "ஒரு சிறிய நினைவூட்டல்",
    reminderBody: "நேரம் வரும்போது அட்டவணையைப் பாருங்கள். மருந்தை எடுத்த பிறகே உறுதிப்படுத்துங்கள்.",
    activity: "சமீபத்திய செயல்பாடுகள்",
    noActivity: "மருந்து செயல்பாடுகள் இங்கே தோன்றும்.",
    justNow: "இப்போது",
    chooseLanguage: "மொழியைத் தேர்ந்தெடுக்கவும்",
    fontNormal: "சாதாரண எழுத்து",
    fontLarge: "பெரிய எழுத்து",
    contrastOn: "அதிக தெளிவு இயக்கத்தில்",
    contrastOff: "அதிக தெளிவு முடக்கப்பட்டது",
    support: "உதவி மற்றும் ஆதரவு",
    supportDescription: "உடல்நலம் சரியில்லையெனில் அல்லது மருந்து குறித்து சந்தேகம் இருந்தால் குடும்பத்தினர் அல்லது மருத்துவ நிபுணரைத் தொடர்புகொள்ளுங்கள்.",
    noEmergency: "இந்தச் செயலி அவசர சேவை அல்ல.",
    date: "தேதி",
    goodMorning: "காலை வணக்கம்",
    goodAfternoon: "மதிய வணக்கம்",
    goodEvening: "மாலை வணக்கம்",
    goodNight: "இரவு வணக்கம்",
  },
} as const;



const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TIME_GROUPS: { id: TimeOfDay; start: number; end: number; icon: LucideIcon }[] = [
  { id: "morning", start: 5, end: 11, icon: Sunrise },
  { id: "afternoon", start: 11, end: 16, icon: Sun },
  { id: "evening", start: 16, end: 20, icon: Sunset },
  { id: "night", start: 20, end: 24, icon: Moon },
];

function getLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDateOffset(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return getLocalDateKey(date);
}

function formatTime(time: string) {
  const [hours = "0", minutes = "00"] = time.split(":");
  // Use a fixed calendar date: formatting a clock time must not read the
  // current time during Next.js prerendering.
  const date = new Date(2000, 0, 1, Number(hours), Number(minutes), 0, 0);
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function getTimeGroup(time: string): TimeOfDay {
  const hour = Number(time.split(":")[0] ?? 0);
  return TIME_GROUPS.find((group) => hour >= group.start && hour < group.end)?.id ?? "night";
}

function getGreeting(language: Language, hour: number) {
  const key = hour < 12 ? "goodMorning" : hour < 16 ? "goodAfternoon" : hour < 20 ? "goodEvening" : "goodNight";
  return COPY[language][key];
}

function getInitialLogs(medicines: Medicine[]): DoseLog[] {
  const now = new Date();
  const today = getLocalDateKey(now);
  return medicines.map((medicine) => {
    const [hour, minute] = medicine.time.split(":").map(Number);
    const scheduled = new Date();
    scheduled.setHours(hour ?? 8, minute ?? 0, 0, 0);
    // A newly added or newly scheduled medicine must never be assumed taken.
    // Only an explicit patient confirmation may change this status.
    const status: DoseStatus = "pending";
    const takenAt = null;
    return {
      id: `${today}-${medicine.id}`,
      medicine_id: medicine.id,
      status,
      taken_at: takenAt,
      scheduled_at: `${today}T${medicine.time}:00`,
      created_at: `${today}T00:00:00.000Z`,
    };
  });
}


function saveStoredLogs(logs: DoseLog[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DOSE_STORAGE_KEY, JSON.stringify({ date: getLocalDateKey(new Date()), logs }));
  } catch {
    // Storage may be disabled. The current page still works with in-memory state.
  }
}

function IconTile({ icon: Icon, tone = "emerald", size = "md" }: { icon: LucideIcon; tone?: string; size?: "sm" | "md" | "lg" }) {
  const tones: Record<string, string> = {
    emerald: "bg-emerald-100 text-emerald-800",
    blue: "bg-blue-100 text-blue-800",
    amber: "bg-amber-100 text-amber-800",
    violet: "bg-violet-100 text-violet-800",
    rose: "bg-rose-100 text-rose-800",
    slate: "bg-slate-100 text-slate-700",
  };
  const sizes = { sm: "h-9 w-9 rounded-xl", md: "h-12 w-12 rounded-2xl", lg: "h-14 w-14 rounded-2xl" };
  return <span className={`inline-flex shrink-0 items-center justify-center ${sizes[size]} ${tones[tone] ?? tones.emerald}`}><Icon size={size === "sm" ? 17 : size === "lg" ? 25 : 21} /></span>;
}

function StatusPill({ status, language }: { status: DoseStatus; language: Language }) {
  const labels: Record<Language, Record<DoseStatus, string>> = {
    en: { pending: "To take", taken: "Taken", missed: "Missed" },
    ta: { pending: "எடுக்க வேண்டும்", taken: "எடுத்தது", missed: "தவறியது" },
  };
  const styles: Record<DoseStatus, string> = {
    pending: "bg-amber-50 text-amber-800 ring-amber-200",
    taken: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    missed: "bg-rose-50 text-rose-800 ring-rose-200",
  };
  const Icon = status === "taken" ? CheckCircle2 : status === "missed" ? AlertCircle : Clock3;
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${styles[status]}`}><Icon size={13} />{labels[language][status]}</span>;
}

function SectionHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div>{eyebrow && <p className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-emerald-700">{eyebrow}</p>}<h2 className="text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">{title}</h2>{description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}</div>{action}</div>;
}

function ProgressRing({ value, label, sublabel }: { value: number; label: string; sublabel: string }) {
  const safeValue = Math.max(0, Math.min(100, value));
  const circumference = 2 * Math.PI * 43;
  const dash = (safeValue / 100) * circumference;
  return <div className="flex items-center gap-4"><div className="relative h-[112px] w-[112px] shrink-0"><svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-label={`${safeValue}% ${label}`}><circle cx="50" cy="50" r="43" fill="none" stroke="#d1fae5" strokeWidth="9" /><circle cx="50" cy="50" r="43" fill="none" stroke="#047857" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${dash} ${circumference - dash}`} /></svg><div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-2xl font-black tracking-tight text-slate-950">{safeValue}%</span><span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</span></div></div><div><p className="text-base font-extrabold text-slate-900">{sublabel}</p><p className="mt-1 text-xs leading-5 text-slate-500">A little progress every day adds up.</p></div></div>;
}

function Toast({ toast, onClose }: { toast: ToastMessage; onClose: () => void }) {
  const styles = { success: "border-emerald-200 bg-emerald-50 text-emerald-950", info: "border-blue-200 bg-blue-50 text-blue-950", warning: "border-amber-200 bg-amber-50 text-amber-950" };
  const Icon = toast.kind === "success" ? CheckCircle2 : toast.kind === "warning" ? AlertCircle : Info;
  return <div role="status" className={`fixed bottom-5 left-4 right-4 z-[100] flex items-start gap-3 rounded-2xl border p-4 shadow-xl sm:left-auto sm:right-6 sm:w-[380px] ${styles[toast.kind]}`}><Icon className="mt-0.5 shrink-0" size={20} /><div className="min-w-0 flex-1"><p className="text-sm font-extrabold">{toast.title}</p><p className="mt-0.5 text-xs leading-5 opacity-80">{toast.description}</p></div><button type="button" onClick={onClose} aria-label="Dismiss notification" className="rounded-lg p-1 opacity-60 hover:bg-black/5 hover:opacity-100"><X size={16} /></button></div>;
}

function Modal({ title, children, onClose, footer }: { title: string; children: ReactNode; onClose: () => void; footer?: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section role="dialog" aria-modal="true" aria-label={title} className="max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-white p-5 shadow-2xl sm:rounded-[28px] sm:p-7"><div className="mb-5 flex items-start justify-between gap-4"><h2 className="text-xl font-extrabold text-slate-950">{title}</h2><button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-xl bg-slate-100 p-2 text-slate-500 hover:bg-slate-200"><X size={18} /></button></div>{children}{footer && <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}</section></div>;
}

function MedicineCard({ medicine, log, language, onTake, onHelp, largeText }: { medicine: Medicine; log: DoseLog; language: Language; onTake: (medicine: Medicine) => void; onHelp: (medicine: Medicine) => void; largeText: boolean }) {
  const iconMap: Record<string, LucideIcon> = { sun: Sun, leaf: Leaf, heart: Heart, moon: Moon, pill: Pill };
  const Icon = iconMap[medicine.icon] ?? Pill;
  const t = COPY[language];
  const tone = medicine.color;
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const playAiReminder = async () => {
    if (audioElement && voicePlaying) { audioElement.pause(); audioElement.currentTime = 0; setVoicePlaying(false); return; }
    setVoiceError(""); setVoiceLoading(true);
    try {
      const text = language === "ta"
        ? `வணக்கம். இது உங்கள் மருந்து நினைவூட்டல். ${medicine.name}. அளவு ${medicine.dosage}. நேரம் ${formatTime(medicine.time)}. ${medicine.instructions}. மருந்தை மருத்துவர் கூறியபடி எடுத்துக்கொள்ளுங்கள்.`
        : `Hello. This is your medicine reminder. Please take ${medicine.name}, ${medicine.dosage}, at ${formatTime(medicine.time)}. ${medicine.instructions}. Please follow your doctor's prescription.`;
      const response = await fetch("/api/voice/reminder", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, language }), cache: "no-store" });
      if (!response.ok) { const data = await response.json().catch(() => ({})); throw new Error(data.message || data.error || `Voice service failed (${response.status}).`); }
      const blob = await response.blob();
      if (!blob.type.includes("audio")) throw new Error("Voice service returned an invalid audio file.");
      if (audioElement) { audioElement.pause(); audioElement.currentTime = 0; }
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      const url = URL.createObjectURL(blob); setAudioUrl(url);
      const audio = new Audio(url); setAudioElement(audio);
      audio.onended = () => { setVoicePlaying(false); URL.revokeObjectURL(url); setAudioUrl(null); setAudioElement(null); };
      audio.onerror = () => { setVoicePlaying(false); setVoiceError("Audio playback failed. Please try again."); URL.revokeObjectURL(url); setAudioUrl(null); setAudioElement(null); };
      await audio.play(); setVoicePlaying(true);
    } catch (error) { setVoiceError(error instanceof Error ? error.message : "Could not generate the AI reminder."); }
    finally { setVoiceLoading(false); }
  };
  useEffect(() => () => { if (audioElement) audioElement.pause(); if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioElement, audioUrl]);
  return <article className={`rounded-[24px] border bg-white p-4 shadow-[0_8px_30px_-24px_rgba(15,23,42,0.28)] transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${log.status === "taken" ? "border-emerald-100" : log.status === "missed" ? "border-rose-100" : "border-slate-200"}`}><div className="flex items-start gap-3"><IconTile icon={Icon} tone={tone} size="lg" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h3 className={`${largeText ? "text-lg" : "text-base"} break-words font-extrabold text-slate-950`}>{medicine.name}</h3><p className="mt-1 text-sm font-semibold text-slate-600">{medicine.dosage}</p></div><StatusPill status={log.status} language={language} /></div><div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-slate-500"><span className="inline-flex items-center gap-1.5"><Clock3 size={14} />{formatTime(medicine.time)}</span><span className="inline-flex items-center gap-1.5"><Coffee size={14} />{medicine.meal}</span></div></div></div><div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3"><p className="text-[10px] font-extrabold uppercase tracking-[0.13em] text-slate-400">{t.instructions}</p><p className={`${largeText ? "text-sm" : "text-xs"} mt-1 leading-5 text-slate-700`}>{medicine.instructions}</p></div><div className="mt-4 flex flex-col gap-2 min-[390px]:flex-row"><button type="button" onClick={() => onTake(medicine)} disabled={log.status === "taken"} className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-200 disabled:cursor-default ${log.status === "taken" ? "bg-emerald-50 text-emerald-800" : "bg-emerald-800 text-white shadow-md shadow-emerald-900/10 hover:bg-emerald-900 active:scale-[0.99]"}`}><CheckCircle2 size={18} />{log.status === "taken" ? t.takenButton : t.takeNow}</button><button type="button" onClick={playAiReminder} disabled={voiceLoading} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-extrabold text-violet-900 transition hover:bg-violet-100 disabled:opacity-60"><Volume2 size={17} />{voiceLoading ? (language === "ta" ? "உருவாக்குகிறது..." : "Generating...") : voicePlaying ? (language === "ta" ? "நிறுத்து" : "Stop AI voice") : (language === "ta" ? "AI குரல்" : "AI voice")}</button><button type="button" onClick={() => onHelp(medicine)} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"><CircleHelp size={17} />{language === "ta" ? "உதவி" : "Help"}</button></div>{voiceError && <p role="alert" className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{voiceError}</p>}{log.status === "taken" && log.taken_at && <p className="mt-3 text-center text-[11px] font-semibold text-emerald-700">{t.takenAt} {new Date(log.taken_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p>}</article>;
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="rounded-[24px] border border-dashed border-slate-300 bg-white px-5 py-10 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700"><Pill size={25} /></span><h3 className="mt-4 text-base font-extrabold text-slate-900">{title}</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">{description}</p></div>;
}

function WeeklyProgress({ language }: { language: Language }) {
  const t = COPY[language];
  const bars = [
    { day: WEEK_DAYS[0], value: 80 }, { day: WEEK_DAYS[1], value: 100 }, { day: WEEK_DAYS[2], value: 75 },
    { day: WEEK_DAYS[3], value: 90 }, { day: WEEK_DAYS[4], value: 100 }, { day: WEEK_DAYS[5], value: 80 }, { day: WEEK_DAYS[6], value: 60 },
  ];
  return <section className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><SectionHeading eyebrow="A little progress each day" title={t.weekly} description={t.weeklyText} /><div className="flex h-36 items-end justify-between gap-2 border-b border-slate-100 pb-2">{bars.map((bar, index) => <div key={bar.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="flex h-full w-full items-end justify-center"><div className={`w-full max-w-8 rounded-t-xl transition-all ${index === 6 ? "bg-emerald-700" : "bg-emerald-200"}`} style={{ height: `${bar.value}%` }} title={`${bar.value}%`} /></div><span className="text-[10px] font-bold text-slate-400">{bar.day}</span></div>)}</div><div className="mt-4 flex items-center justify-between gap-3"><div><p className="text-2xl font-black text-slate-950">84%</p><p className="text-xs text-slate-500">Weekly demo average</p></div><span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800"><ArrowDownRight size={14} /> Keep it up</span></div><p className="mt-4 text-[10px] leading-5 text-slate-400">Illustrative demo chart. The connected backend will calculate this from your actual dose records.</p></section>;
}

function CaregiverCard({ language, onCall, onMessage }: { language: Language; onCall: () => void; onMessage: () => void }) {
  const t = COPY[language];
  return <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-800 p-5 text-white shadow-lg shadow-emerald-950/10 sm:p-6"><div aria-hidden="true" className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[24px] border-white/5" /><div className="relative"><div className="flex items-center gap-3"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-xl font-black ring-1 ring-white/15">M</div><div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-100">{t.caregiver}</p><h3 className="mt-1 text-lg font-extrabold">Meena</h3><p className="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-100"><span className="h-2 w-2 rounded-full bg-emerald-300" /> Family connection · Demo</p></div><HeartHandshake size={24} className="text-emerald-100" /></div><p className="mt-5 max-w-sm text-sm leading-6 text-emerald-50">{t.caregiverText}</p><div className="mt-5 grid grid-cols-2 gap-2"><button type="button" onClick={onCall} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-sm font-extrabold text-emerald-900 transition hover:bg-emerald-50"><Phone size={17} />{t.call}</button><button type="button" onClick={onMessage} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3 py-3 text-sm font-extrabold text-white transition hover:bg-white/15"><MessageCircle size={17} />{t.message}</button></div></div></section>;
}

function AccessibilityPanel({ language, largeText, highContrast, onLargeText, onHighContrast, onLanguage, onSpeak, speaking }: { language: Language; largeText: boolean; highContrast: boolean; onLargeText: () => void; onHighContrast: () => void; onLanguage: (language: Language) => void; onSpeak: () => void; speaking: boolean }) {
  const t = COPY[language];
  return <section className="rounded-[24px] border border-slate-200 bg-white p-5"><div className="mb-4 flex items-center gap-2"><AccessibilityIcon /><h3 className="text-base font-extrabold text-slate-900">{t.settings}</h3></div><div className="space-y-3"><div><p className="mb-2 text-xs font-bold text-slate-500">{t.chooseLanguage}</p><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => onLanguage("en")} aria-pressed={language === "en"} className={`min-h-11 rounded-xl border px-3 text-sm font-bold ${language === "en" ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-slate-200 text-slate-600"}`}>English</button><button type="button" onClick={() => onLanguage("ta")} aria-pressed={language === "ta"} className={`min-h-11 rounded-xl border px-3 text-sm font-bold ${language === "ta" ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-slate-200 text-slate-600"}`}>தமிழ்</button></div></div><button type="button" onClick={onLargeText} aria-pressed={largeText} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-3 text-left text-sm font-bold text-slate-700"><span className="flex items-center gap-2"><span className="text-lg font-black">A+</span>{t.largerText}</span><span className={`h-5 w-9 rounded-full p-0.5 transition ${largeText ? "bg-emerald-700" : "bg-slate-300"}`}><span className={`block h-4 w-4 rounded-full bg-white transition ${largeText ? "translate-x-4" : "translate-x-0"}`} /></span></button><button type="button" onClick={onHighContrast} aria-pressed={highContrast} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-3 text-left text-sm font-bold text-slate-700"><span className="flex items-center gap-2"><ShieldCheck size={18} />{t.highContrast}</span><span className={`h-5 w-9 rounded-full p-0.5 transition ${highContrast ? "bg-emerald-700" : "bg-slate-300"}`}><span className={`block h-4 w-4 rounded-full bg-white transition ${highContrast ? "translate-x-4" : "translate-x-0"}`} /></span></button><button type="button" onClick={onSpeak} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 px-3 text-sm font-extrabold text-emerald-900 hover:bg-emerald-100">{speaking ? <VolumeX size={18} /> : <Volume2 size={18} />}{speaking ? t.stopReading : t.readAloud}</button></div></section>;
}

function AccessibilityIcon() { return <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800"><Languages size={18} /></span>; }

function HelpContent({ topic, language, medicineName }: { topic: Exclude<HelpTopic, null>; language: Language; medicineName?: string }) {
  const t = COPY[language];
  const content: Record<Exclude<HelpTopic, null>, { title: string; body: string[]; icon: LucideIcon }> = {
    taking: { title: t.helpTaking, icon: CheckCircle2, body: ["Read the medicine name and dose shown on the card.", "Follow the instructions entered by your caregiver and doctor.", "Take the medicine only as prescribed, with water if appropriate.", "After taking it, tap the green confirmation button."] },
    missed: { title: t.helpMissed, icon: Clock3, body: ["Do not take an extra dose to make up for a missed one unless a healthcare professional tells you to.", "Check the instructions from your doctor or pharmacist.", "Contact your caregiver so they can help you decide what to do."] },
    caregiver: { title: t.helpCaregiver, icon: HeartHandshake, body: ["Your caregiver can help check the medicine schedule.", "Use the call or message option in the family card if it is connected.", "If you feel very unwell, seek appropriate medical help."] },
    medicine: { title: t.helpMedicine, icon: Pill, body: ["Do not take a medicine if you do not recognise it.", "Keep the medicine packaging with you.", "Ask your caregiver or pharmacist to identify it before taking it."] },
  };
  const item = content[topic];
  const Icon = item.icon;
  return <div><div className="mb-4 flex items-center gap-3 rounded-2xl bg-emerald-50 p-4"><Icon className="shrink-0 text-emerald-800" size={24} /><div><p className="font-extrabold text-emerald-950">{item.title}</p>{medicineName && <p className="mt-0.5 text-xs text-emerald-800">{medicineName}</p>}</div></div><ol className="space-y-3">{item.body.map((line, index) => <li key={line} className="flex gap-3 text-sm leading-6 text-slate-700"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-extrabold text-slate-600">{index + 1}</span><span>{line}</span></li>)}</ol><p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">{t.healthNote}</p></div>;
}

function MobileBottomNav({ active, onHelp, onSettings }: { active: string; onHelp: () => void; onSettings: () => void }) {
  const items = [
    { id: "home", label: "Home", icon: Home, action: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
    { id: "medicines", label: "Medicines", icon: Pill, action: () => document.getElementById("medicine-schedule")?.scrollIntoView({ behavior: "smooth" }) },
    { id: "help", label: "Help", icon: LifeBuoy, action: onHelp },
    { id: "settings", label: "Settings", icon: Languages, action: onSettings },
  ];
  return <nav aria-label="Patient navigation" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-8px_25px_-20px_rgba(15,23,42,0.4)] backdrop-blur md:hidden"><div className="mx-auto grid max-w-lg grid-cols-4 gap-1">{items.map((item) => { const Icon = item.icon; const selected = active === item.id; return <button key={item.id} type="button" onClick={item.action} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-extrabold ${selected ? "bg-emerald-50 text-emerald-800" : "text-slate-500"}`}><Icon size={19} /><span>{item.label}</span></button>; })}</div></nav>;
}

export default function PatientPage() {
  const router = useRouter();
  const [session, setSession] = useState<PatientSession | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [logs, setLogs] = useState<DoseLog[]>([]);
  const [activeFilter, setActiveFilter] = useState<"all" | DoseStatus>("all");
  const [confirmMedicine, setConfirmMedicine] = useState<Medicine | null>(null);
  const [helpTopic, setHelpTopic] = useState<HelpTopic>(null);
  const [helpMedicineName, setHelpMedicineName] = useState<string | undefined>();
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showReminder, setShowReminder] = useState(false);
  const [activeNav, setActiveNav] = useState("home");
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [activityItems, setActivityItems] = useState<{ id: string; text: string; time: string }[]>([]);
  // Current date/time is populated after mount to keep prerender deterministic.
  const [today, setToday] = useState("");
  const [currentHour, setCurrentHour] = useState(12);

  const t = COPY[language];
  const patientName = session?.name || "Paati";
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [sharedPrescriptions, setSharedPrescriptions] = useState<Array<{
    id: string; file_name: string; doctor_name: string; clinic_name?: string;
    prescription_date: string | null; uploaded_at: string; status: string;
    medicines: Array<{ id: string; name: string; dosage: string; verified: boolean }>;
  }>>([]);

  useEffect(() => {
    const mountedNow = new Date();
    setToday(getLocalDateKey(mountedNow));
    setCurrentHour(mountedNow.getHours());
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) {
        setSession(null);
        router.replace("/login?role=patient");
        setSessionChecked(true);
        return;
      }
      const parsed = JSON.parse(raw) as PatientSession;
      if (parsed.role !== "patient") {
        router.replace(parsed.role === "caregiver" ? "/dashboard" : "/login?role=patient");
        setSessionChecked(true);
        return;
      }
      setSession(parsed);

      const prefs = localStorage.getItem(PATIENT_PREFERENCES_KEY);
      if (prefs) {
        const parsedPrefs = JSON.parse(prefs) as { language?: Language; largeText?: boolean; highContrast?: boolean };
        if (parsedPrefs.language === "en" || parsedPrefs.language === "ta") setLanguage(parsedPrefs.language);
        setLargeText(Boolean(parsedPrefs.largeText));
        setHighContrast(Boolean(parsedPrefs.highContrast));
      }
    } catch {
      setSession(null);
      router.replace("/login?role=patient");
    } finally {
      setSessionChecked(true);
    }
  }, [router]);


  useEffect(() => {
    if (!session) return;

    // One-time cleanup of the previous demo cache, which incorrectly
    // marked the first medicine in every list as already taken.
    const doseStatusMigrationKey = "paati-dose-status-v2-migrated";
    if (!localStorage.getItem(doseStatusMigrationKey)) {
      localStorage.removeItem(DOSE_STORAGE_KEY);
      // Clear only stale demo dose statuses for today; medicines themselves are preserved.
      const todayKey = getLocalDateKey(new Date());
      updateAppData((current) => ({
        ...current,
        dose_logs: current.dose_logs.filter((log) => log.scheduled_at.slice(0, 10) !== todayKey),
      }));
      localStorage.setItem(doseStatusMigrationKey, "true");
    }

    const syncMedicines = () => {
      const shared = readAppData();
      const patient = shared.patients.find((item) => item.id === session.id || item.name.trim().toLowerCase() === (session.name || "").trim().toLowerCase())
        ?? shared.patients.find((item) => item.id === DEMO_PATIENT_IDS.paati);
      const patientId = patient?.id ?? DEMO_PATIENT_IDS.paati;
      const mapped: Medicine[] = shared.medicines
        .filter((item) => item.patient_id === patientId && item.status !== "discontinued" && item.is_active !== false)
        .map((item) => {
          const rawTime = String(item.time || "08:00").split(",")[0].trim();
          const match = rawTime.match(/^(\\d{1,2}):(\\d{2})(?:\\s*(AM|PM))?$/i);
          let time = "08:00";
          if (match) {
            let h = Number(match[1]);
            if (match[3]?.toUpperCase() === "PM" && h < 12) h += 12;
            if (match[3]?.toUpperCase() === "AM" && h === 12) h = 0;
            time = `${String(h).padStart(2, "0")}:${match[2]}`;
          }
          const mealMap: Record<string, MealInstruction> = { before_food: "Before food", after_food: "After food", with_food: "With food", anytime: "Any time" };
          return { id: item.id, patient_id: item.patient_id, name: item.name, dosage: item.dosage, frequency: item.frequency, time, instructions: item.instructions || "", start_date: item.start_date, end_date: item.end_date, created_at: item.created_at, icon: "pill", color: "emerald" as const, meal: mealMap[item.food_instruction || ""] || "Any time", notes: item.notes || "" };
        });
      setMedicines(mapped);
      setSharedPrescriptions(shared.prescriptions
        .filter((item) => item.patient_id === patientId)
        .sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime())
        .map((item) => ({
          id: item.id, file_name: item.file_name, doctor_name: item.doctor_name,
          clinic_name: item.clinic_name, prescription_date: item.prescription_date,
          uploaded_at: item.uploaded_at, status: item.status,
          medicines: item.medicines.map((medicine) => ({
            id: medicine.id, name: medicine.name, dosage: medicine.dosage,
            verified: medicine.verified,
          })),
        })));
      const todayKey = getLocalDateKey(new Date());
      const sharedTodayLogs: DoseLog[] = shared.dose_logs
        .filter((log) => log.scheduled_at.slice(0, 10) === todayKey)
        .filter((log) => mapped.some((medicine) => medicine.id === log.medicine_id))
        .map((log) => ({
          id: log.id,
          medicine_id: log.medicine_id,
          status: log.status === "taken" || log.status === "missed" ? log.status : "pending",
          taken_at: log.taken_at,
          scheduled_at: log.scheduled_at,
          created_at: log.created_at,
        }));
      setLogs((previous) => mapped.map((med) =>
        sharedTodayLogs.find((log) => log.medicine_id === med.id)
        ?? previous.find((log) => log.medicine_id === med.id && log.scheduled_at.slice(0, 10) === todayKey)
        ?? getInitialLogs([med])[0]
      ));
    };
    syncMedicines();
    return subscribeToStorageChanges(syncMedicines);
  }, [session]);

  useEffect(() => {
    if (session) saveStoredLogs(logs);
  }, [logs, session]);

  useEffect(() => {
    try {
      localStorage.setItem(PATIENT_PREFERENCES_KEY, JSON.stringify({ language, largeText, highContrast }));
    } catch {
      // Preferences remain active for this page even if storage is unavailable.
    }
  }, [language, largeText, highContrast]);

  // Keep the visible dose status current while this page is open.
  // A reliable caregiver alert still requires a server-side scheduled job.
  useEffect(() => {
    const checkOverdueDoses = () => {
      const now = Date.now();
      setLogs((current) => {
        let changed = false;
        const next = current.map((log) => {
          if (log.status !== "pending") return log;
          const dueAt = new Date(log.scheduled_at).getTime();
          if (Number.isFinite(dueAt) && now - dueAt >= 30 * 60 * 1000) {
            changed = true;
            return { ...log, status: "missed" as const };
          }
          return log;
        });
        return changed ? next : current;
      });
    };
    checkOverdueDoses();
    const timer = window.setInterval(checkOverdueDoses, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = getLocalDateKey(new Date());
      if (current !== today) {
        setToday(current);
        setLogs(getInitialLogs(medicines));
        setActivityItems([]);
      }
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [today, medicines]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const logByMedicine = useMemo(() => new Map(logs.map((log) => [log.medicine_id, log])), [logs]);
  const takenCount = logs.filter((log) => log.status === "taken").length;
  const missedCount = logs.filter((log) => log.status === "missed").length;
  const pendingCount = Math.max(0, medicines.length - takenCount - missedCount);
  const progress = medicines.length ? Math.round((takenCount / medicines.length) * 100) : 0;
  const filteredMedicines = useMemo(() => medicines.filter((medicine) => activeFilter === "all" || (logByMedicine.get(medicine.id)?.status ?? "pending") === activeFilter).sort((a, b) => a.time.localeCompare(b.time)), [activeFilter, logByMedicine, medicines]);
  const nextMedicine = useMemo(() => medicines.filter((medicine) => logByMedicine.get(medicine.id)?.status === "pending").sort((a, b) => a.time.localeCompare(b.time))[0], [logByMedicine, medicines]);
  const currentDateLabel = useMemo(() => today ? new Date(`${today}T12:00:00`).toLocaleDateString(language === "ta" ? "ta-IN" : "en-IN", { weekday: "long", day: "numeric", month: "long" }) : "", [language, today]);

  const notify = useCallback((title: string, description: string, kind: ToastMessage["kind"] = "success") => {
    const id = Date.now();
    setToast({ id, title, description, kind });
    window.setTimeout(() => setToast((current) => current?.id === id ? null : current), 4200);
  }, []);

  const openHelp = useCallback((topic: Exclude<HelpTopic, null>, medicineName?: string) => {
    setHelpTopic(topic);
    setHelpMedicineName(medicineName);
  }, []);

  const askToTake = useCallback((medicine: Medicine) => {
    const log = logByMedicine.get(medicine.id);
    if (log?.status === "taken") {
      notify(t.successTitle, t.alreadyTaken, "info");
      return;
    }
    setConfirmMedicine(medicine);
  }, [logByMedicine, notify, t.alreadyTaken, t.successTitle]);

  const confirmTaken = useCallback(() => {
    if (!confirmMedicine) return;
    const now = new Date().toISOString();
    const confirmedLog: DoseLog = {
      id: `${today}-${confirmMedicine.id}`,
      medicine_id: confirmMedicine.id,
      status: "taken",
      taken_at: now,
      scheduled_at: `${today}T${confirmMedicine.time}:00`,
      created_at: now,
    };
    setLogs((current) => [
      ...current.filter((log) => log.medicine_id !== confirmMedicine.id),
      confirmedLog,
    ]);
    updateAppData((current) => {
      const dose_logs = [
        ...current.dose_logs.filter((log) =>
          !(log.medicine_id === confirmMedicine.id && log.scheduled_at.slice(0, 10) === today)
        ),
        confirmedLog,
      ];
      const notification = {
        id: `dose-taken-${confirmMedicine.id}-${today}`,
        type: "dose_taken" as const,
        title: "Medicine confirmed",
        message: `${session?.name || "Paati"} confirmed taking ${confirmMedicine.name}.`,
        priority: "normal" as const,
        patient_id: confirmMedicine.patient_id,
        medicine_id: confirmMedicine.id,
        is_read: false,
        created_at: now,
      };
      return {
        ...current,
        dose_logs,
        notifications: [notification, ...current.notifications.filter((item) => item.id !== notification.id)].slice(0, 100),
      };
    });
    setActivityItems((current) => [{ id: `${Date.now()}`, text: `${confirmMedicine.name} marked as taken`, time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) }, ...current].slice(0, 5));
    setConfirmMedicine(null);
    notify(t.successTitle, t.successText, "success");
  }, [confirmMedicine, notify, t.successText, t.successTitle, today]);

  const handleSpeak = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      notify(t.help, t.voiceUnavailable, "warning");
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      notify(t.voiceStopped, "", "info");
      return;
    }
    const next = nextMedicine ? `${t.nextDose}. ${nextMedicine.name}. ${nextMedicine.dosage}. ${nextMedicine.instructions}.` : t.noNextDose;
    const content = `${t.greeting}. ${t.progress}: ${progress} percent. ${takenCount} ${t.taken}. ${pendingCount} ${t.remaining}. ${next}`;
    const utterance = new SpeechSynthesisUtterance(content);
    utterance.lang = language === "ta" ? "ta-IN" : "en-IN";
    utterance.rate = 0.82;
    utterance.pitch = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
    notify(t.voiceStarted, "", "info");
  }, [language, nextMedicine, notify, pendingCount, progress, speaking, t, takenCount]);

  const handleLogout = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
    router.replace("/login");
  }, [router]);

  const handleCall = useCallback(() => {
    notify(t.caregiver, t.notConnected, "info");
  }, [notify, t.caregiver, t.notConnected]);

  const handleMessage = useCallback(() => {
    notify(t.caregiver, t.messageNote, "info");
  }, [notify, t.caregiver, t.messageNote]);

  const handleFilter = useCallback((filter: "all" | DoseStatus) => setActiveFilter(filter), []);

  if (!sessionChecked || !session) {
    return <main className="flex min-h-[100dvh] items-center justify-center bg-[#f5faf7] px-5"><div className="w-full max-w-sm rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-xl"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800"><Pill size={26} /></div><p className="mt-4 text-lg font-extrabold text-slate-900">Paati&apos;s Pillbox</p><p className="mt-2 text-sm leading-6 text-slate-500">{t.sessionError}</p><Link href="/login?role=patient" className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-emerald-800 px-4 text-sm font-bold text-white">{t.goLogin}</Link></div></main>;
  }

  return (
    <main className={`min-h-[100dvh] bg-[#f5faf7] text-slate-900 ${largeText ? "patient-large-text" : ""} ${highContrast ? "patient-high-contrast" : ""}`}>
      <style jsx global>{`
        .patient-large-text { font-size: 110%; }
        .patient-large-text button, .patient-large-text p, .patient-large-text span { line-height: 1.55; }
        .patient-high-contrast { background: #fff !important; color: #071b12 !important; }
        .patient-high-contrast .text-slate-400, .patient-high-contrast .text-slate-500 { color: #334155 !important; }
        .patient-high-contrast .bg-slate-50 { background: #f1f5f9 !important; }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: .01ms !important; } }
      `}</style>

      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-emerald-100/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="Paati's Pillbox home">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 text-white shadow-md shadow-emerald-900/15"><Pill size={22} /></span>
            <span className="min-w-0"><span className="block truncate text-base font-black tracking-tight text-slate-950 sm:text-lg">Paati&apos;s <span className="text-emerald-700">Pillbox</span></span><span className="hidden text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400 min-[360px]:block">Your daily care companion</span></span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-2 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 sm:inline-flex"><span className="h-2 w-2 rounded-full bg-emerald-500" />{t.demo}</span>
            <Link href="/patient/link" className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-2 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100 sm:px-3 sm:text-xs">Link caregiver</Link>
            <button type="button" onClick={() => setShowReminder(true)} aria-label="Open reminders" className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"><Bell size={18} />{pendingCount > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-amber-500" />}</button>
            <button type="button" onClick={() => setShowSettings(true)} className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 hover:bg-slate-50"><Languages size={16} /><span className="hidden sm:inline">{t.settings}</span></button>
            <button type="button" onClick={handleLogout} aria-label={t.logout} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-rose-50 hover:text-rose-700"><LogOut size={17} /></button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 pb-28 pt-5 sm:px-6 sm:pt-7 md:pb-10 lg:px-10">
        {/* Greeting and date */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-800 px-5 py-6 text-white shadow-xl shadow-emerald-950/10 sm:px-8 sm:py-8">
          <div aria-hidden="true" className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[34px] border-white/[0.06]" />
          <div aria-hidden="true" className="absolute bottom-[-95px] right-[20%] h-48 w-48 rounded-full bg-teal-400/10 blur-2xl" />
          <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-100"><Heart size={13} className="fill-current" /> A little care goes a long way</div>
              <p className="text-sm font-semibold text-emerald-100">{getGreeting(language, currentHour)}</p>
              <h1 className="mt-1 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{t.greeting.replace("Vanakkam, ", "Hello, ").replace("!", "") === "Hello, Paati" && language === "en" ? `Hello, ${patientName}!` : t.greeting}</h1>
              <p className="mt-2 max-w-lg text-sm leading-6 text-emerald-50/90 sm:text-base">{t.subtitle}</p>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-50"><span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-2"><CalendarDays size={14} />{currentDateLabel}</span><span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-2"><ShieldCheck size={14} />Your care space</span></div>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm md:min-w-[250px] md:flex-col md:items-start md:p-5">
              <div><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-100">{t.progress}</p><p className="mt-1 text-3xl font-black">{progress}%</p><p className="mt-1 text-xs text-emerald-100">{takenCount} of {medicines.length} medicines</p></div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-emerald-300 transition-all duration-500" style={{ width: `${progress}%` }} /></div>
            </div>
          </div>
        </section>

        {/* Demo notice */}
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/80 px-4 py-3 text-blue-950"><Info size={17} className="mt-0.5 shrink-0 text-blue-700" /><p className="text-xs leading-5"><strong>{t.demo}:</strong> {t.demoNote} Your caregiver's live schedule and real notifications will be connected through the backend.</p></div>

        {/* Main dashboard grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(310px,0.85fr)]">
          <div className="min-w-0 space-y-6">
            {/* Daily overview */}
            <section className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <SectionHeading eyebrow={t.daySummary} title={t.progress} description={progress === 100 ? t.allDone : t.keepGoing} />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1.1fr_1fr] sm:items-center">
                <ProgressRing value={progress} label="done" sublabel={progress === 100 ? t.allDone : t.keepGoing} />
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  <div className="rounded-2xl bg-emerald-50 p-3 text-center"><p className="text-2xl font-black text-emerald-800">{takenCount}</p><p className="mt-1 text-[10px] font-bold text-emerald-800">{t.taken}</p></div>
                  <div className="rounded-2xl bg-amber-50 p-3 text-center"><p className="text-2xl font-black text-amber-800">{pendingCount}</p><p className="mt-1 text-[10px] font-bold text-amber-800">{t.remaining}</p></div>
                  <div className="rounded-2xl bg-rose-50 p-3 text-center"><p className="text-2xl font-black text-rose-800">{missedCount}</p><p className="mt-1 text-[10px] font-bold text-rose-800">{t.missed}</p></div>
                </div>
              </div>
            </section>

            {/* Next dose highlight */}
            <section className="rounded-[26px] border border-emerald-200 bg-gradient-to-r from-emerald-50 to-white p-5 sm:p-6">
              <div className="flex items-start gap-3"><IconTile icon={Clock3} tone="emerald" /><div className="min-w-0 flex-1"><p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-emerald-800">{t.nextDose}</p>{nextMedicine ? <><h2 className="mt-1 text-lg font-extrabold text-slate-950">{nextMedicine.name}</h2><p className="mt-1 text-sm text-slate-600">{nextMedicine.dosage} · {formatTime(nextMedicine.time)}</p></> : <p className="mt-1 text-base font-extrabold text-slate-900">{t.noNextDose}</p>}</div><span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-emerald-800 ring-1 ring-emerald-200">{nextMedicine ? t.pending : t.completed}</span></div>
              {nextMedicine && <button type="button" onClick={() => askToTake(nextMedicine)} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-extrabold text-white shadow-md hover:bg-emerald-900"><CheckCircle2 size={18} />{t.takeNow}</button>}
            </section>

            {/* Medicine schedule */}
            <section id="medicine-schedule" className="scroll-mt-24">
              <SectionHeading eyebrow={t.today} title={t.schedule} description="Your medicines are arranged by time of day." action={<span className="rounded-full bg-white px-3 py-2 text-xs font-bold text-slate-500 ring-1 ring-slate-200">{medicines.length} items</span>} />
              <div className="mb-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter medicines">{(["all", "pending", "taken", "missed"] as const).map((filter) => { const label = filter === "all" ? t.all : filter === "pending" ? t.filterPending : filter === "taken" ? t.filterTaken : t.filterMissed; const count = filter === "all" ? medicines.length : logs.filter((log) => log.status === filter).length; return <button key={filter} type="button" onClick={() => handleFilter(filter)} aria-pressed={activeFilter === filter} className={`min-h-10 shrink-0 rounded-full px-4 text-xs font-extrabold transition ${activeFilter === filter ? "bg-emerald-800 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{label} <span className={activeFilter === filter ? "text-emerald-100" : "text-slate-400"}>({count})</span></button>; })}</div>
              {filteredMedicines.length ? <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{filteredMedicines.map((medicine) => <MedicineCard key={medicine.id} medicine={medicine} log={logByMedicine.get(medicine.id) ?? { id: medicine.id, medicine_id: medicine.id, status: "pending", taken_at: null, scheduled_at: `${today}T${medicine.time}:00`, created_at: today }} language={language} onTake={askToTake} onHelp={(item) => openHelp("medicine", item.name)} largeText={largeText} />)}</div> : <EmptyState title={t.noMedicines} description={t.noMedicinesText} />}
            </section>

            {/* Reminder / tips */}
            <section className="rounded-[26px] border border-amber-100 bg-amber-50/70 p-5 sm:p-6"><div className="flex items-start gap-3"><IconTile icon={Sparkles} tone="amber" /><div><h2 className="text-base font-extrabold text-amber-950">{t.tips}</h2><ul className="mt-3 space-y-2 text-sm leading-6 text-amber-950/85"><li className="flex gap-2"><Check size={16} className="mt-1 shrink-0" />{t.tipWater}</li><li className="flex gap-2"><Check size={16} className="mt-1 shrink-0" />{t.tipLabel}</li><li className="flex gap-2"><Check size={16} className="mt-1 shrink-0" />{t.tipAsk}</li></ul></div></div></section>
          </div>

          {/* Right rail */}
          <aside className="min-w-0 space-y-6">
            <CaregiverCard language={language} onCall={handleCall} onMessage={handleMessage} />
            <WeeklyProgress language={language} />

            {/* Prescriptions shared by the caregiver */}
            <section className="mt-6 rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <SectionHeading eyebrow="Shared by your caregiver" title="My prescriptions" description="Prescription documents uploaded for you by your caregiver." />
              {sharedPrescriptions.length ? (
                <div className="mt-4 space-y-3">
                  {sharedPrescriptions.map((prescription) => (
                    <article key={prescription.id} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="break-words text-sm font-bold text-slate-900">{prescription.file_name}</p>
                          <p className="mt-1 text-xs text-slate-500">Dr. {prescription.doctor_name}{prescription.clinic_name ? ` · ${prescription.clinic_name}` : ""}</p>
                          <p className="mt-1 text-xs text-slate-500">Uploaded {new Date(prescription.uploaded_at).toLocaleDateString()}</p>
                        </div>
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold capitalize text-emerald-800">{prescription.status.replaceAll("_", " ")}</span>
                      </div>
                      {prescription.medicines.length > 0 && (
                        <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                          {prescription.medicines.map((medicine) => (
                            <div key={medicine.id} className="flex items-center justify-between gap-3 text-xs">
                              <span className="font-semibold text-slate-700">{medicine.name} · {medicine.dosage}</span>
                              <span className={medicine.verified ? "text-emerald-700" : "text-amber-700"}>{medicine.verified ? "Caregiver verified" : "Review pending"}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Your caregiver has not shared a prescription yet.</p>
              )}
            </section>

            {/* Recent activity */}
            <section className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><SectionHeading title={t.activity} /><div className="space-y-4">{activityItems.length ? activityItems.map((item) => <div key={item.id} className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800"><CheckCircle2 size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm font-bold text-slate-800">{item.text}</p><p className="mt-1 text-[11px] text-slate-400">{item.time}</p></div></div>) : <div className="py-4 text-center"><Activity size={24} className="mx-auto text-slate-300" /><p className="mt-2 text-xs text-slate-500">{t.noActivity}</p></div>}</div></section>

            {/* Help card */}
            <section className="rounded-[26px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center gap-3"><IconTile icon={LifeBuoy} tone="blue" /><div><h2 className="font-extrabold text-slate-950">{t.help}</h2><p className="mt-0.5 text-xs text-slate-500">{t.helpText}</p></div></div><div className="mt-4 space-y-2"><button type="button" onClick={() => openHelp("taking")} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-3 text-left text-xs font-bold text-slate-700 hover:bg-slate-50"><span>{t.helpTaking}</span><ChevronRight size={16} /></button><button type="button" onClick={() => openHelp("missed")} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-3 text-left text-xs font-bold text-slate-700 hover:bg-slate-50"><span>{t.helpMissed}</span><ChevronRight size={16} /></button><button type="button" onClick={() => openHelp("caregiver")} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-3 text-left text-xs font-bold text-slate-700 hover:bg-slate-50"><span>{t.helpCaregiver}</span><ChevronRight size={16} /></button><button type="button" onClick={() => openHelp("medicine")} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-3 text-left text-xs font-bold text-slate-700 hover:bg-slate-50"><span>{t.helpMedicine}</span><ChevronRight size={16} /></button></div></section>

            {/* Accessibility */}
            <AccessibilityPanel language={language} largeText={largeText} highContrast={highContrast} onLargeText={() => setLargeText((value) => !value)} onHighContrast={() => setHighContrast((value) => !value)} onLanguage={setLanguage} onSpeak={handleSpeak} speaking={speaking} />

            <div className="rounded-2xl border border-slate-200 bg-white/70 p-4"><div className="flex items-start gap-2"><ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-700" /><p className="text-[10px] leading-5 text-slate-500">{t.privacy} {t.healthNote}</p></div></div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="mt-10 border-t border-slate-200 pt-6 text-center"><p className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-500"><Heart size={13} className="fill-emerald-600 text-emerald-600" />{t.footer}</p><p className="mt-2 text-[10px] text-slate-400">Paati&apos;s Pillbox · Patient space · Demo build</p></footer>
      </div>

      {/* Mobile bottom navigation */}
      <MobileBottomNav active={activeNav} onHelp={() => { setActiveNav("help"); setShowHelp(true); }} onSettings={() => { setActiveNav("settings"); setShowSettings(true); }} />

      {/* Confirmation modal */}
      {confirmMedicine && <Modal title={t.confirmTitle} onClose={() => setConfirmMedicine(null)} footer={<><button type="button" onClick={() => setConfirmMedicine(null)} className="min-h-12 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600">{t.cancel}</button><button type="button" onClick={confirmTaken} className="min-h-12 rounded-xl bg-emerald-800 px-5 text-sm font-extrabold text-white hover:bg-emerald-900">{t.confirmYes}</button></>}><div className="rounded-2xl bg-emerald-50 p-4"><div className="flex items-center gap-3"><IconTile icon={Pill} tone="emerald" /><div><p className="font-extrabold text-slate-950">{confirmMedicine.name}</p><p className="mt-0.5 text-xs font-semibold text-slate-600">{confirmMedicine.dosage} · {formatTime(confirmMedicine.time)}</p></div></div><p className="mt-3 text-sm leading-6 text-slate-700">{confirmMedicine.instructions}</p></div><p className="mt-4 text-sm leading-6 text-slate-600">{t.confirmText}</p></Modal>}

      {/* Help modal */}
      {helpTopic && <Modal title={t.support} onClose={() => setHelpTopic(null)} footer={<button type="button" onClick={() => setHelpTopic(null)} className="min-h-12 rounded-xl bg-emerald-800 px-6 text-sm font-extrabold text-white">{t.okay}</button>}><HelpContent topic={helpTopic} language={language} medicineName={helpMedicineName} /><p className="mt-4 text-[11px] leading-5 text-slate-500">{t.supportDescription} {t.noEmergency}</p></Modal>}

      {/* Settings modal */}
      {showSettings && <Modal title={t.settings} onClose={() => setShowSettings(false)}><AccessibilityPanel language={language} largeText={largeText} highContrast={highContrast} onLargeText={() => setLargeText((value) => !value)} onHighContrast={() => setHighContrast((value) => !value)} onLanguage={setLanguage} onSpeak={handleSpeak} speaking={speaking} /><button type="button" onClick={() => setShowSettings(false)} className="mt-5 min-h-12 w-full rounded-xl bg-emerald-800 px-5 text-sm font-extrabold text-white">{t.close}</button></Modal>}

      {/* Reminder modal */}
      {showReminder && <Modal title={t.reminderTitle} onClose={() => setShowReminder(false)} footer={<button type="button" onClick={() => setShowReminder(false)} className="min-h-12 rounded-xl bg-emerald-800 px-6 text-sm font-extrabold text-white">{t.okay}</button>}><div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4"><Bell className="mt-0.5 shrink-0 text-amber-800" size={22} /><div><p className="font-extrabold text-amber-950">{t.reminderTitle}</p><p className="mt-1 text-sm leading-6 text-amber-900">{t.reminderBody}</p></div></div><div className="mt-4 space-y-2">{medicines.filter((medicine) => logByMedicine.get(medicine.id)?.status !== "taken").map((medicine) => <div key={medicine.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"><div className="min-w-0"><p className="truncate text-sm font-bold text-slate-800">{medicine.name}</p><p className="text-xs text-slate-500">{formatTime(medicine.time)}</p></div><StatusPill status={logByMedicine.get(medicine.id)?.status ?? "pending"} language={language} /></div>)}</div></Modal>}

      {/* Additional help sheet for mobile bottom navigation */}
      {showHelp && <Modal title={t.help} onClose={() => setShowHelp(false)}><div className="space-y-2"><button type="button" onClick={() => { setShowHelp(false); openHelp("taking"); }} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700">{t.helpTaking}<ChevronRight size={17} /></button><button type="button" onClick={() => { setShowHelp(false); openHelp("missed"); }} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700">{t.helpMissed}<ChevronRight size={17} /></button><button type="button" onClick={() => { setShowHelp(false); openHelp("caregiver"); }} className="flex min-h-12 w-full items-center justify-between rounded-xl border border-slate-200 px-4 text-sm font-bold text-slate-700">{t.helpCaregiver}<ChevronRight size={17} /></button></div></Modal>}

      {toast && <Toast toast={toast} onClose={() => setToast(null)} />}
    </main>
  );
}
