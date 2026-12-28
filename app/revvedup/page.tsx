import type { Metadata } from "next";
import { HomeSections } from "@/components/home-sections";
import { TourPoster } from "@/components/signature/poster";
import { Tour } from "@/components/signature/tour";
import { services } from "@/data/services";
import { team } from "@/data/team";

/** The RevvedUp home: the same business, words and next step as "/", with the 3D walk as its hero. */
export const metadata: Metadata = {
  title: "RevvedUp version",
  alternates: { canonical: "/" },
  robots: { index: false, follow: false },
};

export default function RevvedUpHome() {
  return (
    <>
      <Tour services={services} lead={team[0]} poster={<TourPoster />} />
      <HomeSections />
    </>
  );
}
