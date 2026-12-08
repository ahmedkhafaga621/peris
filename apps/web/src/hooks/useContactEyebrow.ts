import { site, usableContactEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useContactEyebrow() {
  return useSiteLine("contacteyebrow", site.contactEyebrow, usableContactEyebrow);
}
