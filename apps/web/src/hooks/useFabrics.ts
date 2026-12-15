import { useQuery } from "@tanstack/react-query";
import { pickLocalizedField, useLocale } from "@/lib/locale";

export type HouseFabric = {
  name: string;
  description: string;
  imageUrl: string;
};

const fabricPortraits = new Map<
  string,
  {
    name: string;
    nameAr: string;
    nameRu: string;
    description: string;
    descriptionAr: string;
    descriptionRu: string;
    imageUrl: string;
  }
>([
  [
    "crepe",
    {
      name: "Crepe",
      nameAr: "كريب",
      nameRu: "Креп",
      description: "Light and fluid, with a soft fall.",
      descriptionAr: "خفيف وانسيابي بسقوط ناعم.",
      descriptionRu: "Лёгкий и текучий, с мягким падением.",
      imageUrl: "/media/fabric-crepe.jpg",
    },
  ],
  [
    "nida",
    {
      name: "Nida",
      nameAr: "نيدا",
      nameRu: "Нида",
      description: "Firm and smooth, holding a clean line.",
      descriptionAr: "متماسك وناعم يحافظ على خطاً نظيفاً.",
      descriptionRu: "Плотный и гладкий, держит чистую линию.",
      imageUrl: "/media/fabric-nida.jpg",
    },
  ],
  [
    "silk blend",
    {
      name: "Silk blend",
      nameAr: "مزيج حرير",
      nameRu: "Шёлковая смесь",
      description: "A quiet sheen for evening.",
      descriptionAr: "لمعة هادئة للمساء.",
      descriptionRu: "Тихий блеск для вечера.",
      imageUrl: "/media/fabric-silk.jpg",
    },
  ],
  [
    "linen blend",
    {
      name: "Linen blend",
      nameAr: "مزيج كتان",
      nameRu: "Льняная смесь",
      description: "Dry and breathable for the day.",
      descriptionAr: "جاف ومتنفس للنهار.",
      descriptionRu: "Сухой и дышащий для дня.",
      imageUrl: "/media/fabric-linen.jpg",
    },
  ],
  [
    "sample crepe",
    {
      name: "Sample crepe",
      nameAr: "كريب نموذجي",
      nameRu: "Образец крепа",
      description: "Placeholder fabric until the house mill list is confirmed.",
      descriptionAr: "قماش مؤقت حتى تُعتمد قائمة المورد.",
      descriptionRu: "Временная ткань до утверждения списка фабрик.",
      imageUrl: "",
    },
  ],
]);

type RawFabric = {
  name: string;
  nameAr?: string;
  nameRu?: string;
  description: string;
  descriptionAr?: string;
  descriptionRu?: string;
  imageUrl: string;
};

function present(name: string, description = "", imageUrl = ""): RawFabric {
  const known = fabricPortraits.get(name.trim().toLowerCase());
  return {
    name,
    nameAr: known?.nameAr,
    nameRu: known?.nameRu,
    description: description || known?.description || "",
    descriptionAr: known?.descriptionAr,
    descriptionRu: known?.descriptionRu,
    // Live upload only — do not substitute house /media fabric portraits.
    imageUrl: imageUrl || "",
  };
}

export function localizeFabricName(
  locale: "en" | "ar" | "ru",
  name: string,
) {
  const known = fabricPortraits.get(name.trim().toLowerCase());
  return pickLocalizedField(locale, name, known?.nameAr, known?.nameRu);
}

async function fetchFabrics(): Promise<RawFabric[]> {
  const response = await fetch("/api/v1/fabrics");
  if (!response.ok) throw new Error("fabrics unavailable");
  const body = (await response.json()) as { fabrics?: unknown };
  if (!Array.isArray(body.fabrics)) return [];
  return body.fabrics.flatMap((item) => {
    if (typeof item === "string") return [present(item)];
    if (!item || typeof item !== "object") return [];
    const row = item as {
      name?: unknown;
      description?: unknown;
      imageUrl?: unknown;
    };
    if (typeof row.name !== "string" || row.name.trim().length < 2) return [];
    return [
      present(
        row.name,
        typeof row.description === "string" ? row.description : "",
        typeof row.imageUrl === "string" ? row.imageUrl : "",
      ),
    ];
  });
}

export function useFabrics() {
  const { locale } = useLocale();
  const query = useQuery({
    queryKey: ["fabrics"],
    queryFn: fetchFabrics,
    retry: 1,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  });
  const rows = query.data ?? [];
  return rows.map((fabric) => ({
    name: pickLocalizedField(locale, fabric.name, fabric.nameAr, fabric.nameRu),
    description: pickLocalizedField(
      locale,
      fabric.description,
      fabric.descriptionAr,
      fabric.descriptionRu,
    ),
    imageUrl: fabric.imageUrl,
  }));
}
