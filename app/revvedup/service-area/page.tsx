import type { Metadata } from "next";
import { metadata as standard } from "@/app/service-area/page";
import { ServiceArea } from "@/components/service-area";

export const metadata: Metadata = { ...standard, robots: { index: false, follow: false } };

/** The RevvedUp service area: no film here (an invented building could pass for a local one); the counties light up one by one. */
export default function RevvedUpServiceAreaPage() {
  return <ServiceArea tour />;
}
