"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Eye,
  EyeOff,
  Heart,
  HeartHandshake,
  Info,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  Stethoscope,
  User,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

type AccountRole = "caregiver" | "patient";
type Relationship =
  | "Granddaughter"
  | "Grandson"
  | "Daughter"
  | "Son"
  | "Spouse"
  | "Sibling"
  | "Other";

type DemoAccount = {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
  createdAt: string;
  isDemo: true;
  relationship?: Relationship;
  patientName?: string;
  inviteCode?: string;
};

type FormErrors = Record<string, string>;

const STORAGE_KEYS = {
  accounts: "paati-demo-accounts",
  session: "paati-demo-session",
  registrations: "paati-registration-records",
};

const RELATIONSHIPS: Relationship[] = [
  "Granddaughter",
  "Grandson",
  "Daughter",
  "Son",
  "Spouse",
  "Sibling",
  "Other",
];

const DEMO_INVITE_CODES = ["PAATI2026", "MEENA2026", "FAMILY123"];

const inputBase =
  "mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

function FieldLabel({
  children,
  htmlFor,
  optional,
}: {
  children: React.ReactNode;
  htmlFor: string;
  optional?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="flex items-center justify-between text-sm font-semibold text-slate-700"
    >
      <span>{children}</span>
      {optional ? (
        <span className="text-xs font-normal text-slate-400">Optional</span>
      ) : null}
    </label>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  visible,
  onToggle,
  error,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  error?: string;
  hint?: string;
}) {
  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <LockKeyhole
          size={17}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={id === "password" ? "new-password" : "new-password"}
          className={`${inputBase} pl-11 pr-12`}
          placeholder="At least 8 characters"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-rose-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function PasswordStrength({ password }: { password: string }) {
  const score = useMemo(() => {
    let value = 0;
    if (password.length >= 8) value += 1;
    if (/[A-Z]/.test(password)) value += 1;
    if (/[0-9]/.test(password)) value += 1;
    if (/[^A-Za-z0-9]/.test(password)) value += 1;
    return value;
  }, [password]);

  if (!password) return null;

  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
  const width = `${(score / 4) * 100}%`;

  return (
    <div className="mt-2">
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${
            score <= 1
              ? "bg-rose-500"
              : score === 2
                ? "bg-amber-500"
                : score === 3
                  ? "bg-lime-500"
                  : "bg-emerald-500"
          }`}
          style={{ width }}
        />
      </div>
      <p className="mt-1 text-right text-[11px] text-slate-400">
        Password strength: {labels[score]}
      </p>
    </div>
  );
}

function PasswordRules({ password }: { password: string }) {
  const rules = [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "One uppercase letter", valid: /[A-Z]/.test(password) },
    { label: "One number", valid: /[0-9]/.test(password) },
    { label: "One special character", valid: /[^A-Za-z0-9]/.test(password) },
  ];

  return (
    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      {rules.map((rule) => (
        <div
          key={rule.label}
          className={`flex items-center gap-2 text-xs ${
            rule.valid ? "text-emerald-700" : "text-slate-400"
          }`}
        >
          {rule.valid ? <CheckCircle2 size={14} /> : <span className="h-3.5 w-3.5 rounded-full border border-slate-300" />}
          {rule.label}
        </div>
      ))}
    </div>
  );
}

function Notice({
  type = "info",
  children,
}: {
  type?: "info" | "success" | "warning";
  children: React.ReactNode;
}) {
  const styles = {
    info: "border-sky-100 bg-sky-50 text-sky-800",
    success: "border-emerald-100 bg-emerald-50 text-emerald-800",
    warning: "border-amber-100 bg-amber-50 text-amber-900",
  };

  return (
    <div className={`flex gap-3 rounded-2xl border p-3.5 text-xs leading-5 ${styles[type]}`}>
      <Info size={16} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

function ProgressSteps({ step }: { step: number }) {
  const steps = ["Your details", "Account security", "Finish"];
  return (
    <div className="mb-7">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
          Create your account
        </span>
        <span className="text-xs text-slate-400">Step {step} of 3</span>
      </div>
      <div className="flex items-center gap-2">
        {steps.map((name, index) => {
          const active = index + 1 <= step;
          return (
            <div key={name} className="flex flex-1 items-center gap-2">
              <div
                className={`h-1.5 flex-1 rounded-full ${
                  active ? "bg-emerald-500" : "bg-slate-100"
                }`}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between gap-2">
        {steps.map((name, index) => (
          <span
            key={name}
            className={`text-[10px] sm:text-xs ${
              index + 1 === step
                ? "font-semibold text-emerald-700"
                : "text-slate-400"
            }`}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState<AccountRole>("caregiver");
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [relationship, setRelationship] = useState<Relationship>("Grandson");
  const [patientName, setPatientName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeDemo, setAgreeDemo] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning" | "info">("info");
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const params = new URLSearchParams(window.location.search);
      const requestedRole = params.get("role");
      if (requestedRole === "patient" || requestedRole === "caregiver") {
        setRole(requestedRole);
      }
    } catch {
      // The registration page remains usable if query-string access is unavailable.
    }
  }, []);

  const validateStepOne = () => {
    const next: FormErrors = {};
    if (name.trim().length < 2) next.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (phone.trim() && !/^[0-9+\-\s()]{8,18}$/.test(phone.trim())) {
      next.phone = "Enter a valid phone number.";
    }
    if (role === "caregiver" && !city.trim()) {
      next.city = "Please enter your city.";
    }
    if (role === "patient" && !patientName.trim()) {
      next.patientName = "Please enter the name of the patient account.";
    }
    if (role === "patient" && !inviteCode.trim()) {
      next.inviteCode = "Enter the family invitation code.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateStepTwo = () => {
    const next: FormErrors = {};
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (!/[A-Z]/.test(password)) next.password = "Add at least one uppercase letter.";
    if (!/[0-9]/.test(password)) next.password = "Add at least one number.";
    if (!/[^A-Za-z0-9]/.test(password)) next.password = "Add at least one special character.";
    if (password !== confirmPassword) {
      next.confirmPassword = "The passwords do not match.";
    }
    if (!agreeTerms) next.terms = "Please confirm that you understand the demo terms.";
    if (!agreeDemo) next.demo = "Please acknowledge the demo account notice.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const nextStep = () => {
    setNotice("");
    if (step === 1 && validateStepOne()) {
      setStep(2);
      setErrors({});
    } else if (step === 2 && validateStepTwo()) {
      setStep(3);
      setErrors({});
    }
  };

  const previousStep = () => {
    setNotice("");
    setErrors({});
    setStep((current) => Math.max(1, current - 1));
  };

  const handleRegister = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    if (!validateStepTwo()) {
      setStep(2);
      return;
    }

    if (role === "patient") {
      const normalizedCode = inviteCode.trim().toUpperCase();
      if (!DEMO_INVITE_CODES.includes(normalizedCode)) {
        setNoticeType("warning");
        setNotice(
          "That invitation code is not recognised in this local demo. Try PAATI2026, MEENA2026 or FAMILY123. Real invitation codes will be issued by the backend later.",
        );
        setStep(1);
        return;
      }
    }

    setSubmitting(true);
    setNotice("");

    const account: DemoAccount = {
      id: `demo-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      createdAt: new Date().toISOString(),
      isDemo: true,
      relationship: role === "caregiver" ? relationship : undefined,
      patientName: role === "patient" ? patientName.trim() : undefined,
      inviteCode: role === "patient" ? inviteCode.trim().toUpperCase() : undefined,
    };

    try {
      const existingAccounts = JSON.parse(
        window.localStorage.getItem(STORAGE_KEYS.accounts) || "[]",
      ) as DemoAccount[];

      const duplicate = existingAccounts.some(
        (item) => item.email.toLowerCase() === account.email,
      );

      if (duplicate) {
        setErrors({ email: "An account with this email already exists on this browser. Please sign in instead." });
        setStep(1);
        setSubmitting(false);
        return;
      }

      const nextAccounts = [...existingAccounts, account];
      window.localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(nextAccounts));
      window.localStorage.setItem(STORAGE_KEYS.registrations, JSON.stringify(nextAccounts));
      window.localStorage.setItem(
        STORAGE_KEYS.session,
        JSON.stringify({
          id: account.id,
          email: account.email,
          name: account.name,
          role: account.role,
          isDemo: true,
          rememberMe: true,
          loginAt: new Date().toISOString(),
        }),
      );

      setNoticeType("success");
      setNotice("Your local demo account has been created. Taking you to your dashboard…");

      window.setTimeout(() => {
        router.push(role === "caregiver" ? "/dashboard" : "/patient");
      }, 650);
    } catch {
      setNoticeType("warning");
      setNotice(
        "Your browser could not save the demo account. Check that local storage is enabled, then try again.",
      );
      setSubmitting(false);
    }
  };

  const fillDemoCaregiver = () => {
    setRole("caregiver");
    setName("Meena");
    setEmail("meena@paatispillbox.demo");
    setPhone("9876543210");
    setCity("Chennai");
    setRelationship("Granddaughter");
    setPassword("Meena@123");
    setConfirmPassword("Meena@123");
    setAgreeTerms(true);
    setAgreeDemo(true);
    setErrors({});
    setStep(1);
    setNotice("Demo caregiver details filled. You can continue to create a local demo session.");
    setNoticeType("info");
  };

  const fillDemoPatient = () => {
    setRole("patient");
    setName("Paati");
    setEmail("paati@paatispillbox.demo");
    setPhone("");
    setPatientName("Paati");
    setInviteCode("PAATI2026");
    setPassword("Paati@123");
    setConfirmPassword("Paati@123");
    setAgreeTerms(true);
    setAgreeDemo(true);
    setErrors({});
    setStep(1);
    setNotice("Demo patient details filled. You can continue to create a local demo session.");
    setNoticeType("info");
  };

  return (
    <main className="min-h-screen bg-[#f5faf7] text-slate-800">
      <div className="grid min-h-screen lg:grid-cols-[0.9fr_1.1fr]">
        {/* Brand / reassurance panel */}
        <aside className="relative hidden overflow-hidden bg-[#103d32] px-10 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
          <div className="absolute -right-28 -top-24 h-96 w-96 rounded-full border border-white/10" />
          <div className="absolute -bottom-36 -left-24 h-[28rem] w-[28rem] rounded-full border border-white/10" />
          <div className="absolute right-10 top-1/3 h-36 w-36 rounded-full bg-emerald-300/10 blur-2xl" />

          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                <HeartHandshake size={25} className="text-emerald-200" />
              </span>
              <span>
                <span className="block text-lg font-bold tracking-tight">Paati&apos;s Pillbox</span>
                <span className="block text-xs text-emerald-100/70">Care beyond distance</span>
              </span>
            </Link>
          </div>

          <div className="relative z-10 max-w-xl py-16">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-100/20 bg-white/10 px-3 py-1.5 text-xs text-emerald-50">
              <ShieldCheck size={14} />
              Thoughtful family medication support
            </div>
            <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">
              A little more peace of mind, for every family.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-emerald-50/75">
              Bring daily medicine routines and family check-ins into one calm,
              simple place. Help loved ones stay connected, even when they live
              in different cities.
            </p>

            <div className="mt-10 space-y-5">
              {[
                {
                  icon: CheckCircle2,
                  title: "Simple daily confirmations",
                  detail: "A clear, one-tap way to record a dose.",
                },
                {
                  icon: Users,
                  title: "Family stays in the loop",
                  detail: "Caregivers can follow the routine from afar.",
                },
                {
                  icon: Heart,
                  title: "Designed with older adults in mind",
                  detail: "Friendly language, readable screens and fewer steps.",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-200">
                    <item.icon size={19} />
                  </span>
                  <div>
                    <p className="font-semibold text-white">{item.title}</p>
                    <p className="mt-1 text-sm text-emerald-50/60">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-emerald-50/50">
            <span>Made for families, with care.</span>
            <span>© 2026 Paati&apos;s Pillbox</span>
          </div>
        </aside>

        {/* Registration area */}
        <section className="flex min-h-screen flex-col px-4 py-5 sm:px-8 sm:py-8 lg:px-12 xl:px-20">
          <header className="flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                <HeartHandshake size={21} />
              </span>
              <span className="font-bold text-slate-800">Paati&apos;s Pillbox</span>
            </Link>
            <Link
              href="/"
              className="ml-auto inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-white hover:text-emerald-800"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Back to home</span>
              <span className="sm:hidden">Home</span>
            </Link>
          </header>

          <div className="mx-auto flex w-full max-w-[600px] flex-1 flex-col justify-center py-8">
            <div className="mb-7 lg:hidden">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                <ShieldCheck size={14} />
                Family care, made simpler
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                Let&apos;s get you started.
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create a demo account to explore Paati&apos;s Pillbox.
              </p>
            </div>

            <div className="hidden lg:block">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Create your account
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                A few details are all we need to get your family started.
              </p>
            </div>

            <div className="mt-2 lg:mt-7">
              <ProgressSteps step={step} />
            </div>

            {notice ? (
              <div className="mb-5">
                <Notice type={noticeType}>{notice}</Notice>
              </div>
            ) : null}

            <form onSubmit={handleRegister} className="space-y-6">
              {step === 1 ? (
                <div className="space-y-5">
                  <div>
                    <p className="mb-3 text-sm font-semibold text-slate-700">
                      How will you use Paati&apos;s Pillbox?
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setRole("caregiver");
                          setErrors({});
                          setNotice("");
                        }}
                        className={`rounded-2xl border p-4 text-left transition ${
                          role === "caregiver"
                            ? "border-emerald-500 bg-emerald-50 ring-4 ring-emerald-100"
                            : "border-slate-200 bg-white hover:border-emerald-200"
                        }`}
                      >
                        <span className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${
                          role === "caregiver" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                        }`}>
                          <HeartHandshake size={20} />
                        </span>
                        <span className="block text-sm font-bold text-slate-800">Caregiver</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500">
                          Manage medicines and support family.
                        </span>
                        {role === "caregiver" ? (
                          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <Check size={13} /> Selected
                          </span>
                        ) : null}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRole("patient");
                          setErrors({});
                          setNotice("");
                        }}
                        className={`rounded-2xl border p-4 text-left transition ${
                          role === "patient"
                            ? "border-emerald-500 bg-emerald-50 ring-4 ring-emerald-100"
                            : "border-slate-200 bg-white hover:border-emerald-200"
                        }`}
                      >
                        <span className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${
                          role === "patient" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                        }`}>
                          <User size={20} />
                        </span>
                        <span className="block text-sm font-bold text-slate-800">Patient</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500">
                          View your daily medicine routine.
                        </span>
                        {role === "patient" ? (
                          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <Check size={13} /> Selected
                          </span>
                        ) : null}
                      </button>
                    </div>
                  </div>

                  <div>
                    <FieldLabel htmlFor="name">Full name</FieldLabel>
                    <div className="relative">
                      <User size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        id="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        className={`${inputBase} pl-11`}
                        placeholder={role === "caregiver" ? "e.g. Meena Kumar" : "e.g. Paati"}
                        autoComplete="name"
                        aria-invalid={Boolean(errors.name)}
                      />
                    </div>
                    {errors.name ? <p className="mt-1.5 text-xs text-rose-600">{errors.name}</p> : null}
                  </div>

                  <div>
                    <FieldLabel htmlFor="email">Email address</FieldLabel>
                    <div className="relative">
                      <Mail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className={`${inputBase} pl-11`}
                        placeholder="you@example.com"
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                      />
                    </div>
                    {errors.email ? <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p> : null}
                  </div>

                  <div>
                    <FieldLabel htmlFor="phone" optional>Phone number</FieldLabel>
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className={inputBase}
                      placeholder="+91 98765 43210"
                      autoComplete="tel"
                      aria-invalid={Boolean(errors.phone)}
                    />
                    {errors.phone ? <p className="mt-1.5 text-xs text-rose-600">{errors.phone}</p> : null}
                  </div>

                  {role === "caregiver" ? (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <FieldLabel htmlFor="relationship">Relationship to patient</FieldLabel>
                          <div className="relative">
                            <select
                              id="relationship"
                              value={relationship}
                              onChange={(event) => setRelationship(event.target.value as Relationship)}
                              className={`${inputBase} appearance-none pr-10`}
                            >
                              {RELATIONSHIPS.map((item) => <option key={item} value={item}>{item}</option>)}
                            </select>
                            <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                          </div>
                        </div>
                        <div>
                          <FieldLabel htmlFor="city">Your city</FieldLabel>
                          <div className="relative">
                            <MapPin size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                              id="city"
                              value={city}
                              onChange={(event) => setCity(event.target.value)}
                              className={`${inputBase} pl-10`}
                              placeholder="e.g. Chennai"
                              aria-invalid={Boolean(errors.city)}
                            />
                          </div>
                          {errors.city ? <p className="mt-1.5 text-xs text-rose-600">{errors.city}</p> : null}
                        </div>
                      </div>
                      <Notice>
                        You can add and manage family members after signing in. Each
                        patient&apos;s medicine information should be reviewed and kept
                        up to date by the responsible caregiver.
                      </Notice>
                    </>
                  ) : (
                    <div className="space-y-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
                      <div>
                        <FieldLabel htmlFor="patientName">Patient profile name</FieldLabel>
                        <input
                          id="patientName"
                          value={patientName}
                          onChange={(event) => setPatientName(event.target.value)}
                          className={inputBase}
                          placeholder="Name shown on your medicine dashboard"
                          aria-invalid={Boolean(errors.patientName)}
                        />
                        {errors.patientName ? <p className="mt-1.5 text-xs text-rose-600">{errors.patientName}</p> : null}
                      </div>
                      <div>
                        <FieldLabel htmlFor="inviteCode">Family invitation code</FieldLabel>
                        <input
                          id="inviteCode"
                          value={inviteCode}
                          onChange={(event) => setInviteCode(event.target.value.toUpperCase())}
                          className={`${inputBase} uppercase tracking-[0.12em]`}
                          placeholder="Enter the code shared by your caregiver"
                          aria-invalid={Boolean(errors.inviteCode)}
                        />
                        {errors.inviteCode ? <p className="mt-1.5 text-xs text-rose-600">{errors.inviteCode}</p> : null}
                      </div>
                      <p className="text-xs leading-5 text-emerald-900/70">
                        In this local demo, use <strong>PAATI2026</strong>,{" "}
                        <strong>MEENA2026</strong> or <strong>FAMILY123</strong>.
                        A production app must validate invitations securely on the server.
                      </p>
                    </div>
                  )}
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <ShieldCheck size={20} />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-800">Secure your demo account</p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          Create a password for this browser-based demonstration.
                          This is not production authentication.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <PasswordField
                      id="password"
                      label="Password"
                      value={password}
                      onChange={setPassword}
                      visible={showPassword}
                      onToggle={() => setShowPassword((value) => !value)}
                      error={errors.password}
                    />
                    <PasswordStrength password={password} />
                    <PasswordRules password={password} />
                  </div>

                  <PasswordField
                    id="confirmPassword"
                    label="Confirm password"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    visible={showConfirmPassword}
                    onToggle={() => setShowConfirmPassword((value) => !value)}
                    error={errors.confirmPassword}
                  />

                  <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(event) => setAgreeTerms(event.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
                      />
                      <span className="text-xs leading-5 text-slate-600">
                        I understand this is a demonstration account and that
                        I should not enter real medical, prescription, or
                        sensitive personal information.
                      </span>
                    </label>
                    {errors.terms ? <p className="text-xs text-rose-600">{errors.terms}</p> : null}
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={agreeDemo}
                        onChange={(event) => setAgreeDemo(event.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
                      />
                      <span className="text-xs leading-5 text-slate-600">
                        I acknowledge that this demo stores account details in
                        this browser&apos;s local storage only.
                      </span>
                    </label>
                    {errors.demo ? <p className="text-xs text-rose-600">{errors.demo}</p> : null}
                  </div>

                  <Notice type="warning">
                    Do not reuse a real password here. Local storage is not a
                    secure authentication system. Supabase Auth and server-side
                    invitation verification must replace this demo flow before
                    public deployment.
                  </Notice>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-5">
                  <div className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-6">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                      <BadgeCheck size={32} />
                    </div>
                    <h3 className="mt-4 text-center text-xl font-bold text-slate-900">
                      Review your details
                    </h3>
                    <p className="mt-1 text-center text-sm text-slate-500">
                      Make sure everything looks right before creating your demo account.
                    </p>

                    <div className="mt-6 divide-y divide-slate-100 rounded-2xl border border-slate-100">
                      {[
                        ["Account type", role === "caregiver" ? "Caregiver" : "Patient"],
                        ["Name", name || "Not provided"],
                        ["Email", email || "Not provided"],
                        ...(phone ? [["Phone", phone]] : []),
                        ...(role === "caregiver"
                          ? [
                              ["Relationship", relationship],
                              ["City", city || "Not provided"],
                            ]
                          : [
                              ["Patient profile", patientName || "Not provided"],
                              ["Invitation code", inviteCode ? "Entered" : "Not provided"],
                            ]),
                        ["Storage", "This browser only (demo)"],
                      ].map(([label, value]) => (
                        <div key={label} className="flex items-center justify-between gap-4 px-4 py-3">
                          <span className="text-xs text-slate-500">{label}</span>
                          <span className="text-right text-xs font-semibold text-slate-800">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Notice type="info">
                    Creating this account will save a demo session in your
                    browser and open the {role === "caregiver" ? "caregiver" : "patient"} dashboard.
                    It will not create a real account or connect to a backend.
                  </Notice>
                </div>
              ) : null}

              <div className="flex items-center gap-3">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={previousStep}
                    disabled={submitting}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    <ArrowLeft size={16} />
                    Back
                  </button>
                ) : null}

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/10 transition hover:bg-emerald-800 focus:outline-none focus:ring-4 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                        Creating account…
                      </>
                    ) : (
                      <>
                        Create demo account
                        <CheckCircle2 size={17} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>

            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">
                or try a demo profile
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={fillDemoCaregiver}
                className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <HeartHandshake size={16} />
                Fill caregiver demo
              </button>
              <button
                type="button"
                onClick={fillDemoPatient}
                className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <User size={16} />
                Fill patient demo
              </button>
            </div>

            <p className="mt-7 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-emerald-700 underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </p>

            <div className="mt-7 flex items-start justify-center gap-2 text-center text-[11px] leading-5 text-slate-400">
              <LockKeyhole size={13} className="mt-0.5 shrink-0" />
              <span>
                Demo only. Do not use real health information or real passwords.
                Production authentication and privacy controls are not enabled.
              </span>
            </div>
          </div>

          <footer className="mx-auto w-full max-w-[600px] pb-2 text-center text-[11px] text-slate-400">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <span>© 2026 Paati&apos;s Pillbox</span>
              <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />
              <Link href="/" className="hover:text-emerald-700">Home</Link>
              <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />
              <span>Built with care</span>
            </div>
          </footer>
        </section>
      </div>
    </main>
  );
}
