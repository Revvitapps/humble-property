import { business } from "@/data/business";
import { services } from "@/data/services";
import { siteUrl } from "@/lib/site";

/** LocalBusiness + ProfessionalService JSON-LD built only from recovered facts. */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${siteUrl}/#business`,
    name: business.name,
    url: siteUrl,
    telephone: "+1-850-520-1280",
    email: business.email,
    slogan: business.tagline,
    description: `${business.headline}. ${business.intro}`,
    logo: `${siteUrl}/brand/hpig-logo.png`,
    image: `${siteUrl}/og-default.png`,
    founder: { "@type": "Person", name: business.founder.name, jobTitle: business.founder.title },
    areaServed: business.counties.map((c) => ({ "@type": "AdministrativeArea", name: `${c} County, Florida` })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.short } })),
    },
  };
}
