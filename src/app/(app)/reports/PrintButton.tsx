"use client";

import { Printer } from "lucide-react";
import { useIsNativeApp } from "@/components/NativeBridge";

export function PrintButton() {
  // Printing does nothing inside the iPhone/Android app.
  const native = useIsNativeApp();
  if (native) return null;
  return (
    <button onClick={() => window.print()} className="btn-ghost px-3 py-2.5" aria-label="طباعة أو حفظ كـ PDF">
      <Printer className="size-4" />
      <span className="hidden sm:inline">طباعة</span>
    </button>
  );
}
