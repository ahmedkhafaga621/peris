import { site, usableTestimonials } from "@/data/site";
import { useSiteLine } from "@/hooks/useSiteLine";

export function useTestimonials() {
  return useSiteLine("testimonials", site.testimonials, usableTestimonials);
}
