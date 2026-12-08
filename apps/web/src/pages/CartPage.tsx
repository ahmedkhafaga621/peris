import { Link, useOutletContext } from "react-router-dom";
import { useSession } from "@/store/useSession";
import { formatAed } from "@peris/shared";
import { useBagEyebrow } from "@/hooks/useBagEyebrow";
import { useProducts } from "@/hooks/useProducts";
import { useSummaryEyebrow } from "@/hooks/useSummaryEyebrow";
import { useWishlistEyebrow } from "@/hooks/useWishlistEyebrow";
import { pickLocalizedField, useLocale, useT } from "@/lib/locale";
import { useSeo } from "@/lib/seo";
import { ProductCard } from "@/components/ProductCard";
import type { StoreOutletContext } from "@/layouts/StoreLayout";
import { cartSubtotal, useCart } from "@/store/useCart";
import { useWishlist } from "@/store/useWishlist";

export function CartPage() {
  const t = useT();
  const { locale } = useLocale();
  const bagEyebrow = useBagEyebrow();
  const summaryEyebrow = useSummaryEyebrow();
  const lines = useCart((state) => state.lines);
  const notice = useCart((state) => state.notice);
  const setQty = useCart((state) => state.setQty);
  const remove = useCart((state) => state.remove);
  useSeo(t("cart.seo"));
  const subtotal = cartSubtotal(lines);

  return (
    <div className="wrap" style={{ paddingBottom: 80 }}>
      <header className="page-intro">
        <p className="eyebrow">{bagEyebrow}</p>
        <h1>{t("cart.title")}</h1>
      </header>
      {lines.length === 0 ? (
        <div>
          <p className="lede">{t("cart.empty")}</p>
          <Link to="/shop" className="btn btn-fill" style={{ marginTop: 20 }}>
            {t("cart.emptyCta")}
          </Link>
        </div>
      ) : (
        <div className="split">
          <div>
            {lines.map((line) => (
              <article key={line.id} className="cart-line">
                <img src={line.image} alt="" />
                <div>
                  <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 400 }}>
                    <Link to={`/product/${line.slug}`}>
                      {pickLocalizedField(locale, line.name, line.nameAr, line.nameRu)}
                    </Link>
                  </h2>
                  <p className="notice" style={{ border: 0, padding: 0 }}>
                    {line.color} · {line.size} · {line.lengthInches} in
                  </p>
                  <div className="qty" style={{ marginTop: 12 }}>
                    <button
                      type="button"
                      aria-label={t("cart.qtyDecrease")}
                      onClick={() => setQty(line.id, line.quantity - 1)}
                    >
                      –
                    </button>
                    <span>{line.quantity}</span>
                    <button
                      type="button"
                      aria-label={t("cart.qtyIncrease")}
                      onClick={() => setQty(line.id, line.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="link-quiet"
                    style={{ marginTop: 12 }}
                    onClick={() => remove(line.id)}
                  >
                    {t("cart.remove")}
                  </button>
                </div>
                <strong style={{ fontWeight: 400 }}>
                  {formatAed(line.unitPriceFils * line.quantity)}
                </strong>
              </article>
            ))}
          </div>
          <aside>
            <p className="eyebrow">{summaryEyebrow}</p>
            <p className="page-title" style={{ fontSize: 36 }}>
              {formatAed(subtotal)}
            </p>
            <p className="notice">{t("cart.vatNotice")}</p>
            {notice ? <p className="notice">{notice}</p> : null}
            <Link to="/checkout" className="btn btn-fill">
              {t("cart.continue")}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export function WishlistPage() {
  const t = useT();
  const wishlistEyebrow = useWishlistEyebrow();
  const ids = useWishlistIds();
  const user = useSession((state) => state.user);
  useSeo(t("wishlist.seo"));
  return (
    <div className="wrap" style={{ paddingBottom: 80 }}>
      <header className="page-intro">
        <p className="eyebrow">{wishlistEyebrow}</p>
        <h1>{t("wishlist.title")}</h1>
        <p className="lede" style={{ marginTop: 16 }}>
          {user ? t("wishlist.ledeSignedIn") : t("wishlist.ledeGuest")}
        </p>
      </header>
      <WishlistGrid ids={ids} />
    </div>
  );
}

function useWishlistIds() {
  return useWishlist((state) => state.ids);
}

function WishlistGrid({ ids }: { ids: string[] }) {
  const t = useT();
  const { openQuickView } = useOutletContext<StoreOutletContext>();
  const saved = useProducts().filter((product) => ids.includes(product.id));
  if (saved.length === 0) {
    return (
      <div>
        <p className="lede">{t("wishlist.empty")}</p>
        <Link to="/shop" className="btn btn-line" style={{ marginTop: 20 }}>
          {t("wishlist.emptyCta")}
        </Link>
      </div>
    );
  }
  return (
    <div className="product-grid">
      {saved.map((product) => (
        <ProductCard key={product.id} product={product} onQuickView={openQuickView} />
      ))}
    </div>
  );
}
