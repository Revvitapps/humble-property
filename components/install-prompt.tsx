"use client";
import { useEffect, useState } from "react";
import { Share, X } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISSED_KEY = "hpig:install-dismissed";
const VISITS_KEY = "hpig:visits";
const COUNTED_KEY = "hpig:visit-counted";

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIosSafari() {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
}

/**
 * "Add to home screen" banner. Uses the native install prompt where the
 * browser offers one (Android Chrome, desktop Chromium) and shows the Share →
 * Add to Home Screen steps on iOS Safari, which has no prompt API. Appears
 * from the second visit or right after a request is sent, never inside the installed app, and stays dismissed
 * once closed.
 */
export function InstallPrompt() {
  const [mode, setMode] = useState<"hidden" | "native" | "ios">("hidden");
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    let visits = 0;
    let dismissed = false;
    try {
      visits = Number(localStorage.getItem(VISITS_KEY) ?? 0);
      if (!sessionStorage.getItem(COUNTED_KEY)) {
        visits += 1;
        localStorage.setItem(VISITS_KEY, String(visits));
        sessionStorage.setItem(COUNTED_KEY, "1");
      }
      dismissed = localStorage.getItem(DISMISSED_KEY) === "1";
    } catch {
      return;
    }
    if (dismissed || isStandalone()) return;
    // Show from the second visit, or straight after a key action (a sent request).
    let ready = visits >= 2;
    let pending: BeforeInstallPromptEvent | null = null;
    const show = () => {
      if (pending) {
        setDeferred(pending);
        setMode("native");
      } else if (isIosSafari()) setMode("ios");
    };
    const onKeyAction = () => {
      ready = true;
      window.setTimeout(show, 1200);
    };
    window.addEventListener("hpig:key-action", onKeyAction);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      pending = event as BeforeInstallPromptEvent;
      if (ready) show();
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    const iosTimer = ready && isIosSafari() ? window.setTimeout(() => setMode("ios"), 1500) : 0;
    return () => {
      window.removeEventListener("hpig:key-action", onKeyAction);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.clearTimeout(iosTimer);
    };
  }, []);

  if (mode === "hidden") return null;

  const dismiss = () => {
    setMode("hidden");
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {}
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    if (outcome === "accepted") setMode("hidden");
    else dismiss();
  };

  return (
    <div className="install-banner" role="dialog" aria-labelledby="install-title">
      <div>
        <p id="install-title">
          <strong>Add Humble Property to your home screen</strong>
        </p>
        {mode === "ios" ? (
          <p className="small">
            Tap <Share size={14} aria-label="Share" /> Share, then “Add to Home Screen”.
          </p>
        ) : (
          <p className="small">One tap to April’s team, even with weak signal on site.</p>
        )}
      </div>
      {mode === "native" ? (
        <button type="button" className="btn btn-navy" onClick={install}>
          Install
        </button>
      ) : null}
      <button type="button" className="icon-btn" onClick={dismiss} aria-label="Not now">
        <X size={20} />
      </button>
    </div>
  );
}
