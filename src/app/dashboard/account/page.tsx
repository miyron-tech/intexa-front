import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/session";
import type { ClosureQuote } from "@/app/actions/auth";
import { ChangeEmailForm, CloseAccountForm, ResendVerification } from "./account-forms";
import "./account.css";
export const metadata: Metadata = { title: "Account" };
export default async function AccountPage() {
  const user = await requireUser();
  const quote = await api<ClosureQuote>("/account/closure-quote");
  const refund = new Intl.NumberFormat("en-US", { style: "currency", currency: quote.currency }).format(quote.refundCents / 100);
  return <div className="account-page">
    <div className="ws-page-heading"><div><span className="ws-eyebrow">YOUR ACCOUNT</span><h1>Account settings.</h1><p>Your sign-in email and account security.</p></div></div>
    <section className="account-card" aria-labelledby="email-heading">
      <span className="ws-eyebrow">EMAIL</span>
      <div className="account-row">
        <h2 id="email-heading" title={user.email}>{user.email}</h2>
        <span className={`account-badge ${user.emailVerified ? "is-ok" : ""}`}>{user.emailVerified ? "Confirmed" : "Not confirmed"}</span>
      </div>
      {!user.emailVerified && <ResendVerification email={user.email} />}
    </section>
    <section className="account-card" aria-labelledby="change-email-heading">
      <span className="ws-eyebrow">CHANGE EMAIL</span>
      <h2 id="change-email-heading">Use a different email</h2>
      <p className="hint">We’ll send a confirmation link to the new address and a notice to {user.email}. Your email changes only after you open the link.</p>
      <ChangeEmailForm />
    </section>
    <section className="account-card account-danger" aria-labelledby="close-heading">
      <span className="ws-eyebrow">CLOSE ACCOUNT</span>
      <h2 id="close-heading">Close your account</h2>
      <p className="hint">We delete your personal data, billing details, descriptions and creations. You can’t undo this. Download anything you want to keep first.</p>
      <dl className="account-facts">
        <div><dt>Unused credits</dt><dd>{quote.unusedCredits.toLocaleString("en-US")}</dd></div>
        <div><dt>Refund to your card</dt><dd>{quote.refundCents > 0 ? `${refund}, within ${quote.refundDays.min}–${quote.refundDays.max} days` : "None due"}</dd></div>
      </dl>
      {quote.refundCents === 0 && quote.unusedCredits > 0 && <p className="hint">Free starter credits have no cash value, so they are not refunded.</p>}
      {quote.activeGenerations > 0
        ? <p role="status" className="account-success">A generation is still in progress. You can close your account once it finishes.</p>
        : <CloseAccountForm />}
    </section>
  </div>;
}
