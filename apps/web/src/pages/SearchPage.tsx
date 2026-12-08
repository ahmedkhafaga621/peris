import { useOutletContext, useSearchParams } from "react-router-dom";
import { useProducts } from "@/hooks/useProducts";
import { useSearchEyebrow } from "@/hooks/useSearchEyebrow";
import { useSeo } from "@/lib/seo";
import { useT } from "@/lib/locale";
import { ProductCard } from "@/components/ProductCard";
import type { StoreOutletContext } from "@/layouts/StoreLayout";

export function SearchPage() {
  const t = useT();
  const searchEyebrow = useSearchEyebrow();
  const [params] = useSearchParams();
  const query = params.get("q") ?? "";
  const catalog = useProducts();
  const needle = query.trim().toLowerCase();
  const results = needle
    ? catalog.filter((product) =>
        [product.name, product.sku, product.fabric, product.description, product.collection].join(" ").toLowerCase().includes(needle),
      )
    : catalog;
  const { openQuickView } = useOutletContext<StoreOutletContext>();
  useSeo(t("search.seo"));

  return (
    <div className="wrap" style={{ paddingBottom: 80 }}>
      <header className="page-intro">
        <p className="eyebrow">{searchEyebrow}</p>
        <h1>
          {query ? t("search.results", { query }) : t("search.title")}
        </h1>
      </header>
      {results.length === 0 ? (
        <p className="lede">{t("search.empty")}</p>
      ) : (
        <div className="product-grid">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={openQuickView} />
          ))}
        </div>
      )}
    </div>
  );
}
