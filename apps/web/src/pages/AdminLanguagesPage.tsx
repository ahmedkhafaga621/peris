import { useEffect, useState } from "react";
import { TrilingualFields } from "@/components/TrilingualFields";
import { copyKeys } from "@/data/copyKeys";
import { adminFlash } from "@/lib/adminFlash";
import { useSeo } from "@/lib/seo";
import { AdminChrome } from "@/pages/AdminPage";
import { staffFetch, useStaffSession } from "@/store/useStaffSession";

type LineBody = {
  line: string;
  lineAr?: string;
  lineRu?: string;
};

type Entry = {
  line: string;
  lineAr: string;
  lineRu: string;
};

export function AdminLanguagesPage() {
  const user = useStaffSession((state) => state.user);
  const [entries, setEntries] = useState<Record<string, Entry>>({});
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState("");
  useSeo("Languages — PERIS");

  useEffect(() => {
    if (!user) return;
    let gone = false;
    void Promise.all(
      copyKeys.map(async ({ key }) => {
        const body = await staffFetch<LineBody>(`/api/v1/admin/${key}`);
        return [
          key,
          {
            line: body.line || "",
            lineAr: body.lineAr || "",
            lineRu: body.lineRu || "",
          },
        ] as const;
      }),
    )
      .then((rows) => {
        if (gone) return;
        setEntries(Object.fromEntries(rows));
      })
      .catch((error: unknown) =>
        setNote(error instanceof Error ? error.message : "The copy desk could not be opened."),
      );
    return () => {
      gone = true;
    };
  }, [user]);

  return (
    <AdminChrome>
      <header className="page-intro">
        <p className="eyebrow">Desk</p>
        <h1>Languages</h1>
        <p className="lede" style={{ marginTop: 16 }}>
          English, Arabic, and Russian for the main storefront lines. Leave Arabic or Russian empty to keep English on the shop.
        </p>
      </header>
      {note ? (
        <p className="notice" role="alert" data-admin-flash>
          {note}
        </p>
      ) : null}
      <div className="stack-form" style={{ gap: 32, maxWidth: 820 }}>
        {copyKeys.map(({ key, label }) => {
          const entry = entries[key];
          if (!entry) {
            return (
              <p key={key} className="footer-muted">
                Opening {label}…
              </p>
            );
          }
          return (
            <article key={key}>
              <TrilingualFields
                label={label}
                english={entry.line}
                arabic={entry.lineAr}
                russian={entry.lineRu}
                onEnglish={(value) =>
                  setEntries((current) => ({
                    ...current,
                    [key]: { ...current[key], line: value },
                  }))
                }
                onArabic={(value) =>
                  setEntries((current) => ({
                    ...current,
                    [key]: { ...current[key], lineAr: value },
                  }))
                }
                onRussian={(value) =>
                  setEntries((current) => ({
                    ...current,
                    [key]: { ...current[key], lineRu: value },
                  }))
                }
              />
              <button
                type="button"
                className="btn btn-line"
                disabled={saving === key}
                onClick={() => {
                  const next = entries[key];
                  const line = next?.line.trim() ?? "";
                  if (!line) {
                    adminFlash(setNote, `Write the English line for ${label}.`);
                    return;
                  }
                  setSaving(key);
                  setNote("");
                  void staffFetch<LineBody>(`/api/v1/admin/${key}`, {
                    method: "POST",
                    body: JSON.stringify({
                      line,
                      lineAr: next.lineAr.trim(),
                      lineRu: next.lineRu.trim(),
                    }),
                  })
                    .then((body) => {
                      setEntries((current) => ({
                        ...current,
                        [key]: {
                          line: body.line,
                          lineAr: body.lineAr || "",
                          lineRu: body.lineRu || "",
                        },
                      }));
                      adminFlash(setNote, `${label} saved: ${body.line}`);
                    })
                    .catch((error: unknown) =>
                      adminFlash(
                        setNote,
                        error instanceof Error
                          ? error.message
                          : `${label} was not saved.`,
                      ),
                    )
                    .finally(() => setSaving(""));
                }}
              >
                Save {label}
              </button>
            </article>
          );
        })}
      </div>
    </AdminChrome>
  );
}
