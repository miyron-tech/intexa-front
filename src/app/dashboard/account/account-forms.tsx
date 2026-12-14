"use client";
import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { changePassword, closeAccount, requestEmailChange, resendVerification, type AccountState } from "@/app/actions/auth";
import { saveBillingProfile, type ProfileState } from "@/app/actions/payments";
import { Field } from "@/components/field";
import type { BillingDetails } from "@/lib/billing-types";
import { COUNTRIES } from "@/lib/countries.data";

const PASSWORD_RULE = "Use 8–128 characters, including at least one letter and one number.";

export function ResendVerification({ email }: { email: string }) {
  const [state, setState] = useState<AccountState>({});
  const [pending, start] = useTransition();
  return <div className="account-notice">
    <p>We sent a confirmation link to <b>{email}</b>. Can’t find it? Check your spam folder or send a new one.</p>
    <button type="button" className="btn btn-primary" disabled={pending} onClick={() => start(async () => setState(await resendVerification()))}>
      {pending ? "Sending…" : "Send a new link"}
    </button>
    {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-ink-muted" : "text-danger"}`}>{state.message}</p>}
  </div>;
}

export function ChangeEmailForm() {
  const [state, action, pending] = useActionState<AccountState, FormData>(requestEmailChange, {});
  if (state.ok) return <p role="status" className="account-success">{state.message}</p>;
  return <form action={action} className="account-form" noValidate>
    <Field label="New email" name="newEmail" type="email" autoComplete="email" required defaultValue={state.newEmail} />
    <Field label="Current password" name="password" type="password" autoComplete="current-password" required />
    {state.message && <p role="alert" className="text-sm text-danger">{state.message}</p>}
    <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Please wait…" : "Send confirmation link"}</button>
  </form>;
}

export function ChangePasswordForm() {
  // Each successful change gets a new form key, which empties the password fields
  type PasswordState = Awaited<ReturnType<typeof changePassword>> & { round?: number };
  const [state, action, pending] = useActionState<PasswordState, FormData>(async (previous, data) => {
    const result = await changePassword(previous, data);
    return { ...result, round: (previous.round ?? 0) + (result.ok ? 1 : 0) };
  }, {});
  return <form key={state.round ?? 0} action={action} className="account-form" noValidate>
    <Field label="Current password" name="currentPassword" type="password" autoComplete="current-password" required errors={state.errors?.currentPassword} />
    <Field label="New password" name="newPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={128} aria-describedby="new-password-rule" errors={state.errors?.newPassword} />
    <Field label="Repeat new password" name="confirmPassword" type="password" autoComplete="new-password" required errors={state.errors?.confirmPassword} />
    <p id="new-password-rule" className="hint">{PASSWORD_RULE}</p>
    {state.message && <p role={state.ok ? "status" : "alert"} className={state.ok ? "account-success" : "text-sm text-danger"}>{state.message}</p>}
    <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Change password"}</button>
  </form>;
}

const EMPTY: BillingDetails = { email: "", firstName: "", lastName: "", addressLine1: "", city: "", countryCode: "", postalCode: "" };

export function BillingDetailsForm({ details, accountEmail }: { details: BillingDetails | null; accountEmail: string }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveBillingProfile, {});
  const [value, setValue] = useState<BillingDetails>({ ...EMPTY, ...details, email: details?.email ?? accountEmail });
  const [cities, setCities] = useState<{ code: string; names: string[] } | null>(null);
  useEffect(() => {
    if (!value.countryCode) return;
    const code = value.countryCode;
    let current = true;
    fetch(`/data/cities/${code}.json`).then(response => (response.ok ? response.json() : null)).then((names: string[] | null) => { if (current && names) setCities({ code, names }); }).catch(() => {});
    return () => { current = false; };
  }, [value.countryCode]);
  const suggestions = useMemo(() => {
    if (cities?.code !== value.countryCode) return [];
    const text = value.city.trim().toLowerCase();
    return cities.names.filter(name => !text || name.toLowerCase().startsWith(text)).slice(0, 30);
  }, [cities, value.countryCode, value.city]);
  const set = (name: keyof BillingDetails) => (event: { target: { value: string } }) => setValue(current => ({ ...current, [name]: event.target.value }));
  return <form action={action} className="account-form account-form-wide" noValidate>
    <Field label="Payment email" name="email" type="email" autoComplete="email" required maxLength={254} value={value.email ?? ""} onChange={set("email")} aria-describedby="billing-email-hint" />
    <p id="billing-email-hint" className="hint -mt-2">Used for receipts from the payment provider. It does not change your sign-in email.</p>
    <div className="account-grid">
      <Field label="First name" name="firstName" autoComplete="given-name" required maxLength={100} value={value.firstName} onChange={set("firstName")} />
      <Field label="Last name" name="lastName" autoComplete="family-name" required maxLength={100} value={value.lastName} onChange={set("lastName")} />
    </div>
    <div className="flex flex-col gap-1.5">
      <label htmlFor="billing-country" className="label">Country</label>
      <select id="billing-country" name="countryCode" className="field" required value={value.countryCode} onChange={event => setValue(current => ({ ...current, countryCode: event.target.value, city: current.countryCode === event.target.value ? current.city : "" }))}>
        <option value="" disabled>Select your country</option>
        {COUNTRIES.map(country => <option key={country.code} value={country.code}>{country.name}</option>)}
      </select>
    </div>
    <div className="account-grid">
      <Field label="City" name="city" autoComplete="address-level2" required maxLength={100} list="billing-cities" value={value.city} onChange={set("city")} disabled={!value.countryCode} aria-describedby="billing-city-hint" />
      <Field label="Postal code" name="postalCode" autoComplete="postal-code" required maxLength={20} value={value.postalCode} onChange={set("postalCode")} />
    </div>
    <datalist id="billing-cities">{suggestions.map(name => <option key={name} value={name} />)}</datalist>
    <p id="billing-city-hint" className="hint -mt-2">In English letters. If your city is not listed, choose the nearest one.</p>
    <Field label="Billing address" name="addressLine1" autoComplete="address-line1" required maxLength={200} placeholder="Street and house number" value={value.addressLine1} onChange={set("addressLine1")} />
    {state.message && <p role={state.ok ? "status" : "alert"} className={state.ok ? "account-success" : "text-sm text-danger"}>{state.message}</p>}
    <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Save billing details"}</button>
  </form>;
}

export function CloseAccountForm({ unusedCredits, refund, refundDays }: { unusedCredits: number; refund: string | null; refundDays: number }) {
  const [state, action, pending] = useActionState<AccountState, FormData>(closeAccount, {});
  const [confirming, setConfirming] = useState(false);
  if (!confirming)
    return <button type="button" className="btn account-danger-btn mt-4" onClick={() => setConfirming(true)}>Close account and refund unused credits</button>;
  return <form action={action} className="account-form account-confirm" noValidate aria-labelledby="close-confirm-heading">
    <h3 id="close-confirm-heading">Confirm account closure</h3>
    <dl className="account-facts">
      <div><dt>Unused credits</dt><dd>{unusedCredits.toLocaleString("en-US")}</dd></div>
      <div><dt>Refund for unused purchased credits</dt><dd>{refund ?? "None due"}</dd></div>
      {refund && <div><dt>Refunded to</dt><dd>The card you paid with, within {refundDays} days</dd></div>}
    </dl>
    <p className="hint">We will email you the refund amount. Free starter credits have no cash value and are not refunded.</p>
    <Field label="Current password" name="password" type="password" autoComplete="current-password" required />
    <label className="account-check"><input type="checkbox" name="confirm" required /><span>I understand that my account and creations will be deleted and this cannot be undone.</span></label>
    {state.message && <p role="alert" className="text-sm text-danger">{state.message}</p>}
    <div className="account-actions">
      <button type="submit" className="btn account-danger-btn" disabled={pending}>{pending ? "Closing…" : refund ? `Close account and refund ${refund}` : "Close account"}</button>
      <button type="button" className="btn account-cancel-btn" disabled={pending} onClick={() => setConfirming(false)}>Keep my account</button>
    </div>
  </form>;
}
