import { site, usableAccountEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useAccountEyebrow() {
  return useSiteLine("accounteyebrow", site.accountEyebrow, usableAccountEyebrow);
}
