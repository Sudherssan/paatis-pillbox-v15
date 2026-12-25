
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  HelpCircle,
  Pill,
  Clock,
  Users,
  Bell,
  ShieldCheck,
  MessageCircle,
  Phone,
  Mail,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Heart,
  UserRound,
  CalendarCheck,
  AlertTriangle,
  CheckCircle2,
  Accessibility,
  Headphones,
  ExternalLink,
  X,
} from "lucide-react";

type FAQ = {
  id: number;
  category: string;
  question: string;
  answer: string;
};

const FAQS: FAQ[] = [
  {
    id: 1,
    category: "Medicines",
    question: "How do I add a new medicine?",
    answer:
      "Open the Medicines section from your caregiver dashboard and select Add medicine. Enter the medicine name, dosage, frequency, timing and instructions. Review the information before saving. Always follow the prescription provided by the healthcare professional.",
  },
  {
    id: 2,
    category: "Medicines",
    question: "Can I edit a medicine after adding it?",
    answer:
      "Yes. Open the medicine list, select the medicine you want to update and use the Edit option. Check the dosage and schedule carefully before saving your changes.",
  },
  {
    id: 3,
    category: "Medicines",
    question: "What if I enter the wrong dosage?",
    answer:
      "Edit the medicine details and correct the information using the prescription. If you are unsure about the correct dosage, contact the prescribing doctor or pharmacist. Do not guess or change a prescribed dose yourself.",
  },
  {
    id: 4,
    category: "Schedule",
    question: "How can I see today's medicine schedule?",
    answer:
      "Open the patient dashboard or medicine schedule. You can review the medicines planned for the day, their timings and their confirmation status.",
  },
  {
    id: 5,
    category: "Schedule",
    question: "What does Pending mean?",
    answer:
      "Pending means the scheduled dose has not yet been confirmed in the application. It does not necessarily mean the patient has not taken the medicine.",
  },
  {
    id: 6,
    category: "Schedule",
    question: "What happens when a dose is marked as taken?",
    answer:
      "The patient can use the confirmation button on their dashboard. The application records the confirmation so the caregiver can review the dose status.",
  },
  {
    id: 7,
    category: "Notifications",
    question: "Why did I receive a missed-dose alert?",
    answer:
      "A missed-dose alert can appear when a scheduled dose has not been confirmed within the configured reminder period. Please contact the patient to verify what happened before taking further action.",
  },
  {
    id: 8,
    category: "Notifications",
    question: "Will notifications work when my browser is closed?",
    answer:
      "The current demo uses browser-side functionality and sample notifications. Reliable background reminders require backend scheduling and a notification delivery service.",
  },
  {
    id: 9,
    category: "Patients",
    question: "How do I add a family member?",
    answer:
      "Open Patients from the caregiver dashboard and choose Add patient. Enter the requested profile information and save it. In the demo, patient information is illustrative and stored locally.",
  },
  {
    id: 10,
    category: "Patients",
    question: "Can I manage multiple patients?",
    answer:
      "Yes. The caregiver interface is designed to help you manage multiple family members. Select a patient to review their medicines, schedule and adherence information.",
  },
  {
    id: 11,
    category: "Account",
    question: "Is my information stored securely?",
    answer:
      "This version is a frontend demonstration. It may use browser storage for sample data and does not provide production-grade account security. Secure authentication, access controls and protected database storage must be configured in the backend before real patient information is used.",
  },
  {
    id: 12,
    category: "Account",
    question: "Can I use Paati's Pillbox on my phone?",
    answer:
      "The interface is designed to adapt to mobile screens. Open the application in your mobile browser. For the best experience, use an updated browser and a stable internet connection.",
  },
  {
    id: 13,
    category: "Prescriptions",
    question: "Can I upload a prescription?",
    answer:
      "Open the Prescriptions section and use the upload option. Review the extracted or manually entered medicine details carefully. An uploaded prescription should be checked by a person before medicine information is added to a schedule.",
  },
  {
    id: 14,
    category: "Prescriptions",
    question: "Does the application automatically prescribe medicines?",
    answer:
      "No. Paati's Pillbox is a medication organisation and adherence support tool. It does not diagnose conditions, prescribe medicines or replace professional medical advice.",
  },
];

const CATEGORIES = [
  "All topics",
  "Medicines",
  "Schedule",
  "Notifications",
  "Patients",
  "Prescriptions",
  "Account",
];

const GUIDES = [
  {
    icon: Users,
    title: "Managing family members",
    description:
      "Learn how to add patients and switch between family member profiles.",
    href: "/dashboard/patients",
    color: "bg-blue-50 text-blue-700",
  },
  {
    icon: Pill,
    title: "Managing medicines",
    description:
      "Understand medicine details, dosage, frequency and schedules.",
    href: "/dashboard/medicines",
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    icon: Bell,
    title: "Understanding notifications",
    description:
      "Review upcoming reminders, missed-dose alerts and activity.",
    href: "/notifications",
    color: "bg-amber-50 text-amber-700",
  },
  {
    icon: CalendarCheck,
    title: "Tracking daily doses",
    description:
      "Learn how patients confirm doses and caregivers review progress.",
    href: "/patient",
    color: "bg-violet-50 text-violet-700",
  },
];

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All topics");
  const [expanded, setExpanded] = useState<number | null>(1);
  const [activeTab, setActiveTab] = useState<"faqs" | "guides">("faqs");
  const [showContact, setShowContact] = useState(false);

  const filteredFAQs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return FAQS.filter((faq) => {
      const matchesCategory =
        category === "All topics" || faq.category === category;

      const matchesSearch =
        !query ||
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  return (
    <main className="min-h-screen bg-[#f6f9f7] text-slate-800">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">

        {/* HEADER */}
        <header className="mb-7">
          <Link
            href="/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-700"
          >
            <ArrowLeft size={15} />
            Back to dashboard
          </Link>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <HelpCircle size={25} />
              </span>
              <div>
                <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Help & Support
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  We're here to make family care simpler.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowContact(true)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-800"
            >
              <MessageCircle size={17} />
              Contact support
            </button>
          </div>
        </header>

        {/* HERO */}
        <section className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 to-teal-700 p-6 text-white shadow-sm sm:p-9">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-bold">
              <Heart size={13} />
              Care beyond distance
            </span>

            <h2 className="mt-5 text-2xl font-black leading-tight sm:text-4xl">
              How can we help you today?
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-50 sm:text-base">
              Find answers, understand your medicine schedule and learn how
              Paati's Pillbox helps your family stay connected.
            </p>

            <div className="relative mt-6 max-w-xl">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActiveTab("faqs");
                }}
                placeholder="Search for help..."
                className="h-13 min-h-12 w-full rounded-xl border border-white/30 bg-white px-12 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-4 focus:ring-white/20"
              />
            </div>
          </div>

          <div className="pointer-events-none absolute -right-12 -top-16 hidden h-72 w-72 rounded-full border-[35px] border-white/10 sm:block" />
          <div className="pointer-events-none absolute -bottom-24 right-36 hidden h-64 w-64 rounded-full border-[25px] border-white/10 sm:block" />
        </section>

        {/* QUICK LINKS */}
        <section className="mb-8">
          <div className="mb-4">
            <h2 className="text-lg font-black text-slate-900">
              Quick help
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Jump directly to the section you need.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {GUIDES.map((guide) => {
              const Icon = guide.icon;

              return (
                <Link
                  key={guide.title}
                  href={guide.href}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md"
                >
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${guide.color}`}>
                    <Icon size={21} />
                  </span>

                  <h3 className="mt-4 text-sm font-black text-slate-900">
                    {guide.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    {guide.description}
                  </p>

                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    Open section
                    <ChevronRight size={14} className="transition group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="mb-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                Frequently asked questions
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Simple answers to common questions.
              </p>
            </div>

            <div className="flex rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab("faqs")}
                className={`rounded-lg px-4 py-2.5 text-xs font-bold ${
                  activeTab === "faqs"
                    ? "bg-white text-emerald-800 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                FAQs
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("guides")}
                className={`rounded-lg px-4 py-2.5 text-xs font-bold ${
                  activeTab === "guides"
                    ? "bg-white text-emerald-800 shadow-sm"
                    : "text-slate-500"
                }`}
              >
                Guides
              </button>
            </div>
          </div>

          {activeTab === "faqs" ? (
            <>
              {/* CATEGORY FILTER */}
              <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
                {CATEGORIES.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => setCategory(item)}
                    className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-bold transition ${
                      category === item
                        ? "bg-emerald-700 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-emerald-50"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              {/* QUESTIONS */}
              <div className="mt-5 space-y-3">
                {filteredFAQs.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                    <Search size={25} className="mx-auto text-slate-300" />
                    <p className="mt-3 font-bold text-slate-700">
                      No matching questions
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try another search or select a different topic.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setCategory("All topics");
                      }}
                      className="mt-4 text-xs font-bold text-emerald-700"
                    >
                      Clear search and filters
                    </button>
                  </div>
                ) : (
                  filteredFAQs.map((faq) => {
                    const isOpen = expanded === faq.id;

                    return (
                      <article
                        key={faq.id}
                        className={`overflow-hidden rounded-2xl border transition ${
                          isOpen
                            ? "border-emerald-200 bg-emerald-50/40"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpanded(isOpen ? null : faq.id)
                          }
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 p-4 text-left sm:p-5"
                        >
                          <span className="min-w-0">
                            <span className="mb-2 inline-block rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">
                              {faq.category}
                            </span>
                            <span className="block text-sm font-bold leading-relaxed text-slate-900 sm:text-base">
                              {faq.question}
                            </span>
                          </span>

                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                            isOpen
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-500"
                          }`}>
                            <ChevronDown
                              size={17}
                              className={`transition-transform ${
                                isOpen ? "rotate-180" : ""
                              }`}
                            />
                          </span>
                        </button>

                        {isOpen && (
                          <div className="border-t border-emerald-100 px-4 pb-5 pt-4 sm:px-5">
                            <p className="text-sm leading-7 text-slate-600">
                              {faq.answer}
                            </p>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>

              <p className="mt-4 text-xs text-slate-400">
                Showing {filteredFAQs.length} of {FAQS.length} questions.
              </p>
            </>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {GUIDES.map((guide) => {
                const Icon = guide.icon;

                return (
                  <Link
                    href={guide.href}
                    key={guide.title}
                    className="flex items-start gap-4 rounded-2xl border border-slate-200 p-5 hover:border-emerald-300 hover:bg-emerald-50/30"
                  >
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${guide.color}`}>
                      <Icon size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-black text-slate-900">
                        {guide.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-500">
                        {guide.description}
                      </p>
                    </div>
                    <ChevronRight size={17} className="shrink-0 text-slate-400" />
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* SAFETY GUIDANCE */}
        <section className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700">
              <AlertTriangle size={21} />
            </span>

            <div>
              <h2 className="text-sm font-black text-amber-950">
                Important medication safety information
              </h2>
              <p className="mt-2 text-xs leading-6 text-amber-900">
                Paati's Pillbox helps organise medicine schedules and record
                confirmations. It does not replace a doctor, pharmacist or
                emergency medical service. Never double a dose, stop a
                medicine or change dosage based only on an application alert.
                Follow the prescription and contact a healthcare professional
                when uncertain.
              </p>
              <p className="mt-2 text-xs font-bold text-amber-900">
                For a medical emergency, contact your local emergency service
                immediately.
              </p>
            </div>
          </div>
        </section>

        {/* SUPPORT CARDS */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <MessageCircle size={21} />
            </span>
            <h2 className="mt-4 text-base font-black text-slate-900">
              Still need help?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              If you cannot find your answer, use the support option to reach
              the project team.
            </p>
            <button
              type="button"
              onClick={() => setShowContact(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-800"
            >
              Contact support
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Accessibility size={21} />
            </span>
            <h2 className="mt-4 text-base font-black text-slate-900">
              Designed for everyone
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Paati's Pillbox aims to make medication tracking simple through
              clear labels, readable layouts and easy-to-understand actions.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-emerald-700">
              <CheckCircle2 size={15} />
              Simple family care experience
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="mt-9 flex flex-col gap-2 border-t border-slate-200 py-6 text-center text-xs text-slate-400 sm:flex-row sm:justify-between sm:text-left">
          <p>Paati's Pillbox · Care beyond distance.</p>
          <Link href="/dashboard" className="font-bold hover:text-emerald-700">
            Return to dashboard
          </Link>
        </footer>
      </div>

      {/* CONTACT MODAL */}
      {showContact && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowContact(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-modal-title"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <Headphones size={22} />
              </span>
              <button
                type="button"
                onClick={() => setShowContact(false)}
                aria-label="Close contact support"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <h2
              id="support-modal-title"
              className="mt-5 text-xl font-black text-slate-900"
            >
              Contact support
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Paati's Pillbox is currently running as a demonstration.
              Contact options will be configured when the project support
              details are available.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                <Mail size={18} className="text-emerald-700" />
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Email support
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Support email not configured yet.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                <Phone size={18} className="text-emerald-700" />
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Phone support
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Support number not configured yet.
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowContact(false)}
              className="mt-6 w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
