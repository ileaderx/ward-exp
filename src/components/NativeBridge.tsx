"use client";

import { useEffect, useSyncExternalStore } from "react";
import { hideSplash, isNativeApp, preloadNative } from "@/lib/native";

// Runs once in the iPhone/Android app: marks the page for app-only styles and
// takes the launch screen away once the page is on screen.
export function NativeBridge() {
  useEffect(() => {
    if (!isNativeApp()) return;
    document.documentElement.classList.add("native-app");
    preloadNative();
    // Two frames, so the app lock (if on) is drawn before the launch screen goes.
    requestAnimationFrame(() => requestAnimationFrame(hideSplash));
  }, []);
  return null;
}

const subscribeNever = () => () => {};

// True inside the app. False during server rendering and in browsers.
export function useIsNativeApp() {
  return useSyncExternalStore(subscribeNever, isNativeApp, () => false);
}
