// Native features for when the site runs inside the iPhone/Android app
// (the Capacitor shell in /mobile). The shell injects window.Capacitor before
// the page loads; in a normal browser none of this does anything, and the
// Capacitor library is only downloaded inside the app.

type CapacitorWindow = Window & { Capacitor?: { isNativePlatform?: () => boolean } };

export function isNativeApp() {
  if (typeof window === "undefined") return false;
  return Boolean((window as CapacitorWindow).Capacitor?.isNativePlatform?.());
}

// The parts of each native plugin this site uses (see mobile/package.json).
type Plugins = {
  Filesystem: {
    writeFile(options: { path: string; data: string; directory: "CACHE"; recursive?: boolean }): Promise<{ uri: string }>;
  };
  Share: {
    share(options: { title?: string; files?: string[]; dialogTitle?: string }): Promise<unknown>;
  };
  Haptics: {
    impact(options: { style: "LIGHT" | "MEDIUM" | "HEAVY" }): Promise<void>;
    notification(options: { type: "SUCCESS" | "WARNING" | "ERROR" }): Promise<void>;
  };
  SplashScreen: {
    hide(options?: { fadeOutDuration?: number }): Promise<void>;
  };
  NativeBiometric: {
    isAvailable(options?: { useFallback?: boolean }): Promise<{ isAvailable: boolean; biometryType: number }>;
    verifyIdentity(options?: {
      reason?: string;
      title?: string;
      subtitle?: string;
      description?: string;
      negativeButtonText?: string;
      useFallback?: boolean;
      maxAttempts?: number;
    }): Promise<void>;
  };
};

let core: Promise<typeof import("@capacitor/core")> | null = null;
const registered = new Map<string, unknown>();

// Runs `run` with the plugin; null outside the app or if the plugin is missing.
// The plugin object must never be returned from an async function: it answers
// every property, including `then`, so it would be mistaken for a promise.
export async function withPlugin<K extends keyof Plugins, R>(name: K, run: (plugin: Plugins[K]) => Promise<R>): Promise<R | null> {
  if (!isNativeApp()) return null;
  core ??= import("@capacitor/core");
  const { Capacitor, registerPlugin } = await core;
  if (!Capacitor.isPluginAvailable(name)) return null;
  if (!registered.has(name)) registered.set(name, registerPlugin<Plugins[K]>(name));
  return run(registered.get(name) as Plugins[K]);
}

// Loads the Capacitor library early so the first tap doesn't wait for it.
export function preloadNative() {
  if (isNativeApp()) core ??= import("@capacitor/core");
}

export function hideSplash() {
  withPlugin("SplashScreen", (splash) => splash.hide({ fadeOutDuration: 200 })).catch(() => {});
}

export function haptic(kind: "success" | "error" | "tap") {
  withPlugin("Haptics", (h) =>
    kind === "tap" ? h.impact({ style: "LIGHT" }) : h.notification({ type: kind === "success" ? "SUCCESS" : "ERROR" }),
  ).catch(() => {});
}

function toBase64(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

// Saves the file in the app's cache and opens the system share sheet with it
// (Save to Files, WhatsApp, Numbers…). Returns false outside the app.
export async function shareFileNatively(file: File) {
  const data = toBase64(await file.arrayBuffer());
  const saved = await withPlugin("Filesystem", (fs) => fs.writeFile({ path: file.name, data, directory: "CACHE", recursive: true }));
  if (!saved) return false;
  const shared = await withPlugin("Share", async (share) => {
    try {
      await share.share({ title: file.name, files: [saved.uri], dialogTitle: file.name });
    } catch (err) {
      // Closing the share sheet rejects with "Share canceled".
      if (!/cancel/i.test(err instanceof Error ? err.message : String(err))) throw err;
    }
    return true;
  });
  return shared === true;
}

/* ---------- Face ID / fingerprint lock ---------- */

const LOCK_KEY = "wardexp:app-lock";

export function appLockEnabled() {
  try {
    return localStorage.getItem(LOCK_KEY) === "1";
  } catch {
    return false;
  }
}

export function setAppLockEnabled(on: boolean) {
  try {
    if (on) localStorage.setItem(LOCK_KEY, "1");
    else localStorage.removeItem(LOCK_KEY);
  } catch {}
}

const BIOMETRY_NAMES: Record<number, string> = {
  1: "Touch ID",
  2: "Face ID",
  3: "البصمة",
  4: "بصمة الوجه",
  5: "بصمة العين",
  6: "البصمة",
  7: "رمز الجهاز",
};

// Which unlock method the phone offers, or null if none (or not in the app).
export async function biometricName() {
  try {
    const res = await withPlugin("NativeBiometric", (bio) => bio.isAvailable({ useFallback: true }));
    return res?.isAvailable ? (BIOMETRY_NAMES[res.biometryType] ?? "البصمة") : null;
  } catch {
    return null;
  }
}

// Resolves when the person passes Face ID / fingerprint (or the phone's passcode on iPhone).
export async function verifyOwner(reason: string) {
  const done = await withPlugin("NativeBiometric", async (bio) => {
    await bio.verifyIdentity({
      reason,
      title: "مصاريفي",
      subtitle: reason,
      negativeButtonText: "إلغاء",
      useFallback: true,
      maxAttempts: 3,
    });
    return true;
  });
  if (!done) throw new Error("Biometrics unavailable");
}
