import { IMG_H, IMG_W, imgSrc, imgSrcSet, type ImageId } from "@/lib/images";

/** Responsive still: AVIF first, WebP fallback, intrinsic size to avoid layout shift. */
export default function Picture({
  id,
  alt,
  sizes,
  priority = false,
  className,
}: {
  id: ImageId;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={imgSrcSet(id, "avif")} sizes={sizes} />
      <img
        src={imgSrc(id, 1600)}
        srcSet={imgSrcSet(id)}
        sizes={sizes}
        alt={alt}
        width={IMG_W}
        height={IMG_H}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}
