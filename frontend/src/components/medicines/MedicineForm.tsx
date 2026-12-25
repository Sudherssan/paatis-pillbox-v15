
"use client";

/* ============================================================
   PAATI'S PILLBOX
   FILE 12: MEDICINE FORM

   Location:
   src/components/medicines/MedicineForm.tsx

   FEATURES:
   - Add and edit medicines
   - Patient selection through the existing context
   - Dosage and frequency
   - Multiple daily medicine times
   - Food instructions
   - Start and end dates
   - Form validation
   - Accessible error messages
   - Responsive design
   - Loading and success states
   ============================================================ */

import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertCircle,
  CalendarDays,
  Check,
  Clock3,
  FileText,
  Pill,
  Plus,
  Save,
  Trash2,
  Utensils,
  X,
} from "lucide-react";

import { useAppContext } from "@/context/AppContext";

import type {
  Medicine,
  MedicineFormData,
} from "@/types";

// ============================================================
// PROPS
// ============================================================

interface MedicineFormProps {
  medicine?: Medicine | null;
  patientId?: string;
  onSuccess?: (medicine: Medicine) => void;
  onCancel?: () => void;
  submitLabel?: string;
  compact?: boolean;
}

// ============================================================
// FORM STATE
// ============================================================

interface MedicineFormState {
  name: string;
  dosage: string;
  frequency: string;
  times: string[];
  instructions: string;
  food_instruction: string;
  start_date: string;
  end_date: string;
  category: string;
  prescribed_by: string;
  notes: string;
}

const DEFAULT_FORM: MedicineFormState = {
  name: "",
  dosage: "",
  frequency: "Once daily",
  times: ["08:00"],
  instructions: "",
  food_instruction: "after_food",
  start_date: new Date().toISOString().slice(0, 10),
  end_date: "",
  category: "Tablet",
  prescribed_by: "",
  notes: "",
};

// ============================================================
// OPTIONS
// ============================================================

const FREQUENCY_OPTIONS = [
  "Once daily",
  "Twice daily",
  "Three times daily",
  "Four times daily",
  "Every morning",
  "Every night",
  "As needed",
  "Custom",
];

const CATEGORY_OPTIONS = [
  "Tablet",
  "Capsule",
  "Syrup",
  "Drops",
  "Injection",
  "Inhaler",
  "Other",
];

const FOOD_OPTIONS = [
  {
    value: "before_food",
    label: "Before food",
    description: "Take before eating.",
  },
  {
    value: "after_food",
    label: "After food",
    description: "Take after eating.",
  },
  {
    value: "with_food",
    label: "With food",
    description: "Take along with a meal.",
  },
  {
    value: "anytime",
    label: "Anytime",
    description: "No food instruction specified.",
  },
];

// ============================================================
// HELPERS
// ============================================================

function getLocalDateValue(): string {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getInitialForm(
  medicine?: Medicine | null
): MedicineFormState {
  if (!medicine) {
    return {
      ...DEFAULT_FORM,
      start_date: getLocalDateValue(),
      times: [...DEFAULT_FORM.times],
    };
  }

  return {
    name: medicine.name ?? "",
    dosage: medicine.dosage ?? "",
    frequency: medicine.frequency ?? "Once daily",
    times: medicine.time
      ? medicine.time.split(",").map((time) => time.trim()).filter(Boolean)
      : ["08:00"],
    instructions: medicine.instructions ?? "",
    food_instruction: medicine.food_instruction ?? "after_food",
    start_date: medicine.start_date ?? getLocalDateValue(),
    end_date: medicine.end_date ?? "",
    category: medicine.category ?? "Tablet",
    prescribed_by: medicine.prescribed_by ?? "",
    notes: medicine.notes ?? "",
  };
}

function validateTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

// ============================================================
// COMPONENT
// ============================================================

export default function MedicineForm({
  medicine = null,
  patientId,
  onSuccess,
  onCancel,
  submitLabel,
  compact = false,
}: MedicineFormProps) {
  const {
    patients,
    selectedPatient,
    addMedicine,
    updateMedicine,
  } = useAppContext();

  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [form, setForm] = useState<MedicineFormState>(
    () => getInitialForm(medicine)
  );

  const [selectedPatientId, setSelectedPatientId] = useState(
    patientId ?? medicine?.patient_id ?? selectedPatient?.id ?? ""
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [formMessage, setFormMessage] = useState("");

  // ----------------------------------------------------------
  // UPDATE FORM WHEN EDITING A DIFFERENT MEDICINE
  // ----------------------------------------------------------

  useEffect(() => {
    setForm(getInitialForm(medicine));

    setSelectedPatientId(
      patientId ??
      medicine?.patient_id ??
      selectedPatient?.id ??
      ""
    );

    setErrors({});
    setFormMessage("");
  }, [medicine, patientId, selectedPatient?.id]);

  // ----------------------------------------------------------
  // PATIENT OPTIONS
  // ----------------------------------------------------------

  const activePatients = useMemo(
    () => patients.filter((patient) => patient.is_active !== false),
    [patients]
  );

  const patientSelectionLocked = Boolean(
    patientId || medicine?.patient_id
  );

  // ----------------------------------------------------------
  // FORM UPDATES
  // ----------------------------------------------------------

  const updateField = (
    field: keyof MedicineFormState,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
      form: "",
    }));

    setFormMessage("");
  };

  const updateTime = (
    index: number,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      times: previous.times.map((time, timeIndex) =>
        timeIndex === index ? value : time
      ),
    }));

    setErrors((previous) => ({
      ...previous,
      times: "",
    }));
  };

  const addTime = () => {
    if (form.times.length >= 6) return;

    setForm((previous) => ({
      ...previous,
      times: [...previous.times, "20:00"],
    }));
  };

  const removeTime = (index: number) => {
    if (form.times.length <= 1) return;

    setForm((previous) => ({
      ...previous,
      times: previous.times.filter(
        (_, timeIndex) => timeIndex !== index
      ),
    }));
  };

  // ----------------------------------------------------------
  // VALIDATION
  // ----------------------------------------------------------

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      nextErrors.name = "Enter the medicine name.";
    } else if (form.name.trim().length > 100) {
      nextErrors.name = "Medicine name is too long.";
    }

    if (!form.dosage.trim()) {
      nextErrors.dosage = "Enter the prescribed dosage.";
    }

    if (!selectedPatientId) {
      nextErrors.patient = "Select a patient.";
    }

    if (form.times.length === 0) {
      nextErrors.times = "Add at least one medicine time.";
    }

    if (form.times.some((time) => !validateTime(time))) {
      nextErrors.times = "Enter valid times in HH:MM format.";
    }

    if (
      new Set(form.times).size !== form.times.length
    ) {
      nextErrors.times = "Remove duplicate medicine times.";
    }

    if (
      form.start_date &&
      form.end_date &&
      form.end_date < form.start_date
    ) {
      nextErrors.end_date =
        "End date cannot be earlier than start date.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  // ----------------------------------------------------------
  // SUBMIT
  // ----------------------------------------------------------

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setFormMessage("");

    if (!validate()) return;

    setIsSaving(true);

    try {
      const data: MedicineFormData = {
        patient_id: selectedPatientId,
        name: form.name.trim(),
        dosage: form.dosage.trim(),
        frequency: form.frequency,
        time: [...form.times].sort().join(", "),
        instructions: form.instructions.trim(),
        food_instruction: form.food_instruction as MedicineFormData["food_instruction"],
        start_date: form.start_date,
        end_date: form.end_date || null,
        category: form.category,
        prescribed_by: form.prescribed_by.trim() || undefined,
        notes: form.notes.trim() || undefined,
      };

      let savedMedicine: Medicine;

      if (medicine) {
        updateMedicine(medicine.id, data);
        savedMedicine = {
  ...medicine,
  ...data,
};
      } else {
        savedMedicine = await addMedicine(data);
      }

      setFormMessage(
        medicine
          ? "Medicine details updated successfully."
          : "Medicine added successfully."
      );

      onSuccess?.(savedMedicine);

      if (!medicine) {
        setForm(DEFAULT_FORM);
        setErrors({});
      }
    } catch (error) {
      console.error("Medicine form submission failed:", error);

      setFormMessage(
        error instanceof Error
          ? error.message
          : "Unable to save the medicine. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // ----------------------------------------------------------
  // INPUT CLASS HELPERS
  // ----------------------------------------------------------

  const inputClass = (field: string) =>
    [
      "w-full rounded-xl border bg-white px-4 py-3",
      "text-sm text-slate-800 outline-none transition",
      "placeholder:text-slate-400",
      "focus:border-emerald-600 focus:ring-4 focus:ring-emerald-100",
      errors[field]
        ? "border-red-400"
        : "border-slate-200",
    ].join(" ");

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={[
        "w-full rounded-2xl border border-slate-200 bg-white shadow-sm",
        compact ? "p-4 sm:p-5" : "p-5 sm:p-7",
      ].join(" ")}
    >
      {/* HEADER */}

      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Pill size={24} />
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {medicine ? "Edit medicine" : "Add a medicine"}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Enter the details exactly as prescribed.
            </p>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close medicine form"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        )}
      </div>

      {/* GENERAL ERROR */}

      {errors.form && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={17} />
          {errors.form}
        </div>
      )}

      {/* PATIENT */}

      {!patientSelectionLocked && (
        <section className="mb-6">
          <label
            htmlFor="medicine-patient"
            className="mb-2 block text-sm font-bold text-slate-700"
          >
            Patient *
          </label>

          <select
            id="medicine-patient"
            value={selectedPatientId}
            onChange={(event) =>
              setSelectedPatientId(event.target.value)
            }
            className={inputClass("patient")}
          >
            <option value="">Select a patient</option>

            {activePatients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.name} {patient.age ? `(${patient.age})` : ""}
              </option>
            ))}
          </select>

          {errors.patient && (
            <p className="mt-1 text-xs text-red-600">
              {errors.patient}
            </p>
          )}
        </section>
      )}

      {/* MEDICINE DETAILS */}

      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Pill size={17} className="text-emerald-700" />

          <h3 className="text-sm font-bold text-slate-800">
            Medicine details
          </h3>
        </div>

        <div>
          <label
            htmlFor="medicine-name"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Medicine name *
          </label>

          <input
            id="medicine-name"
            value={form.name}
            onChange={(event) =>
              updateField("name", event.target.value)
            }
            placeholder="e.g. Medicine name from prescription"
            maxLength={100}
            className={inputClass("name")}
          />

          {errors.name && (
            <p className="mt-1 text-xs text-red-600">
              {errors.name}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="medicine-dosage"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Dosage *
            </label>

            <input
              id="medicine-dosage"
              value={form.dosage}
              onChange={(event) =>
                updateField("dosage", event.target.value)
              }
              placeholder="e.g. As prescribed"
              maxLength={60}
              className={inputClass("dosage")}
            />

            {errors.dosage && (
              <p className="mt-1 text-xs text-red-600">
                {errors.dosage}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="medicine-category"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Medicine type
            </label>

            <select
              id="medicine-category"
              value={form.category}
              onChange={(event) =>
                updateField("category", event.target.value)
              }
              className={inputClass("category")}
            >
              {CATEGORY_OPTIONS.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* SCHEDULE */}

      <section className="mt-7 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Clock3 size={17} className="text-emerald-700" />

          <h3 className="text-sm font-bold text-slate-800">
            Schedule
          </h3>
        </div>

        <div>
          <label
            htmlFor="medicine-frequency"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Frequency
          </label>

          <select
            id="medicine-frequency"
            value={form.frequency}
            onChange={(event) =>
              updateField("frequency", event.target.value)
            }
            className={inputClass("frequency")}
          >
            {FREQUENCY_OPTIONS.map((frequency) => (
              <option key={frequency} value={frequency}>
                {frequency}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label className="text-sm font-semibold text-slate-700">
              Medicine times *
            </label>

            <button
              type="button"
              onClick={addTime}
              disabled={form.times.length >= 6}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-50 disabled:opacity-40"
            >
              <Plus size={14} />
              Add time
            </button>
          </div>

          <div className="space-y-2">
            {form.times.map((time, index) => (
              <div
                key={index}
                className="flex items-center gap-2"
              >
                <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3">
                  <Clock3
                    size={16}
                    className="shrink-0 text-slate-400"
                  />

                  <input
                    type="time"
                    value={time}
                    onChange={(event) =>
                      updateTime(index, event.target.value)
                    }
                    aria-label={`Medicine time ${index + 1}`}
                    className="min-h-11 w-full bg-transparent text-sm font-semibold text-slate-700 outline-none"
                  />
                </div>

                {form.times.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTime(index)}
                    aria-label={`Remove time ${index + 1}`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {errors.times && (
            <p className="mt-2 text-xs text-red-600">
              {errors.times}
            </p>
          )}

          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            Enter the times specified by the doctor. Do not change
            a prescribed schedule without medical guidance.
          </p>
        </div>
      </section>

      {/* FOOD INSTRUCTIONS */}

      <section className="mt-7 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Utensils size={17} className="text-emerald-700" />

          <h3 className="text-sm font-bold text-slate-800">
            Food instructions
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {FOOD_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={[
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition",
                form.food_instruction === option.value
                  ? "border-emerald-400 bg-emerald-50"
                  : "border-slate-200 hover:bg-slate-50",
              ].join(" ")}
            >
              <input
                type="radio"
                name="food-instruction"
                value={option.value}
                checked={form.food_instruction === option.value}
                onChange={(event) =>
                  updateField(
                    "food_instruction",
                    event.target.value
                  )
                }
                className="mt-1 accent-emerald-700"
              />

              <span>
                <span className="block text-xs font-bold text-slate-800">
                  {option.label}
                </span>

                <span className="mt-1 block text-[10px] text-slate-500">
                  {option.description}
                </span>
              </span>
            </label>
          ))}
        </div>
      </section>

      {/* DATE RANGE */}

      <section className="mt-7 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <CalendarDays size={17} className="text-emerald-700" />

          <h3 className="text-sm font-bold text-slate-800">
            Treatment period
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="medicine-start-date"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Start date
            </label>

            <input
              id="medicine-start-date"
              type="date"
              value={form.start_date}
              onChange={(event) =>
                updateField("start_date", event.target.value)
              }
              className={inputClass("start_date")}
            />
          </div>

          <div>
            <label
              htmlFor="medicine-end-date"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              End date
            </label>

            <input
              id="medicine-end-date"
              type="date"
              value={form.end_date}
              min={form.start_date}
              onChange={(event) =>
                updateField("end_date", event.target.value)
              }
              className={inputClass("end_date")}
            />

            {errors.end_date && (
              <p className="mt-1 text-xs text-red-600">
                {errors.end_date}
              </p>
            )}

            <p className="mt-1 text-[10px] text-slate-400">
              Leave blank if no end date was prescribed.
            </p>
          </div>
        </div>
      </section>

      {/* ADDITIONAL INFORMATION */}

      <section className="mt-7 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <FileText size={17} className="text-emerald-700" />

          <h3 className="text-sm font-bold text-slate-800">
            Additional information
          </h3>
        </div>

        <div>
          <label
            htmlFor="medicine-instructions"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Patient instructions
          </label>

          <textarea
            id="medicine-instructions"
            rows={3}
            maxLength={500}
            value={form.instructions}
            onChange={(event) =>
              updateField("instructions", event.target.value)
            }
            placeholder="Enter any instructions written by the doctor..."
            className={inputClass("instructions")}
          />

          <p className="mt-1 text-right text-[10px] text-slate-400">
            {form.instructions.length}/500
          </p>
        </div>

        <div>
          <label
            htmlFor="medicine-doctor"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Prescribed by
          </label>

          <input
            id="medicine-doctor"
            value={form.prescribed_by}
            onChange={(event) =>
              updateField("prescribed_by", event.target.value)
            }
            placeholder="Doctor's name (optional)"
            maxLength={100}
            className={inputClass("prescribed_by")}
          />
        </div>

        <div>
          <label
            htmlFor="medicine-notes"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Private notes
          </label>

          <textarea
            id="medicine-notes"
            rows={2}
            maxLength={500}
            value={form.notes}
            onChange={(event) =>
              updateField("notes", event.target.value)
            }
            placeholder="Any additional notes..."
            className={inputClass("notes")}
          />
        </div>
      </section>

      {/* SAFETY NOTICE */}

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <AlertCircle
          size={19}
          className="mt-0.5 shrink-0 text-amber-700"
        />

        <p className="text-xs leading-relaxed text-amber-900">
          <strong>Please verify every detail.</strong> Enter the
          medicine name, dosage and schedule exactly as prescribed.
          This app is a reminder tool and does not replace a doctor's
          instructions.
        </p>
      </div>

      {/* SUCCESS MESSAGE */}

      {formMessage && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"
        >
          <Check size={17} />
          {formMessage}
        </div>
      )}

      {/* ACTIONS */}

      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="min-h-12 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-wait disabled:opacity-60"
        >
          {isSaving ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Saving...
            </>
          ) : (
            <>
              <Save size={17} />
              {submitLabel ??
                (medicine ? "Save changes" : "Add medicine")}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
