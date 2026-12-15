import Image from "next/image";

type Props = {
  src?: string;
  alt: string;
  sizes?: string;
  preload?: boolean;
  className?: string;
};

/**
 * Serves the client's own photos through next/image (AVIF/WebP, sized per
 * viewport). With no photo it renders a branded plate, never a grey box.
 * The parent sets the box size and `position: relative`.
 */
export function Photo({ src, alt, sizes = "100vw", preload, className }: Props) {
  if (!src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={className}
        style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "linear-gradient(135deg, var(--navy), var(--navy-soft))" }}
      >
        <Image src="/brand/hpig-logo.png" alt="" width={120} height={105} style={{ opacity: 0.35 }} />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      quality={70}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      className={className}
      style={{ objectFit: "cover" }}
    />
  );
}
