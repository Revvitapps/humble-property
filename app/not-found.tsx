import Link from "next/link";
import { PageIntro } from "@/components/page-intro";

export default function NotFound() {
  return (
    <PageIntro eyebrow="404" title="That page isn’t here." lead="It may have moved when the site was rebuilt.">
      <div className="hero-actions" style={{ marginTop: 24 }}>
        <Link href="/" className="btn btn-sage">Go home</Link>
        <Link href="/consult" className="btn btn-ghost">Request a free consultation</Link>
      </div>
    </PageIntro>
  );
}
