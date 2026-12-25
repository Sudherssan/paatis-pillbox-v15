
"use client";

import { backendApi } from "@/lib/backend-api";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  HeartHandshake,
  Lock,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  Pill,
  Stethoscope,
  AlertCircle,
  LoaderCircle,
  Languages,
  Info,
  KeyRound,
  Clock3,
  Accessibility,
  Volume2,
} from "lucide-react";

/* ============================================================
   TYPES
============================================================ */

type UserRole = "caregiver" | "patient";

type DemoAccount = {
  email: string;
  password: string;
  name: string;
  role: UserRole;
};

type LoginErrors = {
  email?: string;
  password?: string;
  general?: string;
};

type LoginForm = {
  email: string;
  password: string;
};

type LoginStatus =
  | "idle"
  | "validating"
  | "loading"
  | "success"
  | "error";

/* ============================================================
   DEMO ACCOUNTS

   These are temporary local demo credentials.

   IMPORTANT:
   This is NOT production authentication.
   Replace this logic with Supabase Auth during integration.
============================================================ */

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    email: "meena@paatispillbox.demo",
    password: "Meena@123",
    name: "Meena",
    role: "caregiver",
  },
  {
    email: "paati@paatispillbox.demo",
    password: "Paati@123",
    name: "Paati",
    role: "patient",
  },
];

/* ============================================================
   ROLE CONFIGURATION
============================================================ */

const ROLE_CONFIG = {
  caregiver: {
    title: "Caregiver",
    subtitle: "Manage your loved one's health from anywhere.",
    description:
      "Stay connected to your family, organize medicines, and follow every dose.",
    buttonText: "Continue as Caregiver",
    welcome: "Welcome back, Meena!",
    icon: HeartHandshake,
    accent: "emerald",
    dashboard: "/dashboard",
    benefits: [
      "Manage multiple patient profiles",
      "Track medicine schedules",
      "Receive missed-dose alerts",
      "View weekly adherence reports",
    ],
  },

  patient: {
    title: "Patient",
    subtitle: "Your medicines, made simple.",
    description:
      "See what to take, when to take it, and confirm every dose with one tap.",
    buttonText: "Continue as Patient",
    welcome: "Hello, Paati!",
    icon: Heart,
    accent: "teal",
    dashboard: "/patient",
    benefits: [
      "Simple daily medicine schedule",
      "Large, easy-to-read controls",
      "Tamil and English support",
      "Voice reminders and instructions",
    ],
  },
};

/* ============================================================
   SMALL REUSABLE COMPONENTS
============================================================ */

function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Paati's Pillbox home"
      className="group inline-flex items-center gap-3"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-lg shadow-emerald-900/15 transition-transform group-hover:-rotate-6">
        <Pill size={23} strokeWidth={2.2} />
      </span>

      {!compact && (
        <span className="flex flex-col">
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            Paati&apos;s <span className="text-emerald-700">Pillbox</span>
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.19em] text-slate-400">
            Care beyond distance
          </span>
        </span>
      )}
    </Link>
  );
}

function StatusDot() {
  return (
    <span className="relative flex h-2.5 w-2.5">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
    </span>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600">
      <AlertCircle size={13} />
      {message}
    </p>
  );
}

function FieldLabel({
  children,
  htmlFor,
  optional,
}: {
  children: React.ReactNode;
  htmlFor: string;
  optional?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-700"
    >
      <span>{children}</span>
      {optional && (
        <span className="text-xs font-normal text-slate-400">
          {optional}
        </span>
      )}
    </label>
  );
}

/* ============================================================
   ROLE SELECTOR
============================================================ */

function RoleSelector({
  role,
  onChange,
}: {
  role: UserRole;
  onChange: (role: UserRole) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-100 p-1.5">
      <button
        type="button"
        onClick={() => onChange("caregiver")}
        aria-pressed={role === "caregiver"}
        className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition-all duration-200 ${
          role === "caregiver"
            ? "bg-white text-emerald-800 shadow-sm ring-1 ring-slate-200/70"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        <Users size={17} />
        Caregiver
      </button>

      <button
        type="button"
        onClick={() => onChange("patient")}
        aria-pressed={role === "patient"}
        className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition-all duration-200 ${
          role === "patient"
            ? "bg-white text-emerald-800 shadow-sm ring-1 ring-slate-200/70"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        <Heart size={17} />
        Patient
      </button>
    </div>
  );
}

/* ============================================================
   DEMO CREDENTIAL CARD
============================================================ */

function DemoCredentials({
  role,
  onFill,
}: {
  role: UserRole;
  onFill: () => void;
}) {
  const account = DEMO_ACCOUNTS.find((item) => item.role === role)!;

  return (
    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
            <KeyRound size={16} />
          </span>

          <div>
            <p className="text-sm font-bold text-emerald-950">
              Hackathon demo account
            </p>
            <p className="text-[11px] text-emerald-700">
              Temporary local authentication
            </p>
          </div>
        </div>

        <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-200">
          Demo
        </span>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-emerald-800/70">Email</span>
          <span className="break-all font-semibold text-emerald-950">
            {account.email}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="text-emerald-800/70">Password</span>
          <span className="font-semibold text-emerald-950">
            {account.password}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onFill}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-xs font-bold text-emerald-800 transition hover:border-emerald-400 hover:bg-emerald-100/50"
      >
        <KeyRound size={14} />
        Fill demo credentials
      </button>
    </div>
  );
}


/* ============================================================
   ACCESSIBILITY + QUICK HELP
============================================================ */

function AccessControl({
  largeText,
  onToggleText,
  onReadAloud,
  language,
  onToggleLanguage,
}: {
  largeText: boolean;
  onToggleText: () => void;
  onReadAloud: () => void;
  language: "en" | "ta";
  onToggleLanguage: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white/80 p-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleText}
          aria-pressed={largeText}
          className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-xs font-bold transition ${
            largeText
              ? "bg-emerald-100 text-emerald-900"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Accessibility size={16} />
          {largeText ? "Standard text" : "Larger text"}
        </button>
        <button
          type="button"
          onClick={onReadAloud}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
        >
          <Volume2 size={16} />
          Read aloud
        </button>
      </div>
      <button
        type="button"
        onClick={onToggleLanguage}
        aria-label="Switch the login greeting language"
        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
      >
        <Languages size={16} />
        {language === "en" ? "தமிழ்" : "English"}
      </button>
    </div>
  );
}

function LoginHelpCard({ role }: { role: UserRole }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-4">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-sky-700 shadow-sm">
            <Stethoscope size={17} />
          </span>
          <span>
            <span className="block text-sm font-bold text-slate-800">
              Need help signing in?
            </span>
            <span className="mt-0.5 block text-[11px] text-slate-500">
              Quick guidance for {role === "caregiver" ? "caregivers" : "patients"}
            </span>
          </span>
        </span>
        <span className="text-xs font-bold text-sky-800">
          {expanded ? "Close" : "Help"}
        </span>
      </button>
      {expanded && (
        <div className="mt-4 space-y-2 border-t border-sky-100 pt-3 text-xs leading-5 text-slate-600">
          <p>1. Choose the correct account type above.</p>
          <p>2. Enter the email and password provided by your project team.</p>
          <p>
            3. For this local demo, use the demo account card if you do not have
            separate credentials.
          </p>
          <p className="rounded-xl bg-white/80 p-3 text-slate-500">
            {role === "caregiver"
              ? "Caregiver access opens the family dashboard where patient profiles and medicine schedules can be managed."
              : "Patient access opens the simplified medicine schedule with larger controls for daily use."}
          </p>
        </div>
      )}
    </div>
  );
}

function LoginFeatureStrip() {
  const items = [
    { icon: HeartHandshake, title: "Family connected", detail: "Care across distance" },
    { icon: Clock3, title: "Timely routines", detail: "A clearer daily schedule" },
    { icon: ShieldCheck, title: "Care with clarity", detail: "Review before action" },
    { icon: Activity, title: "Progress insights", detail: "Understand weekly habits" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {items.map(({ icon: Icon, title, detail }) => (
        <div
          key={title}
          className="rounded-2xl border border-slate-100 bg-white/80 p-3 shadow-sm"
        >
          <Icon size={17} className="text-emerald-700" />
          <p className="mt-2 text-[11px] font-extrabold text-slate-800">{title}</p>
          <p className="mt-0.5 text-[10px] leading-4 text-slate-400">{detail}</p>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   LOGIN PAGE
============================================================ */

export default function LoginPage() {
  const router = useRouter();

  const [role, setRole] = useState<UserRole>("caregiver");

  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<LoginErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [status, setStatus] = useState<LoginStatus>("idle");
  const [showDemo, setShowDemo] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const [language, setLanguage] = useState<"en" | "ta">("en");
  const [largeText, setLargeText] = useState(false);
  const [copiedDemo, setCopiedDemo] = useState(false);
  const [showSecurityDetails, setShowSecurityDetails] = useState(false);

  const config = ROLE_CONFIG[role];
  const RoleIcon = config.icon;

  /* ----------------------------------------------------------
     READ ROLE FROM LANDING PAGE URL

     /login?role=caregiver
     /login?role=patient
  ---------------------------------------------------------- */

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedRole = params.get("role");

    if (
      requestedRole === "caregiver" ||
      requestedRole === "patient"
    ) {
      setRole(requestedRole);
    }
  }, []);

  /* ----------------------------------------------------------
     RESET FORM ERRORS WHEN ROLE CHANGES
  ---------------------------------------------------------- */

  const handleRoleChange = useCallback((newRole: UserRole) => {
    setRole(newRole);
    setErrors({});
    setStatus("idle");
    setAnnouncement("");
  }, []);

  /* ----------------------------------------------------------
     UPDATE INPUTS
  ---------------------------------------------------------- */

  const updateField = useCallback(
    (field: keyof LoginForm, value: string) => {
      setForm((previous) => ({
        ...previous,
        [field]: value,
      }));

      setErrors((previous) => ({
        ...previous,
        [field]: undefined,
        general: undefined,
      }));

      if (status === "error") {
        setStatus("idle");
      }
    },
    [status]
  );

  /* ----------------------------------------------------------
     FILL DEMO CREDENTIALS
  ---------------------------------------------------------- */

  const fillDemoCredentials = useCallback(() => {
    const account = DEMO_ACCOUNTS.find(
      (item) => item.role === role
    );

    if (!account) return;

    setForm({
      email: account.email,
      password: account.password,
    });

    setErrors({});
    setStatus("idle");
    setAnnouncement("Demo credentials filled.");
  }, [role]);

  /* ----------------------------------------------------------
     VALIDATE EMAIL
  ---------------------------------------------------------- */

  const isValidEmail = useCallback((email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }, []);

  /* ----------------------------------------------------------
     FORM VALIDATION
  ---------------------------------------------------------- */

  const validateForm = useCallback((): LoginErrors => {
    const nextErrors: LoginErrors = {};

    const email = form.email.trim();

    if (!email) {
      nextErrors.email = "Please enter your email address.";
    } else if (!isValidEmail(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!form.password) {
      nextErrors.password = "Please enter your password.";
    } else if (form.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    return nextErrors;
  }, [form, isValidEmail]);

  /* ----------------------------------------------------------
     LOGIN

     Authentication can use the configured backend or local demo mode.
     Backend mode is enabled with NEXT_PUBLIC_AUTH_MODE=backend.
  ---------------------------------------------------------- */

  const handleLogin = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (status === "loading") return;

      setStatus("validating");
      setErrors({});

      const validationErrors = validateForm();

      if (
        validationErrors.email ||
        validationErrors.password
      ) {
        setErrors(validationErrors);
        setStatus("error");
        return;
      }

      setStatus("loading");
      const backendMode = process.env.NEXT_PUBLIC_AUTH_MODE === "backend";
      setAnnouncement(backendMode ? "Connecting securely to your account." : "Checking your demo account.");

      try {
        if (backendMode) {
          const result = await backendApi.login(form.email.trim(), form.password);
          if (result.profile.role !== role) {
            await backendApi.logout();
            throw new Error(`This account is registered as a ${result.profile.role}. Please select the correct login role.`);
          }
          const session = {
            id: result.profile.id,
            email: form.email.trim().toLowerCase(),
            name: result.profile.full_name,
            role: result.profile.role,
            isDemo: false,
            rememberMe,
            loginAt: new Date().toISOString(),
          };
          localStorage.setItem("paati-demo-session", JSON.stringify(session));
          window.dispatchEvent(new CustomEvent("paati-auth-changed", { detail: { session } }));
          setStatus("success");
          setAnnouncement(`Welcome ${result.profile.full_name}. Redirecting.`);
          await new Promise((resolve) => setTimeout(resolve, 250));
          router.push(config.dashboard);
          return;
        }

        const normalizedEmail = form.email.trim().toLowerCase();
        const account = DEMO_ACCOUNTS.find((item) =>
          item.email.toLowerCase() === normalizedEmail &&
          item.password === form.password && item.role === role
        );
        if (!account) throw new Error("The email, password, or selected account type is incorrect. Try the demo credentials below.");

        const demoSession = {
          id: `demo-${account.role}`, email: account.email, name: account.name,
          role: account.role, isDemo: true, rememberMe, loginAt: new Date().toISOString(),
        };
        localStorage.setItem("paati-demo-session", JSON.stringify(demoSession));
        window.dispatchEvent(new CustomEvent("paati-auth-changed", { detail: { session: demoSession } }));
        setStatus("success");
        setAnnouncement(`Welcome ${account.name}. Redirecting.`);
        await new Promise((resolve) => setTimeout(resolve, 350));
        router.push(config.dashboard);
      } catch (error) {
        setErrors({ general: error instanceof Error ? error.message : "Login failed. Please try again." });
        setStatus("error");
        setAnnouncement("Login unsuccessful.");
      }
    },
    [
      config.dashboard,
      form,
      rememberMe,
      role,
      router,
      status,
      validateForm,
    ]
  );

  /* ----------------------------------------------------------
     KEYBOARD SHORTCUT
  ---------------------------------------------------------- */

  const handleFormKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLFormElement>) => {
      if (event.key === "Escape") {
        setShowPassword(false);
      }
    },
    []
  );

  /* ----------------------------------------------------------
     ACCESSIBILITY, LANGUAGE AND DEMO UTILITIES
  ---------------------------------------------------------- */

  const toggleLanguage = useCallback(() => {
    setLanguage((current) => (current === "en" ? "ta" : "en"));
  }, []);

  const readLoginGuidance = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setAnnouncement("Read aloud is not supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const message =
      language === "ta"
        ? role === "caregiver"
          ? "வணக்கம். குடும்ப பராமரிப்பாளர் உள்நுழைவு. உங்கள் மின்னஞ்சல் மற்றும் கடவுச்சொல்லை உள்ளிடவும்."
          : "வணக்கம். நோயாளர் உள்நுழைவு. உங்கள் மருந்து அட்டவணையை எளிதாகப் பார்க்க உள்நுழையவும்."
        : role === "caregiver"
          ? "Welcome to caregiver sign in. Enter your email address and password to open the family care dashboard."
          : "Welcome to patient sign in. Sign in to view your medicine schedule and confirm your doses.";

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = language === "ta" ? "ta-IN" : "en-IN";
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
    setAnnouncement("Reading login guidance aloud.");
  }, [language, role]);

  const copyDemoCredentials = useCallback(async () => {
    const account = DEMO_ACCOUNTS.find((item) => item.role === role);
    if (!account) return;

    const text = `Email: ${account.email}\\nPassword: ${account.password}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDemo(true);
      setAnnouncement("Demo credentials copied.");
      window.setTimeout(() => setCopiedDemo(false), 2200);
    } catch {
      setAnnouncement("Clipboard access is unavailable. Please copy the credentials manually.");
    }
  }, [role]);

  /* ----------------------------------------------------------
     ROLE BENEFITS
  ---------------------------------------------------------- */

  const benefits = useMemo(() => config.benefits, [config]);

  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <main className={`relative min-h-screen overflow-hidden bg-[#f7faf8] text-slate-900 ${largeText ? "text-[1.04rem]" : ""}`}>
      {/* Background decoration */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-100/50 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-32 h-[550px] w-[550px] rounded-full bg-teal-100/50 blur-3xl"
      />

      {/* Top navigation */}

      <header className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
        <BrandLogo />

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-2.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-emerald-300 hover:text-emerald-800"
        >
          <ArrowLeft size={14} />
          Back to home
        </Link>
      </header>

      {/* Compact mobile welcome banner */}
      <div className="relative z-10 mx-auto max-w-[1250px] px-5 sm:px-8 lg:hidden">
        <div className="overflow-hidden rounded-[26px] bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 p-5 text-white shadow-xl shadow-emerald-900/10 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-50">
              <StatusDot />
              A little care goes a long way
            </span>
            <span className="rounded-full border border-white/20 px-2.5 py-1 text-[10px] font-semibold text-white/80">
              {role === "caregiver" ? "Family care" : "My medicines"}
            </span>
          </div>
          <h1 className="mt-5 max-w-md text-[clamp(1.8rem,7vw,2.55rem)] font-black leading-[1.08] tracking-tight">
            {language === "ta" ? "தொலைவைத் தாண்டிய அக்கறை." : "Care beyond distance."}
            <span className="mt-1 block text-emerald-100">
              {language === "ta" ? "ஒவ்வொரு மருந்திலும்." : "One dose at a time."}
            </span>
          </h1>
          <p className="mt-3 max-w-sm text-xs leading-6 text-emerald-50/85 sm:text-sm">
            {language === "ta"
              ? "குடும்பத்தை இணைத்து, தினசரி மருந்து வழக்கத்தை எளிதாக்குங்கள்."
              : "A simpler way to stay connected to the people who matter."}
          </p>
        </div>
      </div>

      {/* Main layout */}

      <section className="relative z-10 mx-auto grid w-full max-w-[1250px] grid-cols-1 gap-7 px-4 pb-10 pt-5 sm:gap-10 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:px-12 lg:pb-20 lg:pt-12">
        {/* LEFT SIDE: BRAND STORY */}

        <div className="flex flex-col justify-center">
          <div className="mb-8 hidden lg:block">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800">
              <StatusDot />
              A little care goes a long way
            </div>

            <h1 className="max-w-xl text-5xl font-extrabold leading-[1.12] tracking-[-0.045em] text-slate-950 xl:text-6xl">
              Care beyond
              <span className="block text-emerald-700">
                distance.
              </span>
              <span className="block">One dose at a time.</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-slate-500">
              Because caring for someone should never depend on
              how far away you are. Keep your family connected,
              one medicine and one moment at a time.
            </p>
          </div>

          {/* Role information card */}

          <div className="rounded-[30px] border border-white bg-white/80 p-6 shadow-[0_18px_70px_-35px_rgba(15,90,65,0.25)] backdrop-blur-xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
                  <RoleIcon size={23} />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.17em] text-emerald-700">
                    Your experience
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                    {config.title} access
                  </h2>
                </div>
              </div>

              <Sparkles
                size={19}
                className="text-emerald-500"
              />
            </div>

            <p className="mt-5 text-sm leading-7 text-slate-500">
              {config.description}
            </p>

            <div className="mt-6 space-y-3">
              {benefits.map((benefit) => (
                <div
                  key={benefit}
                  className="flex items-center gap-3"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                    <Check size={13} strokeWidth={3} />
                  </span>

                  <span className="text-sm font-medium text-slate-700">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Trust indicators */}

          <div className="mt-7 hidden grid-cols-3 gap-3 lg:grid">
            <div className="rounded-2xl border border-slate-100 bg-white/70 p-4">
              <ShieldCheck
                size={19}
                className="text-emerald-700"
              />
              <p className="mt-3 text-xs font-bold text-slate-800">
                Family focused
              </p>
              <p className="mt-1 text-[10px] text-slate-400">
                Care that connects
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white/70 p-4">
              <Accessibility
                size={19}
                className="text-emerald-700"
              />
              <p className="mt-3 text-xs font-bold text-slate-800">
                Easy to use
              </p>
              <p className="mt-1 text-[10px] text-slate-400">
                Designed for elders
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white/70 p-4">
              <Clock3
                size={19}
                className="text-emerald-700"
              />
              <p className="mt-3 text-xs font-bold text-slate-800">
                Timely care
              </p>
              <p className="mt-1 text-[10px] text-slate-400">
                Every dose matters
              </p>
            </div>
          </div>

          <div className="mt-6 lg:hidden">
            <LoginFeatureStrip />
          </div>
        </div>

        {/* RIGHT SIDE: LOGIN FORM */}

        <div className="flex items-center justify-center">
          <div className="w-full max-w-[510px] rounded-[26px] border border-white bg-white p-5 shadow-[0_25px_90px_-35px_rgba(15,90,65,0.22)] sm:rounded-[32px] sm:p-9 lg:p-10">
            {/* Form heading */}

            <div className="mb-5"> 
              <AccessControl
                largeText={largeText}
                onToggleText={() => setLargeText((value) => !value)}
                onReadAloud={readLoginGuidance}
                language={language}
                onToggleLanguage={toggleLanguage}
              />
            </div>

            <div className="mb-7">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  SECURE DEMO ACCESS
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Version 1.0
                </span>
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-slate-950">
                {language === "ta" ? "மீண்டும் வரவேற்கிறோம்" : "Welcome back"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {language === "ta"
                  ? "உங்கள் பராமரிப்பு பயணத்தைத் தொடர உள்நுழையவும்."
                  : "Sign in to continue your care journey."}
              </p>
            </div>

            <div className="mb-6">
              <LoginFeatureStrip />
            </div>

            {/* Role selector */}

            <div className="mb-7">
              <FieldLabel htmlFor="role-caregiver">
                I am signing in as
              </FieldLabel>

              <RoleSelector
                role={role}
                onChange={handleRoleChange}
              />
            </div>

            {/* Login form */}

            <form
              onSubmit={handleLogin}
              onKeyDown={handleFormKeyDown}
              noValidate
              className="space-y-5"
            >
              {/* Email */}

              <div>
                <FieldLabel htmlFor="email">
                  Email address
                </FieldLabel>

                <div
                  className={`relative flex items-center rounded-xl border bg-white transition ${
                    errors.email
                      ? "border-red-300 ring-4 ring-red-50"
                      : "border-slate-200 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-50"
                  }`}
                >
                  <Mail
                    size={18}
                    className="ml-4 shrink-0 text-slate-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(event) =>
                      updateField("email", event.target.value)
                    }
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "email-error" : undefined
                    }
                    className="h-14 w-full min-w-0 rounded-xl bg-transparent px-3 text-base font-medium text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 sm:text-sm"
                  />
                </div>

                {errors.email && (
                  <div id="email-error">
                    <FieldError message={errors.email} />
                  </div>
                )}
              </div>

              {/* Password */}

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <FieldLabel htmlFor="password">
                    Password
                  </FieldLabel>

                  <span className="text-[11px] font-medium text-slate-400">
                    Demo authentication
                  </span>
                </div>

                <div
                  className={`relative flex items-center rounded-xl border bg-white transition ${
                    errors.password
                      ? "border-red-300 ring-4 ring-red-50"
                      : "border-slate-200 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-50"
                  }`}
                >
                  <Lock
                    size={18}
                    className="ml-4 shrink-0 text-slate-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={(event) =>
                      updateField("password", event.target.value)
                    }
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                    className="h-14 w-full min-w-0 bg-transparent px-3 text-base font-medium text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 sm:text-sm"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>

                {errors.password && (
                  <div id="password-error">
                    <FieldError message={errors.password} />
                  </div>
                )}
              </div>

              {/* Remember me */}

              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) =>
                      setRememberMe(event.target.checked)
                    }
                    className="h-4 w-4 rounded border-slate-300 accent-emerald-700"
                  />

                  <span className="text-xs font-medium text-slate-600">
                    Remember this demo session
                  </span>
                </label>

                <span className="text-[11px] font-medium text-slate-400">
                  Demo only
                </span>
              </div>

              {/* General error */}

              {errors.general && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-3.5"
                >
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <p className="text-xs leading-5 text-red-700">
                    {errors.general}
                  </p>
                </div>
              )}

              {/* Success message */}

              {status === "success" && (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800"
                >
                  <CheckCircle2 size={17} />
                  Login successful. Redirecting...
                </div>
              )}

              {/* Submit */}

              <button
                type="submit"
                disabled={status === "loading" || status === "success"}
                className="group flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-emerald-900 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {status === "loading" ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Signing you in...
                  </>
                ) : status === "success" ? (
                  <>
                    <CheckCircle2 size={18} />
                    Signed in
                  </>
                ) : (
                  <>
                    {config.buttonText}
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-100" />
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                or use a demo account
              </span>
              <div className="h-px flex-1 bg-slate-100" />
            </div>

            {/* Demo credentials */}

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setShowDemo((value) => !value)}
                aria-expanded={showDemo}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:border-emerald-200 hover:bg-emerald-50/40"
              >
                <span className="flex items-center gap-2 text-sm font-bold text-slate-700">
                  <KeyRound
                    size={16}
                    className="text-emerald-700"
                  />
                  View demo credentials
                </span>

                <span className="text-xs font-semibold text-emerald-700">
                  {showDemo ? "Hide" : "Show"}
                </span>
              </button>

              {showDemo && (
                <>
                  <DemoCredentials
                    role={role}
                    onFill={fillDemoCredentials}
                  />
                  <button
                    type="button"
                    onClick={copyDemoCredentials}
                    className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-bold text-emerald-800 transition hover:bg-emerald-50"
                  >
                    <CheckCircle2 size={14} />
                    {copiedDemo ? "Copied to clipboard" : "Copy selected account details"}
                  </button>
                </>
              )}
            </div>

            <div className="mt-5">
              <LoginHelpCard role={role} />
            </div>

            {/* Register */}

            <div className="mt-7 border-t border-slate-100 pt-6 text-center">
              <p className="text-xs text-slate-500">
                New to Paati&apos;s Pillbox?
              </p>

              <Link
                href="/register"
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800 transition hover:text-emerald-950"
              >
                Create an account
                <ArrowRight size={15} />
              </Link>
            </div>

            {/* Security note */}

            <div className="mt-6 rounded-2xl border border-amber-100 bg-amber-50/70 p-3.5">
              <button
                type="button"
                onClick={() => setShowSecurityDetails((value) => !value)}
                aria-expanded={showSecurityDetails}
                className="flex w-full items-center justify-between gap-3 text-left"
              >
                <span className="flex items-center gap-2 text-xs font-bold text-amber-900">
                  <Info size={15} />
                  Demo security information
                </span>
                <span className="text-[10px] font-bold text-amber-800">
                  {showSecurityDetails ? "Hide details" : "Read details"}
                </span>
              </button>
              <p className="mt-2 text-[10px] leading-5 text-amber-900/75">
                This version uses temporary local demo authentication. Do not
                enter real medical or personal information.
              </p>
              {showSecurityDetails && (
                <div className="mt-3 space-y-2 border-t border-amber-200/70 pt-3 text-[10px] leading-5 text-amber-900/80">
                  <p>• Demo credentials are checked in the browser and are not secure.</p>
                  <p>• The demo session is stored locally on this device.</p>
                  <p>• Production sign-in, role permissions and patient data access must be connected to Supabase Auth and server-side policies.</p>
                  <p>• Never place a Supabase service-role key in frontend code.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}

      <footer className="relative z-10 border-t border-slate-200/70 bg-white/70 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-[1250px] flex-col items-center justify-between gap-3 px-5 py-5 text-center sm:flex-row sm:px-8 lg:px-12">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Heart
              size={13}
              className="fill-emerald-600 text-emerald-600"
            />
            Made with care, for the people who matter.
          </div>

          <div className="flex items-center gap-4 text-[11px] font-medium text-slate-400">
            <span>Paati&apos;s Pillbox</span>
            <span>•</span>
            <span>Hackathon Demo</span>
            <span>•</span>
            <span>2026</span>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @media (max-width: 420px) {
          .login-mobile-safe {
            padding-left: max(1rem, env(safe-area-inset-left));
            padding-right: max(1rem, env(safe-area-inset-right));
          }
        }
        @media (prefers-reduced-motion: reduce) {
          main *, main *::before, main *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Screen reader announcement */}

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </main>
  );
}
