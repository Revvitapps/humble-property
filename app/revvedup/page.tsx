import type { Metadata } from "next";
import { HomeSections } from "@/components/home-sections";
import { Still } from "@/components/signature/poster";
import { SHOTS } from "@/components/signature/shots";
import { Tour } from "@/components/signature/tour";
import { services } from "@/data/services";
import { team } from "@/data/team";

/** The RevvedUp home: the same business, words and next step as "/", with the film as its hero. */
export const metadata: Metadata = {
  title: "RevvedUp version",
  alternates: { canonical: "/" },
  robots: { index: false, follow: false },
};

export default function RevvedUpHome() {
  return (
    <>
      <Tour services={services} lead={team[0]} stills={SHOTS.map((shot) => <Still key={shot} shot={shot} />)} />
      <HomeSections />
    </>
  );
}
