import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import { ABAYA_LENGTHS, formatAed } from "@peris/shared";
import { type Product } from "@/data/catalog";
import { useProducts, useProductsQuery } from "@/hooks/useProducts";
import { productWhatsAppMessage, whatsappHref } from "@/data/site";
import { useAskPiece } from "@/hooks/useAskPiece";
import { useProductPrefill } from "@/hooks/useProductPrefill";
import { useWhatsApp } from "@/hooks/useWhatsApp";
import { useSkuLabel } from "@/hooks/useSkuLabel";
import { useSeo } from "@/lib/seo";
import { useCart } from "@/store/useCart";
import { useSession } from "@/store/useSession";
import { useWishlist } from "@/store/useWishlist";
import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { VariantPicker, emptySelection } from "@/components/VariantPicker";
import type { StoreOutletContext } from "@/layouts/StoreLayout";
import { galleryForColor, primaryImageForColor } from "@/lib/productImages";
import { localizeFabricName } from "@/hooks/useFabrics";
import { pickLocalizedField, useLocale, useT } from "@/lib/locale";

function lengthLine(
  lengths: readonly number[],
  t: (key: string, vars?: Record<string, string | number>) => string,
) {
  const sorted = [...lengths].sort((a, b) => a - b);
  const low = sorted[0];
  const high = sorted[sorted.length - 1];
  return low === high
    ? t("product.lengthOne", { low })
    : t("product.lengthRange", { low, high });
}

export function ProductPage() {
  const t = useT();
  const { locale } = useLocale();
  const { slug = "" } = useParams();
  const productsQuery = useProductsQuery();
  const catalog = useProducts();
  const product = catalog.find((item) => item.slug === slug);
  const add = useCart((state) => state.add);
  const saved = useWishlist((state) =>
    product ? state.ids.includes(product.id) : false,
  );
  const toggle = useWishlist((state) => state.toggle);
  const { openQuickView } = useOutletContext<StoreOutletContext>();
  const whatsapp = useWhatsApp();
  const productPrefill = useProductPrefill();
  const askPiece = useAskPiece();
  const skuLabel = useSkuLabel();
  const navigate = useNavigate();
  const [selection, setSelection] = useState(() =>
    product ? emptySelection(product) : null,
  );
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);
  const [recent, setRecent] = useState<Product[]>([]);

  const seoName = product
    ? pickLocalizedField(locale, product.name, product.nameAr, product.nameRu)
    : "";
  const seoDescription = product
    ? pickLocalizedField(
        locale,
        product.description,
        product.descriptionAr,
        product.descriptionRu,
      )
    : "";
  useSeo(
    product ? `${seoName} — PERIS` : t("product.seoPiece"),
    seoDescription || t("product.seoFallback"),
  );

  useEffect(() => {
    if (!product) return;
    setSelection(emptySelection(product));
    setMessage("");
    setMessageError(false);
    const key = "peris-recent";
    const current = JSON.parse(sessionStorage.getItem(key) ?? "[]") as string[];
    const previous = current.filter((item) => item !== product.slug);
    setRecent(
      previous
        .map((item) => catalog.find((product) => product.slug === item))
        .filter((item): item is Product => Boolean(item)),
    );
    sessionStorage.setItem(
      key,
      JSON.stringify([product.slug, ...previous].slice(0, 4)),
    );
  }, [product, catalog]);

  if (productsQuery.isPending) {
    return (
      <div className="wrap page-intro">
        <h1>{t("product.loading")}</h1>
      </div>
    );
  }

  if (!product || !selection) {
    return (
      <div className="wrap page-intro">
        <h1>{t("product.notFound")}</h1>
        <Link to="/shop" className="link-quiet">
          {t("product.returnShop")}
        </Link>
      </div>
    );
  }

  const available =
    !selection?.size || !product?.stock
      ? undefined
      : (product.stock.find(
          (item) =>
            item.color === selection.color && item.size === selection.size,
        )?.available ?? 0);

  const gallery = galleryForColor(product.images, selection.color);
  const cartImage = primaryImageForColor(product.images, selection.color);
  const displayName = pickLocalizedField(
    locale,
    product.name,
    product.nameAr,
    product.nameRu,
  );
  const displayDescription = pickLocalizedField(
    locale,
    product.description,
    product.descriptionAr,
    product.descriptionRu,
  );

  function place(goToCart: boolean) {
    const priceFils = product?.priceFils;
    if (priceFils == null) return;
    if (!selection?.size || !selection.lengthInches) {
      setMessage(t("product.chooseOptions"));
      setMessageError(true);
      return;
    }
    if (available !== undefined && selection.quantity > available) {
      setMessage(
        available < 1
          ? t("product.outOfStock")
          : t("product.onlyAvailable", { count: available }),
      );
      setMessageError(true);
      return;
    }
    add({
      productId: product!.id,
      slug: product!.slug,
      name: product!.name,
      nameAr: product!.nameAr,
      nameRu: product!.nameRu,
      image: cartImage?.src ?? product!.images[0]?.src ?? "",
      color: selection.color,
      size: selection.size,
      lengthInches: selection.lengthInches,
      quantity: selection.quantity,
      unitPriceFils: priceFils,
    });
    setMessage(t("product.added"));
    setMessageError(false);
    if (goToCart) navigate("/cart");
  }

  return (
    <div className="wrap" style={{ paddingTop: 36 }}>
      <div className="product-stage">
        <ProductGallery images={gallery} colorKey={selection.color || "all"} />
        <div className="buy-box">
          <p className="flag">
            {product.isNew
              ? t("product.flagNew")
              : product.isBestseller
                ? t("product.flagBestseller")
                : t("product.flagSample")}
          </p>
          <h1>{displayName}</h1>
          <p className="eyebrow">{skuLabel} {product.sku}</p>
          <p className="price">
            {product.priceFils == null ? null : (
              <span>{formatAed(product.priceFils)}</span>
            )}
            {product.priceFils != null && product.compareAtFils ? (
              <s>{formatAed(product.compareAtFils)}</s>
            ) : null}
          </p>
          <p>{displayDescription}</p>
          <p className="notice">
            {t("product.fabricLabel", {
              fabric: localizeFabricName(locale, product.fabric),
            })}{" "}
            {lengthLine(
              product.lengths?.length ? product.lengths : ABAYA_LENGTHS,
              t,
            )}
          </p>
          <VariantPicker
            product={product}
            value={selection}
            onChange={setSelection}
          />
          {available !== undefined ? (
            <p>
              {available < 1
                ? t("product.outOfStock")
                : t("product.available", { count: available })}
            </p>
          ) : null}
          {message ? (
            <p className={messageError ? "field-error" : "notice"}>{message}</p>
          ) : null}
          {product.priceFils == null ? (
            <p className="notice">{t("product.noPrice")}</p>
          ) : (
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-fill"
              disabled={available === 0}
              onClick={() => place(false)}
            >
              {t("product.addToBag")}
            </button>
            <button
              type="button"
              className="btn btn-line"
              disabled={available === 0}
              onClick={() => place(true)}
            >
              {t("product.buyNow")}
            </button>
          </div>
          )}
          <button
            type="button"
            className="link-quiet"
            style={{ justifySelf: "start" }}
            onClick={() => toggle(product.id)}
          >
            {saved ? t("product.wishlistSaved") : t("product.wishlistAdd")}
          </button>
          <a
            className="link-quiet"
            href={whatsappHref(
              productWhatsAppMessage(
                productPrefill,
                displayName,
                window.location.href,
              ),
              whatsapp,
            )}
            target="_blank"
            rel="noreferrer"
          >
            {askPiece}
          </a>
          <p className="notice">{t("product.deliveryNotice")}</p>
          <Link to="/size-guide" className="link-quiet">
            {t("product.sizeGuide")}
          </Link>
        </div>
      </div>
      <PieceNote slug={product.slug} />
      {recent.length > 0 ? (
        <section style={{ paddingBottom: 72 }}>
          <div className="section-head">
            <h2>{t("product.recently")}</h2>
          </div>
          <div className="product-grid">
            {recent.map((item) =>
              item ? (
                <ProductCard
                  key={item.id}
                  product={item}
                  onQuickView={openQuickView}
                />
              ) : null,
            )}
          </div>
        </section>
      ) : (
        <section style={{ paddingBottom: 72 }}>
          <div className="section-head">
            <h2>{t("product.also")}</h2>
          </div>
          <div className="product-grid">
            {catalog
              .filter((item) => item.id !== product.id)
              .map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onQuickView={openQuickView}
                />
              ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PieceNote({ slug }: { slug: string }) {
  const t = useT();
  const user = useSession((state) => state.user);
  const token = useSession((state) => state.accessToken);
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [reviews, setReviews] = useState<
    { id: string; body: string; name: string; rating: number }[]
  >([]);

  useEffect(() => {
    let gone = false;
    void fetch(`/api/v1/products/${encodeURIComponent(slug)}/reviews`)
      .then(async (response) => {
        const payload = (await response.json().catch(() => ({}))) as {
          reviews?: {
            id: string;
            body: string;
            name: string;
            rating: number;
          }[];
        };
        if (!response.ok) throw new Error("missing");
        return payload.reviews ?? [];
      })
      .then((rows) => {
        if (!gone) setReviews(rows);
      })
      .catch(() => {
        if (!gone) setReviews([]);
      });
    return () => {
      gone = true;
    };
  }, [slug, note]);

  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="section-head">
        <h2>{t("product.notes")}</h2>
      </div>
      {reviews.length > 0 ? (
        <div className="quotes">
          {reviews.map((review) => (
            <article key={review.id}>
              <p>{review.body}</p>
              <span className="eyebrow">
                {t("product.ratingOf", {
                  name: review.name,
                  rating: review.rating,
                })}
              </span>
            </article>
          ))}
        </div>
      ) : null}
      {user && token ? (
        <form
          className="stack-form"
          style={{ maxWidth: 560, marginTop: 24 }}
          onSubmit={(event) => {
            event.preventDefault();
            if (rating < 1) {
              setNote(t("product.noteRating"));
              return;
            }
            if (body.trim().length < 8) {
              setNote(t("product.noteBody"));
              return;
            }
            setPending(true);
            setNote("");
            void fetch(`/api/v1/products/${encodeURIComponent(slug)}/reviews`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ rating, body: body.trim() }),
            })
              .then(async (response) => {
                const payload = (await response.json().catch(() => ({}))) as {
                  error?: string;
                };
                if (!response.ok)
                  throw new Error(payload.error ?? t("product.noteSaveFail"));
                setBody("");
                setRating(0);
                setNote(t("product.notePending"));
              })
              .catch((error: unknown) =>
                setNote(
                  error instanceof Error
                    ? error.message
                    : t("product.noteSaveFail"),
                ),
              )
              .finally(() => setPending(false));
          }}
        >
          <p>{t("product.notePrompt")}</p>
          <div>
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className="btn btn-line"
                aria-label={t("product.rateAria", { value })}
                aria-pressed={rating === value}
                onClick={() => setRating(value)}
              >
                {value}
              </button>
            ))}
          </div>
          <label className="field">
            <span>{t("product.noteLabel")}</span>
            <textarea
              aria-label="Note for this piece"
              value={body}
              onChange={(event) => setBody(event.target.value)}
            />
          </label>
          {note ? <p className="notice">{note}</p> : null}
          <button type="submit" className="btn btn-line" disabled={pending}>
            {t("product.noteSubmit")}
          </button>
        </form>
      ) : (
        <p>
          <Link to="/account/login">{t("product.noteSignIn")}</Link>
        </p>
      )}
    </section>
  );
}
