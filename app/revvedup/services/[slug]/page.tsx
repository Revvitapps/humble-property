import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetails, ServiceHeroCopy } from "@/components/service-parts";
import { Film } from "@/components/signature/film";
import { Still } from "@/components/signature/poster";
import { getService, services } from "@/data/services";

/** Which scene of the film (render/shots.py) stands for each service. */
const scenes: Record<string, string> = {
  "community-association-consulting": "association",
  "remote-support": "remote",
  "interim-management": "interim",
  "business-operations": "business",
  "pool-property": "pool",
  "technology-systems": "technology",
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
  return (
    <>
      <div className="film-hero film-service on-dark">
        <Film key={scene} name={scene} still={<Still name={scene} />} />
        <section className="wrap service-copy">
          <ServiceHeroCopy service={service} />
        </section>
      </div>
      <ServiceDetails service={service} />
    </>
  );
}
