import { useQuery } from "@tanstack/react-query";
import { products as houseProducts, type Product } from "@/data/catalog";

async function fetchProducts(): Promise<Product[]> {
  const response = await fetch("/api/v1/products");
  if (!response.ok) throw new Error("catalog unavailable");
  const body = (await response.json()) as { products: Product[] };
  return body.products.map((product) => {
    const fallback = houseProducts.find((item) => item.slug === product.slug);
    // Live API images only — do not fill empty galleries with house /media shots.
    const images = product.images?.length > 0 ? product.images : [];
    return {
      ...product,
      images,
      compareAtFils: product.compareAtFils ?? undefined,
      nameAr: product.nameAr || fallback?.nameAr,
      nameRu: product.nameRu || fallback?.nameRu,
      descriptionAr: product.descriptionAr || fallback?.descriptionAr,
      descriptionRu: product.descriptionRu || fallback?.descriptionRu,
      colors: product.colors.map((color) => {
        const known = fallback?.colors.find(
          (item) => item.name.toLowerCase() === color.name.toLowerCase(),
        );
        return {
          ...color,
          nameAr: color.nameAr || known?.nameAr,
          nameRu: color.nameRu || known?.nameRu,
        };
      }),
    };
  });
}

export function useProductsQuery() {
  return useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
    // No hardcoded placeholder — that painted the house catalog first, then
    // swapped to the live API and made the homepage look like it loaded twice.
    retry: 1,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  });
}

export function useProducts() {
  const query = useProductsQuery();
  if (query.data) return query.data;
  if (query.isError) return houseProducts;
  return [];
}

export function useProductsLoading() {
  const query = useProductsQuery();
  return query.isPending && !query.data;
}
