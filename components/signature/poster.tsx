import { getImageProps } from "next/image";

/** The film's first frame. It is the largest paint, and all there is when nothing may move. */
export function Still({ name = "film" }: { name?: string }) {
  const common = { alt: "", sizes: "100vw", quality: 70 as const };
  const { props: { srcSet: wide } } = getImageProps({ ...common, src: `/signature/${name}-wide.jpg`, width: 1920, height: 1080 });
  const { props: { srcSet: tall, ...rest } } = getImageProps({ ...common, src: `/signature/${name}-tall.jpg`, width: 810, height: 1080, loading: "eager", fetchPriority: "high" });
  return (
    <picture>
      <source media="(min-width: 900px)" srcSet={wide} sizes="100vw" />
      <source srcSet={tall} sizes="100vw" />
      <img {...rest} alt="" className="film-still" />
    </picture>
  );
}
