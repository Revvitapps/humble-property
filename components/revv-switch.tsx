"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore, type ComponentProps } from "react";

const KEY = "hpig-revvedup";
const CHANGED = "hpig:revvedup";
export const REVVED_HOME = "/revvedup";

const read = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const write = (on: boolean) => {
  try { if (on) localStorage.setItem(KEY, "1"); else localStorage.removeItem(KEY); } catch { /* private mode */ }
  window.dispatchEvent(new Event(CHANGED));
};
const subscribe = (listener: () => void) => {
  window.addEventListener(CHANGED, listener);
  window.addEventListener("storage", listener);
  return () => { window.removeEventListener(CHANGED, listener); window.removeEventListener("storage", listener); };
};

/** Home is the standard page, or the RevvedUp one while the switch is on. */
export function useHomeHref() {
  const pathname = usePathname();
  const saved = useSyncExternalStore(subscribe, read, () => false);
  return saved || pathname === REVVED_HOME ? REVVED_HOME : "/";
}

export function HomeLink(props: Omit<ComponentProps<typeof Link>, "href">) {
  return <Link href={useHomeHref()} {...props} />;
}

/**
 * Prototype only: flips between the current version and the RevvedUp version,
 * and remembers the choice on the device. The two are separate routes, so the
 * standard site carries none of the 3D code. Hidden once the site is indexed
 * (see app/layout.tsx) and on the consultation form.
 */
export function RevvSwitch() {
  const pathname = usePathname();
  const router = useRouter();
  const on = useHomeHref() === REVVED_HOME;

  useEffect(() => { if (pathname === REVVED_HOME) write(true); }, [pathname]); // opened from a shared link

  if (pathname === "/consult") return null;
  const flip = () => {
    write(!on);
    if (!on) router.push(REVVED_HOME);
    else if (pathname === REVVED_HOME) router.push("/");
  };
  return (
    <aside aria-label="Prototype version">
      <button type="button" role="switch" aria-checked={on} className="revv-switch" onClick={flip}
        onPointerEnter={() => router.prefetch(on ? "/" : REVVED_HOME)}>
        <span className="revv-track" aria-hidden="true"><span /></span>
        RevvedUp
      </button>
    </aside>
  );
}
