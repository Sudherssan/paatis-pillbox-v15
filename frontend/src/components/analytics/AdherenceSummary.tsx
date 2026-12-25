
"use client";

/* ============================================================
   PAATI'S PILLBOX
   FILE 14: ADHERENCE SUMMARY

   Location:
   src/components/analytics/AdherenceSummary.tsx

   PURPOSE:
   Display a clear weekly medicine-adherence summary.

   FEATURES:
   - Weekly adherence percentage
   - Taken / pending / missed / late / skipped counts
   - Daily adherence bars
   - Weekly trend comparison
   - Patient-friendly status labels
   - Tamil and English
   - Responsive design
   - Accessible progress indicators

   NOTE:
   This component displays data supplied by its parent.
   It does not independently generate or modify dose logs.
   ============================================================ */

import {
  useMemo,
} from "react";

import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Minus,
  TrendingUp,
} from "lucide-react";

import type {
  DailyAdherence,
  DoseSummary,
  Language,
} from "@/types";

// ============================================================
// PROPS
// ============================================================

export interface AdherenceSummaryProps {
  summary: DoseSummary;

  dailyData?: DailyAdherence[];

  previousWeekPercentage?: number;

  language?: Language;

  title?: string;

  subtitle?: string;

  showDailyBreakdown?: boolean;

  showComparison?: boolean;

  compact?: boolean;

  className?: string;
}

// ============================================================
// TRANSLATIONS
// ============================================================

const LABELS = {
  en: {
    weeklyAdherence: "Weekly adherence",
    weeklyOverview: "Weekly overview",
    taken: "Taken",
    pending: "Pending",
    missed: "Missed",
    late: "Late",
    skipped: "Skipped",
    total: "Total doses",
    dailyProgress: "Daily progress",
    previousWeek: "Previous week",
    thisWeek: "This week",
    improvement: "improvement",
    decline: "decline",
    noChange: "No change",
    excellent: "Excellent consistency",
    good: "Good progress",
    attention: "Needs attention",
    low: "Needs more support",
    noData: "No dose data available",
    doses: "doses",
    complete: "complete",
    adherence: "Adherence",
    today: "Today",
    monday: "Mon",
    tuesday: "Tue",
    wednesday: "Wed",
    thursday: "Thu",
    friday: "Fri",
    saturday: "Sat",
    sunday: "Sun",
  },
  ta: {
    weeklyAdherence: "வாராந்திர மருந்து எடுத்துக்கொள்ளல்",
    weeklyOverview: "வாரச் சுருக்கம்",
    taken: "எடுத்தது",
    pending: "நிலுவையில்",
    missed: "தவறியது",
    late: "தாமதம்",
    skipped: "தவிர்க்கப்பட்டது",
    total: "மொத்த மருந்துகள்",
    dailyProgress: "தினசரி முன்னேற்றம்",
    previousWeek: "முந்தைய வாரம்",
    thisWeek: "இந்த வாரம்",
    improvement: "முன்னேற்றம்",
    decline: "குறைவு",
    noChange: "மாற்றமில்லை",
    excellent: "மிகச் சிறந்த பழக்கம்",
    good: "நல்ல முன்னேற்றம்",
    attention: "கவனம் தேவை",
    low: "மேலும் உதவி தேவை",
    noData: "மருந்து விவரங்கள் இல்லை",
    doses: "மருந்துகள்",
    complete: "முடிந்தது",
    adherence: "மருந்து எடுத்துக்கொள்ளல்",
    today: "இன்று",
    monday: "திங்கள்",
    tuesday: "செவ்வாய்",
    wednesday: "புதன்",
    thursday: "வியாழன்",
    friday: "வெள்ளி",
    saturday: "சனி",
    sunday: "ஞாயிறு",
  },
} as const;

// ============================================================
// HELPERS
// ============================================================

const WEEKDAY_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 0;

  return Math.min(100, Math.max(0, value));
}

function getPercentage(
  taken: number,
  total: number
): number {
  if (total <= 0) return 0;

  return clampPercentage(
    Math.round((taken / total) * 100)
  );
}

function getAdherenceMessage(
  percentage: number,
  labels: typeof LABELS.en | typeof LABELS.ta
): string {
  if (percentage >= 90) return labels.excellent;

  if (percentage >= 75) return labels.good;

  if (percentage >= 50) return labels.attention;

  return labels.low;
}

function getDayLabel(
  dateValue: string,
  language: Language,
  labels: typeof LABELS.en | typeof LABELS.ta
): string {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  const weekday = WEEKDAY_KEYS[date.getDay()];

  return labels[weekday];
}

function formatDateLabel(
  dateValue: string,
  language: Language
): string {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return new Intl.DateTimeFormat(
    language === "ta" ? "ta-IN" : "en-IN",
    {
      day: "numeric",
      month: "short",
    }
  ).format(date);
}

// ============================================================
// STATISTIC CARD
// ============================================================

function StatisticCard({
  label,
  value,
  percentage,
  icon: Icon,
  variant,
}: {
  label: string;
  value: number;
  percentage: number;
  icon: typeof CheckCircle2;
  variant: "taken" | "pending" | "missed" | "late" | "skipped";
}) {
  const styles = {
    taken: {
      card: "border-emerald-100 bg-emerald-50/70",
      icon: "bg-emerald-100 text-emerald-700",
      number: "text-emerald-800",
      bar: "bg-emerald-600",
    },
    pending: {
      card: "border-sky-100 bg-sky-50/70",
      icon: "bg-sky-100 text-sky-700",
      number: "text-sky-800",
      bar: "bg-sky-600",
    },
    missed: {
      card: "border-red-100 bg-red-50/70",
      icon: "bg-red-100 text-red-700",
      number: "text-red-800",
      bar: "bg-red-600",
    },
    late: {
      card: "border-amber-100 bg-amber-50/70",
      icon: "bg-amber-100 text-amber-700",
      number: "text-amber-800",
      bar: "bg-amber-600",
    },
    skipped: {
      card: "border-slate-200 bg-slate-50",
      icon: "bg-slate-200 text-slate-600",
      number: "text-slate-700",
      bar: "bg-slate-500",
    },
  };

  const style = styles[variant];

  return (
    <div
      className={[
        "rounded-xl border p-3 sm:p-4",
        style.card,
      ].join(" ")}
    >
      <div className="flex items-center justify-between gap-2">
        <div
          className={[
            "flex h-9 w-9 items-center justify-center rounded-lg",
            style.icon,
          ].join(" ")}
        >
          <Icon size={17} />
        </div>

        <span className="text-[10px] font-semibold text-slate-500">
          {percentage}%
        </span>
      </div>

      <p
        className={[
          "mt-3 text-2xl font-extrabold tabular-nums",
          style.number,
        ].join(" ")}
      >
        {value}
      </p>

      <p className="mt-0.5 text-xs font-semibold text-slate-600">
        {label}
      </p>

      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80"
        role="progressbar"
        aria-label={`${label} percentage`}
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={[
            "h-full rounded-full transition-all duration-500",
            style.bar,
          ].join(" ")}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// ============================================================
// DAILY BAR
// ============================================================

function DailyBar({
  item,
  language,
  labels,
  isToday,
}: {
  item: DailyAdherence;
  language: Language;
  labels: typeof LABELS.en | typeof LABELS.ta;
  isToday: boolean;
}) {
  const percentage = clampPercentage(item.percentage);

  const dayLabel = getDayLabel(
    item.date,
    language,
    labels
  );

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
      <span className="text-[10px] font-bold tabular-nums text-slate-600">
        {percentage}%
      </span>

      <div
        className="flex h-28 w-full max-w-10 items-end overflow-hidden rounded-lg bg-slate-100"
        role="progressbar"
        aria-label={`${dayLabel} adherence`}
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={[
            "w-full rounded-t-lg transition-all duration-500",
            percentage >= 90
              ? "bg-emerald-600"
              : percentage >= 70
                ? "bg-emerald-400"
                : percentage >= 50
                  ? "bg-amber-400"
                  : "bg-red-400",
          ].join(" ")}
          style={{ height: `${percentage}%` }}
        />
      </div>

      <span
        className={[
          "text-[10px] font-bold",
          isToday ? "text-emerald-700" : "text-slate-500",
        ].join(" ")}
      >
        {dayLabel}
      </span>

      <span className="text-[9px] text-slate-400">
        {item.percentage}%
      </span>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function AdherenceSummary({
  summary,
  dailyData = [],
  previousWeekPercentage,
  language = "en",
  title,
  subtitle,
  showDailyBreakdown = true,
  showComparison = true,
  compact = false,
  className = "",
}: AdherenceSummaryProps) {
  const labels = LABELS[language];

  // ----------------------------------------------------------
  // CALCULATIONS
  // ----------------------------------------------------------

  const total = Math.max(0, summary.total);

  const takenPercentage = getPercentage(
    summary.taken,
    total
  );

  const pendingPercentage = getPercentage(
    summary.pending,
    total
  );

  const missedPercentage = getPercentage(
    summary.missed,
    total
  );

  const latePercentage = getPercentage(
    summary.late,
    total
  );

  const skippedPercentage = getPercentage(
    summary.skipped,
    total
  );

  const adherence = clampPercentage(
    summary.percentage
  );

  const comparison = useMemo(() => {
    if (
      previousWeekPercentage === undefined ||
      !Number.isFinite(previousWeekPercentage)
    ) {
      return null;
    }

    const difference =
      adherence - clampPercentage(previousWeekPercentage);

    return {
      difference,
      direction:
        difference > 0
          ? "up"
          : difference < 0
            ? "down"
            : "same",
    } as const;
  }, [adherence, previousWeekPercentage]);

  const today = new Date().toISOString().slice(0, 10);

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <section
      aria-label={title ?? labels.weeklyAdherence}
      className={[
        "w-full rounded-2xl border border-slate-200 bg-white shadow-sm",
        compact ? "p-4" : "p-5 sm:p-6",
        className,
      ].join(" ")}
    >
      {/* HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Activity size={20} />
            </div>

            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                {title ?? labels.weeklyAdherence}
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                {subtitle ?? labels.weeklyOverview}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 px-3 py-2 text-right">
          <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
            {labels.total}
          </p>

          <p className="text-xl font-extrabold tabular-nums text-slate-900">
            {total}
          </p>
        </div>
      </div>

      {/* MAIN ADHERENCE */}

      <div className="mt-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex h-32 w-32 shrink-0 items-center justify-center self-center rounded-full sm:self-auto">
            <svg
              viewBox="0 0 120 120"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`${adherence}% ${labels.adherence}`}
            >
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                className="text-emerald-100"
              />

              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="currentColor"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={`${(adherence / 100) * 301.59} 301.59`}
                className="text-emerald-700 transition-all duration-700"
              />
            </svg>

            <div className="absolute text-center">
              <p className="text-3xl font-black tabular-nums text-emerald-900">
                {adherence}%
              </p>

              <p className="text-[9px] font-bold uppercase tracking-wide text-emerald-700">
                {labels.complete}
              </p>
            </div>
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h3 className="text-lg font-extrabold text-emerald-950">
              {getAdherenceMessage(adherence, labels)}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-emerald-900/70">
              {summary.taken} {labels.taken.toLowerCase()} out of{" "}
              {total} {labels.doses}.
            </p>

            {showComparison && comparison && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-2 text-xs font-bold">
                {comparison.direction === "up" ? (
                  <ArrowUpRight
                    size={15}
                    className="text-emerald-700"
                  />
                ) : comparison.direction === "down" ? (
                  <ArrowDownRight
                    size={15}
                    className="text-red-600"
                  />
                ) : (
                  <Minus
                    size={15}
                    className="text-slate-500"
                  />
                )}

                <span className="text-slate-700">
                  {comparison.direction === "up"
                    ? labels.improvement
                    : comparison.direction === "down"
                      ? labels.decline
                      : labels.noChange}
                </span>

                <span
                  className={
                    comparison.direction === "down"
                      ? "text-red-700"
                      : "text-emerald-800"
                  }
                >
                  {comparison.difference > 0 ? "+" : ""}
                  {comparison.difference.toFixed(1)}%
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DOSE STATISTICS */}

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-800">
            {labels.weeklyOverview}
          </h3>

          <span className="text-[10px] font-medium text-slate-400">
            {total} {labels.doses}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatisticCard
            label={labels.taken}
            value={summary.taken}
            percentage={takenPercentage}
            icon={CheckCircle2}
            variant="taken"
          />

          <StatisticCard
            label={labels.pending}
            value={summary.pending}
            percentage={pendingPercentage}
            icon={Clock3}
            variant="pending"
          />

          <StatisticCard
            label={labels.missed}
            value={summary.missed}
            percentage={missedPercentage}
            icon={AlertCircle}
            variant="missed"
          />

          <StatisticCard
            label={labels.late}
            value={summary.late}
            percentage={latePercentage}
            icon={TrendingUp}
            variant="late"
          />

          <StatisticCard
            label={labels.skipped}
            value={summary.skipped}
            percentage={skippedPercentage}
            icon={CalendarDays}
            variant="skipped"
          />
        </div>
      </div>

      {/* DAILY BREAKDOWN */}

      {showDailyBreakdown && (
        <div className="mt-7 border-t border-slate-100 pt-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-800">
                {labels.dailyProgress}
              </h3>

              <p className="mt-1 text-[10px] text-slate-500">
                {labels.thisWeek}
              </p>
            </div>

            <CalendarDays
              size={18}
              className="text-slate-400"
            />
          </div>

          {dailyData.length > 0 ? (
            <div className="flex items-end justify-between gap-2">
              {dailyData.map((item) => (
                <DailyBar
                  key={item.date}
                  item={item}
                  language={language}
                  labels={labels}
                  isToday={item.date === today}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 px-4 py-8 text-center">
              <CalendarDays
                size={24}
                className="mx-auto text-slate-300"
              />

              <p className="mt-2 text-xs font-semibold text-slate-500">
                {labels.noData}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
