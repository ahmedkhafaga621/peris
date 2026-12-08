import { site, usableNotFoundEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useNotFoundEyebrow() {
  return useSiteLine("notfoundeyebrow", site.notFoundEyebrow, usableNotFoundEyebrow);
}
