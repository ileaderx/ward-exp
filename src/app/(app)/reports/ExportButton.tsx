"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { useToast } from "@/components/Toast";
import { isNativeApp, shareFileNatively } from "@/lib/native";

const FAILED = "ما قدرنا نجهّز الملف، حاول مرة ثانية.";

type Prepared = { key: string; promise: Promise<File>; file?: File };

async function fetchReport(from: string, to: string) {
  const res = await fetch(`/api/export?from=${from}&to=${to}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Export failed with status ${res.status}`);
  return new File([await res.blob()], `expenses-${from}-to-${to}.csv`, { type: "text/csv" });
}

// Phones and tablets get the share sheet (Save to Files, WhatsApp, Numbers…).
// A plain link opens the file as a page instead, and in the app installed on
// the iPhone home screen that page has no way back.
function prefersShareSheet() {
  if (typeof navigator.canShare !== "function") return false;
  if (!navigator.canShare({ files: [new File(["x"], "report.csv", { type: "text/csv" })] })) return false;
  // iPads can report a desktop browser, so check for touch as well.
  return window.matchMedia("(pointer: coarse)").matches || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function ExportButton({ from, to }: { from: string; to: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const prepared = useRef<Prepared | null>(null);

  // Starts loading the file for this range, or reuses the one already loaded.
  const prepare = useCallback(
    (refresh = false) => {
      const key = `${from}|${to}`;
      const current = prepared.current;
      if (current && current.key === key && !refresh) return current;
      const entry: Prepared = { key, promise: fetchReport(from, to) };
      entry.promise.then(
        (file) => {
          entry.file = file;
        },
        () => {
          if (prepared.current === entry) prepared.current = null;
        },
      );
      prepared.current = entry;
      return entry;
    },
    [from, to],
  );

  // iOS opens the share sheet only straight after a tap, and waiting for the
  // download first can use that up. So the file is fetched before the tap, and
  // again when the app comes back to the screen, in case the data changed.
  useEffect(() => {
    // The iPhone/Android app shares natively and has no tap time limit.
    if (isNativeApp() || !prefersShareSheet()) return;
    prepare(true);
    const onVisible = () => {
      if (document.visibilityState === "visible") prepare(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [prepare]);

  function share(file: File) {
    navigator.share({ files: [file] }).catch((err: unknown) => {
      const name = (err as { name?: string } | null)?.name;
      // Closed the sheet, or tapped again while it was still open.
      if (name === "AbortError" || name === "InvalidStateError") return;
      if (name === "NotAllowedError") {
        // The file took too long and iOS stopped counting the tap. It is ready now.
        toast("الملف جاهز، اضغط على زر التنزيل مرة ثانية");
        return;
      }
      toast(FAILED, "error");
    });
  }

  async function exportReport() {
    if (isNativeApp()) return exportInApp();
    const useShare = prefersShareSheet();
    const entry = useShare ? prepare() : prepare(true);
    if (useShare && entry.file) return share(entry.file);

    setBusy(true);
    const file = await entry.promise.catch(() => null);
    setBusy(false);
    if (!file) return toast(FAILED, "error");
    if (useShare) share(file);
    else download(file);
  }

  // In the app the file is saved to the app's cache and handed to the system
  // share sheet. WebViews can't download files or use the web share sheet.
  async function exportInApp() {
    setBusy(true);
    const file = await prepare(true).promise.catch(() => null);
    setBusy(false);
    if (!file) return toast(FAILED, "error");
    shareFileNatively(file)
      .then((shared) => {
        if (!shared) toast(FAILED, "error");
      })
      .catch(() => toast(FAILED, "error"));
  }

  return (
    <button onClick={exportReport} disabled={busy} aria-busy={busy} className="btn-ghost px-3 py-2.5" aria-label="تنزيل ملف Excel">
      {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
      <span className="hidden sm:inline">Excel</span>
    </button>
  );
}
