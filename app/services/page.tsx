import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { ServiceList, servicesIntro } from "@/components/service-list";
import { business } from "@/data/business";

export const metadata: Metadata = {
  alternates: { canonical: "/services" },
  title: "Services",
  description: "Community association consulting, remote administrative support, interim management, business operations, pool and property, and technology consulting in Northwest Florida.",
};

export default function ServicesPage() {
  return (
    <>
      <PageIntro {...servicesIntro} lead={business.intro} />
      <ServiceList />
    </>
  );
}
