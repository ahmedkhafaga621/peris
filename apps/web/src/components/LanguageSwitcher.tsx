import { useLocale, useT, type Locale } from "@/lib/locale";

const options: { id: Locale; label: string }[] = [
  { id: "en", label: "EN" },
  { id: "ar", label: "عربي" },
  { id: "ru", label: "RU" },
];

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useLocale();
  const t = useT();
  return (
    <div className={`lang-switch ${className}`.trim()} role="group" aria-label={t("lang.aria")}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="lang-switch__btn"
          aria-pressed={locale === option.id}
          onClick={() => setLocale(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
