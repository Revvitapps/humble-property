import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";
import { PageIntro } from "@/components/page-intro";
import { Markdown } from "@/components/markdown";

export const metadata: Metadata = { title: "Website Audit", robots: { index: false, follow: false } };

export default function AuditPage() {
  const source = readFileSync(path.join(process.cwd(), "content/AUDIT.md"), "utf8");
  return (
    <>
      <PageIntro eyebrow="For April Knight · Prepared by Revvit" title="What your website is losing, and the fix." />
      <section className="wrap section on-light" style={{ paddingTop: 32 }}>
        <Markdown source={source} />
      </section>
    </>
  );
}
