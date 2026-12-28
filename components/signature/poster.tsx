import { getImageProps } from "next/image";

/** The first frame of the walk as a still image: the largest paint, and all there is without WebGL. */
export function TourPoster() {
  const common = { alt: "", sizes: "100vw", quality: 70 as const };
  const { props: { srcSet: desktop } } = getImageProps({ ...common, src: "/signature/poster-desktop.jpg", width: 2400, height: 1350 });
  const { props: { srcSet: phone, ...rest } } = getImageProps({ ...common, src: "/signature/poster-phone.jpg", width: 1080, height: 2340, loading: "eager", fetchPriority: "high" });
  return (
    <picture>
      <source media="(min-width: 900px)" srcSet={desktop} sizes="100vw" />
      <source srcSet={phone} sizes="100vw" />
      <img {...rest} alt="" className="tour-poster" />
    </picture>
  );
}
