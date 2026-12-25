/**
 * Typed client for the Paati's Pillbox Express API.
 * This is intentionally separate from the local demo storage adapter so
 * production authentication/data can be enabled without silently mixing data.
 */

const TOKEN_KEY = "paati-backend-access-token";
const REFRESH_KEY = "paati-backend-refresh-token";
const API_BASE = (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");

export type ApiEnvelope<T> = { success: true; message?: string; data?: T } | { success: false; message: string };
export type BackendProfile = { id: string; full_name: string; role: "caregiver" | "patient" };
export type BackendSession = { access_token: string; refresh_token: string; expires_at?: number };
export type BackendPatient = { id: string; owner_id: string; user_id: string | null; name: string; age: number | null };
export type BackendMedicine = { id: string; patient_id: string; name: string; dosage: string; frequency: string; time: string; instructions: string | null; start_date: string | null; end_date: string | null };
export type BackendDose = { id: string; medicine_id: string; scheduled_at: string; status: "pending" | "taken" | "missed" | "late" | "skipped"; taken_at: string | null; confirmed_by: string | null };

export class BackendApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "BackendApiError";
  }
}

export function saveBackendAccessToken(token: string): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new CustomEvent("paati-backend-auth-changed"));
}

export function getBackendAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(TOKEN_KEY);
}

export function clearBackendAccessToken(): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(REFRESH_KEY);
  window.dispatchEvent(new CustomEvent("paati-backend-auth-changed"));
}

function saveBackendSession(session: BackendSession): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(TOKEN_KEY, session.access_token);
  window.sessionStorage.setItem(REFRESH_KEY, session.refresh_token);
  window.dispatchEvent(new CustomEvent("paati-backend-auth-changed"));
}

async function refreshBackendSession(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const refreshToken = window.sessionStorage.getItem(REFRESH_KEY);
  if (!refreshToken) return false;
  try {
    const response = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.session?.access_token || !payload?.session?.refresh_token) {
      clearBackendAccessToken();
      return false;
    }
    saveBackendSession(payload.session as BackendSession);
    return true;
  } catch {
    return false;
  }
}

async function request<T>(path: string, init: RequestInit = {}, authenticated = true, allowRefresh = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const token = getBackendAccessToken();
  if (authenticated && token) headers.set("Authorization", `Bearer ${token}`);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
      signal: init.signal ?? controller.signal,
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null) as ({ success?: boolean; message?: string } & Record<string, unknown>) | null;
    if (response.status === 401 && authenticated && allowRefresh && await refreshBackendSession()) {
      return request<T>(path, init, authenticated, false);
    }
    if (!response.ok || payload?.success === false) {
      if (response.status === 401 && authenticated) clearBackendAccessToken();
      throw new BackendApiError(payload?.message || `Backend request failed (${response.status}).`, response.status);
    }
    return payload as unknown as T;
  } catch (error) {
    if (error instanceof BackendApiError) throw error;
    if (error instanceof Error && error.name === "AbortError") throw new BackendApiError("The backend took too long to respond. Please try again.", 408);
    throw new BackendApiError("Could not connect to the backend. Check the API URL and server status.", 0);
  } finally {
    clearTimeout(timeout);
  }
}

export const backendApi = {
  async login(email: string, password: string) {
    const result = await request<{ success: true; user: unknown; profile: BackendProfile; session: BackendSession }>("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }, false);
    saveBackendSession(result.session);
    return result;
  },
  register(full_name: string, email: string, password: string) {
    return request<{ success: true; user: unknown; session: BackendSession | null }>("/api/auth/register", { method: "POST", body: JSON.stringify({ full_name, email, password }) }, false).then((result) => {
      if (result.session) saveBackendSession(result.session);
      return result;
    });
  },
  me() { return request<{ success: true; user: unknown; profile: BackendProfile }>("/api/auth/me"); },
  logout: async () => {
    try { await request("/api/auth/logout", { method: "POST" }); }
    finally { clearBackendAccessToken(); }
  },
  patients() { return request<{ success: true; patients: BackendPatient[] }>("/api/patients"); },
  createPatient(name: string, age?: number) { return request<{ success: true; patient: BackendPatient }>("/api/patients", { method: "POST", body: JSON.stringify({ name, age }) }); },
  updatePatient(id: string, changes: { name?: string; age?: number | null }) { return request<{ success: true; patient: BackendPatient }>(`/api/patients/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(changes) }); },
  deletePatient(id: string) { return request<{ success: true }>(`/api/patients/${encodeURIComponent(id)}`, { method: "DELETE" }); },
  createPatientInvite(patientId: string) { return request<{ success: true; invite: { code: string; patient_id: string; patient_name: string; expires_at: string } }>(`/api/patients/${encodeURIComponent(patientId)}/invite`, { method: "POST" }); },
  acceptPatientInvite(code: string) { return request<{ success: true; patient: BackendPatient }>("/api/patients/accept-invite", { method: "POST", body: JSON.stringify({ code }) }); },
  medicines(patientId: string) { return request<{ success: true; medicines: BackendMedicine[] }>(`/api/medicines?patient_id=${encodeURIComponent(patientId)}`); },
  createMedicine(input: Omit<BackendMedicine, "id">) { return request<{ success: true; medicine: BackendMedicine }>("/api/medicines", { method: "POST", body: JSON.stringify(input) }); },
  updateMedicine(id: string, changes: Partial<Omit<BackendMedicine, "id" | "patient_id">>) { return request<{ success: true; medicine: BackendMedicine }>(`/api/medicines/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(changes) }); },
  deleteMedicine(id: string) { return request<{ success: true }>(`/api/medicines/${encodeURIComponent(id)}`, { method: "DELETE" }); },
  generateDoseSchedule(patient_id: string, days = 7) {
    const now = new Date();
    const from_date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    return request<{ success: true; created: number; considered?: number; message: string }>("/api/doses/generate", { method: "POST", body: JSON.stringify({ patient_id, from_date, days, timezone_offset_minutes: now.getTimezoneOffset() }) });
  },
  createDose(medicine_id: string, scheduled_at: string) { return request<{ success: true; dose: BackendDose }>("/api/doses", { method: "POST", body: JSON.stringify({ medicine_id, scheduled_at }) }); },
  doses(patientId: string) { return request<{ success: true; doses: BackendDose[] }>(`/api/doses?patient_id=${encodeURIComponent(patientId)}`); },
  confirmDose(doseId: string) { return request<{ success: true; dose: BackendDose }>(`/api/doses/${encodeURIComponent(doseId)}/taken`, { method: "PATCH" }); },
  dashboard(patientId: string) { return request<{ success: true; patient: BackendPatient; medicines: BackendMedicine[]; doses: BackendDose[]; summary: Record<string, number> }>(`/api/dashboard/summary?patient_id=${encodeURIComponent(patientId)}`); },
};
