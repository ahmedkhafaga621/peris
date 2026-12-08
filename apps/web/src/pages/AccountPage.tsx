import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ABAYA_LENGTHS, formatAed } from "@peris/shared";
import { useAccountEyebrow } from "@/hooks/useAccountEyebrow";
import { useSeo } from "@/lib/seo";
import { useT } from "@/lib/locale";
import { registerAccount, signIn, signOut, useSession } from "@/store/useSession";

type TranslateFn = (key: string, vars?: Record<string, string | number>) => string;

function createSignInSchema(t: TranslateFn) {
  return z.object({
    email: z.string().email(t("account.validation.email")),
    password: z.string().min(8, t("account.validation.password")),
  });
}

function createRegisterSchema(t: TranslateFn) {
  return createSignInSchema(t).extend({
    firstName: z.string().min(1, t("account.validation.firstName")),
    lastName: z.string().min(1, t("account.validation.lastName")),
  });
}

export function AccountPage({ mode = "sign-in" }: { mode?: "sign-in" | "register" }) {
  const t = useT();
  const accountEyebrow = useAccountEyebrow();
  const user = useSession((state) => state.user);
  const ready = useSession((state) => state.ready);
  useSeo(
    user
      ? t("account.seo")
      : mode === "register"
        ? t("account.seoRegister")
        : t("account.seoSignIn"),
  );

  if (!ready) {
    return (
      <div className="account-shell">
        <header className="account-hero">
          <div className="page-intro">
            <p className="eyebrow">{accountEyebrow}</p>
            <h1>{t("account.loading")}</h1>
          </div>
        </header>
      </div>
    );
  }

  if (user) return <SignedIn />;
  if (mode === "register") return <RegisterForm />;
  return <SignInForm />;
}

function SignedIn() {
  const t = useT();
  const accountEyebrow = useAccountEyebrow();
  const user = useSession((state) => state.user);
  const token = useSession((state) => state.accessToken);
  const navigate = useNavigate();
  const [note, setNote] = useState("");
  const [orders, setOrders] = useState<{ number: string; paymentStatus: string; totalFils: number; paid: boolean }[]>([]);
  const [orderTick, setOrderTick] = useState(0);
  useEffect(() => {
    if (!token) return;
    void fetch("/api/v1/account/orders", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.json())
      .then((body: { orders?: { number: string; paymentStatus: string; totalFils: number; paid: boolean }[] }) => {
        setOrders(body.orders ?? []);
      })
      .catch(() => setOrders([]));
  }, [token, orderTick]);
  if (!user) return null;

  return (
    <div className="account-shell">
      <header className="account-hero">
        <div className="page-intro">
          <p className="eyebrow">{accountEyebrow}</p>
          <h1>{user.firstName}</h1>
          <p className="lede">{user.email}</p>
        </div>
        <button
          type="button"
          className="btn btn-line"
          onClick={() => {
            void signOut()
              .then(() => navigate("/account/login"))
              .catch(() => setNote(t("account.signOutFailed")));
          }}
        >
          {t("account.signOut")}
        </button>
      </header>
      <p className="notice">
        A verification email is not sent yet. Signing out keeps the bag on the account and clears it on this device.
      </p>
      {note ? <p className="notice">{note}</p> : null}

      <section className="account-section">
        <div className="account-section-head">
          <h2>{t("account.orders")}</h2>
          <Link to="/shop" className="link-quiet">
            {t("account.continueShopping")}
          </Link>
        </div>
        {orders.length > 0 ? (
          <ul className="account-list">
            {orders.map((order) => (
              <li className="account-row" key={order.number}>
                <p>
                  <Link
                    to={`/checkout/confirmation?number=${encodeURIComponent(order.number)}&email=${encodeURIComponent(user.email)}`}
                  >
                    {order.number}
                  </Link>
                </p>
                <p className="account-row-meta">
                  {formatAed(order.totalFils)} · {order.paid ? "paid" : order.paymentStatus.toLowerCase()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="notice">{t("account.emptyOrders")}</p>
        )}
      </section>

      <AddressBook token={token} />
      <MeasurementBook token={token} />
      <AtelierRequests token={token} onOrder={() => setOrderTick((value) => value + 1)} />
    </div>
  );
}

function AtelierRequests({ token, onOrder }: { token: string | null; onOrder: () => void }) {
  const t = useT();
  const [rows, setRows] = useState<AtelierRequest[]>([]);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState("");

  useEffect(() => {
    if (!token) return;
    void fetch("/api/v1/account/bespoke", { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.json())
      .then((body: { requests?: AtelierRequest[] }) => setRows(body.requests ?? []))
      .catch(() => setRows([]));
  }, [token]);

  return (
    <section className="account-section">
      <div className="account-section-head">
        <h2>{t("account.atelier")}</h2>
        <Link to="/bespoke" className="link-quiet">
          {t("account.atelierCta")}
        </Link>
      </div>
      <p className="notice">{t("account.atelierNotice")}</p>
      {rows.length === 0 ? (
        <p className="notice">{t("account.atelierEmpty")}</p>
      ) : (
        <ul className="account-list">
          {rows.map((row) => (
            <li className="account-row" key={row.number}>
              <p>
                {row.number} — {row.design}, {row.color}, {row.statusLabel}.
                {row.quote
                  ? ` ${formatAed(row.quote.amountFils)}. ${row.quote.message}`
                  : ` ${t("account.quotePending")}`}
              </p>
              <div className="account-row-actions">
                {row.canAccept && token ? (
                  <button
                    type="button"
                    className="btn btn-fill"
                    aria-label={`${t("account.acceptQuote")} ${row.number}`}
                    disabled={pending === row.number}
                    onClick={() => {
                      setPending(row.number);
                      setNote("");
                      void fetch(`/api/v1/account/bespoke/${encodeURIComponent(row.number)}/accept`, {
                        method: "POST",
                        headers: { Authorization: `Bearer ${token}` },
                      })
                        .then(async (response) => {
                          const body = (await response.json().catch(() => ({}))) as { error?: string };
                          if (!response.ok)
                            throw new Error(
                              body.error ?? t("account.quoteAcceptFail"),
                            );
                          return fetch("/api/v1/account/bespoke", { headers: { Authorization: `Bearer ${token}` } });
                        })
                        .then((response) => response.json())
                        .then((body: { requests?: AtelierRequest[] }) => setRows(body.requests ?? []))
                        .catch((error: unknown) =>
                          setNote(
                            error instanceof Error
                              ? error.message
                              : t("account.quoteAcceptFail"),
                          ),
                        )
                        .finally(() => setPending(""));
                    }}
                  >
                    {t("account.acceptQuote")}
                  </button>
                ) : null}
                {row.canDecline && token ? (
                  <button
                    type="button"
                    className="btn btn-line"
                    aria-label={`${t("account.declineQuote")} ${row.number}`}
                    disabled={pending === row.number}
                    onClick={() => {
                      setPending(row.number);
                      setNote("");
                      void fetch(`/api/v1/account/bespoke/${encodeURIComponent(row.number)}/decline`, {
                        method: "POST",
                        headers: { Authorization: `Bearer ${token}` },
                      })
                        .then(async (response) => {
                          const body = (await response.json().catch(() => ({}))) as { error?: string };
                          if (!response.ok)
                            throw new Error(
                              body.error ?? t("account.quoteDeclineFail"),
                            );
                          return fetch("/api/v1/account/bespoke", { headers: { Authorization: `Bearer ${token}` } });
                        })
                        .then((response) => response.json())
                        .then((body: { requests?: AtelierRequest[] }) => setRows(body.requests ?? []))
                        .catch((error: unknown) =>
                          setNote(
                            error instanceof Error
                              ? error.message
                              : t("account.quoteDeclineFail"),
                          ),
                        )
                        .finally(() => setPending(""));
                    }}
                  >
                    {t("account.declineQuote")}
                  </button>
                ) : null}
                {row.canConvert && token ? (
                  <button
                    type="button"
                    className="btn btn-fill"
                    aria-label={`Place cash order ${row.number}`}
                    disabled={pending === row.number}
                    onClick={() => {
                      setPending(row.number);
                      setNote("");
                      void fetch(`/api/v1/account/bespoke/${encodeURIComponent(row.number)}/order`, {
                        method: "POST",
                        headers: { Authorization: `Bearer ${token}` },
                      })
                        .then(async (response) => {
                          const body = (await response.json().catch(() => ({}))) as { error?: string };
                          if (!response.ok)
                            throw new Error(
                              body.error ?? t("account.orderPlaceFail"),
                            );
                          onOrder();
                          return fetch("/api/v1/account/bespoke", { headers: { Authorization: `Bearer ${token}` } });
                        })
                        .then((response) => response.json())
                        .then((body: { requests?: AtelierRequest[] }) => setRows(body.requests ?? []))
                        .catch((error: unknown) =>
                          setNote(
                            error instanceof Error
                              ? error.message
                              : t("account.orderPlaceFail"),
                          ),
                        )
                        .finally(() => setPending(""));
                    }}
                  >
                    {t("account.placeCash")}
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      {note ? <p className="notice">{note}</p> : null}
    </section>
  );
}

type AtelierRequest = {
  number: string;
  design: string;
  color: string;
  statusLabel: string;
  canAccept: boolean;
  canDecline: boolean;
  canConvert: boolean;
  quote: { amountFils: number; message: string } | null;
};

function MeasurementBook({ token }: { token: string | null }) {
  const t = useT();
  const [rows, setRows] = useState<SavedMeasurement[]>([]);
  const [lengths, setLengths] = useState<number[] | null>(null);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!token) return;
    void loadMeasurements(token).then(setRows).catch(() => setRows([]));
  }, [token]);

  useEffect(() => {
    void fetch("/api/v1/lengths")
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("lengths"))))
      .then((body: { lengths: number[] }) => {
        setLengths(body.lengths.length ? body.lengths : [...ABAYA_LENGTHS]);
      })
      .catch(() => setLengths([...ABAYA_LENGTHS]));
  }, []);

  return (
    <section className="account-section">
      <div className="account-section-head">
        <h2>{t("account.measurements")}</h2>
      </div>
      <p className="notice">{t("account.measurementsNotice")}</p>
      {rows.length === 0 ? (
        <p className="notice">{t("account.measurementsEmpty")}</p>
      ) : null}
      <ul className="account-list">
        {rows.map((row) => (
          <li className="account-row" key={row.id}>
            <p>{row.label}</p>
            <p className="account-row-meta">{measurementLine(row)}</p>
            <div className="account-row-actions">
              <button
                type="button"
                className="btn btn-line"
                onClick={() => {
                  if (!token) return;
                  setNote("");
                  void fetch(`/api/v1/account/measurements/${encodeURIComponent(row.id)}`, {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` },
                  })
                    .then((response) => {
                      if (!response.ok)
                        throw new Error(t("account.measurementRemovedFail"));
                      return loadMeasurements(token);
                    })
                    .then(setRows)
                    .catch((error: unknown) =>
                      setNote(
                        error instanceof Error
                          ? error.message
                          : t("account.measurementRemovedFail"),
                      ),
                    );
                }}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <form
        className="stack-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!token) return;
          const form = event.currentTarget;
          const data = new FormData(form);
          const body = measurementBody(data);
          if (!body) {
            setNote(t("account.measurementNeed"));
            return;
          }
          setPending(true);
          setNote("");
          void fetch("/api/v1/account/measurements", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify(body),
          })
            .then(async (response) => {
              const payload = (await response.json().catch(() => ({}))) as { error?: string };
              if (!response.ok)
                throw new Error(
                  payload.error ?? t("account.measurementSaveFail"),
                );
              form.reset();
              return loadMeasurements(token);
            })
            .then(setRows)
            .catch((error: unknown) =>
              setNote(
                error instanceof Error
                  ? error.message
                  : t("account.measurementSaveFail"),
              ),
            )
            .finally(() => setPending(false));
        }}
      >
        <label className="field">
          <span>Name</span>
          <input name="label" />
        </label>
        <label className="field">
          <span>{t("account.height")}</span>
          <input name="heightCm" inputMode="decimal" />
        </label>
        <label className="field">
          <span>{t("account.shoulder")}</span>
          <input name="shoulderCm" inputMode="decimal" />
        </label>
        <label className="field">
          <span>{t("account.sleeve")}</span>
          <input name="sleeveCm" inputMode="decimal" />
        </label>
        <label className="field">
          <span>{t("account.chest")}</span>
          <input name="chestCm" inputMode="decimal" />
        </label>
        <label className="field">
          <span>{t("account.waist")}</span>
          <input name="waistCm" inputMode="decimal" />
        </label>
        <label className="field">
          <span>{t("account.abayaLength")}</span>
          {lengths ? (
            <select name="abayaLengthIn" aria-label={t("account.savedLength")} defaultValue="">
              <option value="">{t("account.notSet")}</option>
              {lengths.map((length) => (
                <option key={length} value={length}>
                  {length} in
                </option>
              ))}
            </select>
          ) : (
            <p>{t("account.openingLengths")}</p>
          )}
        </label>
        <label className="field">
          <span>{t("account.notes")}</span>
          <input name="notes" />
        </label>
        {note ? <p className="notice">{note}</p> : null}
        <button type="submit" className="btn btn-fill" style={{ justifySelf: "start" }} disabled={pending}>
          {t("account.save")}
        </button>
      </form>
    </section>
  );
}

type SavedMeasurement = {
  id: string;
  label: string;
  heightCm: number | null;
  shoulderCm: number | null;
  sleeveCm: number | null;
  chestCm: number | null;
  waistCm: number | null;
  abayaLengthIn: number | null;
  notes: string | null;
};

function measurementBody(data: FormData) {
  const label = String(data.get("label") ?? "").trim();
  const notes = String(data.get("notes") ?? "").trim();
  const heightCm = centimetre(data.get("heightCm"));
  const shoulderCm = centimetre(data.get("shoulderCm"));
  const sleeveCm = centimetre(data.get("sleeveCm"));
  const chestCm = centimetre(data.get("chestCm"));
  const waistCm = centimetre(data.get("waistCm"));
  const lengthValue = String(data.get("abayaLengthIn") ?? "");
  const abayaLengthIn = lengthValue ? Number(lengthValue) : undefined;
  if (label.length < 2) return null;
  if ([heightCm, shoulderCm, sleeveCm, chestCm, waistCm, abayaLengthIn].every((value) => value === undefined)) return null;
  return { label, notes: notes || undefined, heightCm, shoulderCm, sleeveCm, chestCm, waistCm, abayaLengthIn };
}

function centimetre(value: FormDataEntryValue | null) {
  const text = String(value ?? "").trim();
  if (!text) return undefined;
  const number = Number(text);
  return Number.isFinite(number) ? number : undefined;
}

function measurementLine(row: SavedMeasurement) {
  const parts = [
    row.heightCm != null ? `Height ${row.heightCm} cm` : "",
    row.shoulderCm != null ? `Shoulder ${row.shoulderCm} cm` : "",
    row.sleeveCm != null ? `Sleeve ${row.sleeveCm} cm` : "",
    row.chestCm != null ? `Chest ${row.chestCm} cm` : "",
    row.waistCm != null ? `Waist ${row.waistCm} cm` : "",
    row.abayaLengthIn != null ? `Length ${row.abayaLengthIn} in` : "",
    row.notes ?? "",
  ].filter(Boolean);
  return parts.join(", ");
}

function loadMeasurements(token: string) {
  return fetch("/api/v1/account/measurements", { headers: { Authorization: `Bearer ${token}` } })
    .then((response) => response.json())
    .then((body: { measurements?: SavedMeasurement[] }) => body.measurements ?? []);
}

function AddressBook({ token }: { token: string | null }) {
  const t = useT();
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!token) return;
    void loadAddresses(token).then(setAddresses).catch(() => setAddresses([]));
  }, [token]);

  return (
    <section className="account-section">
      <div className="account-section-head">
        <h2>{t("account.addresses")}</h2>
      </div>
      <p className="notice">{t("account.addressesNotice")}</p>
      {addresses.length === 0 ? (
        <p className="notice">{t("account.addressesEmpty")}</p>
      ) : null}
      <ul className="account-list">
        {addresses.map((address) => (
          <li className="account-row" key={address.id}>
            <p>
              {address.fullName}, {address.line}, {address.city}
            </p>
            <p className="account-row-meta">{address.phone}</p>
            <div className="account-row-actions">
              <button
                type="button"
                className="btn btn-line"
                onClick={() => {
                  if (!token) return;
                  setNote("");
                  void fetch(`/api/v1/account/addresses/${encodeURIComponent(address.id)}`, {
                    method: "DELETE",
                    headers: { Authorization: `Bearer ${token}` },
                  })
                    .then((response) => {
                      if (!response.ok)
                        throw new Error(t("account.addressRemovedFail"));
                      return loadAddresses(token);
                    })
                    .then(setAddresses)
                    .catch((error: unknown) =>
                      setNote(
                        error instanceof Error
                          ? error.message
                          : t("account.addressRemovedFail"),
                      ),
                    );
                }}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <form
        className="stack-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!token) return;
          const form = event.currentTarget;
          const data = new FormData(form);
          setPending(true);
          setNote("");
          void fetch("/api/v1/account/addresses", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              fullName: String(data.get("fullName") ?? ""),
              phone: String(data.get("phone") ?? ""),
              street: String(data.get("street") ?? ""),
              building: String(data.get("building") ?? ""),
              apartment: String(data.get("apartment") ?? ""),
            }),
          })
            .then(async (response) => {
              const body = (await response.json().catch(() => ({}))) as { error?: string };
              if (!response.ok)
                throw new Error(body.error ?? t("account.addressSaveFail"));
              form.reset();
              return loadAddresses(token);
            })
            .then(setAddresses)
            .catch((error: unknown) =>
              setNote(
                error instanceof Error
                  ? error.message
                  : t("account.addressSaveFail"),
              ),
            )
            .finally(() => setPending(false));
        }}
      >
        <label className="field">
          <span>{t("account.fullName")}</span>
          <input name="fullName" autoComplete="name" />
        </label>
        <label className="field">
          <span>{t("account.phone")}</span>
          <input name="phone" autoComplete="tel" />
        </label>
        <label className="field">
          <span>{t("account.street")}</span>
          <input name="street" autoComplete="street-address" />
        </label>
        <label className="field">
          <span>{t("account.building")}</span>
          <input name="building" />
        </label>
        <label className="field">
          <span>{t("account.apartment")}</span>
          <input name="apartment" />
        </label>
        {note ? <p className="notice">{note}</p> : null}
        <button type="submit" className="btn btn-fill" style={{ justifySelf: "start" }} disabled={pending}>
          {t("account.save")}
        </button>
      </form>
    </section>
  );
}

type SavedAddress = {
  id: string;
  fullName: string;
  phone: string;
  city: string;
  line: string;
  isDefault: boolean;
};

function loadAddresses(token: string) {
  return fetch("/api/v1/account/addresses", { headers: { Authorization: `Bearer ${token}` } })
    .then((response) => response.json())
    .then((body: { addresses?: SavedAddress[] }) => body.addresses ?? []);
}

function SignInForm() {
  const t = useT();
  const accountEyebrow = useAccountEyebrow();
  const signInSchema = useMemo(() => createSignInSchema(t), [t]);
  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
  });
  const navigate = useNavigate();
  const [note, setNote] = useState("");

  return (
    <div className="account-auth">
      <header className="account-hero">
        <div className="page-intro">
          <p className="eyebrow">{accountEyebrow}</p>
          <h1>{t("account.signIn")}</h1>
          <p className="lede">{t("account.signInLede")}</p>
        </div>
      </header>
      <div className="account-auth-panel">
        <form
          className="stack-form"
          onSubmit={form.handleSubmit(async (values) => {
            setNote("");
            try {
              await signIn(values.email, values.password);
              navigate("/account");
            } catch (error) {
              setNote(
                error instanceof Error
                  ? error.message
                  : t("account.signInFail"),
              );
            }
          })}
        >
          <label className="field">
            <span>{t("account.email")}</span>
            <input type="email" autoComplete="email" {...form.register("email")} />
            {form.formState.errors.email ? <small className="field-error">{form.formState.errors.email.message}</small> : null}
          </label>
          <label className="field">
            <span>{t("account.password")}</span>
            <input type="password" autoComplete="current-password" {...form.register("password")} />
            {form.formState.errors.password ? <small className="field-error">{form.formState.errors.password.message}</small> : null}
          </label>
          {note ? <p className="notice">{note}</p> : null}
          <button type="submit" className="btn btn-fill" style={{ justifySelf: "start" }} disabled={form.formState.isSubmitting}>
            {t("account.continue")}
          </button>
        </form>
        <p className="notice" style={{ marginTop: 18 }}>
          {t("account.newToHouse")}{" "}
          <Link to="/account/register">{t("account.register")}</Link>
        </p>
      </div>
    </div>
  );
}

function RegisterForm() {
  const t = useT();
  const accountEyebrow = useAccountEyebrow();
  const registerSchema = useMemo(() => createRegisterSchema(t), [t]);
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
  });
  const navigate = useNavigate();
  const [note, setNote] = useState("");

  return (
    <div className="account-auth">
      <header className="account-hero">
        <div className="page-intro">
          <p className="eyebrow">{accountEyebrow}</p>
          <h1>{t("account.register")}</h1>
          <p className="lede">{t("account.registerLede")}</p>
        </div>
      </header>
      <div className="account-auth-panel">
      <form
        className="stack-form"
        onSubmit={form.handleSubmit(async (values) => {
          setNote("");
          try {
            await registerAccount(values);
            navigate("/account");
          } catch (error) {
            setNote(
              error instanceof Error
                ? error.message
                : t("account.registerFail"),
            );
          }
        })}
      >
        <label className="field">
          <span>{t("account.firstName")}</span>
          <input autoComplete="given-name" {...form.register("firstName")} />
          {form.formState.errors.firstName ? <small className="field-error">{form.formState.errors.firstName.message}</small> : null}
        </label>
        <label className="field">
          <span>{t("account.lastName")}</span>
          <input autoComplete="family-name" {...form.register("lastName")} />
          {form.formState.errors.lastName ? <small className="field-error">{form.formState.errors.lastName.message}</small> : null}
        </label>
        <label className="field">
          <span>{t("account.email")}</span>
          <input type="email" autoComplete="email" {...form.register("email")} />
          {form.formState.errors.email ? <small className="field-error">{form.formState.errors.email.message}</small> : null}
        </label>
        <label className="field">
          <span>{t("account.password")}</span>
          <input type="password" autoComplete="new-password" {...form.register("password")} />
          {form.formState.errors.password ? <small className="field-error">{form.formState.errors.password.message}</small> : null}
        </label>
        {note ? <p className="notice">{note}</p> : null}
        <button type="submit" className="btn btn-fill" style={{ justifySelf: "start" }} disabled={form.formState.isSubmitting}>
          {t("account.register")}
        </button>
      </form>
      <p className="notice" style={{ marginTop: 18 }}>
        {t("account.alreadyRegistered")}{" "}
        <Link to="/account/login">{t("account.signIn")}</Link>
      </p>
      </div>
    </div>
  );
}
