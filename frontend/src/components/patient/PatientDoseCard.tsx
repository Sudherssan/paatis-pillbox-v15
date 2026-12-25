
"use client";

/* ============================================================
   PAATI'S PILLBOX
   FILE 11: PATIENT DOSE CARD

   Location:
   src/components/patient/PatientDoseCard.tsx

   PURPOSE:
   A simple, accessible medicine card designed especially
   for elderly patients.

   FEATURES:
   - Large medicine name and dosage
   - Scheduled dose time
   - One-tap dose confirmation
   - Pending/taken/missed/late status
   - Tamil and English labels
   - Browser speech synthesis
   - Food instructions
   - Confirmation feedback
   - Responsive layout
   - Accessibility support
   ============================================================ */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock3,
  Heart,
  Info,
  Loader2,
  Pill,
  Volume2,
  VolumeX,
  Utensils,
} from "lucide-react";

import { useAppContext } from "@/context/AppContext";

import type {
  DoseLog,
  DoseStatus,
  Language,
  Medicine,
} from "@/types";

// ============================================================
// TYPES
// ============================================================

export interface PatientDoseCardProps {
  dose: DoseLog;

  medicine: Medicine;

  /**
   * Optional callback after successful confirmation.
   * The AppContext remains responsible for storing the dose.
   */
  onConfirmed?: (doseId: string) => void;

  /**
   * Optional override for the language.
   */
  language?: Language;

  /**
   * Highlight important upcoming medicines.
   */
  highlighted?: boolean;

  /**
   * Show the voice playback button.
   */
  showVoice?: boolean;

  /**
   * Show additional medicine instructions.
   */
  showInstructions?: boolean;

  /**
   * Optional compact layout.
   */
  compact?: boolean;

  className?: string;
}

// ============================================================
// TRANSLATIONS
// ============================================================

const TRANSLATIONS = {
  en: {
    pending: "Waiting to be taken",
    taken: "Medicine taken",
    missed: "Missed dose",
    late: "Taken late",
    skipped: "Skipped",
    confirm: "I've Taken It",
    confirming: "Saving...",
    confirmed: "Dose Confirmed!",
    scheduled: "Scheduled time",
    takenAt: "Confirmed at",
    takeMedicine: "Please take your medicine",
    foodBefore: "Take before food",
    foodAfter: "Take after food",
    foodWith: "Take with food",
    foodAnytime: "Can be taken anytime",
    instructions: "Instructions",
    readAloud: "Read instructions aloud",
    stopReading: "Stop reading",
    unavailable: "Voice playback is not available in this browser.",
    alreadyTaken: "This dose has already been confirmed.",
    confirmError: "Could not confirm this dose. Please try again.",
    medicine: "Medicine",
    dosage: "Dosage",
    dailyReminder: "Your health matters. One dose at a time.",
    confirmationHelp: "Tap the green button after taking your medicine.",
    overdue: "This dose is overdue",
    confirmationLabel: "Confirm that you have taken this medicine",
    food: "Food instructions",
    status: "Dose status",
  },
  ta: {
    pending: "இன்னும் எடுத்துக்கொள்ளவில்லை",
    taken: "மருந்து எடுத்துவிட்டீர்கள்",
    missed: "தவறவிட்ட மருந்து",
    late: "தாமதமாக எடுத்தது",
    skipped: "தவிர்க்கப்பட்டது",
    confirm: "மருந்து எடுத்துவிட்டேன்",
    confirming: "சேமிக்கப்படுகிறது...",
    confirmed: "மருந்து உறுதிசெய்யப்பட்டது!",
    scheduled: "எடுத்துக்கொள்ள வேண்டிய நேரம்",
    takenAt: "உறுதிசெய்த நேரம்",
    takeMedicine: "தயவுசெய்து மருந்தை எடுத்துக்கொள்ளுங்கள்",
    foodBefore: "உணவுக்கு முன் எடுத்துக்கொள்ளவும்",
    foodAfter: "உணவுக்குப் பிறகு எடுத்துக்கொள்ளவும்",
    foodWith: "உணவுடன் எடுத்துக்கொள்ளவும்",
    foodAnytime: "எந்த நேரத்திலும் எடுத்துக்கொள்ளலாம்",
    instructions: "வழிமுறைகள்",
    readAloud: "வழிமுறைகளைச் சத்தமாகப் படிக்கவும்",
    stopReading: "வாசிப்பதை நிறுத்தவும்",
    unavailable: "இந்த உலாவியில் குரல் வசதி இல்லை.",
    alreadyTaken: "இந்த மருந்து ஏற்கனவே உறுதிசெய்யப்பட்டுள்ளது.",
    confirmError: "மருந்தை உறுதிசெய்ய முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    medicine: "மருந்து",
    dosage: "அளவு",
    dailyReminder: "உங்கள் உடல்நலம் முக்கியம். ஒரு நேரத்தில் ஒரு மருந்து.",
    confirmationHelp: "மருந்தை எடுத்த பிறகு பச்சை பொத்தானை அழுத்தவும்.",
    overdue: "இந்த மருந்து நேரம் கடந்துவிட்டது",
    confirmationLabel: "இந்த மருந்தை எடுத்ததை உறுதிசெய்யவும்",
    food: "உணவு வழிமுறைகள்",
    status: "மருந்து நிலை",
  },
} as const;

// ============================================================
// HELPERS
// ============================================================

function getStatusLabel(
  status: DoseStatus,
  language: Language
): string {
  const labels = TRANSLATIONS[language];

  return labels[status] ?? labels.pending;
}

function getStatusStyles(status: DoseStatus): string {
  switch (status) {
    case "taken":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";

    case "late":
      return "border-amber-200 bg-amber-50 text-amber-800";

    case "missed":
      return "border-red-200 bg-red-50 text-red-800";

    case "skipped":
      return "border-slate-200 bg-slate-100 text-slate-600";

    default:
      return "border-sky-200 bg-sky-50 text-sky-800";
  }
}

function getStatusIcon(status: DoseStatus) {
  switch (status) {
    case "taken":
      return CheckCircle2;

    case "late":
      return Clock3;

    case "missed":
      return AlertCircle;

    case "skipped":
      return Info;

    default:
      return Clock3;
  }
}

function formatDoseTime(
  value: string,
  language: Language
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(
    language === "ta" ? "ta-IN" : "en-IN",
    {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }
  ).format(date);
}

function getFoodInstruction(
  medicine: Medicine,
  language: Language
): string | null {
  const instruction = medicine.food_instruction;

  if (!instruction) return null;

  const labels = TRANSLATIONS[language];

  switch (instruction) {
    case "before_food":
      return labels.foodBefore;

    case "after_food":
      return labels.foodAfter;

    case "with_food":
      return labels.foodWith;

    case "anytime":
      return labels.foodAnytime;

    default:
      return null;
  }
}

function isDoseOverdue(dose: DoseLog): boolean {
  if (dose.status !== "pending") return false;

  const scheduledTime = new Date(dose.scheduled_at).getTime();

  if (Number.isNaN(scheduledTime)) return false;

  return Date.now() - scheduledTime > 30 * 60 * 1000;
}

// ============================================================
// COMPONENT
// ============================================================

export default function PatientDoseCard({
  dose,
  medicine,
  onConfirmed,
  language: languageOverride,
  highlighted = false,
  showVoice = true,
  showInstructions = true,
  compact = false,
  className = "",
}: PatientDoseCardProps) {
  const {
    preferences,
    confirmDose,
  } = useAppContext();

  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmationError, setConfirmationError] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [elevenLabsSpeaking, setElevenLabsSpeaking] = useState(false);
  const [elevenLabsLoading, setElevenLabsLoading] = useState(false);
  const [elevenLabsError, setElevenLabsError] = useState("");
  const elevenLabsAudioRef = useRef<HTMLAudioElement | null>(null);
  const elevenLabsAudioUrlRef = useRef<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const [localStatus, setLocalStatus] = useState<DoseStatus>(
    dose.status
  );

  const [localTakenAt, setLocalTakenAt] = useState<string | null>(
    dose.taken_at
  );

  // ----------------------------------------------------------
  // LANGUAGE
  // ----------------------------------------------------------

  const language = languageOverride ?? preferences.language;

  const labels = TRANSLATIONS[language];

  // ----------------------------------------------------------
  // SYNC PROPS
  // ----------------------------------------------------------

  useEffect(() => {
    setLocalStatus(dose.status);
    setLocalTakenAt(dose.taken_at);
  }, [dose.status, dose.taken_at]);

  // ----------------------------------------------------------
  // COMPUTED VALUES
  // ----------------------------------------------------------

  const completed =
    localStatus === "taken" || localStatus === "late";

  const overdue = useMemo(
    () => isDoseOverdue(dose),
    [dose]
  );

  const StatusIcon = getStatusIcon(localStatus);

  const statusLabel = getStatusLabel(
    localStatus,
    language
  );

  const foodInstruction = getFoodInstruction(
    medicine,
    language
  );

  const scheduledTime = formatDoseTime(
    dose.scheduled_at,
    language
  );

  const takenTime = localTakenAt
    ? formatDoseTime(localTakenAt, language)
    : null;

  // ----------------------------------------------------------
  // VOICE PLAYBACK
  // ----------------------------------------------------------

  const stopReading = useCallback(() => {
    if (typeof window === "undefined") return;

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setSpeaking(false);
  }, []);

  const readInstructions = useCallback(() => {
    if (typeof window === "undefined") return;

    if (!("speechSynthesis" in window)) {
      setConfirmationError(labels.unavailable);
      return;
    }

    if (speaking) {
      stopReading();
      return;
    }

    const foodText = foodInstruction
      ? `${labels.food}: ${foodInstruction}.`
      : "";

    const instructionText =
      medicine.instructions?.trim() || "";

    const speechText = [
      medicine.name,
      medicine.dosage,
      labels.scheduled,
      scheduledTime,
      foodText,
      instructionText,
    ]
      .filter(Boolean)
      .join(". ");

    const utterance = new SpeechSynthesisUtterance(
      speechText
    );

    utterance.lang = language === "ta" ? "ta-IN" : "en-IN";
    utterance.rate = 0.85;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setSpeaking(true);

    utterance.onend = () => setSpeaking(false);

    utterance.onerror = () => {
      setSpeaking(false);
      setConfirmationError(labels.unavailable);
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, [
    speaking,
    stopReading,
    medicine,
    foodInstruction,
    scheduledTime,
    language,
    labels,
  ]);

  useEffect(() => {
    return () => {
      if (
        typeof window !== "undefined" &&
        "speechSynthesis" in window
      ) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // ----------------------------------------------------------
  // ELEVENLABS AI VOICE REMINDER
  // ----------------------------------------------------------

  const playElevenLabsReminder = useCallback(async () => {
    if (elevenLabsSpeaking && elevenLabsAudioRef.current) {
      elevenLabsAudioRef.current.pause();
      elevenLabsAudioRef.current.currentTime = 0;
      elevenLabsAudioRef.current = null;
      if (elevenLabsAudioUrlRef.current) {
        URL.revokeObjectURL(elevenLabsAudioUrlRef.current);
        elevenLabsAudioUrlRef.current = null;
      }
      setElevenLabsSpeaking(false);
      return;
    }

    const foodText = foodInstruction
      ? `${labels.food}: ${foodInstruction}.`
      : "";
    const instructionText = medicine.instructions?.trim() || "";
    const reminderText = [
      language === "ta"
        ? `வணக்கம். ${medicine.name}. ${medicine.dosage}.`
        : `Hello. It is time for your medicine: ${medicine.name}.`,
      language === "ta"
        ? `எடுத்துக்கொள்ள வேண்டிய நேரம் ${scheduledTime}.`
        : `Your scheduled time is ${scheduledTime}.`,
      foodText,
      instructionText,
      language === "ta"
        ? "மருந்தை எடுத்த பிறகு, எடுத்துவிட்டேன் என்பதை உறுதிப்படுத்தவும்."
        : "After taking your medicine, please confirm it in the app.",
    ].filter(Boolean).join(" ");

    setElevenLabsError("");
    setElevenLabsLoading(true);

    try {
      const response = await fetch("/api/voice/reminder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: reminderText, language }),
        cache: "no-store",
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(
          result?.message || result?.error || "AI voice is unavailable. Check the ElevenLabs configuration."
        );
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      elevenLabsAudioUrlRef.current = audioUrl;
      const audio = new Audio(audioUrl);
      elevenLabsAudioRef.current = audio;

      const releaseAudio = () => {
        if (elevenLabsAudioUrlRef.current) {
          URL.revokeObjectURL(elevenLabsAudioUrlRef.current);
          elevenLabsAudioUrlRef.current = null;
        }
        elevenLabsAudioRef.current = null;
      };

      audio.onended = () => {
        releaseAudio();
        setElevenLabsSpeaking(false);
      };
      audio.onerror = () => {
        releaseAudio();
        setElevenLabsSpeaking(false);
        setElevenLabsError("Could not play the generated voice. Please try again.");
      };

      await audio.play();
      setElevenLabsSpeaking(true);
    } catch (error) {
      setElevenLabsError(
        error instanceof Error ? error.message : "Unable to generate AI voice."
      );
    } finally {
      setElevenLabsLoading(false);
    }
  }, [
    elevenLabsSpeaking,
    foodInstruction,
    labels.food,
    language,
    medicine.dosage,
    medicine.instructions,
    medicine.name,
    scheduledTime,
  ]);

  useEffect(() => {
    return () => {
      if (elevenLabsAudioRef.current) {
        elevenLabsAudioRef.current.pause();
        elevenLabsAudioRef.current = null;
      }
      if (elevenLabsAudioUrlRef.current) {
        URL.revokeObjectURL(elevenLabsAudioUrlRef.current);
        elevenLabsAudioUrlRef.current = null;
      }
    };
  }, []);

  // ----------------------------------------------------------
  // DOSE CONFIRMATION
  // ----------------------------------------------------------

  const handleConfirm = async () => {
    if (isConfirming || completed) return;

    setConfirmationError("");
    setIsConfirming(true);

    try {
      /*
       * AppContext calls the dose service and persists
       * the confirmation in the local demo storage.
       */
      await confirmDose(dose.id);

      const confirmedAt = new Date().toISOString();

      setLocalStatus(
        overdue ? "late" : "taken"
      );

      setLocalTakenAt(confirmedAt);

      setAnnouncement(labels.confirmed);

      onConfirmed?.(dose.id);

      if (preferences.sound_enabled) {
        // Short, gentle confirmation sound.
        try {
          const AudioContextClass =
            window.AudioContext ??
            (
              window as typeof window & {
                webkitAudioContext?: typeof AudioContext;
              }
            ).webkitAudioContext;

          if (AudioContextClass) {
            const audio = new AudioContextClass();

            const oscillator = audio.createOscillator();
            const gain = audio.createGain();

            oscillator.connect(gain);
            gain.connect(audio.destination);

            oscillator.frequency.value = 660;
            oscillator.type = "sine";

            gain.gain.setValueAtTime(
              0.08,
              audio.currentTime
            );

            gain.gain.exponentialRampToValueAtTime(
              0.001,
              audio.currentTime + 0.18
            );

            oscillator.start();
            oscillator.stop(audio.currentTime + 0.18);

            oscillator.onended = () => {
              void audio.close();
            };
          }
        } catch {
          // Sound is optional; confirmation still succeeds.
        }
      }
    } catch {
      setConfirmationError(labels.confirmError);
    } finally {
      setIsConfirming(false);
    }
  };

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <article
      aria-label={`${medicine.name}, ${statusLabel}`}
      className={[
        "relative overflow-hidden rounded-2xl border bg-white",
        "transition-all duration-200",
        compact ? "p-4" : "p-5 sm:p-6",
        highlighted
          ? "border-emerald-300 shadow-md shadow-emerald-900/5"
          : "border-slate-200 shadow-sm",
        completed ? "bg-emerald-50/20" : "",
        className,
      ].join(" ")}
    >
      {/* Highlight marker */}

      {highlighted && (
        <span className="absolute left-0 top-0 h-full w-1 bg-emerald-600" />
      )}

      {/* ------------------------------------------------------
          MEDICINE HEADER
         ------------------------------------------------------ */}

      <div className="flex items-start gap-4">
        <div
          className={[
            "flex shrink-0 items-center justify-center rounded-2xl",
            compact ? "h-12 w-12" : "h-14 w-14",
            completed
              ? "bg-emerald-100 text-emerald-800"
              : "bg-emerald-50 text-emerald-700",
          ].join(" ")}
        >
          <Pill
            size={compact ? 23 : 27}
            strokeWidth={1.9}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={[
                "font-extrabold tracking-tight text-slate-900",
                compact ? "text-base" : "text-lg sm:text-xl",
              ].join(" ")}
            >
              {medicine.name}
            </h3>

            {medicine.category && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                {medicine.category}
              </span>
            )}
          </div>

          <p className="mt-1 text-sm font-semibold text-slate-600">
            {medicine.dosage}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={[
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1",
                "text-[11px] font-bold",
                getStatusStyles(localStatus),
              ].join(" ")}
            >
              <StatusIcon size={13} />
              {statusLabel}
            </span>

            {overdue && localStatus === "pending" && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700">
                <Clock3 size={12} />
                {labels.overdue}
              </span>
            )}
          </div>
        </div>

        {showVoice && (
          <button
            type="button"
            onClick={readInstructions}
            aria-label={
              speaking
                ? labels.stopReading
                : labels.readAloud
            }
            title={
              speaking
                ? labels.stopReading
                : labels.readAloud
            }
            className={[
              "flex h-10 w-10 shrink-0 items-center justify-center",
              "rounded-xl transition",
              speaking
                ? "bg-emerald-700 text-white"
                : "bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700",
            ].join(" ")}
          >
            {speaking ? (
              <VolumeX size={19} />
            ) : (
              <Volume2 size={19} />
            )}
          </button>
        )}

        {showVoice && (
          <button
            type="button"
            onClick={playElevenLabsReminder}
            disabled={elevenLabsLoading}
            aria-label={elevenLabsSpeaking ? "Stop AI voice reminder" : "Play ElevenLabs AI voice reminder"}
            title={elevenLabsSpeaking ? "Stop AI voice reminder" : "Play ElevenLabs AI voice reminder"}
            className={[
              "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3",
              "text-xs font-semibold transition",
              "border border-violet-200 bg-violet-50 text-violet-800",
              "hover:bg-violet-100 disabled:cursor-wait disabled:opacity-60",
            ].join(" ")}
          >
            {elevenLabsLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Volume2 size={16} />
            )}
            <span>{elevenLabsLoading ? "Generating..." : elevenLabsSpeaking ? "Stop AI voice" : "AI voice"}</span>
          </button>
        )}
      </div>

      {elevenLabsError && (
        <p role="alert" className="mt-2 text-xs font-medium text-rose-700">
          {elevenLabsError}
        </p>
      )}

      {/* ------------------------------------------------------
          SCHEDULED TIME
         ------------------------------------------------------ */}

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-600 shadow-sm">
            <Clock3 size={17} />
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {labels.scheduled}
            </p>

            <p className="mt-0.5 text-sm font-bold text-slate-800">
              {scheduledTime}
            </p>
          </div>
        </div>

        {takenTime && (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
              <CheckCircle2 size={17} />
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                {labels.takenAt}
              </p>

              <p className="mt-0.5 text-sm font-bold text-emerald-900">
                {takenTime}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ------------------------------------------------------
          FOOD INSTRUCTIONS
         ------------------------------------------------------ */}

      {showInstructions && foodInstruction && (
        <div className="mt-3 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/60 p-3">
          <Utensils
            size={17}
            className="mt-0.5 shrink-0 text-amber-700"
          />

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-amber-800">
              {labels.food}
            </p>

            <p className="mt-1 text-xs font-semibold leading-relaxed text-amber-900">
              {foodInstruction}
            </p>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------
          ADDITIONAL INSTRUCTIONS
         ------------------------------------------------------ */}

      {showInstructions && medicine.instructions && (
        <div className="mt-3 flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
          <Info
            size={17}
            className="mt-0.5 shrink-0 text-slate-500"
          />

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
              {labels.instructions}
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              {medicine.instructions}
            </p>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------
          CONFIRMATION ERROR
         ------------------------------------------------------ */}

      {confirmationError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />

          <span>{confirmationError}</span>
        </div>
      )}

      {/* ------------------------------------------------------
          CONFIRMATION ANNOUNCEMENT
         ------------------------------------------------------ */}

      <p
        aria-live="polite"
        className="sr-only"
      >
        {announcement}
      </p>

      {/* ------------------------------------------------------
          ACTION BUTTON
         ------------------------------------------------------ */}

      <div className="mt-5">
        {completed ? (
          <div className="flex min-h-[54px] items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-900">
            <CheckCircle2 size={20} />
            {labels.confirmed}
          </div>
        ) : localStatus === "missed" || localStatus === "skipped" ? (
          <div className="flex min-h-[54px] items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-600">
            <Info size={18} />
            {statusLabel}
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isConfirming}
              aria-label={labels.confirmationLabel}
              className={[
                "flex min-h-[58px] w-full items-center justify-center gap-3",
                "rounded-xl px-5 py-4",
                "text-base font-extrabold text-white",
                "shadow-md shadow-emerald-900/10",
                "transition-all duration-200",
                "focus-visible:outline-none focus-visible:ring-4",
                "focus-visible:ring-emerald-300",
                "active:scale-[0.99]",
                isConfirming
                  ? "cursor-wait bg-emerald-600/70"
                  : "bg-emerald-700 hover:bg-emerald-800",
              ].join(" ")}
            >
              {isConfirming ? (
                <>
                  <Loader2
                    size={21}
                    className="animate-spin"
                  />
                  {labels.confirming}
                </>
              ) : (
                <>
                  <CheckCircle2 size={22} />
                  {labels.confirm}
                </>
              )}
            </button>

            <p className="mt-2 text-center text-[11px] leading-relaxed text-slate-500">
              {labels.confirmationHelp}
            </p>
          </>
        )}
      </div>

      {/* ------------------------------------------------------
          FOOTER REMINDER
         ------------------------------------------------------ */}

      {!completed && !compact && (
        <div className="mt-4 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-[10px] font-medium text-slate-400">
          <Heart size={12} className="text-emerald-600" />
          {labels.dailyReminder}
        </div>
      )}
    </article>
  );
}
