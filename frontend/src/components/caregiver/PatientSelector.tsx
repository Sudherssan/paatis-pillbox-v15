
"use client";

/* ============================================================
   PAATI'S PILLBOX
   FILE 13: PATIENT SELECTOR

   Location:
   src/components/caregiver/PatientSelector.tsx

   PURPOSE:
   Allows caregivers to switch between the patients they manage.

   FEATURES:
   - Patient search
   - Patient switching through AppContext
   - Patient information
   - Active patient indicator
   - Patient count
   - Responsive dropdown
   - Tamil / English support
   - Empty state
   - Keyboard accessible controls
   ============================================================ */

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Check,
  ChevronDown,
  MapPin,
  Search,
  UserRound,
  Users,
  X,
} from "lucide-react";

import { useAppContext } from "@/context/AppContext";

import type { Language, Patient } from "@/types";

// ============================================================
// PROPS
// ============================================================

interface PatientSelectorProps {
  language?: Language;
  compact?: boolean;
  showPatientCount?: boolean;
  showSearch?: boolean;
  disabled?: boolean;
  onPatientChange?: (patient: Patient) => void;
  className?: string;
}

// ============================================================
// TRANSLATIONS
// ============================================================

const TEXT = {
  en: {
    selectPatient: "Select patient",
    search: "Search patients...",
    noPatients: "No patients found",
    noPatientsDescription: "Add a patient to start managing their care.",
    selected: "Currently viewing",
    patients: "patients",
    patient: "patient",
    age: "years",
    locationUnavailable: "Location not added",
    relationshipUnavailable: "Family member",
    close: "Close patient selector",
    open: "Open patient selector",
    switchPatient: "Switch patient",
    active: "Selected",
  },
  ta: {
    selectPatient: "நோயாளியைத் தேர்ந்தெடுக்கவும்",
    search: "நோயாளிகளைத் தேடுங்கள்...",
    noPatients: "நோயாளிகள் இல்லை",
    noPatientsDescription: "பராமரிப்பைத் தொடங்க நோயாளியைச் சேர்க்கவும்.",
    selected: "தற்போது பார்க்கப்படுவது",
    patients: "நோயாளிகள்",
    patient: "நோயாளி",
    age: "வயது",
    locationUnavailable: "இடம் சேர்க்கப்படவில்லை",
    relationshipUnavailable: "குடும்ப உறுப்பினர்",
    close: "நோயாளி தேர்வை மூடவும்",
    open: "நோயாளி தேர்வைத் திறக்கவும்",
    switchPatient: "நோயாளியை மாற்றவும்",
    active: "தேர்ந்தெடுக்கப்பட்டது",
  },
} as const;

// ============================================================
// PATIENT AVATAR
// ============================================================

function PatientAvatar({
  patient,
  size = "normal",
}: {
  patient: Patient;
  size?: "small" | "normal" | "large";
}) {
  const dimensions = {
    small: "h-9 w-9 text-xs",
    normal: "h-11 w-11 text-sm",
    large: "h-14 w-14 text-base",
  };

  const initials = patient.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  if (patient.avatar_url) {
    return (
      <img
        src={patient.avatar_url}
        alt={`${patient.name}'s profile`}
        className={[
          "shrink-0 rounded-full object-cover",
          dimensions[size],
        ].join(" ")}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={[
        "flex shrink-0 items-center justify-center rounded-full",
        "bg-emerald-100 font-extrabold text-emerald-800",
        dimensions[size],
      ].join(" ")}
    >
      {initials || <UserRound size={18} />}
    </div>
  );
}

// ============================================================
// COMPONENT
// ============================================================

export default function PatientSelector({
  language: languageOverride,
  compact = false,
  showPatientCount = true,
  showSearch = true,
  disabled = false,
  onPatientChange,
  className = "",
}: PatientSelectorProps) {
  const {
    patients,
    selectedPatient,
    selectPatient,
    preferences,
  } = useAppContext();

  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const language =
    languageOverride ?? preferences.language;

  const labels = TEXT[language];

  // ----------------------------------------------------------
  // ACTIVE PATIENTS
  // ----------------------------------------------------------

  const activePatients = useMemo(
    () =>
      patients.filter(
        (patient) => patient.is_active !== false
      ),
    [patients]
  );

  // ----------------------------------------------------------
  // SEARCH
  // ----------------------------------------------------------

  const filteredPatients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return activePatients;

    return activePatients.filter((patient) => {
      const searchableText = [
        patient.name,
        patient.location ?? "",
        patient.relationship ?? "",
        String(patient.age ?? ""),
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [activePatients, searchQuery]);

  // ----------------------------------------------------------
  // CLOSE WHEN CLICKING OUTSIDE
  // ----------------------------------------------------------

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handlePointerDown
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handlePointerDown
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isOpen]);

  // ----------------------------------------------------------
  // FOCUS SEARCH
  // ----------------------------------------------------------

  useEffect(() => {
    if (isOpen && showSearch) {
      const timer = window.setTimeout(() => {
        searchRef.current?.focus();
      }, 80);

      return () => window.clearTimeout(timer);
    }
  }, [isOpen, showSearch]);

  // ----------------------------------------------------------
  // SELECT PATIENT
  // ----------------------------------------------------------

  const handleSelect = (patient: Patient) => {
    if (patient.id === selectedPatient?.id) {
      setIsOpen(false);
      return;
    }

    selectPatient(patient.id);

    onPatientChange?.(patient);

    setSearchQuery("");
    setIsOpen(false);
  };

  // ----------------------------------------------------------
  // TOGGLE DROPDOWN
  // ----------------------------------------------------------

  const toggleDropdown = () => {
    if (disabled || activePatients.length === 0) return;

    setIsOpen((previous) => !previous);
  };

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <div
      ref={containerRef}
      className={[
        "relative w-full",
        className,
      ].join(" ")}
    >
      {/* ------------------------------------------------------
          SELECTOR BUTTON
         ------------------------------------------------------ */}

      <button
        type="button"
        onClick={toggleDropdown}
        disabled={disabled || activePatients.length === 0}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={
          isOpen ? labels.close : labels.open
        }
        className={[
          "flex w-full items-center gap-3 rounded-2xl",
          "border border-slate-200 bg-white text-left",
          "transition hover:border-emerald-300 hover:bg-emerald-50/30",
          "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100",
          compact ? "p-2.5" : "p-3",
          "disabled:cursor-not-allowed disabled:opacity-50",
        ].join(" ")}
      >
        {selectedPatient ? (
          <PatientAvatar
            patient={selectedPatient}
            size={compact ? "small" : "normal"}
          />
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Users size={19} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            {labels.selected}
          </p>

          <p className="mt-0.5 truncate text-sm font-extrabold text-slate-900">
            {selectedPatient?.name ?? labels.selectPatient}
          </p>

          {!compact && selectedPatient && (
            <p className="mt-0.5 truncate text-[11px] text-slate-500">
              {selectedPatient.age
                ? `${selectedPatient.age} ${labels.age}`
                : ""}
              {selectedPatient.location
                ? ` · ${selectedPatient.location}`
                : ""}
            </p>
          )}
        </div>

        <ChevronDown
          size={18}
          className={[
            "shrink-0 text-slate-400 transition-transform",
            isOpen ? "rotate-180" : "",
          ].join(" ")}
        />
      </button>

      {/* ------------------------------------------------------
          DROPDOWN
         ------------------------------------------------------ */}

      {isOpen && (
        <div
          className={[
            "absolute left-0 right-0 z-50 mt-2",
            "overflow-hidden rounded-2xl border border-slate-200",
            "bg-white shadow-xl shadow-slate-900/10",
          ].join(" ")}
        >
          {/* Dropdown heading */}

          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {labels.selectPatient}
              </h3>

              {showPatientCount && (
                <p className="mt-0.5 text-[10px] text-slate-500">
                  {activePatients.length}{" "}
                  {activePatients.length === 1
                    ? labels.patient
                    : labels.patients}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={labels.close}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
            >
              <X size={17} />
            </button>
          </div>

          {/* Search */}

          {showSearch && (
            <div className="border-b border-slate-100 p-3">
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3">
                <Search
                  size={16}
                  className="shrink-0 text-slate-400"
                />

                <input
                  ref={searchRef}
                  type="search"
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  placeholder={labels.search}
                  aria-label={labels.search}
                  className="min-h-10 w-full bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Patient list */}

          <div
            role="listbox"
            aria-label={labels.selectPatient}
            className="max-h-72 overflow-y-auto p-2"
          >
            {filteredPatients.length > 0 ? (
              filteredPatients.map((patient) => {
                const isSelected =
                  patient.id === selectedPatient?.id;

                return (
                  <button
                    key={patient.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(patient)}
                    className={[
                      "flex w-full items-center gap-3 rounded-xl p-3 text-left",
                      "transition hover:bg-slate-50",
                      isSelected ? "bg-emerald-50" : "",
                    ].join(" ")}
                  >
                    <PatientAvatar
                      patient={patient}
                      size="normal"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {patient.name}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        {patient.age > 0 && (
                          <span className="text-[10px] text-slate-500">
                            {patient.age} {labels.age}
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                          <MapPin size={11} />
                          {patient.location ||
                            labels.locationUnavailable}
                        </span>
                      </div>

                      {patient.relationship && (
                        <p className="mt-1 text-[10px] text-slate-400">
                          {patient.relationship}
                        </p>
                      )}
                    </div>

                    {isSelected && (
                      <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-[9px] font-bold text-emerald-800">
                        <Check size={12} />
                        {labels.active}
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="px-4 py-8 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <Users size={20} />
                </div>

                <p className="mt-3 text-sm font-bold text-slate-700">
                  {labels.noPatients}
                </p>

                <p className="mx-auto mt-1 max-w-48 text-xs leading-relaxed text-slate-500">
                  {labels.noPatientsDescription}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
