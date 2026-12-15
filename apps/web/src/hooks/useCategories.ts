import { useQuery } from "@tanstack/react-query";
import { collections } from "@/data/catalog";
import { pickLocalizedField, useLocale } from "@/lib/locale";

export type HouseCollection = {
  slug: string;
  name: string;
  nameAr?: string;
  nameRu?: string;
  description: string;
  descriptionAr?: string;
  descriptionRu?: string;
  image?: string;
  position?: string;
};

/** Image positions only — not a product catalog fallback. */
const collectionVisuals = new Map<string, { image: string; position: string }>(
  collections.map((collection) => [
    collection.slug,
    { image: collection.image, position: collection.position },
  ]),
);

async function fetchCategories(): Promise<HouseCollection[]> {
  const response = await fetch("/api/v1/categories");
  if (!response.ok) throw new Error("collections unavailable");
  const body = (await response.json()) as {
    categories: {
      slug: string;
      name: string;
      nameAr?: string | null;
      nameRu?: string | null;
      description: string;
      descriptionAr?: string | null;
      descriptionRu?: string | null;
      imageUrl?: string | null;
    }[];
  };
  return body.categories.map((category) => {
    const visual = collectionVisuals.get(category.slug);
    const fallback = collections.find((item) => item.slug === category.slug);
    return {
      slug: category.slug,
      name: category.name,
      nameAr: category.nameAr || fallback?.nameAr,
      nameRu: category.nameRu || fallback?.nameRu,
      description: category.description,
      descriptionAr: category.descriptionAr || fallback?.descriptionAr,
      descriptionRu: category.descriptionRu || fallback?.descriptionRu,
      // Use only the live upload URL — never paint house /media shots first.
      image: category.imageUrl || undefined,
      position: visual?.position,
    };
  });
}

const houseCollections: HouseCollection[] = collections.map((collection) => ({
  slug: collection.slug,
  name: collection.name,
  nameAr: collection.nameAr,
  nameRu: collection.nameRu,
  description: collection.description,
  descriptionAr: collection.descriptionAr,
  descriptionRu: collection.descriptionRu,
  image: collection.image || undefined,
  position: collection.position,
}));

export function useCategoriesQuery() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    // Avoid flashing house collection visuals before the live API answers.
    retry: 1,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  });
}

export function useCategories() {
  const { locale } = useLocale();
  const query = useCategoriesQuery();
  const rows =
    query.data ?? (query.isError ? houseCollections : []);
  return rows.map((collection) => ({
    ...collection,
    name: pickLocalizedField(
      locale,
      collection.name,
      collection.nameAr,
      collection.nameRu,
    ),
    description: pickLocalizedField(
      locale,
      collection.description,
      collection.descriptionAr,
      collection.descriptionRu,
    ),
  }));
}
