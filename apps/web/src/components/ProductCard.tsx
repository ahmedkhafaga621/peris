import { Link } from "react-router-dom";
import { formatAed } from "@peris/shared";
import type { CatalogImage, Product } from "@/data/catalog";
import { pickLocalizedField, useLocale, useT } from "@/lib/locale";
import { galleryForColor } from "@/lib/productImages";
import { useWishlist } from "@/store/useWishlist";
import { IconBag, IconHeart } from "./Icons";
import { MediaImg } from "./MediaImg";

/** Neutral brand mark — never another piece's photograph. */
const placeholderImage: CatalogImage = {
  src: "/brand/peris-burgundy.png",
  alt: "",
  position: "center",
};

type ProductCardProps = {
  product: Product;
  onQuickView: (product: Product) => void;
};

/** Alternate closer shots when a product only has one uploaded image. */
const hoverFallback: Record<string, CatalogImage> = {
  "/media/zahra-1.jpg": { src: "/media/zahra-2.jpg", alt: "", position: "center" },
  "/media/lina-1.jpg": { src: "/media/lina-2.jpg", alt: "", position: "center" },
  "/media/hala-1.jpg": { src: "/media/hala-2.jpg", alt: "", position: "center" },
  "/media/yasmin-1.jpg": { src: "/media/yasmin-2.jpg", alt: "", position: "center" },
  "/media/hero-1.jpg": { src: "/media/hero-2.jpg", alt: "", position: "center" },
  "/media/flowing.jpg": { src: "/media/floral.jpg", alt: "", position: "center" },
  "/media/floral.jpg": { src: "/media/flowing.jpg", alt: "", position: "center top" },
  "/media/gray.jpg": { src: "/media/hero-5.jpg", alt: "", position: "center" },
};

function cardImages(product: Product) {
  const defaultColor = product.colors[0]?.name;
  const gallery = galleryForColor(product.images, defaultColor);
  const primary = gallery[0] ?? product.images[0];
  const secondary =
    gallery[1] ??
    product.images.find((image) => image.src !== primary?.src) ??
    (primary
      ? hoverFallback[primary.src] ?? {
          src: primary.src,
          alt: "",
          position: "center 18%",
        }
      : undefined);
  return { primary, secondary };
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const t = useT();
  const { locale } = useLocale();
  const name = pickLocalizedField(locale, product.name, product.nameAr, product.nameRu);
  const saved = useWishlist((state) => state.ids.includes(product.id));
  const toggle = useWishlist((state) => state.toggle);
  const shots = cardImages(product);
  const primary = shots.primary ?? placeholderImage;
  const secondary = shots.secondary;
  const sameShot = !secondary || secondary.src === primary.src;
  const flag = product.isNew
    ? t("product.flagNew")
    : product.isBestseller
      ? t("product.flagBestseller")
      : "";

  return (
    <article className="product-card">
      <div className="frame">
        <Link
          to={`/product/${product.slug}`}
          className="product-media"
          tabIndex={-1}
          aria-label={name}
        >
          <span className="product-media__hover" aria-hidden="true">
            <MediaImg
              src={(secondary ?? primary).src}
              fallback={placeholderImage.src}
              alt=""
              loading="lazy"
              className={sameShot ? "product-media__closer" : undefined}
              style={{ objectPosition: (secondary ?? primary).position ?? "center" }}
            />
          </span>
          <span className="product-media__primary">
            <MediaImg
              src={primary.src}
              fallback={placeholderImage.src}
              alt={primary.alt}
              style={{ objectPosition: primary.position }}
            />
          </span>
        </Link>
        <button
          type="button"
          className="wish"
          aria-pressed={saved}
          aria-label={saved ? t("product.unsave", { name }) : t("product.save", { name })}
          onClick={() => toggle(product.id)}
          style={{ color: saved ? "#751629" : "#1c1614" }}
        >
          <IconHeart filled={saved} />
        </button>
        <div className="card-tools">
          <button type="button" className="card-tools__text" onClick={() => onQuickView(product)}>
            {t("product.quickView")}
          </button>
          <button
            type="button"
            className="card-tools__bag"
            aria-label={t("product.addToBag")}
            onClick={() => onQuickView(product)}
          >
            <IconBag size={16} />
          </button>
        </div>
      </div>
      <div className="product-meta">
        {flag ? <p className="flag">{flag}</p> : null}
        <h3>
          <Link to={`/product/${product.slug}`}>{name}</Link>
        </h3>
        <p className="price">
          {product.priceFils == null ? null : (
            <span>{formatAed(product.priceFils)}</span>
          )}
          {product.priceFils != null && product.compareAtFils ? (
            <s>{formatAed(product.compareAtFils)}</s>
          ) : null}
        </p>
        <div className="swatches" aria-label={t("variant.color")}>
          {product.colors.map((color) => (
            <span
              key={color.id ?? color.name}
              className="swatch"
              style={{ background: color.hex }}
              title={pickLocalizedField(locale, color.name, color.nameAr, color.nameRu)}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
