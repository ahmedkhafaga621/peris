import { site, usableFaqEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useFaqEyebrow() {
  return useSiteLine("faqeyebrow", site.faqEyebrow, usableFaqEyebrow);
}
