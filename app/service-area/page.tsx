import type { Metadata } from "next";
import { ServiceArea } from "@/components/service-area";

export const metadata: Metadata = {
  alternates: { canonical: "/service-area" },
  title: "Service Area: Northwest Florida",
  description: "Humble Property Integrity Group serves associations and businesses in Okaloosa, Walton, Bay, Gulf, Santa Rosa and Escambia counties, Florida.",
};

export default function ServiceAreaPage() {
  return <ServiceArea />;
}
