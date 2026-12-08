type Props = {
  label: string;
  english: string;
  arabic: string;
  russian: string;
  onEnglish: (value: string) => void;
  onArabic: (value: string) => void;
  onRussian: (value: string) => void;
  rows?: number;
  englishLabel?: string;
};

export function TrilingualFields({
  label,
  english,
  arabic,
  russian,
  onEnglish,
  onArabic,
  onRussian,
  rows = 3,
  englishLabel = "English",
}: Props) {
  return (
    <div className="tri-fields">
      <p className="eyebrow" style={{ marginBottom: 10 }}>
        {label}
      </p>
      <label className="field">
        <span>{englishLabel}</span>
        <textarea
          rows={rows}
          value={english}
          onChange={(event) => onEnglish(event.target.value)}
          dir="ltr"
        />
      </label>
      <label className="field">
        <span>Arabic</span>
        <textarea
          rows={rows}
          value={arabic}
          onChange={(event) => onArabic(event.target.value)}
          dir="rtl"
        />
      </label>
      <label className="field">
        <span>Russian</span>
        <textarea
          rows={rows}
          value={russian}
          onChange={(event) => onRussian(event.target.value)}
          dir="ltr"
        />
      </label>
    </div>
  );
}
