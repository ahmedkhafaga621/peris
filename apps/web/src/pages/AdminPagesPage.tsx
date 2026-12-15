import { useEffect, useState } from "react";
import { TrilingualFields } from "@/components/TrilingualFields";
import { adminFlash } from "@/lib/adminFlash";
import { useSeo } from "@/lib/seo";
import { AdminChrome } from "@/pages/AdminPage";
import { staffFetch, useStaffSession } from "@/store/useStaffSession";

type DeskPage = {
  id: string;
  slug: string;
  title: string;
  body: string;
  titleAr?: string;
  bodyAr?: string;
  titleRu?: string;
  bodyRu?: string;
  shown: boolean;
};

type DraftFields = {
  title: string;
  titleAr: string;
  titleRu: string;
  body: string;
  bodyAr: string;
  bodyRu: string;
};

export function AdminPagesPage() {
  const user = useStaffSession((state) => state.user);
  const [pages, setPages] = useState<DeskPage[]>([]);
  const [fields, setFields] = useState<Record<string, DraftFields>>({});
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState("");
  useSeo("Drafts — PERIS");

  useEffect(() => {
    if (!user) return;
    void staffFetch<{ pages: DeskPage[] }>("/api/v1/admin/pages")
      .then((body) => {
        setPages(body.pages);
        setFields((current) => {
          const next = { ...current };
          for (const page of body.pages) {
            if (next[page.id]) continue;
            next[page.id] = {
              title: page.title,
              titleAr: page.titleAr || "",
              titleRu: page.titleRu || "",
              body: page.body,
              bodyAr: page.bodyAr || "",
              bodyRu: page.bodyRu || "",
            };
          }
          return next;
        });
      })
      .catch((error: unknown) =>
        setNote(error instanceof Error ? error.message : "The drafts could not be opened."),
      );
  }, [user]);

  function patchField(id: string, patch: Partial<DraftFields>) {
    setFields((current) => ({
      ...current,
      [id]: { ...current[id], ...patch },
    }));
  }

  function setShown(page: DeskPage, shown: boolean) {
    setSaving(page.id);
    setNote("");
    void staffFetch<{ page: DeskPage }>(`/api/v1/admin/pages/${encodeURIComponent(page.id)}`, {
      method: "POST",
      body: JSON.stringify({ shown }),
    })
      .then((body) => {
        setPages((current) => current.map((item) => (item.id === body.page.id ? body.page : item)));
        adminFlash(
          setNote,
          body.page.shown
            ? `Draft shown: ${body.page.title}`
            : `Draft hidden: ${body.page.title}`,
        );
      })
      .catch((error: unknown) =>
        adminFlash(setNote, error instanceof Error ? error.message : "The draft was not changed."),
      )
      .finally(() => setSaving(""));
  }

  return (
    <AdminChrome>
      <header className="page-intro">
        <p className="eyebrow">Desk</p>
        <h1>Drafts</h1>
        <p className="lede" style={{ marginTop: 16 }}>
          Edit each policy in English, Arabic, and Russian. Empty Arabic or Russian falls back to English on the shop.
        </p>
      </header>
      {note ? (
        <p className="notice" role="alert" data-admin-flash>
          {note}
        </p>
      ) : null}
      <div className="stack-form" style={{ gap: 36 }}>
        {pages.length === 0 ? <p>No draft is on the desk.</p> : null}
        {pages.map((page) => {
          const draft = fields[page.id] ?? {
            title: page.title,
            titleAr: "",
            titleRu: "",
            body: page.body,
            bodyAr: "",
            bodyRu: "",
          };
          return (
            <article key={page.id} className="admin-card" style={{ paddingBottom: 24 }}>
              <p className="eyebrow">{page.slug}</p>
              <TrilingualFields
                label="Title"
                rows={2}
                english={draft.title}
                arabic={draft.titleAr}
                russian={draft.titleRu}
                onEnglish={(value) => patchField(page.id, { title: value })}
                onArabic={(value) => patchField(page.id, { titleAr: value })}
                onRussian={(value) => patchField(page.id, { titleRu: value })}
              />
              <button
                type="button"
                className="btn btn-line"
                disabled={saving === `${page.id}:title`}
                onClick={() => {
                  if (draft.title.trim().length < 2) {
                    adminFlash(setNote, "Write the draft title.");
                    return;
                  }
                  setSaving(`${page.id}:title`);
                  setNote("");
                  void staffFetch<{ page: DeskPage }>(
                    `/api/v1/admin/pages/${encodeURIComponent(page.id)}/title`,
                    {
                      method: "POST",
                      body: JSON.stringify({
                        title: draft.title.trim(),
                        titleAr: draft.titleAr.trim(),
                        titleRu: draft.titleRu.trim(),
                      }),
                    },
                  )
                    .then((body) => {
                      setPages((current) =>
                        current.map((item) => (item.id === body.page.id ? body.page : item)),
                      );
                      patchField(page.id, {
                        title: body.page.title,
                        titleAr: body.page.titleAr || "",
                        titleRu: body.page.titleRu || "",
                      });
                      adminFlash(setNote, `Title saved: ${body.page.title}`);
                    })
                    .catch((error: unknown) =>
                      adminFlash(
                        setNote,
                        error instanceof Error ? error.message : "The title was not saved.",
                      ),
                    )
                    .finally(() => setSaving(""));
                }}
              >
                Save title
              </button>
              <TrilingualFields
                label="Wording"
                rows={8}
                english={draft.body}
                arabic={draft.bodyAr}
                russian={draft.bodyRu}
                onEnglish={(value) => patchField(page.id, { body: value })}
                onArabic={(value) => patchField(page.id, { bodyAr: value })}
                onRussian={(value) => patchField(page.id, { bodyRu: value })}
              />
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn btn-line"
                  disabled={saving === `${page.id}:line`}
                  onClick={() => {
                    if (draft.body.trim().length < 8) {
                      adminFlash(setNote, "Write the draft in a full sentence.");
                      return;
                    }
                    setSaving(`${page.id}:line`);
                    setNote("");
                    void staffFetch<{ page: DeskPage }>(
                      `/api/v1/admin/pages/${encodeURIComponent(page.id)}/body`,
                      {
                        method: "POST",
                        body: JSON.stringify({
                          body: draft.body.trim(),
                          bodyAr: draft.bodyAr.trim(),
                          bodyRu: draft.bodyRu.trim(),
                        }),
                      },
                    )
                      .then((body) => {
                        setPages((current) =>
                          current.map((item) => (item.id === body.page.id ? body.page : item)),
                        );
                        patchField(page.id, {
                          body: body.page.body,
                          bodyAr: body.page.bodyAr || "",
                          bodyRu: body.page.bodyRu || "",
                        });
                      adminFlash(
                        setNote,
                        `Wording saved: ${body.page.body.slice(0, 120)}${body.page.body.length > 120 ? "…" : ""}`,
                      );
                      })
                      .catch((error: unknown) =>
                        adminFlash(
                          setNote,
                          error instanceof Error
                            ? error.message
                            : "The wording was not saved.",
                        ),
                      )
                      .finally(() => setSaving(""));
                  }}
                >
                  Save wording
                </button>
                <button
                  type="button"
                  className="btn btn-line"
                  disabled={saving === page.id}
                  onClick={() => setShown(page, !page.shown)}
                >
                  {page.shown ? "Hide draft" : "Show draft"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </AdminChrome>
  );
}
