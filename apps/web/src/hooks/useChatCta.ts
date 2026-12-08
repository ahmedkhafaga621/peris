import { site, usableChatCta } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useChatCta() {
  return useSiteLine("chatcta", site.chatCta, usableChatCta);
}
