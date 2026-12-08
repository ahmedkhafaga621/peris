import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { translate } from "@/lib/messages";

export type Locale = "en" | "ar" | "ru";

export type LocalizedLine = {
  line: string;
  lineAr?: string;
  lineRu?: string;
};

const STORAGE_KEY = "peris.locale";

const LocaleContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
} | null>(null);

function readStoredLocale(): Locale {
  if (typeof window === "undefined") return "en";
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get("lang");
  if (fromQuery === "ar" || fromQuery === "ru" || fromQuery === "en") {
    return fromQuery;
  }
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "ar" || stored === "ru" || stored === "en") return stored;
  return "en";
}

export function pickLocalized(
  value: LocalizedLine | string | null | undefined,
  locale: Locale,
  fallback: string,
  usable?: (line: string) => boolean,
): string {
  const english =
    typeof value === "string"
      ? value.trim()
      : value?.line?.trim() || fallback;
  const base = usable && english ? (usable(english) ? english : fallback) : english || fallback;
  if (locale === "en") return base;
  const translated =
    typeof value === "string"
      ? ""
      : locale === "ar"
        ? value?.lineAr?.trim() || ""
        : value?.lineRu?.trim() || "";
  if (!translated) return base;
  if (usable && !usable(translated) && locale !== "en") {
    // Translated copy may not pass English orthography rules; allow non-empty.
    return translated.length >= 1 ? translated : base;
  }
  return translated;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => readStoredLocale());

  function setLocale(next: Locale) {
    setLocaleState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    const url = new URL(window.location.href);
    if (next === "en") url.searchParams.delete("lang");
    else url.searchParams.set("lang", next);
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }

  useEffect(() => {
    document.documentElement.lang = locale === "ar" ? "ar" : locale === "ru" ? "ru" : "en";
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.body.dataset.locale = locale;
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale }), [locale]);

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale requires LocaleProvider");
  return ctx;
}

export function useT() {
  const { locale } = useLocale();
  return useMemo(
    () =>
      (key: string, vars?: Record<string, string | number>) =>
        translate(locale, key, vars),
    [locale],
  );
}

export function pickLocalizedField(
  locale: Locale,
  english: string,
  arabic?: string | null,
  russian?: string | null,
) {
  if (locale === "ar") return arabic?.trim() || english;
  if (locale === "ru") return russian?.trim() || english;
  return english;
}
