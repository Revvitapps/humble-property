import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Photo } from "@/components/photo";
import { ServiceDetails, ServiceHeroCopy } from "@/components/service-parts";
import { getService, services } from "@/data/services";

export const dynamicParams = false;
export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  return s ? { title: s.title, description: s.short, alternates: { canonical: `/services/${s.slug}` } } : {};
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  return (
    <>
      <section className="hero">
        <div className="hero-photo"><Photo src={service.photo} alt="" preload /></div>
        <div className="hero-inner wrap" style={{ minHeight: "min(62svh, 620px)" }}>
          <ServiceHeroCopy service={service} />
        </div>
      </section>

      <ServiceDetails service={service} />
    </>
  );
}
