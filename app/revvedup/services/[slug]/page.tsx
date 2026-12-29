import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetails, ServiceHeroCopy } from "@/components/service-parts";
import { Film } from "@/components/signature/film";
import { Still } from "@/components/signature/poster";
import { WatchVideo } from "@/components/watch-video";
import { cloudWorkforce as tcw } from "@/data/cloud-workforce";
import { getService, services } from "@/data/services";

/** Which scene of the film (render/shots.py) stands for each service. */
const scenes: Record<string, string> = {
  "community-association-consulting": "association",
  "remote-support": "remote",
  "interim-management": "interim",
  "business-operations": "business",
  "pool-property": "pool",
  "technology-systems": "software", // cut from April's own video, which this page also plays in full
};

export const dynamicParams = false;
export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/revvedup/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  return s ? { title: s.title, description: s.short, alternates: { canonical: `/services/${s.slug}` }, robots: { index: false, follow: false } } : {};
}

/** The RevvedUp service page: the same page as /services/…, over its own moving scene. */
export default async function RevvedUpServicePage({ params }: PageProps<"/revvedup/services/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const scene = scenes[service.slug];
  const herVideo = scene === "software";
  return (
    <>
      <div className={`film-hero film-service on-dark${herVideo ? " film-software" : ""}`}>
        <Film key={scene} name={scene} still={<Still name={scene} />} />
        <section className="wrap service-copy">
          <ServiceHeroCopy service={service} action={herVideo ? <WatchVideo title="The Cloud Workforce" {...tcw.video} /> : null} />
          {herVideo && !tcw.confirmedByClient ? <p><span className="placeholder">[TO CONFIRM: April to approve this video before launch]</span></p> : null}
        </section>
      </div>
      <ServiceDetails service={service} />
    </>
  );
}
