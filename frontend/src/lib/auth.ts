
/**
 * Paati's Pillbox — Demo Authentication Service
 *
 * Handles:
 * - Demo caregiver and patient login
 * - Saving and retrieving the current session
 * - Role-based access checks
 * - Logout
 *
 * IMPORTANT:
 * This is demo authentication for local development only.
 * It is NOT secure production authentication.
 * Replace credential verification with Supabase Auth before deployment.
 */

export type UserRole = "caregiver" | "patient";

export interface DemoAuthSession {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isDemo: boolean;
  rememberMe: boolean;
  loginAt: string;
}

export interface DemoLoginCredentials {
  email: string;
  password: string;
  role?: UserRole;
  rememberMe?: boolean;
}

interface DemoAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
}

/**
 * Keep this key consistent with the existing login page.
 */
export const AUTH_STORAGE_KEY = "paati-demo-session";

/**
 * Local demo accounts.
 *
 * These credentials are for development and presentation only.
 * Never use hardcoded passwords for real users.
 */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "demo-caregiver-meena",
    email: "meena@paatispillbox.demo",
    password: "Meena@123",
    name: "Meena",
    role: "caregiver",
  },
  {
    id: "demo-patient-paati",
    email: "paati@paatispillbox.demo",
    password: "Paati@123",
    name: "Paati",
    role: "patient",
  },
];

/**
 * Check whether this code is running in the browser.
 */
function isBrowser(): boolean {
  return typeof window !== "undefined";
}

/**
 * Safely parse a session object.
 */
function isValidSession(value: unknown): value is DemoAuthSession {
  if (!value || typeof value !== "object") {
    return false;
  }

  const session = value as Partial<DemoAuthSession>;

  return (
    typeof session.id === "string" &&
    typeof session.email === "string" &&
    typeof session.name === "string" &&
    (session.role === "caregiver" || session.role === "patient") &&
    typeof session.isDemo === "boolean" &&
    typeof session.rememberMe === "boolean" &&
    typeof session.loginAt === "string"
  );
}

/**
 * Save the current demo session.
 *
 * rememberMe is retained for compatibility with the existing
 * login screen. Both modes currently use localStorage.
 */
export function saveDemoSession(
  session: DemoAuthSession,
): boolean {
  if (!isBrowser()) {
    return false;
  }

  try {
    window.localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify(session),
    );

    window.dispatchEvent(
      new CustomEvent("paati-auth-changed", {
        detail: { session },
      }),
    );

    return true;
  } catch (error) {
    console.error(
      "[Paati's Pillbox] Unable to save login session:",
      error,
    );

    return false;
  }
}

/**
 * Retrieve the current session.
 *
 * Returns null when no valid session exists.
 */
export function getDemoSession(): DemoAuthSession | null {
  if (!isBrowser()) {
    return null;
  }

  try {
    const rawSession = window.localStorage.getItem(
      AUTH_STORAGE_KEY,
    );

    if (!rawSession) {
      return null;
    }

    const parsedSession: unknown = JSON.parse(rawSession);

    if (!isValidSession(parsedSession)) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    return parsedSession;
  } catch (error) {
    console.error(
      "[Paati's Pillbox] Unable to read login session:",
      error,
    );

    return null;
  }
}

/**
 * Verify demo credentials and create a session.
 */
export function loginDemo(
  credentials: DemoLoginCredentials,
):
  | { success: true; session: DemoAuthSession }
  | { success: false; message: string } {
  const email = credentials.email.trim().toLowerCase();
  const password = credentials.password;

  if (!email || !password) {
    return {
      success: false,
      message: "Please enter your email and password.",
    };
  }

  const account = DEMO_ACCOUNTS.find(
    (item) =>
      item.email.toLowerCase() === email &&
      item.password === password,
  );

  if (!account) {
    return {
      success: false,
      message: "Invalid demo email or password.",
    };
  }

  if (credentials.role && credentials.role !== account.role) {
    return {
      success: false,
      message: `This account is registered as a ${account.role}. Please select the correct login role.`,
    };
  }

  const session: DemoAuthSession = {
    id: account.id,
    email: account.email,
    name: account.name,
    role: account.role,
    isDemo: true,
    rememberMe: credentials.rememberMe ?? false,
    loginAt: new Date().toISOString(),
  };

  const saved = saveDemoSession(session);

  if (!saved) {
    return {
      success: false,
      message: "Unable to save your session. Please try again.",
    };
  }

  return {
    success: true,
    session,
  };
}

/**
 * Remove the current session.
 */
export function logoutDemo(): void {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);

    window.dispatchEvent(
      new CustomEvent("paati-auth-changed", {
        detail: { session: null },
      }),
    );
  } catch (error) {
    console.error(
      "[Paati's Pillbox] Unable to clear login session:",
      error,
    );
  }
}

/**
 * Check whether a user is currently logged in.
 */
export function isAuthenticated(): boolean {
  return getDemoSession() !== null;
}

/**
 * Get the currently logged-in user's role.
 */
export function getCurrentRole(): UserRole | null {
  return getDemoSession()?.role ?? null;
}

/**
 * Check whether the current session belongs to a caregiver.
 */
export function isCaregiver(): boolean {
  return getCurrentRole() === "caregiver";
}

/**
 * Check whether the current session belongs to a patient.
 */
export function isPatient(): boolean {
  return getCurrentRole() === "patient";
}

/**
 * Get the current user's display name.
 */
export function getCurrentUserName(): string | null {
  return getDemoSession()?.name ?? null;
}

/**
 * Get the current user's email.
 */
export function getCurrentUserEmail(): string | null {
  return getDemoSession()?.email ?? null;
}

/**
 * Subscribe to login/logout events in this browser tab
 * and session changes in other tabs.
 */
export function subscribeToAuthChanges(
  callback: (session: DemoAuthSession | null) => void,
): () => void {
  if (!isBrowser()) {
    return () => undefined;
  }

  const handleLocalChange = (event: Event): void => {
    const customEvent = event as CustomEvent<{
      session: DemoAuthSession | null;
    }>;

    callback(customEvent.detail?.session ?? null);
  };

  const handleOtherTabChange = (event: StorageEvent): void => {
    if (event.key === AUTH_STORAGE_KEY || event.key === null) {
      callback(getDemoSession());
    }
  };

  window.addEventListener(
    "paati-auth-changed",
    handleLocalChange,
  );

  window.addEventListener(
    "storage",
    handleOtherTabChange,
  );

  return () => {
    window.removeEventListener(
      "paati-auth-changed",
      handleLocalChange,
    );

    window.removeEventListener(
      "storage",
      handleOtherTabChange,
    );
  };
}
