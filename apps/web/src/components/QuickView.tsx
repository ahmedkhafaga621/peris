import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatAed } from "@peris/shared";
import type { Product } from "@/data/catalog";
import { galleryForColor, primaryImageForColor } from "@/lib/productImages";
import { pickLocalizedField, useLocale, useT } from "@/lib/locale";
import { useCart } from "@/store/useCart";
import { ProductGallery } from "./ProductGallery";
import { VariantPicker, emptySelection, type Selection } from "./VariantPicker";

type QuickViewProps = {
  product: Product | null;
  onClose: () => void;
};

export function QuickView({ product, onClose }: QuickViewProps) {
  const t = useT();
  const { locale } = useLocale();
  const add = useCart((state) => state.add);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelection(emptySelection(product));
    setMessage("");
    setMessageError(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  if (!product || !selection) return null;
  const gallery = galleryForColor(product.images, selection.color);
  const image =
    primaryImageForColor(product.images, selection.color) ?? product.images[0];

  function addToBag() {
    if (!product || product.priceFils == null || !selection?.size || !selection.lengthInches) {
      setMessage(t("product.chooseOptions"));
      setMessageError(true);
      return;
    }
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      nameAr: product.nameAr,
      nameRu: product.nameRu,
      image: image?.src ?? product.images[0]?.src ?? "",
      color: selection.color,
      size: selection.size,
      lengthInches: selection.lengthInches,
      quantity: selection.quantity,
      unitPriceFils: product.priceFils,
    });
    setMessage(t("product.added"));
    setMessageError(false);
  }

  const displayName = pickLocalizedField(
    locale,
    product.name,
    product.nameAr,
    product.nameRu,
  );

  return (
    <div className="dialog-back" role="presentation" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        onClick={(event) => event.stopPropagation()}
      >
        <ProductGallery
          className="gallery--dialog"
          images={gallery}
          colorKey={selection.color || "all"}
        />
        <div className="dialog-body">
          <button type="button" className="link-quiet" onClick={onClose} style={{ justifySelf: "start" }}>
            {t("quickView.close")}
          </button>
          <p className="flag">{t("product.flagSample")}</p>
          <h2 id="quick-view-title" style={{ margin: 0, fontWeight: 400, fontSize: 32, letterSpacing: "-0.02em" }}>
            {displayName}
          </h2>
          <p className="price">
            {product.priceFils == null ? null : (
              <span>{formatAed(product.priceFils)}</span>
            )}
            {product.priceFils != null && product.compareAtFils ? <s>{formatAed(product.compareAtFils)}</s> : null}
          </p>
          <VariantPicker product={product} value={selection} onChange={setSelection} />
          {message ? <p className={messageError ? "field-error" : "notice"}>{message}</p> : null}
          <div className="hero-actions">
            {product.priceFils == null ? null : (
            <button type="button" className="btn btn-fill" onClick={addToBag}>
              {t("product.addToBag")}
            </button>
            )}
            <Link to={`/product/${product.slug}`} className="btn btn-line" onClick={onClose}>
              {t("quickView.viewPiece")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
