import { site, usableWishlistEyebrow } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useWishlistEyebrow() {
  return useSiteLine("wishlisteyebrow", site.wishlistEyebrow, usableWishlistEyebrow);
}
