"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Link2, ShieldCheck } from "lucide-react";
import { useAppContext } from "@/context/AppContext";

export default function PatientLinkPage() {
  const router = useRouter();
  const { acceptPatientInvite, session } = useAppContext();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setError(false);
    try {
      await acceptPatientInvite(code.trim());
      setMessage("Your patient account is now linked to your caregiver.");
      window.setTimeout(() => router.push("/patient"), 900);
    } catch (err) {
      setError(true); setMessage(err instanceof Error ? err.message : "Could not link this account.");
    } finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-[#f5faf7] px-4 py-8 text-slate-800"><div className="mx-auto max-w-lg">
    <button onClick={() => router.push("/patient")} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600"><ArrowLeft size={16}/> Back</button>
    <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800"><Link2 size={26}/></div>
      <h1 className="mt-5 text-2xl font-black text-slate-900">Connect with your caregiver</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">Ask your caregiver for the one-time invitation code. It expires after 24 hours and can only be used once.</p>
      <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-3 text-xs leading-5 text-blue-800"><ShieldCheck size={18} className="shrink-0"/><p>Only use a code shared directly by your trusted caregiver. Never share it publicly.</p></div>
      <form onSubmit={submit} className="mt-6 space-y-4"><label htmlFor="invite-code" className="block text-sm font-bold text-slate-700">Invitation code</label>
        <textarea id="invite-code" value={code} onChange={(e) => setCode(e.target.value)} rows={3} required minLength={20} maxLength={128} placeholder="Paste your invitation code here" className="w-full rounded-xl border border-slate-200 p-4 font-mono text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50" />
        <button disabled={busy || !code.trim()} className="min-h-12 w-full rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{busy ? "Connecting..." : "Connect account"}</button>
      </form>
      {message && <p role="status" className={`mt-4 rounded-xl p-3 text-sm ${error ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800"}`}>{message}</p>}
      {!session && <p className="mt-4 text-xs text-amber-700">Sign in to your patient account before using an invitation.</p>}
    </section>
  </div></main>;
}
