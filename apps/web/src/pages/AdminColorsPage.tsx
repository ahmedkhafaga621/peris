import { useEffect, useState } from "react";
import { adminFlash } from "@/lib/adminFlash";
import { useSeo } from "@/lib/seo";
import { AdminChrome } from "@/pages/AdminPage";
import { staffFetch, useStaffSession } from "@/store/useStaffSession";

type DeskColor = {
  id: string;
  name: string;
  nameAr?: string;
  nameRu?: string;
  hex: string;
  isActive: boolean;
};

type ColorDraft = { nameAr: string; nameRu: string };

export function AdminColorsPage() {
  const user = useStaffSession((state) => state.user);
  const [colors, setColors] = useState<DeskColor[]>([]);
  const [name, setName] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [nameRu, setNameRu] = useState("");
  const [hex, setHex] = useState("#161616");
  const [drafts, setDrafts] = useState<Record<string, ColorDraft>>({});
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState("");
  const [creating, setCreating] = useState(false);
  useSeo("Colors — PERIS");

  useEffect(() => {
    if (!user) return;
    void staffFetch<{ colors: DeskColor[] }>("/api/v1/admin/colors")
      .then((body) => {
        setColors(body.colors);
        setDrafts(
          Object.fromEntries(
            body.colors.map((color) => [
              color.id,
              { nameAr: color.nameAr || "", nameRu: color.nameRu || "" },
            ]),
          ),
        );
      })
      .catch((error: unknown) =>
        setNote(error instanceof Error ? error.message : "The colors could not be opened."),
      );
  }, [user]);

  function rememberColor(color: DeskColor) {
    setColors((current) => {
      const exists = current.some((item) => item.id === color.id);
      return exists
        ? current.map((item) => (item.id === color.id ? color : item))
        : [...current, color];
    });
    setDrafts((current) => ({
      ...current,
      [color.id]: { nameAr: color.nameAr || "", nameRu: color.nameRu || "" },
    }));
  }

  function setActive(color: DeskColor, isActive: boolean) {
    const draft = drafts[color.id] ?? { nameAr: "", nameRu: "" };
    setSaving(color.id);
    setNote("");
    void staffFetch<{ color: DeskColor }>(`/api/v1/admin/colors/${encodeURIComponent(color.id)}`, {
      method: "POST",
      body: JSON.stringify({
        isActive,
        nameAr: draft.nameAr,
        nameRu: draft.nameRu,
      }),
    })
      .then((body) => {
        rememberColor(body.color);
        adminFlash(
          setNote,
          body.color.isActive
            ? `${body.color.name} is shown.`
            : `${body.color.name} is hidden.`,
        );
      })
      .catch((error: unknown) =>
        adminFlash(
          setNote,
          error instanceof Error ? error.message : "The color was not changed.",
        ),
      )
      .finally(() => setSaving(""));
  }

  function saveLocales(color: DeskColor) {
    const draft = drafts[color.id] ?? { nameAr: "", nameRu: "" };
    setSaving(`${color.id}:locales`);
    setNote("");
    void staffFetch<{ color: DeskColor }>(`/api/v1/admin/colors/${encodeURIComponent(color.id)}`, {
      method: "POST",
      body: JSON.stringify({
        isActive: color.isActive,
        nameAr: draft.nameAr.trim(),
        nameRu: draft.nameRu.trim(),
      }),
    })
      .then((body) => {
        rememberColor(body.color);
        adminFlash(setNote, `Locales saved for ${body.color.name}.`);
      })
      .catch((error: unknown) =>
        adminFlash(
          setNote,
          error instanceof Error
            ? error.message
            : "The color locales were not saved.",
        ),
      )
      .finally(() => setSaving(""));
  }

  return (
    <AdminChrome>
      <header className="page-intro">
        <p className="eyebrow">Catalog</p>
        <h1>Colors</h1>
        <p className="lede" style={{ marginTop: 16 }}>
          English stays the shop key. Add Arabic and Russian for the boutique pages. A hidden color leaves the piece page, the shop filters, and the bespoke color list.
        </p>
      </header>
      {note ? (
        <p className="notice" role="alert" data-admin-flash>
          {note}
        </p>
      ) : null}
      <section className="admin-create">
        <h2>Add a color</h2>
        <form
          className="stack-form"
          onSubmit={(event) => {
            event.preventDefault();
            setCreating(true);
            setNote("");
            void staffFetch<{ color: DeskColor }>("/api/v1/admin/colors", {
              method: "POST",
              body: JSON.stringify({
                name: name.trim(),
                nameAr: nameAr.trim(),
                nameRu: nameRu.trim(),
                hex: hex.trim(),
              }),
            })
              .then((body) => {
                rememberColor(body.color);
                setName("");
                setNameAr("");
                setNameRu("");
                setHex("#161616");
                adminFlash(setNote, `${body.color.name} is on the desk.`);
              })
              .catch((error: unknown) =>
                adminFlash(
                  setNote,
                  error instanceof Error ? error.message : "The color was not saved.",
                ),
              )
              .finally(() => setCreating(false));
          }}
        >
          <div className="admin-create-grid">
            <label className="field">
              <span>English</span>
              <input value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <label className="field">
              <span>Arabic</span>
              <input
                dir="rtl"
                value={nameAr}
                onChange={(event) => setNameAr(event.target.value)}
                placeholder="أسود"
              />
            </label>
            <label className="field">
              <span>Russian</span>
              <input
                value={nameRu}
                onChange={(event) => setNameRu(event.target.value)}
                placeholder="Чёрный"
              />
            </label>
            <label className="field">
              <span>Hex</span>
              <input value={hex} onChange={(event) => setHex(event.target.value)} placeholder="#161616" required />
            </label>
          </div>
          <button type="submit" className="btn btn-fill" style={{ justifySelf: "start", marginTop: 8 }} disabled={creating}>
            Save color
          </button>
        </form>
      </section>
      <table className="admin-table">
        <thead>
          <tr>
            <th>Color</th>
            <th>Arabic / Russian</th>
            <th>Shop</th>
          </tr>
        </thead>
        <tbody>
          {colors.length === 0 ? (
            <tr>
              <td colSpan={3}>No color is on the desk.</td>
            </tr>
          ) : (
            colors.map((color) => {
              const draft = drafts[color.id] ?? { nameAr: "", nameRu: "" };
              return (
                <tr key={color.id}>
                  <td>
                    <strong>{color.name}</strong>
                    <p className="notice" style={{ border: 0, paddingTop: 4 }}>
                      <span
                        className="swatch"
                        style={{ background: color.hex, display: "inline-block", verticalAlign: "middle" }}
                      />{" "}
                      {color.hex}
                    </p>
                  </td>
                  <td>
                    <label className="field">
                      <span>Arabic</span>
                      <input
                        dir="rtl"
                        value={draft.nameAr}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [color.id]: { ...draft, nameAr: event.target.value },
                          }))
                        }
                      />
                    </label>
                    <label className="field">
                      <span>Russian</span>
                      <input
                        value={draft.nameRu}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [color.id]: { ...draft, nameRu: event.target.value },
                          }))
                        }
                      />
                    </label>
                    <button
                      type="button"
                      className="btn btn-line"
                      disabled={saving === `${color.id}:locales`}
                      onClick={() => saveLocales(color)}
                    >
                      Save locales
                    </button>
                  </td>
                  <td>
                    <p>{color.isActive ? "Shown" : "Hidden"}</p>
                    <button
                      type="button"
                      className="btn btn-line"
                      aria-label={`${color.isActive ? "Hide" : "Show"} ${color.name}`}
                      disabled={saving === color.id}
                      onClick={() => setActive(color, !color.isActive)}
                    >
                      {color.isActive ? "Hide" : "Show"}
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
