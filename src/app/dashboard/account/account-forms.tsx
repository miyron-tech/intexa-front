"use client";
import { useActionState, useTransition, useState } from "react";
import { closeAccount, requestEmailChange, resendVerification, type AccountState } from "@/app/actions/auth";
import { Field } from "@/components/field";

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

export function CloseAccountForm() {
  const [state, action, pending] = useActionState<AccountState, FormData>(closeAccount, {});
  return <form action={action} className="account-form" noValidate>
    <Field label="Current password" name="password" type="password" autoComplete="current-password" required />
    <label className="account-check"><input type="checkbox" name="confirm" required /><span>I understand that my account and creations will be deleted and this cannot be undone.</span></label>
    {state.message && <p role="alert" className="text-sm text-danger">{state.message}</p>}
    <button type="submit" className="btn account-danger-btn" disabled={pending}>{pending ? "Closing…" : "Close my account"}</button>
  </form>;
}
