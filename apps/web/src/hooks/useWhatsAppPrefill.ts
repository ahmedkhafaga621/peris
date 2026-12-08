import { site, usableWhatsAppPrefill } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useWhatsAppPrefill() {
  return useSiteLine("whatsappprefill", site.whatsAppPrefill, usableWhatsAppPrefill);
}
