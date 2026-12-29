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

const isRevved = (pathname: string) => pathname === REVVED_HOME || pathname.startsWith(`${REVVED_HOME}/`);
/** The RevvedUp page that stands in for a standard one, where there is one. */
const revved = (href: string) => (href === "/" ? REVVED_HOME : /^\/(services|service-area|software)(\/|$)/.test(href) ? REVVED_HOME + href : href);
/** And back. The property report only exists in the RevvedUp version. */
const standard = (pathname: string) => (/^\/revvedup\/(services|service-area|software)(\/|$)/.test(pathname) ? pathname.slice(REVVED_HOME.length) : "/");

export function useRevved() {
  const pathname = usePathname();
  const saved = useSyncExternalStore(subscribe, read, () => false);
  return saved || isRevved(pathname);
}

/** Home is the standard page, or the RevvedUp one while the switch is on. */
export const useHomeHref = () => (useRevved() ? REVVED_HOME : "/");

/** A link to a page that has a RevvedUp version: goes to that one while the switch is on. */
export function RevvLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link href={useRevved() ? revved(href) : href} {...props} />;
}

export function HomeLink(props: Omit<ComponentProps<typeof Link>, "href">) {
  return <RevvLink href="/" {...props} />;
}

/**
 * Prototype only: flips between the current version and the RevvedUp version,
 * and remembers the choice on the device. The two are separate routes, so the
 * standard site carries none of the film. Hidden once the site is indexed
 * (see app/layout.tsx) and on the consultation form.
 */
export function RevvSwitch() {
  const pathname = usePathname();
  const router = useRouter();
  const on = useRevved();
  const twin = revved(pathname);
  const other = on ? (isRevved(pathname) ? standard(pathname) : null) : twin === pathname ? REVVED_HOME : twin;

  useEffect(() => { if (isRevved(pathname)) write(true); }, [pathname]); // opened from a shared link

  if (pathname === "/consult") return null;
  const flip = () => {
    write(!on);
    if (other) router.push(other);
  };
  return (
    <aside aria-label="Prototype version">
      <button type="button" role="switch" aria-checked={on} className="revv-switch" onClick={flip}
        onPointerEnter={() => { if (other) router.prefetch(other); }}>
        <span className="revv-track" aria-hidden="true"><span /></span>
        RevvedUp
      </button>
    </aside>
  );
}
