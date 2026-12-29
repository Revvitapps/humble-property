import type { Metadata } from "next";
import { HomeIntro } from "@/components/home-intro";
import { HomeSections } from "@/components/home-sections";
import { PropertyCheck } from "@/components/property-check";
import { Film } from "@/components/signature/film";
import { Still } from "@/components/signature/poster";
import { services } from "@/data/services";
import { team } from "@/data/team";

/** The RevvedUp home: the same page as "/", with one continuous film of a property running behind the opening and the property check. */
export const metadata: Metadata = {
  title: "RevvedUp version",
  alternates: { canonical: "/" },
  robots: { index: false, follow: false },
};

export default function RevvedUpHome() {
  return (
    <>
      <HomeIntro />
      <div className="film-hero on-dark">
        <Film still={<Still />} />
        <PropertyCheck services={services} lead={team[0]} report />
      </div>
      <HomeSections />
    </>
  );
}
