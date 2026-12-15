import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ImageUploadField } from "@/components/ImageUploadField";
import { TrilingualFields } from "@/components/TrilingualFields";
import { collections } from "@/data/catalog";
import { adminFlash } from "@/lib/adminFlash";
import { useSeo } from "@/lib/seo";
import { AdminChrome } from "@/pages/AdminPage";
import { staffFetch, useStaffSession } from "@/store/useStaffSession";

type DeskCollection = {
  id: string;
  name: string;
  nameAr?: string;
  nameRu?: string;
  slug: string;
  description: string;
  descriptionAr?: string;
  descriptionRu?: string;
  imageUrl: string | null;
  isPublished: boolean;
  pieces: number;
};

type DraftFields = {
  name: string;
  nameAr: string;
  nameRu: string;
  description: string;
  descriptionAr: string;
  descriptionRu: string;
};

const collectionImage = new Map<string, string>(
  collections.map((collection) => [collection.slug, collection.image]),
);

export function AdminCategoriesPage() {
  const user = useStaffSession((state) => state.user);
  const queryClient = useQueryClient();
  const [categories, setCategories] = useState<DeskCollection[]>([]);
  const [fields, setFields] = useState<Record<string, DraftFields>>({});
  const [newName, setNewName] = useState("");
  const [newNameAr, setNewNameAr] = useState("");
  const [newNameRu, setNewNameRu] = useState("");
  const [newLine, setNewLine] = useState("");
  const [newLineAr, setNewLineAr] = useState("");
  const [newLineRu, setNewLineRu] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState("");
  useSeo("Collections — PERIS");

  function patchField(id: string, patch: Partial<DraftFields>) {
    setFields((current) => ({
      ...current,
      [id]: { ...current[id], ...patch },
    }));
  }

  function rememberCategory(category: DeskCollection) {
    setFields((current) => ({
      ...current,
      [category.id]: {
        name: category.name,
        nameAr: category.nameAr || "",
        nameRu: category.nameRu || "",
        description: category.description,
        descriptionAr: category.descriptionAr || "",
        descriptionRu: category.descriptionRu || "",
      },
    }));
  }

  useEffect(() => {
    if (!user) return;
    void staffFetch<{ categories: DeskCollection[] }>("/api/v1/admin/categories")
      .then((body) => {
        setCategories(body.categories);
        setFields((current) => {
          const next = { ...current };
          for (const category of body.categories) {
            if (next[category.id]) continue;
            next[category.id] = {
              name: category.name,
              nameAr: category.nameAr || "",
              nameRu: category.nameRu || "",
              description: category.description,
              descriptionAr: category.descriptionAr || "",
              descriptionRu: category.descriptionRu || "",
            };
          }
          return next;
        });
      })
      .catch((error: unknown) => setNote(error instanceof Error ? error.message : "Collections could not be opened."));
  }, [user]);

  function setPublished(category: DeskCollection, isPublished: boolean) {
    setSaving(category.id);
    setNote("");
    void staffFetch<{ category: DeskCollection }>(`/api/v1/admin/categories/${encodeURIComponent(category.id)}`, {
      method: "POST",
      body: JSON.stringify({ isPublished }),
    })
      .then((body) => {
        setCategories((current) => current.map((item) => (item.id === body.category.id ? body.category : item)));
      })
      .catch((error: unknown) => setNote(error instanceof Error ? error.message : "The collection was not changed."))
      .finally(() => setSaving(""));
  }

  return (
    <AdminChrome>
      <header className="page-intro">
        <p className="eyebrow">Desk</p>
        <h1>Collections</h1>
        <p className="lede" style={{ marginTop: 16 }}>
          A hidden collection leaves the shop. The pieces stay published. The name and description appear on the collection tile. The photograph is the tile on the homepage.
        </p>
      </header>
      {note ? (
        <p className="notice" role="alert" data-admin-flash>
          {note}
        </p>
      ) : null}
      <section className="admin-create">
        <h2>Add a collection</h2>
        <form
          className="stack-form"
          onSubmit={(event) => {
            event.preventDefault();
            setCreating(true);
            setNote("");
            void staffFetch<{ category: DeskCollection }>("/api/v1/admin/categories", {
              method: "POST",
              body: JSON.stringify({
                name: newName.trim(),
                nameAr: newNameAr.trim(),
                nameRu: newNameRu.trim(),
                description: newLine.trim(),
                descriptionAr: newLineAr.trim(),
                descriptionRu: newLineRu.trim(),
                slug: newSlug.trim() || undefined,
              }),
            })
              .then((body) => {
                setCategories((current) => [...current, body.category]);
                rememberCategory(body.category);
                setNewName("");
                setNewNameAr("");
                setNewNameRu("");
                setNewLine("");
                setNewLineAr("");
                setNewLineRu("");
                setNewSlug("");
                setNote(`${body.category.name} is on the desk.`);
              })
              .catch((error: unknown) =>
                setNote(error instanceof Error ? error.message : "The collection was not saved."),
              )
              .finally(() => setCreating(false));
          }}
        >
          <div className="admin-create-grid">
            <label className="field">
              <span>Name</span>
              <input value={newName} onChange={(event) => setNewName(event.target.value)} required />
            </label>
            <label className="field">
              <span>Arabic name</span>
              <input
                dir="rtl"
                value={newNameAr}
                onChange={(event) => setNewNameAr(event.target.value)}
              />
            </label>
            <label className="field">
              <span>Russian name</span>
              <input
                value={newNameRu}
                onChange={(event) => setNewNameRu(event.target.value)}
              />
            </label>
            <label className="field">
              <span>Slug</span>
              <input
                value={newSlug}
                onChange={(event) => setNewSlug(event.target.value)}
                placeholder="optional"
              />
            </label>
            <label className="field field-span">
              <span>Description</span>
              <textarea
                rows={3}
                value={newLine}
                onChange={(event) => setNewLine(event.target.value)}
                required
              />
            </label>
            <label className="field field-span">
              <span>Arabic description</span>
              <textarea
                dir="rtl"
                rows={3}
                value={newLineAr}
                onChange={(event) => setNewLineAr(event.target.value)}
              />
            </label>
            <label className="field field-span">
              <span>Russian description</span>
              <textarea
                rows={3}
                value={newLineRu}
                onChange={(event) => setNewLineRu(event.target.value)}
              />
            </label>
          </div>
          <button type="submit" className="btn btn-fill" style={{ justifySelf: "start", marginTop: 8 }} disabled={creating}>
            Save collection
          </button>
        </form>
      </section>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Collection</th>
            <th>Pieces</th>
            <th>Shop</th>
          </tr>
        </thead>
        <tbody>
          {categories.length === 0 ? (
            <tr>
              <td colSpan={3}>No collections are on the desk.</td>
            </tr>
          ) : (
            categories.map((category) => {
              const draft = fields[category.id] ?? {
                name: category.name,
                nameAr: category.nameAr || "",
                nameRu: category.nameRu || "",
                description: category.description,
                descriptionAr: category.descriptionAr || "",
                descriptionRu: category.descriptionRu || "",
              };
              return (
              <tr key={category.id}>
                <td>
                  <strong>{category.name}</strong>
                  <TrilingualFields
                    label="Name"
                    rows={2}
                    english={draft.name}
                    arabic={draft.nameAr}
                    russian={draft.nameRu}
                    onEnglish={(value) => patchField(category.id, { name: value })}
                    onArabic={(value) => patchField(category.id, { nameAr: value })}
                    onRussian={(value) => patchField(category.id, { nameRu: value })}
                  />
                  <button
                    type="button"
                    className="btn btn-line"
                    aria-label={`Save the name for ${category.slug}`}
                    disabled={saving === `${category.id}:name`}
                    onClick={() => {
                      const name = draft.name.trim();
                      if (name.length < 2) {
                        adminFlash(setNote, "Write the collection name.");
                        return;
                      }
                      setSaving(`${category.id}:name`);
                      setNote("");
                      void staffFetch<{ category: DeskCollection }>(`/api/v1/admin/categories/${encodeURIComponent(category.id)}/name`, {
                        method: "POST",
                        body: JSON.stringify({
                          name,
                          nameAr: draft.nameAr.trim(),
                          nameRu: draft.nameRu.trim(),
                        }),
                      })
                        .then((body) => {
                          setCategories((current) => current.map((item) => (item.id === body.category.id ? body.category : item)));
                          patchField(body.category.id, {
                            name: body.category.name,
                            nameAr: body.category.nameAr || "",
                            nameRu: body.category.nameRu || "",
                          });
                          adminFlash(setNote, `Name saved: ${body.category.name}`);
                        })
                        .catch((error: unknown) => adminFlash(setNote, error instanceof Error ? error.message : "The name was not saved."))
                        .finally(() => setSaving(""));
                    }}
                  >
                    Save name
                  </button>
                  <TrilingualFields
                    label="Description"
                    rows={3}
                    english={draft.description}
                    arabic={draft.descriptionAr}
                    russian={draft.descriptionRu}
                    onEnglish={(value) => patchField(category.id, { description: value })}
                    onArabic={(value) => patchField(category.id, { descriptionAr: value })}
                    onRussian={(value) => patchField(category.id, { descriptionRu: value })}
                  />
                  <button
                    type="button"
                    className="btn btn-line"
                    aria-label={`Save the description for ${category.name}`}
                    disabled={saving === `${category.id}:line`}
                    onClick={() => {
                      const description = draft.description.trim();
                      if (description.length < 8) {
                        adminFlash(setNote, "Write the description in a full sentence.");
                        return;
                      }
                      setSaving(`${category.id}:line`);
                      setNote("");
                      void staffFetch<{ category: DeskCollection }>(`/api/v1/admin/categories/${encodeURIComponent(category.id)}/description`, {
                        method: "POST",
                        body: JSON.stringify({
                          description,
                          descriptionAr: draft.descriptionAr.trim(),
                          descriptionRu: draft.descriptionRu.trim(),
                        }),
                      })
                        .then((body) => {
                          setCategories((current) => current.map((item) => (item.id === body.category.id ? body.category : item)));
                          patchField(body.category.id, {
                            description: body.category.description,
                            descriptionAr: body.category.descriptionAr || "",
                            descriptionRu: body.category.descriptionRu || "",
                          });
                          adminFlash(
                            setNote,
                            `Description saved: ${body.category.description}`,
                          );
                        })
                        .catch((error: unknown) => adminFlash(setNote, error instanceof Error ? error.message : "The description was not saved."))
                        .finally(() => setSaving(""));
                    }}
                  >
                    Save description
                  </button>
                  <ImageUploadField
                    label="Homepage tile"
                    kind="product"
                    value={category.imageUrl || collectionImage.get(category.slug) || ""}
                    onChange={(url) => {
                      setSaving(`${category.id}:image`);
                      setNote("");
                      void staffFetch<{ category: DeskCollection }>(
                        `/api/v1/admin/categories/${encodeURIComponent(category.id)}/image`,
                        {
                          method: "POST",
                          body: JSON.stringify({ imageUrl: url }),
                        },
                      )
                        .then((body) => {
                          setCategories((current) =>
                            current.map((item) =>
                              item.id === body.category.id ? body.category : item,
                            ),
                          );
                          void queryClient.invalidateQueries({
                            queryKey: ["categories"],
                          });
                          adminFlash(
                            setNote,
                            `Homepage tile saved for ${body.category.name}.`,
                          );
                        })
                        .catch((error: unknown) =>
                        adminFlash(
                          setNote,
                          error instanceof Error
                            ? error.message
                            : "The photograph was not saved.",
                        ),
                      )
                        .finally(() => setSaving(""));
                    }}
                  />
                </td>
                <td>{category.pieces}</td>
                <td>
                  <p>{category.isPublished ? "Shown" : "Hidden"}</p>
                  <button
                    type="button"
                    className="btn btn-line"
                    aria-label={`${category.isPublished ? "Hide" : "Show"} ${category.name}`}
                    disabled={saving === category.id}
                    onClick={() => setPublished(category, !category.isPublished)}
                  >
                    {category.isPublished ? "Hide collection" : "Show collection"}
                  </button>
                </td>
              </tr>
              );
            })
          )}
        </tbody>
      </table>
    </AdminChrome>
  );
}