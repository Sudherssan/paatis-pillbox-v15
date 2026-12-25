
import {
  APP_STORAGE_KEYS,
  type StoredAppData,
} from "@/types";

import { createInitialMockData } from "@/lib/mock/data";

/**
 * Paati's Pillbox — Local Storage Service
 *
 * Responsibilities:
 * - Store the shared demo application data.
 * - Read and safely parse stored data.
 * - Update data without overwriting unrelated records.
 * - Reset the application to its original demo state.
 * - Notify components when data changes in the same browser tab.
 * - Listen for changes made in other browser tabs.
 *
 * IMPORTANT:
 * This is a local demo storage layer, not a secure database.
 * Replace this service with Supabase queries when the backend is integrated.
 */

const STORAGE_EVENT_NAME = "paati-pillbox-storage-updated";

const STORAGE_VERSION = 1;

/**
 * Safely clone data so callers cannot accidentally mutate
 * the original object held by the storage service.
 */
function cloneData<T>(data: T): T {
  try {
    return structuredClone(data);
  } catch {
    return JSON.parse(JSON.stringify(data)) as T;
  }
}

/**
 * Check whether browser localStorage is available.
 * This prevents errors during Next.js server-side rendering.
 */
export function isStorageAvailable(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const testKey = "__paati_storage_test__";

    window.localStorage.setItem(testKey, "test");
    window.localStorage.removeItem(testKey);

    return true;
  } catch {
    return false;
  }
}

/**
 * Validate the basic shape of stored application data.
 * This is intentionally a lightweight check, not a replacement
 * for full runtime schema validation.
 */
function isValidStoredData(value: unknown): value is StoredAppData {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<StoredAppData>;

  return (
    Array.isArray(data.patients) &&
    Array.isArray(data.medicines) &&
    Array.isArray(data.dose_logs) &&
    Array.isArray(data.prescriptions) &&
    Array.isArray(data.notifications) &&
    Array.isArray(data.activities) &&
    typeof data.updated_at === "string"
  );
}

/**
 * Dispatch an event so React components in this same tab
 * can react immediately after a storage update.
 *
 * The native browser "storage" event only fires in other tabs.
 */
function notifyStorageUpdated(data: StoredAppData): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.dispatchEvent(
      new CustomEvent(STORAGE_EVENT_NAME, {
        detail: {
          updatedAt: data.updated_at,
        },
      }),
    );
  } catch {
    // Storage itself should continue working if event dispatch fails.
  }
}

/**
 * Write the complete application state to localStorage.
 *
 * Returns true when the operation succeeds.
 */
export function writeAppData(data: StoredAppData): boolean {
  if (!isStorageAvailable()) {
    return false;
  }

  try {
    const updatedData: StoredAppData = {
      ...data,
      updated_at: new Date().toISOString(),
    };

    window.localStorage.setItem(
      APP_STORAGE_KEYS.data,
      JSON.stringify(updatedData),
    );

    notifyStorageUpdated(updatedData);

    return true;
  } catch (error) {
    console.error(
      "[Paati's Pillbox] Unable to save application data:",
      error,
    );

    return false;
  }
}

/**
 * Read application data from localStorage.
 *
 * If no saved data exists, initialize the browser with
 * the demo dataset from mock-data.ts.
 *
 * If saved JSON is corrupted, recover using fresh demo data.
 */
export function readAppData(): StoredAppData {
  const initialData = createInitialMockData();

  if (!isStorageAvailable()) {
    return cloneData(initialData);
  }

  try {
    const rawData = window.localStorage.getItem(APP_STORAGE_KEYS.data);

    if (!rawData) {
      writeAppData(initialData);
      return cloneData(initialData);
    }

    const parsedData: unknown = JSON.parse(rawData);

    if (!isValidStoredData(parsedData)) {
      console.warn(
        "[Paati's Pillbox] Stored data is invalid. Restoring demo data.",
      );

      writeAppData(initialData);
      return cloneData(initialData);
    }

    return cloneData(parsedData);
  } catch (error) {
    console.error(
      "[Paati's Pillbox] Unable to read saved data:",
      error,
    );

    writeAppData(initialData);
    return cloneData(initialData);
  }
}

/**
 * Update the application state using a callback.
 *
 * Example:
 *
 * updateAppData((currentData) => ({
 *   ...currentData,
 *   patients: [...currentData.patients, newPatient],
 * }));
 */
export function updateAppData(
  updater: (currentData: StoredAppData) => StoredAppData,
): StoredAppData {
  const currentData = readAppData();

  const updatedData = updater(cloneData(currentData));

  const saved = writeAppData(updatedData);

  if (!saved) {
    console.warn(
      "[Paati's Pillbox] The updated data could not be persisted.",
    );
  }

  return cloneData({
    ...updatedData,
    updated_at: new Date().toISOString(),
  });
}

/**
 * Remove all saved demo data and restore the original dataset.
 */
export function resetAppData(): StoredAppData {
  const initialData = createInitialMockData();

  writeAppData(initialData);

  return cloneData(initialData);
}

/**
 * Remove the shared application data from localStorage.
 *
 * The next readAppData() call will initialize fresh demo data.
 */
export function clearAppData(): boolean {
  if (!isStorageAvailable()) {
    return false;
  }

  try {
    window.localStorage.removeItem(APP_STORAGE_KEYS.data);

    window.dispatchEvent(
      new CustomEvent(STORAGE_EVENT_NAME, {
        detail: {
          cleared: true,
        },
      }),
    );

    return true;
  } catch (error) {
    console.error(
      "[Paati's Pillbox] Unable to clear application data:",
      error,
    );

    return false;
  }
}

/**
 * Subscribe to changes made in this browser tab or another tab.
 *
 * Returns an unsubscribe function.
 *
 * Example:
 *
 * useEffect(() => {
 *   const unsubscribe = subscribeToStorageChanges(() => {
 *     setData(readAppData());
 *   });
 *
 *   return unsubscribe;
 * }, []);
 */
export function subscribeToStorageChanges(
  callback: () => void,
): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handleLocalUpdate = (): void => {
    callback();
  };

  const handleOtherTabUpdate = (event: StorageEvent): void => {
    if (
      event.key === APP_STORAGE_KEYS.data ||
      event.key === null
    ) {
      callback();
    }
  };

  window.addEventListener(
    STORAGE_EVENT_NAME,
    handleLocalUpdate,
  );

  window.addEventListener(
    "storage",
    handleOtherTabUpdate,
  );

  return () => {
    window.removeEventListener(
      STORAGE_EVENT_NAME,
      handleLocalUpdate,
    );

    window.removeEventListener(
      "storage",
      handleOtherTabUpdate,
    );
  };
}

/**
 * Get the current storage version.
 */
export function getStorageVersion(): number {
  return STORAGE_VERSION;
}

/**
 * Export the event name for advanced integrations.
 */
export { STORAGE_EVENT_NAME };
