import Link from "next/link";
import Image from "next/image";
import { business } from "@/data/business";
import { services } from "@/data/services";

export function Footer() {
  return (
    <footer className="site-footer wrap on-dark">
      <div className="footer-grid">
        <div>
          <Image src="/brand/hpig-logo.png" alt={business.name} width={120} height={105} />
          <p className="muted" style={{ marginTop: 16, maxWidth: "36ch" }}>{business.tagline}</p>
          <p style={{ marginTop: 16 }}>
            <a href={business.phoneHref}>{business.phone}</a>
            <br />
            <a href={business.emailHref} style={{ wordBreak: "break-all" }}>{business.email}</a>
          </p>
        </div>
        <nav aria-label="Services">
          <h2>Services</h2>
          <ul>
            {services.map((s) => (
              <li key={s.slug}><Link href={`/services/${s.slug}`}>{s.title}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Service area</h2>
          <ul>
            {business.counties.map((c) => (
              <li key={c}><Link href="/service-area">{c} County</Link></li>
            ))}
          </ul>
          <h2 style={{ marginTop: 24 }}>More</h2>
          <ul>
            <li><Link href="/team">Our team</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/privacy">Privacy policy</Link></li>
            <li><Link href="/accessibility">Accessibility statement</Link></li>
          </ul>
        </div>
      </div>
      <div className="footer-base">
        <span>© {new Date().getFullYear()} {business.name}</span>
        <span className="revvit-credit">
          Concept prototype by <a href="https://revvit.io">Revvit</a>
        </span>
      </div>
    </footer>
  );
}
