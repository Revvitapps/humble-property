import type { Metadata } from "next";
import { HomeIntro } from "@/components/home-intro";
import { HomeSections } from "@/components/home-sections";
import { PropertyCheck } from "@/components/property-check";
import { services } from "@/data/services";
import { team } from "@/data/team";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <HomeIntro />
      <PropertyCheck services={services} lead={team[0]} />
      <HomeSections />
    </>
  );
}
