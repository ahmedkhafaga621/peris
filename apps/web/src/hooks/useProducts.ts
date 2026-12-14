import { useQuery } from "@tanstack/react-query";
import { products as houseProducts, type Product } from "@/data/catalog";

async function fetchProducts(): Promise<Product[]> {
  const response = await fetch("/api/v1/products");
  if (!response.ok) throw new Error("catalog unavailable");
  const body = (await response.json()) as { products: Product[] };
  return body.products.map((product) => {
    const fallback = houseProducts.find((item) => item.slug === product.slug);
    const images =
      product.images?.length > 0 ? product.images : (fallback?.images ?? []);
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
    placeholderData: houseProducts,
    retry: 1,
    staleTime: 30_000,
    refetchOnMount: "always",
  });
}

export function useProducts() {
  const query = useProductsQuery();
  if (query.data) return query.data;
  if (query.isError) return houseProducts;
  return houseProducts;
}
