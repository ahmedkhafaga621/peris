import { site, usableSubscribeButton } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useSubscribeButton() {
  return useSiteLine("subscribebtn", site.subscribeButton, usableSubscribeButton);
}
