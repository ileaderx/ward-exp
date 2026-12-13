"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Lock, LogOut } from "lucide-react";
import { logout } from "@/lib/account-actions";
import { AppIconArt } from "@/components/AppIcon";
import { appLockEnabled, biometricName, isNativeApp, setAppLockEnabled, verifyOwner } from "@/lib/native";

// Locks again when the app comes back after this long in the background.
const LOCK_AFTER_MS = 60_000;

// Lock state lives outside React so it survives page changes in the app.
let locked: boolean | null = null;
let verifying = false;
// Signing out from the lock screen keeps it covering the app until the page goes.
let signingOut = false;
const listeners = new Set<() => void>();

function setLocked(value: boolean) {
  locked = value;
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function isLocked() {
  if (signingOut) return true;
  // Starts locked when the app opens with the lock turned on.
  if (locked === null) locked = isNativeApp() && appLockEnabled();
  return locked;
}

async function unlock() {
  if (verifying) return;
  verifying = true;
  try {
    // Face ID or the fingerprint was removed from the phone: drop the lock
    // instead of shutting the person out.
    if (!(await biometricName())) {
      setAppLockEnabled(false);
      setLocked(false);
      return;
    }
    await verifyOwner("افتح «مصاريفي»");
    setLocked(false);
  } catch {
    // Cancelled or not recognised: stay locked, the button tries again.
  } finally {
    verifying = false;
  }
}

// Face ID / fingerprint lock screen, only in the iPhone/Android app and only
// when turned on from the account page.
export function AppLock() {
  const shown = useSyncExternalStore(subscribe, isLocked, () => false);

  useEffect(() => {
    if (!isNativeApp()) return;
    if (isLocked()) void unlock();
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
      } else if (appLockEnabled() && hiddenAt && Date.now() - hiddenAt > LOCK_AFTER_MS) {
        setLocked(true);
        void unlock();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (signingOut) {
        // Signed out: the next sign-in (with the password) opens unlocked.
        signingOut = false;
        locked = null;
      }
    };
  }, []);

  if (!shown) return null;
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-[#f5f6fa] px-6 text-center dark:bg-[#0b0c10]">
      <div className="size-20 overflow-hidden rounded-3xl shadow-lg shadow-brand-600/30">
        <AppIconArt size={80} rounded />
      </div>
      <div>
        <p className="text-xl font-bold">مصاريفي مقفل</p>
        <p className="mt-1 text-sm text-zinc-500">افتح القفل لتشوف مصاريفك وديونك</p>
      </div>
      <button type="button" onClick={() => void unlock()} className="btn-primary mt-2 px-8 py-3.5 text-base">
        <Lock className="size-5" />
        فتح القفل
      </button>
      {/* Way out if the lock can't be opened: signing in again with the password. */}
      <form
        action={logout}
        onSubmit={() => {
          setAppLockEnabled(false);
          signingOut = true;
        }}
        className="absolute bottom-0 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]"
      >
        <button className="flex items-center gap-2 text-sm font-medium text-zinc-500">
          <LogOut className="size-4" />
          تسجيل الخروج والدخول بكلمة المرور
        </button>
      </form>
    </div>
  );
}
