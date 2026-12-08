import { site, usableSendWhatsApp } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSendWhatsApp() {
  return useSiteLine("sendwhatsapp", site.sendWhatsApp, usableSendWhatsApp);
}
