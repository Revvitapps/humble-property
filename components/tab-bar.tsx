"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ClipboardCheck, FileSearch, Home, LayoutGrid, Mail, MapPin, Menu, MessageCircle, Phone, Shield, Users, Accessibility, X, MonitorPlay } from "lucide-react";
import { RevvLink, useHomeHref } from "@/components/revv-switch";
import { business } from "@/data/business";

export const openAsk = () => window.dispatchEvent(new Event("hpig:ask"));

/**
 * App-style tab bar on every screen size. The free consultation, the thing
 * that turns into contracts, is the raised centre orb.
 */
export function TabBar() {
  const pathname = usePathname();
  const home = useHomeHref();
  const [more, setMore] = useState(false);
  const isActive = (href: string) => (href === home ? pathname === home : pathname.replace(/^\/revvedup(?=\/services)/, "").startsWith(href));

  useEffect(() => {
    if (!more) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMore(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [more]);

  const tab = (href: string, label: string, icon: React.ReactNode) => (
    <RevvLink href={href} className="tab" aria-current={isActive(href) ? "page" : undefined} onClick={() => setMore(false)}>
      {icon}
      <span>{label}</span>
    </RevvLink>
  );

  return (
    <>
      <nav className="tab-bar" aria-label="Main">
        {tab(home, "Home", <Home aria-hidden="true" />)}
        {tab("/services", "Services", <LayoutGrid aria-hidden="true" />)}
        <Link href="/consult" className="tab tab-orb" aria-current={isActive("/consult") ? "page" : undefined} onClick={() => setMore(false)}>
          <span className="orb"><ClipboardCheck aria-hidden="true" /></span>
          <span>Free consult</span>
        </Link>
        {tab("/team", "Team", <Users aria-hidden="true" />)}
        <button type="button" className="tab" aria-expanded={more} aria-controls="more-sheet" onClick={() => setMore((v) => !v)}>
          <Menu aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>
      {more ? (
        <>
          <div className="scrim" onClick={() => setMore(false)} aria-hidden="true" />
          <div id="more-sheet" className="sheet" role="dialog" aria-modal="true" aria-labelledby="more-title">
            <div className="sheet-handle" />
            <div className="sheet-head">
              <h2 id="more-title">More</h2>
              <button type="button" className="icon-btn" onClick={() => setMore(false)} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <ul className="sheet-links">
              <li><a href={business.phoneHref}><Phone aria-hidden="true" /> Call {business.phone}</a></li>
              <li><button type="button" onClick={() => { setMore(false); openAsk(); }}><MessageCircle aria-hidden="true" /> Ask a question</button></li>
              <li><RevvLink href="/software" onClick={() => setMore(false)}><MonitorPlay aria-hidden="true" /> Property software</RevvLink></li>
              <li><Link href="/contact" onClick={() => setMore(false)}><Mail aria-hidden="true" /> Contact</Link></li>
              <li><RevvLink href="/service-area" onClick={() => setMore(false)}><MapPin aria-hidden="true" /> Service area</RevvLink></li>
              <li><Link href="/audit" onClick={() => setMore(false)}><FileSearch aria-hidden="true" /> Website audit for April</Link></li>
              <li><Link href="/privacy" onClick={() => setMore(false)}><Shield aria-hidden="true" /> Privacy policy</Link></li>
              <li><Link href="/accessibility" onClick={() => setMore(false)}><Accessibility aria-hidden="true" /> Accessibility statement</Link></li>
            </ul>
          </div>
        </>
      ) : null}
    </>
  );
}
