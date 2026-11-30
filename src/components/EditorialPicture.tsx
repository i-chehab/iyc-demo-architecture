import { EDITORIAL, editorialSrc, editorialSrcSet, type EditorialId } from "@/lib/editorial";

/**
 * Responsive AI-generated editorial image: AVIF first, WebP fallback, real intrinsic size (no layout
 * shift), documented focal point for cropped placements. Never used for model-exact views; always
 * shown next to an `AiBadge` and/or a caption that says what it is.
 */
export default function EditorialPicture({
  id,
  alt,
  sizes,
  priority = false,
}: {
  id: EditorialId;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  const a = EDITORIAL[id];
  return (
    <picture data-editorial={id}>
      <source type="image/avif" srcSet={editorialSrcSet(id, "avif")} sizes={sizes} />
      <img
        src={editorialSrc(id, a.widths[a.widths.length - 1])}
        srcSet={editorialSrcSet(id)}
        sizes={sizes}
        alt={alt}
        width={a.w}
        height={a.h}
        style={{ objectPosition: a.focus }}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
    </picture>
  );
}

/** Small on-image label. Not aria-hidden: screen-reader users get the same disclosure. */
export function AiBadge({ label }: { label: string }) {
  return <span className="ai-badge">{label}</span>;
}
