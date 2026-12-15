import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Outlet, useLocation } from "react-router-dom";
import { useMaintenance } from "@/hooks/useMaintenance";
import { useNotices } from "@/hooks/useNotices";
import { MaintenancePage } from "@/pages/HousePages";
import type { Product } from "@/data/catalog";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { QuickView } from "@/components/QuickView";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { useT } from "@/lib/locale";

type StorefrontSettings = {
  name: string;
  logo: string;
  email: string;
  themePrimary: string;
  themeIvory: string;
  homeHero: string;
  homeStory: string;
  shopBanner: string;
  locationsImage: string;
  footerLogo: string;
};

const defaultStorefrontSettings: StorefrontSettings = {
  name: "PERIS",
  logo: "/brand/peris-burgundy.png",
  email: "info@ljperis.com",
  themePrimary: "#751629",
  themeIvory: "#f8f7ee",
  homeHero: "/media/hero-1.jpg",
  homeStory: "/media/hero-2.jpg",
  shopBanner: "/media/shop-banner.png",
  locationsImage: "/media/shop-interior.png",
  footerLogo: "/brand/lamasat-logo.png",
};

/** Paint chrome immediately; leave media empty until the API answers. */
const pendingStorefrontSettings: StorefrontSettings = {
  ...defaultStorefrontSettings,
  homeHero: "",
  homeStory: "",
  shopBanner: "",
  locationsImage: "",
};

async function fetchStorefrontSettings(): Promise<StorefrontSettings> {
  const response = await fetch("/api/v1/storefront-settings");
  if (!response.ok) throw new Error("Store settings are unavailable.");
  const body = (await response.json()) as { settings: StorefrontSettings };
  return { ...defaultStorefrontSettings, ...body.settings };
}

export function StoreLayout() {
  const t = useT();
  const location = useLocation();
  const [quickView, setQuickView] = useState<Product | null>(null);
  const settingsQuery = useQuery({
    queryKey: ["storefront-settings"],
    queryFn: fetchStorefrontSettings,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
    placeholderData: pendingStorefrontSettings,
  });
  const settings =
    settingsQuery.data ??
    (settingsQuery.isError
      ? defaultStorefrontSettings
      : pendingStorefrontSettings);
  const notices = useNotices();
  const closed = useMaintenance();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname, location.search]);

  useEffect(() => {
    function pinTop(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest(".mobile-nav, .whatsapp-stack")) return;
      const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      toTop();
      requestAnimationFrame(toTop);
    }
    document.addEventListener("focusin", pinTop);
    return () => document.removeEventListener("focusin", pinTop);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-burgundy", settings.themePrimary);
    root.style.setProperty("--color-ivory", settings.themeIvory);
    return () => {
      root.style.removeProperty("--color-burgundy");
      root.style.removeProperty("--color-ivory");
    };
  }, [settings.themeIvory, settings.themePrimary]);

  return (
    <>
      <a className="skip" href="#content">
        {t("layout.skip")}
      </a>
      {notices.map((notice) => (
        <p className="announce" key={notice.id}>
          {notice.message}
        </p>
      ))}
      <Header storeName={settings.name} logo={settings.logo} />
      <main id="content">
        {closed ? (
          <MaintenancePage />
        ) : (
          <Outlet
            context={{
              openQuickView: setQuickView,
              homeHero: settings.homeHero,
              homeStory: settings.homeStory,
              shopBanner: settings.shopBanner,
              locationsImage: settings.locationsImage,
            }}
          />
        )}
      </main>
      <Footer footerLogo={settings.footerLogo} />
      <WhatsAppButton />
      <QuickView product={quickView} onClose={() => setQuickView(null)} />
    </>
  );
}

export type StoreOutletContext = {
  openQuickView: (product: Product) => void;
  homeHero: string;
  homeStory: string;
  shopBanner: string;
  locationsImage: string;
};
