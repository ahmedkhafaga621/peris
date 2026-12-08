import { site, usableConfirmationEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useConfirmationEyebrow() {
  return useSiteLine("confirmationeyebrow", site.confirmationEyebrow, usableConfirmationEyebrow);
}
