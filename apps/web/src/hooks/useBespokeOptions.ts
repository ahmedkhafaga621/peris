import { useQuery } from "@tanstack/react-query";

export type BespokeColorOption = {
  name: string;
  nameAr?: string;
  nameRu?: string;
  hex: string;
};

export type BespokeOptions = {
  designs: string[];
  fabrics: string[];
  colors: BespokeColorOption[];
  lengths: number[];
};

async function fetchBespokeOptions(): Promise<BespokeOptions> {
  const response = await fetch("/api/v1/bespoke/options");
  if (!response.ok) throw new Error("bespoke options unavailable");
  const body = (await response.json()) as Partial<BespokeOptions> & {
    colors?: Array<string | BespokeColorOption>;
  };
  const colors = Array.isArray(body.colors)
    ? body.colors.map((color) =>
        typeof color === "string"
          ? { name: color, hex: "#161616" }
          : {
              name: color.name,
              nameAr: color.nameAr,
              nameRu: color.nameRu,
              hex: color.hex || "#161616",
            },
      )
    : [];
  return {
    designs: Array.isArray(body.designs) ? body.designs : [],
    fabrics: Array.isArray(body.fabrics) ? body.fabrics : [],
    colors,
    lengths: Array.isArray(body.lengths) ? body.lengths : [],
  };
}

export function useBespokeOptionsQuery() {
  return useQuery({
    queryKey: ["bespoke-options"],
    queryFn: fetchBespokeOptions,
    retry: 1,
    staleTime: 30_000,
    refetchOnMount: "always",
  });
}
