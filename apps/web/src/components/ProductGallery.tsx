import { useEffect, useRef, useState } from "react";
import type { CatalogImage } from "@/data/catalog";
import { useT } from "@/lib/locale";
import { MediaImg } from "./MediaImg";

type ProductGalleryProps = {
  images: CatalogImage[];
  colorKey?: string | null;
  className?: string;
};

export function ProductGallery({
  images,
  colorKey = "all",
  className = "",
}: ProductGalleryProps) {
  const t = useT();
  const [active, setActive] = useState(0);
  const thumbsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActive(0);
  }, [colorKey, images.length, images[0]?.src]);

  useEffect(() => {
    const root = thumbsRef.current;
    if (!root) return;
    const thumb = root.querySelector<HTMLElement>(`[data-thumb="${active}"]`);
    thumb?.scrollIntoView({
      behavior: "smooth",
      inline: "nearest",
      block: "nearest",
    });
  }, [active]);

  const emptyShot: CatalogImage = {
    src: "/brand/peris-burgundy.png",
    alt: "",
    position: "center",
  };
  const gallery: CatalogImage[] = images.length > 0 ? images : [emptyShot];
  const current = gallery[Math.min(active, gallery.length - 1)] ?? gallery[0];
  const canBrowse = gallery.length > 1;

  function step(delta: number) {
    setActive((index) => {
      const next = index + delta;
      if (next < 0) return gallery.length - 1;
      if (next >= gallery.length) return 0;
      return next;
    });
  }

  return (
    <div className={`gallery ${className}`.trim()} key={colorKey || "all"}>
      <div className="gallery-stage">
        <MediaImg
          key={`${current.id ?? current.src}-${current.color ?? "shared"}`}
          src={current.src}
          fallback="/brand/peris-burgundy.png"
          alt={current.alt}
          style={{ objectPosition: current.position }}
        />
        {canBrowse ? (
          <>
            <button
              type="button"
              className="gallery-nav gallery-nav--prev"
              aria-label={t("gallery.prev")}
              onClick={() => step(-1)}
            >
              ‹
            </button>
            <button
              type="button"
              className="gallery-nav gallery-nav--next"
              aria-label={t("gallery.next")}
              onClick={() => step(1)}
            >
              ›
            </button>
            <p className="gallery-count" aria-live="polite">
              {active + 1} / {gallery.length}
            </p>
          </>
        ) : null}
      </div>
      {canBrowse ? (
        <div className="gallery-thumbs" ref={thumbsRef} role="list">
          {gallery.map((image, index) => (
            <button
              key={`${image.id ?? image.src}-${index}`}
              type="button"
              role="listitem"
              data-thumb={index}
              className={
                index === active
                  ? "gallery-thumb is-active"
                  : "gallery-thumb"
              }
              aria-label={t("gallery.photo", { n: index + 1 })}
              aria-current={index === active ? "true" : undefined}
              onClick={() => setActive(index)}
            >
              <img
                src={image.src}
                alt=""
                style={{ objectPosition: image.position }}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
