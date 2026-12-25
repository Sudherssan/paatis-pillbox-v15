"use client";

import Link from "next/link";
import type { ReactNode, ElementType } from "react";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  Clock3,
  Heart,
  HeartHandshake,
  Languages,
  LockKeyhole,
  Menu,
  MessageCircle,
  Pill,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Users,
  Volume2,
  X,
  Activity,
  ClipboardCheck,
  Upload,
  UserRound,
  Wifi,
  Zap,
} from "lucide-react";

const caregiverFeatures = [
  {
    icon: Users,
    title: "Care for multiple loved ones",
    description:
      "Manage medicine schedules and daily care for your family members from one organised dashboard.",
  },
  {
    icon: Bell,
    title: "Know when a dose is missed",
    description:
      "Receive a follow-up alert when a scheduled dose remains unconfirmed beyond the reminder window.",
  },
  {
    icon: TrendingUp,
    title: "Understand adherence",
    description:
      "View weekly medication adherence and identify patterns that may need your attention.",
  },
  {
    icon: ClipboardCheck,
    title: "Manage prescriptions",
    description:
      "Upload prescriptions, review extracted medicine details and verify them before adding schedules.",
  },
];

const patientFeatures = [
  {
    icon: Smartphone,
    title: "Simple daily schedule",
    description:
      "See today's medicines, their dosage and when each one should be taken.",
  },
  {
    icon: CheckCheck,
    title: "One-tap confirmation",
    description:
      "Confirm a dose with one large, easy-to-understand button.",
  },
  {
    icon: Volume2,
    title: "Listen in your language",
    description:
      "Use voice playback to hear medicine instructions in supported languages.",
  },
  {
    icon: Languages,
    title: "Tamil and English",
    description:
      "Switch between Tamil and English for a more comfortable experience.",
  },
];

const steps = [
  {
    number: "01",
    icon: Users,
    title: "Connect with family",
    description:
      "A caregiver connects with a loved one and creates their medicine profile.",
  },
  {
    number: "02",
    icon: Pill,
    title: "Set up medicines",
    description:
      "Add medicine names, dosage, schedules and instructions. Review prescription details before saving.",
  },
  {
    number: "03",
    icon: CheckCheck,
    title: "Confirm each dose",
    description:
      "The patient opens their simple dashboard and confirms a medicine after taking it.",
  },
  {
    number: "04",
    icon: HeartHandshake,
    title: "Stay connected",
    description:
      "The caregiver can monitor confirmations, review adherence and follow up on missed doses.",
  },
];

const benefits = [
  "A clear daily medicine schedule",
  "Simple one-tap dose confirmation",
  "Caregiver visibility into dose status",
  "Missed-dose follow-up alerts",
  "Weekly adherence summaries",
  "Tamil and English voice support",
];

function SectionLabel({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">
      <Sparkles size={15} />
      {children}
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
  number,
}: {
  icon: ElementType;
  title: string;
  description: string;
  number?: string;
}) {
  return (
    <article className="group rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-900/5">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-700 group-hover:text-white">
          <Icon size={23} strokeWidth={1.8} />
        </div>
        {number && (
          <span className="text-sm font-semibold tracking-widest text-slate-300">
            {number}
          </span>
        )}
      </div>

      <h3 className="mb-3 text-lg font-bold text-slate-900">
        {title}
      </h3>

      <p className="text-sm leading-7 text-slate-500">
        {description}
      </p>
    </article>
  );
}

function CaregiverPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      <div className="absolute -left-8 top-16 h-36 w-36 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="absolute -right-8 bottom-10 h-40 w-40 rounded-full bg-teal-200/50 blur-3xl" />

      <div className="relative rounded-[30px] border border-white bg-white p-5 shadow-2xl shadow-emerald-950/10 sm:p-7">
        <div className="mb-7 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">
              CAREGIVER OVERVIEW
            </p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">
              Good morning, Meena
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Here is your family's medication overview.
            </p>
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
            <Heart size={21} />
          </div>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-emerald-50 p-4">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircleIcon />
              <span className="text-xs font-semibold">Confirmed</span>
            </div>
            <p className="mt-3 text-3xl font-bold text-emerald-900">
              04
            </p>
            <p className="mt-1 text-xs text-emerald-700/70">
              Demo doses today
            </p>
          </div>

          <div className="rounded-2xl bg-amber-50 p-4">
            <div className="flex items-center gap-2 text-amber-700">
              <Clock3 size={15} />
              <span className="text-xs font-semibold">Upcoming</span>
            </div>
            <p className="mt-3 text-3xl font-bold text-amber-900">
              01
            </p>
            <p className="mt-1 text-xs text-amber-700/70">
              Demo dose remaining
            </p>
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-sm font-bold text-slate-800">
            Today's medicine schedule
          </h4>
          <span className="text-xs font-semibold text-emerald-700">
            View schedule
          </span>
        </div>

        <div className="space-y-3">
          <PreviewMedicine
            name="Vitamin D3"
            detail="After breakfast · 1 tablet"
            time="08:00 AM"
            status="Taken"
          />
          <PreviewMedicine
            name="Calcium"
            detail="After lunch · 1 tablet"
            time="01:00 PM"
            status="Taken"
          />
          <PreviewMedicine
            name="Evening medicine"
            detail="After dinner · As prescribed"
            time="08:00 PM"
            status="Upcoming"
          />
        </div>

        <div className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
          <div className="flex items-center gap-2 text-emerald-800">
            <HeartHandshake size={17} />
            <p className="text-xs font-bold">
              Connected with your loved ones
            </p>
          </div>
          <p className="mt-2 text-xs leading-5 text-emerald-800/70">
            Stay informed about medicine confirmations and daily care.
          </p>
        </div>

        <p className="mt-4 text-center text-[10px] text-slate-400">
          Illustrative dashboard preview · Sample information
        </p>
      </div>

      <div className="absolute -right-3 -top-5 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-xl sm:flex">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <Bell size={17} />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-800">
            Stay informed
          </p>
          <p className="text-[10px] text-slate-400">
            Follow up on missed doses
          </p>
        </div>
      </div>
    </div>
  );
}

function CheckCircleIcon() {
  return <CheckCircleIconInner />;
}

function CheckCircleIconInner() {
  return <Check size={15} strokeWidth={3} />;
}

function PreviewMedicine({
  name,
  detail,
  time,
  status,
}: {
  name: string;
  detail: string;
  time: string;
  status: "Taken" | "Upcoming";
}) {
  const taken = status === "Taken";

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
          taken
            ? "bg-emerald-50 text-emerald-700"
            : "bg-amber-50 text-amber-700"
        }`}
      >
        <Pill size={19} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-slate-800">
          {name}
        </p>
        <p className="mt-1 truncate text-[11px] text-slate-400">
          {detail}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-[10px] font-semibold text-slate-500">
          {time}
        </p>
        <span
          className={`mt-1 inline-flex rounded-full px-2 py-1 text-[10px] font-bold ${
            taken
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          {status}
        </span>
      </div>
    </div>
  );
}

function PatientPreview() {
  return (
    <div className="mx-auto w-full max-w-[420px] rounded-[30px] border border-slate-200 bg-white p-6 shadow-2xl shadow-emerald-950/10 sm:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Your daily care
          </p>
          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            Vanakkam, Paati!
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Let's take care of today.
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
          <Heart size={23} />
        </div>
      </div>

      <div className="mb-6 rounded-2xl bg-emerald-50 p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-emerald-900">
            Today's progress
          </p>
          <span className="text-sm font-bold text-emerald-800">
            2 of 3
          </span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-emerald-100">
          <div className="h-full w-2/3 rounded-full bg-emerald-600" />
        </div>
        <p className="mt-2 text-xs text-emerald-700">
          You're doing great. Keep going!
        </p>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h4 className="font-bold text-slate-900">
          Your next medicine
        </h4>
        <span className="text-xs text-slate-400">
          08:00 PM
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <Pill size={22} />
          </div>
          <div>
            <p className="font-bold text-slate-900">
              Evening medicine
            </p>
            <p className="mt-1 text-xs text-slate-500">
              As prescribed · After dinner
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-4 text-white">
          <CheckCircleIcon />
          <span className="font-bold">
            I've Taken It
          </span>
        </div>

        <div className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-slate-500">
          <Volume2 size={15} />
          Listen to instructions
        </div>
      </div>

      <p className="mt-5 text-center text-[10px] text-slate-400">
        Illustrative patient interface · Sample information
      </p>
    </div>
  );
}


/* ==========================================================================
   EXTRA EXPERIENCE: PRACTICAL CARE TOOLS
   These cards explain supporting workflows without implying that a browser
   notification or OCR service is already connected in this landing page.
   ========================================================================== */

function CareToolsSection() {
  const tools = [
    {
      icon: CalendarDays,
      title: "A routine that is easy to follow",
      description:
        "Keep medicine times, dosage details and instructions together in one readable daily schedule.",
      tag: "Daily routine",
    },
    {
      icon: LockKeyhole,
      title: "Caregiver-reviewed information",
      description:
        "Prescription details should be checked against the original document before a schedule is saved.",
      tag: "Review first",
    },
    {
      icon: Wifi,
      title: "A clearer connection status",
      description:
        "Make sync and connection states visible so families know when information was last updated.",
      tag: "Stay informed",
    },
    {
      icon: Stethoscope,
      title: "Support, not medical decisions",
      description:
        "Organise a clinician-provided plan without recommending medicines or changing prescribed doses.",
      tag: "Safety first",
    },
    {
      icon: MessageCircle,
      title: "A simple way to follow up",
      description:
        "Give caregivers a clear prompt to check in when a dose remains unconfirmed.",
      tag: "Family follow-up",
    },
    {
      icon: Zap,
      title: "Less effort for everyday tasks",
      description:
        "Keep the most important actions easy to find on both desktop and smaller phone screens.",
      tag: "Simple by design",
    },
  ];

  return (
    <section className="bg-[#F7FBF8] px-4 py-16 sm:px-8 sm:py-24 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <SectionLabel>Thoughtful details</SectionLabel>
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
            Built around the little things
            <span className="block text-emerald-700">that make care easier.</span>
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-600 sm:mt-5 sm:text-base sm:leading-8">
            A helpful care experience is more than a reminder. It should make
            routines understandable, information reviewable and family
            follow-ups easier.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {tools.map((tool, index) => (
            <article
              key={tool.title}
              className="group rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-950/5 sm:p-7"
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-700 group-hover:text-white sm:h-12 sm:w-12">
                  <tool.icon size={21} strokeWidth={1.8} />
                </div>
                <span className="rounded-full bg-slate-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {tool.tag}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                {tool.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                {tool.description}
              </p>
              <p className="mt-5 text-xs font-bold tracking-widest text-emerald-700">
                0{index + 1}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 650);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#F7FBF8] pb-20 text-slate-900 md:pb-0">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-8 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-lg shadow-emerald-900/15">
              <Pill size={23} />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight text-slate-900">
                Paati's Pillbox
              </p>
              <p className="text-[10px] font-medium tracking-wider text-emerald-700">
                CARE BEYOND DISTANCE
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-slate-600 transition hover:text-emerald-700">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 transition hover:text-emerald-700">
              How it works
            </a>
            <a href="#for-families" className="text-sm font-medium text-slate-600 transition hover:text-emerald-700">
              For families
            </a>
            <a href="#about" className="text-sm font-medium text-slate-600 transition hover:text-emerald-700">
              About
            </a>
          </nav>

          <div className="hidden items-center gap-3 sm:flex">
            <Link
              href="/login?role=caregiver"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/10 transition hover:-translate-y-0.5 hover:bg-emerald-800"
            >
              Get started
              <ArrowUpRight size={16} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-800 transition hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 md:hidden"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Mobile navigation drawer: large touch targets and clear destinations. */}
      <div
        id="mobile-navigation"
        className={`fixed inset-x-0 top-[76px] z-40 border-b border-emerald-100 bg-white/95 px-4 pb-5 pt-3 shadow-xl shadow-emerald-950/10 backdrop-blur-xl transition duration-200 md:hidden ${
          mobileMenuOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0 pointer-events-none"
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <nav className="mx-auto flex max-w-xl flex-col gap-1" aria-label="Mobile navigation">
          {[
            { href: "#features", label: "Features" },
            { href: "#how-it-works", label: "How it works" },
            { href: "#for-families", label: "For families" },
            { href: "#about", label: "About Paati's Pillbox" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={closeMobileMenu}
              tabIndex={mobileMenuOpen ? 0 : -1}
              className="flex min-h-12 items-center rounded-xl px-4 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              {item.label}
            </a>
          ))}
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
            <Link
              href="/login?role=caregiver"
              onClick={closeMobileMenu}
              tabIndex={mobileMenuOpen ? 0 : -1}
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700"
            >
              Log in
            </Link>
            <Link
              href="/register"
              onClick={closeMobileMenu}
              tabIndex={mobileMenuOpen ? 0 : -1}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-700 px-3 text-sm font-bold text-white shadow-sm"
            >
              Get started
            </Link>
          </div>
        </nav>
      </div>

      {/* Hero */}
      <section className="relative px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24 lg:px-10 lg:pt-28">
        <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-emerald-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-teal-100/60 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl min-w-0 items-center gap-10 sm:gap-16 lg:grid-cols-[1fr_0.95fr]">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 shadow-sm">
              <Heart size={14} className="fill-emerald-600 text-emerald-600" />
              Thoughtful care, made simple
            </div>

            <h1 className="max-w-2xl text-[clamp(2.45rem,9vw,4.25rem)] font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-6xl lg:text-[68px]">
              Care beyond distance.
              <span className="mt-2 block text-emerald-700">
                One dose at a time.
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Because caring for someone should never depend on how close
              you live. Paati's Pillbox brings families together through
              simpler medicine schedules, easy confirmations and
              meaningful caregiver updates.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/login?role=caregiver"
                className="inline-flex items-center justify-center gap-3 rounded-2xl bg-emerald-700 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-emerald-900/15 transition hover:-translate-y-1 hover:bg-emerald-800"
              >
                <HeartHandshake size={19} />
                I'm a Caregiver
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/login?role=patient"
                className="inline-flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-slate-800 shadow-sm transition hover:-translate-y-1 hover:border-emerald-300"
              >
                <UserRound size={19} />
                I'm a Patient
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-700" />
                Family-focused care
              </span>
              <span className="flex items-center gap-2">
                <Languages size={16} className="text-emerald-700" />
                Tamil and English
              </span>
              <span className="flex items-center gap-2">
                <Heart size={16} className="text-emerald-700" />
                Made for loved ones
              </span>
            </div>
          </div>

          <CaregiverPreview />
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-emerald-100 bg-white px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-12 gap-y-5">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Designed around everyday care
          </p>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <Clock3 size={17} className="text-emerald-700" />
            Timely reminders
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <CheckCheck size={17} className="text-emerald-700" />
            Simple confirmations
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <Users size={17} className="text-emerald-700" />
            Connected families
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <Activity size={17} className="text-emerald-700" />
            Adherence insights
          </div>
        </div>
      </section>

      {/* Problem and mission */}
      <section id="about" className="px-5 py-24 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionLabel>Why Paati's Pillbox?</SectionLabel>
            <h2 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
              Distance shouldn't mean
              <span className="text-emerald-700"> uncertainty.</span>
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
              When loved ones live in different cities, it can be difficult
              to know whether daily medicines have been taken. Missed
              confirmations can leave caregivers worried and patients
              without the support they need.
            </p>
            <p className="mt-4 max-w-xl text-base leading-8 text-slate-600">
              Paati's Pillbox is designed to make that everyday connection
              simpler: patients get a clear schedule, while caregivers get
              a better view of medication activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-emerald-100 bg-white p-7 shadow-sm">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                <HeartHandshake size={23} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Care that connects
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Give family members a shared view of daily medicine
                confirmations.
              </p>
            </div>

            <div className="mt-0 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:mt-10">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">
                <Smartphone size={23} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Simplicity first
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Keep the patient experience clear, readable and easy to
                navigate.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Bell size={23} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Helpful follow-ups
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Make unconfirmed doses visible so caregivers can check in.
              </p>
            </div>

            <div className="mt-0 rounded-3xl border border-emerald-100 bg-emerald-50 p-7 shadow-sm sm:mt-10">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-800">
                <Languages size={23} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Language matters
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Support Tamil and English so medicine instructions feel
                more accessible.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white px-5 py-24 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <SectionLabel>Everything in one place</SectionLabel>
            <h2 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              Two experiences.
              <span className="block text-emerald-700">
                One connected family.
              </span>
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-500">
              Different needs call for different experiences. Caregivers
              need visibility and control. Patients need clarity and
              simplicity.
            </p>
          </div>

          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                  <Users size={23} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    For caregivers
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Stay informed. Stay connected.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {caregiverFeatures.map((feature, index) => (
                  <FeatureCard
                    key={feature.title}
                    icon={feature.icon}
                    title={feature.title}
                    description={feature.description}
                    number={`0${index + 1}`}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-800">
                  <Heart size={23} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    For patients
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Simple steps. More confidence.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {patientFeatures.map((feature, index) => (
                  <FeatureCard
                    key={feature.title}
                    icon={feature.icon}
                    title={feature.title}
                    description={feature.description}
                    number={`0${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Patient experience */}
      <section className="overflow-hidden bg-[#F0F8F3] px-5 py-24 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <PatientPreview />
          </div>

          <div className="order-1 lg:order-2">
            <SectionLabel>Made with Paati in mind</SectionLabel>
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
              Less confusion.
              <span className="block text-emerald-700">
                More confidence.
              </span>
            </h2>

            <p className="mt-6 text-base leading-8 text-slate-600">
              The patient dashboard is intentionally different. It avoids
              unnecessary complexity and brings the next medicine and
              confirmation action into focus.
            </p>

            <ul className="mt-8 space-y-4">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  <span className="text-sm font-medium text-slate-700">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href="/login?role=patient"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-emerald-700 px-6 py-4 text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              Explore patient login
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-5 py-24 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <SectionLabel>Simple by design</SectionLabel>
            <h2 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              How it works
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-500">
              A simple process that helps families stay connected through
              everyday medication routines.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <article
                key={step.number}
                className="relative rounded-3xl border border-slate-200 bg-white p-7 shadow-sm"
              >
                <div className="mb-7 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <step.icon size={22} />
                  </div>
                  <span className="text-3xl font-extrabold text-emerald-100">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Adherence and safety */}
      <section className="bg-white px-5 py-24 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionLabel>Visibility when it matters</SectionLabel>
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
              A missed confirmation
              <span className="block text-emerald-700">
                shouldn't go unnoticed.
              </span>
            </h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
              When a scheduled dose is not confirmed within the configured
              follow-up window, the caregiver can be notified to check in.
              A missing confirmation is a prompt to follow up, not proof
              that a medicine was not taken.
            </p>

            <div className="mt-8 flex items-start gap-4 rounded-2xl border border-amber-100 bg-amber-50 p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700">
                <Bell size={20} />
              </div>
              <div>
                <h3 className="font-bold text-amber-950">
                  30-minute follow-up window
                </h3>
                <p className="mt-2 text-sm leading-6 text-amber-900/70">
                  The hackathon workflow uses a 30-minute window after a
                  scheduled dose to flag an unconfirmed dose for caregiver
                  follow-up.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[30px] bg-[#102F24] p-7 text-white shadow-2xl shadow-emerald-950/15 sm:p-10">
            <div className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-300">
                  Weekly overview
                </p>
                <h3 className="mt-2 text-2xl font-bold">
                  Medication adherence
                </h3>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-emerald-200">
                <Activity size={22} />
              </div>
            </div>

            <div className="flex items-end gap-3">
              <p className="text-6xl font-extrabold tracking-tight">
                85%
              </p>
              <p className="mb-2 text-sm text-emerald-200">
                Illustrative demo value
              </p>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[85%] rounded-full bg-emerald-400" />
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-xs text-emerald-200">
                  Confirmed doses
                </p>
                <p className="mt-2 text-2xl font-bold">17</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-xs text-emerald-200">
                  Unconfirmed doses
                </p>
                <p className="mt-2 text-2xl font-bold">3</p>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-emerald-200">
              <ShieldCheck size={15} />
              Sample data for interface preview only
            </div>
          </div>
        </div>
      </section>

      {/* Prescription support */}
      <section className="px-5 py-24 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-12 rounded-[32px] border border-emerald-100 bg-white p-7 shadow-sm sm:p-12 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <SectionLabel>Prescription assistance</SectionLabel>
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-950">
              From prescription
              <span className="block text-emerald-700">
                to organised schedule.
              </span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-slate-600">
              Caregivers can upload a prescription and review extracted
              medicine information before adding it to a patient's
              schedule. Every field should be checked against the original
              prescription.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
                Image upload
              </span>
              <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
                PDF support
              </span>
              <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800">
                Editable review
              </span>
            </div>
          </div>

          <div className="rounded-3xl border-2 border-dashed border-emerald-200 bg-emerald-50/60 p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
              <Upload size={28} />
            </div>
            <h3 className="mt-5 text-lg font-bold text-slate-900">
              Prescription workspace
            </h3>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-500">
              Upload, review and verify medicine details before saving.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-semibold text-emerald-800 shadow-sm">
              <ShieldCheck size={15} />
              Caregiver verification required
            </div>
          </div>
        </div>
      </section>

      {/* Additional care tools and experience principles */}
      <CareToolsSection />

      {/* Family section */}
      <section id="for-families" className="bg-[#EAF5EE] px-5 py-24 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-emerald-700 shadow-sm">
            <HeartHandshake size={30} />
          </div>
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
            A little reassurance
            <span className="block text-emerald-700">
              goes a long way.
            </span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600">
            Whether you are helping a parent, grandparent or another
            loved one, Paati's Pillbox is built around one simple idea:
            make everyday medication routines easier for the whole family.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-3 rounded-2xl bg-emerald-700 px-7 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-emerald-800"
            >
              Get started
              <ArrowRight size={17} />
            </Link>
            <Link
              href="/login?role=caregiver"
              className="inline-flex items-center justify-center gap-3 rounded-2xl border border-emerald-200 bg-white px-7 py-4 text-sm font-bold text-emerald-900 transition hover:border-emerald-400"
            >
              Caregiver login
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white px-5 py-24 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.7fr_1fr]">
          <div>
            <SectionLabel>Good to know</SectionLabel>
            <h2 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
              Frequently asked questions
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-500">
              A few things families may want to know before getting
              started.
            </p>
          </div>

          <div className="space-y-4">
            <details className="group rounded-2xl border border-slate-200 p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-900">
                Who can use Paati's Pillbox?
                <ChevronDown size={19} className="shrink-0 text-emerald-700 transition group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm leading-7 text-slate-500">
                It is designed for caregivers who manage medicine
                schedules and patients who need a clear, simple way to
                view and confirm their daily doses.
              </p>
            </details>

            <details className="group rounded-2xl border border-slate-200 p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-900">
                Can patients use Tamil?
                <ChevronDown size={19} className="shrink-0 text-emerald-700 transition group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm leading-7 text-slate-500">
                The interface is being designed with Tamil and English
                language support, including spoken instructions where
                the device supports speech synthesis.
              </p>
            </details>

            <details className="group rounded-2xl border border-slate-200 p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-900">
                What happens when a dose is not confirmed?
                <ChevronDown size={19} className="shrink-0 text-emerald-700 transition group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm leading-7 text-slate-500">
                An unconfirmed dose can be flagged for caregiver
                follow-up after the configured reminder window. The
                status does not establish whether the patient actually
                took the medicine.
              </p>
            </details>

            <details className="group rounded-2xl border border-slate-200 p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-900">
                Does the app decide which medicine I should take?
                <ChevronDown size={19} className="shrink-0 text-emerald-700 transition group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm leading-7 text-slate-500">
                No. It helps organise and track schedules entered by
                caregivers. Medicine choices, dosage changes and
                prescription instructions must come from a qualified
                healthcare professional.
              </p>
            </details>

            <details className="group rounded-2xl border border-slate-200 p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-slate-900">
                Can I upload a prescription?
                <ChevronDown size={19} className="shrink-0 text-emerald-700 transition group-open:rotate-180" />
              </summary>
              <p className="mt-4 text-sm leading-7 text-slate-500">
                The planned prescription workflow supports uploading
                an image or PDF, reviewing extracted information and
                correcting it before a caregiver saves the medicine
                schedule.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 py-20 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-[#103B2B] px-7 py-16 text-center text-white shadow-2xl shadow-emerald-950/15 sm:px-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-emerald-200">
            <Heart size={26} />
          </div>
          <h2 className="mx-auto mt-7 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Because every dose is a little act of care.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-emerald-100/75 sm:text-base">
            Bring your family's medicine routine into one simple,
            connected experience.
          </p>
          <Link
            href="/register"
            className="mt-9 inline-flex items-center gap-3 rounded-2xl bg-white px-7 py-4 text-sm font-bold text-emerald-900 transition hover:-translate-y-1 hover:bg-emerald-50"
          >
            Start with Paati's Pillbox
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-5 py-12 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
                <Pill size={21} />
              </div>
              <span className="text-lg font-extrabold text-slate-900">
                Paati's Pillbox
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-500">
              Care beyond distance. One dose at a time. Designed to help
              families stay connected through everyday medication
              routines.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Explore
            </h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-500">
              <a href="#features" className="transition hover:text-emerald-700">
                Features
              </a>
              <a href="#how-it-works" className="transition hover:text-emerald-700">
                How it works
              </a>
              <a href="#for-families" className="transition hover:text-emerald-700">
                For families
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Get started
            </h3>
            <div className="mt-5 flex flex-col gap-3 text-sm text-slate-500">
              <Link href="/login?role=caregiver" className="transition hover:text-emerald-700">
                Caregiver login
              </Link>
              <Link href="/login?role=patient" className="transition hover:text-emerald-700">
                Patient login
              </Link>
              <Link href="/register" className="transition hover:text-emerald-700">
                Create account
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-4 border-t border-slate-100 pt-7 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Paati's Pillbox. Built with care.
          </p>
          <p className="max-w-xl leading-6 sm:text-right">
            This platform supports medication organisation and adherence
            tracking. It does not replace medical advice, prescriptions
            or emergency care.
          </p>
        </div>
      </footer>

      {/* Mobile quick actions: thumb-friendly access to both user journeys. */}
      <div className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-2 gap-2 rounded-2xl border border-emerald-100 bg-white/95 p-2 shadow-2xl shadow-emerald-950/15 backdrop-blur-xl md:hidden">
        <Link
          href="/login?role=caregiver"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 text-xs font-bold text-white transition active:scale-[0.98]"
        >
          <HeartHandshake size={16} />
          Caregiver
        </Link>
        <Link
          href="/login?role=patient"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-50 px-3 text-xs font-bold text-emerald-900 transition active:scale-[0.98]"
        >
          <UserRound size={16} />
          Patient
        </Link>
      </div>

      {/* Back-to-top control appears after the visitor scrolls down. */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed bottom-24 right-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-emerald-100 bg-white text-emerald-800 shadow-lg transition hover:-translate-y-1 hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 md:bottom-6 md:right-6"
        >
          <ArrowUpRight size={19} className="-rotate-45" />
        </button>
      )}
    </main>
  );
}
