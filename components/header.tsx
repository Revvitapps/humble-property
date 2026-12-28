import Image from "next/image";
import { Phone } from "lucide-react";
import { HomeLink } from "@/components/revv-switch";
import { business } from "@/data/business";

export function Header() {
  return (
    <header className="site-header on-dark">
      <HomeLink className="logo" aria-label={`${business.name}, home`}>
        <Image src="/brand/hpig-logo.png" alt="" width={52} height={46} preload />
        <span>
          Humble Property
          <br />
          Integrity Group
        </span>
      </HomeLink>
      <a href={business.phoneHref} className="header-call" aria-label={`Call ${business.phone}`}>
        <Phone size={16} aria-hidden="true" />
        <span className="num">{business.phone}</span>
        <span className="label">Call</span>
      </a>
    </header>
  );
}
