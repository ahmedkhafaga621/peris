import { Link, useOutletContext, useParams, useSearchParams } from "react-router-dom";
import { type Product } from "@/data/catalog";
import { useCategories } from "@/hooks/useCategories";
import { useAbode } from "@/hooks/useAbode";
import { useCommission } from "@/hooks/useCommission";
import { useShopEyebrow } from "@/hooks/useShopEyebrow";
import { useProducts, useProductsQuery } from "@/hooks/useProducts";
import { useCategoriesQuery } from "@/hooks/useCategories";
import { useSeo } from "@/lib/seo";
import { pickLocalizedField, useLocale, useT } from "@/lib/locale";
import { MediaImg } from "@/components/MediaImg";
import { ProductCard } from "@/components/ProductCard";
import type { StoreOutletContext } from "@/layouts/StoreLayout";

function sortProducts(list: Product[], sort: string) {
  const next = [...list];
  const amount = (product: Product) => product.priceFils ?? Number.POSITIVE_INFINITY;
  if (sort === "price-asc") return next.sort((a, b) => amount(a) - amount(b));
  if (sort === "price-desc") return next.sort((a, b) => (b.priceFils ?? -1) - (a.priceFils ?? -1));
  if (sort === "newest") return next.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
  return next.sort((a, b) => Number(Boolean(b.isBestseller)) - Number(Boolean(a.isBestseller)) || a.name.localeCompare(b.name));
}

export function ShopPage({ mode = "all" }: { mode?: "all" | "new" | "collection" | "index" }) {
  const t = useT();
  const { locale } = useLocale();
  const sorts = [
    { value: "featured", label: t("shop.sortFeatured") },
    { value: "newest", label: t("shop.sortNewest") },
    { value: "price-asc", label: t("shop.sortPriceAsc") },
    { value: "price-desc", label: t("shop.sortPriceDesc") },
  ] as const;
  const { openQuickView, shopBanner } = useOutletContext<StoreOutletContext>();
  const productsQuery = useProductsQuery();
  const categoriesQuery = useCategoriesQuery();
  const catalog = useProducts();
  const published = useCategories();
  const commission = useCommission();
  const abode = useAbode();
  const shopEyebrow = useShopEyebrow();
  const bespoke = published.find((item) => item.slug === "bespoke-designs");
  const { slug = "" } = useParams();
  const collection = published.find((item) => item.slug === slug);

  const title =
    mode === "new"
      ? t("nav.newArrivals")
      : mode === "index"
        ? t("nav.collections")
        : collection
          ? collection.name
          : t("nav.shop");

  useSeo(`${title} — PERIS`, t("shop.seoDescription"));

  const [params, setParams] = useSearchParams();
  const color = params.get("color") ?? "";
  const sort = params.get("sort") ?? "featured";

  const scoped =
    mode === "new"
      ? catalog.filter((product) => product.isNew)
      : mode === "collection"
        ? collection
          ? catalog.filter((product) => product.collection === collection.slug)
          : []
        : mode === "index"
          ? []
          : catalog;

  const colors = [...new Map(scoped.flatMap((product) => product.colors).map((item) => [item.name, item])).values()];
  const list = sortProducts(
    color ? scoped.filter((product) => product.colors.some((item) => item.name === color)) : scoped,
    sort,
  );

  function setFilter(key: "color" | "sort", value: string) {
    const next = new URLSearchParams(params);
    if (!value || (key === "sort" && value === "featured")) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  }

  return (
    <div style={{ paddingBottom: 80 }}>
      {mode === "all" ? (
        <div className="shop-banner">
          <MediaImg
            src={shopBanner}
            fallback="/media/shop-banner.png"
            alt={t("shop.bannerAlt")}
          />
        </div>
      ) : null}
      <div className="wrap">
      <header className="page-intro">
        <p className="eyebrow">{mode === "index" ? abode : shopEyebrow}</p>
        <h1>{title}</h1>
        <p className="lede" style={{ marginTop: 16 }}>
          {collection
            ? collection.description
            : mode === "new"
              ? t("shop.ledeNew")
              : t("shop.ledeDefault")}
        </p>
      </header>
      {mode === "index" ? (
        <div className="collection-grid" style={{ minHeight: 0 }}>
          {published
            .filter((item) => item.image)
            .map((item) => (
              <Link key={item.slug} to={`/collections/${item.slug}`} className="collection-tile">
                <MediaImg
                  src={item.image}
                  fallback="/brand/peris-burgundy.png"
                  alt=""
                  style={{ objectPosition: item.position }}
                />
                <div className="collection-copy">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </div>
              </Link>
            ))}
          {bespoke ? (
            <Link to="/bespoke" className="collection-tile collection-bespoke">
              <p className="eyebrow">{commission}</p>
              <h3>{bespoke.name}</h3>
              <p>{bespoke.description}</p>
            </Link>
          ) : null}
        </div>
      ) : mode === "collection" && !collection ? (
        <p>
          {t("shop.collectionMissing")}{" "}
          <Link to="/collections">{t("shop.viewCollections")}</Link>
        </p>
      ) : (
        <>
          <div className="shop-tools">
            <div className="shop-filters" role="group" aria-label={t("variant.color")}>
              <button type="button" aria-pressed={color === ""} onClick={() => setFilter("color", "")}>
                {t("shop.allColors")}
              </button>
              {colors.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  aria-pressed={color === item.name}
                  onClick={() => setFilter("color", item.name)}
                >
                  {pickLocalizedField(locale, item.name, item.nameAr, item.nameRu)}
                </button>
              ))}
            </div>
            <label className="shop-sort">
              {t("shop.sort")}
              <select value={sorts.some((item) => item.value === sort) ? sort : "featured"} onChange={(event) => setFilter("sort", event.target.value)}>
                {sorts.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {productsQuery.isPending || categoriesQuery.isPending ? (
            <p className="shop-empty">{t("shop.loading")}</p>
          ) : list.length === 0 ? (
            <p className="shop-empty">{t("shop.empty")}</p>
          ) : null}
          <div className={mode === "all" ? "product-grid product-grid--three" : "product-grid"}>
            {list.map((product) => (
              <ProductCard key={product.id} product={product} onQuickView={openQuickView} />
            ))}
          </div>
        </>
      )}
      </div>
    </div>
  );
}
