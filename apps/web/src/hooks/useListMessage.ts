import { site, usableListMessage } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useListMessage() {
  return useSiteLine("listmsg", site.listMessage, usableListMessage);
}
