import { getImageProps } from "next/image";
import { SHOTS } from "./shots";

/** The first frame of a shot. The overview's is the largest paint, and all there is when nothing may move. */
export function Still({ shot }: { shot: (typeof SHOTS)[number] }) {
  const opening = shot === SHOTS[0];
  const common = { alt: "", sizes: "100vw", quality: 70 as const };
  const { props: { srcSet: wide } } = getImageProps({ ...common, src: `/signature/${shot}-wide.jpg`, width: 1920, height: 1080 });
  const { props: { srcSet: tall, ...rest } } = getImageProps({ ...common, src: `/signature/${shot}-tall.jpg`, width: 810, height: 1080, loading: "eager", fetchPriority: opening ? "high" : "low" });
  return (
    <picture>
      <source media="(min-width: 900px)" srcSet={wide} sizes="100vw" />
      <source srcSet={tall} sizes="100vw" />
      <img {...rest} alt="" className="tour-poster" />
    </picture>
  );
}
