import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireUser } from "@/lib/session";
import type { ClosureQuote } from "@/app/actions/auth";
import type { BillingDetails } from "@/lib/billing-types";
import { BillingDetailsForm, ChangeEmailForm, ChangePasswordForm, CloseAccountForm, ResendVerification } from "./account-forms";
import "./account.css";
export const metadata: Metadata = { title: "Account" };
export default async function AccountPage() {
  const user = await requireUser();
  const [quote, profile] = await Promise.all([
    api<ClosureQuote>("/account/closure-quote"),
    api<{ details: BillingDetails | null }>("/payments/billing-profile"),
  ]);
  const refund = quote.refundCents > 0 ? new Intl.NumberFormat("en-US", { style: "currency", currency: quote.currency }).format(quote.refundCents / 100) : null;
  return <div className="account-page">
    <div className="ws-page-heading"><div><span className="ws-eyebrow">YOUR ACCOUNT</span><h1>Account settings.</h1><p>Your sign-in email, password, billing details and account closure.</p></div></div>
    <nav className="account-toc" aria-label="Account sections"><a href="#change-email-heading">Email</a><a href="#password-heading">Password</a><a href="#billing-heading">Billing details</a><a href="#close-heading">Close account</a></nav>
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
      <p className="hint">We’ll send a confirmation link to the new address. Your email changes only after you open the link, and we then send a notice “Your email was changed” to {user.email}.</p>
      <ChangeEmailForm />
    </section>
    <section className="account-card" aria-labelledby="password-heading">
      <span className="ws-eyebrow">PASSWORD</span>
      <h2 id="password-heading">Change your password</h2>
      <p className="hint">You stay signed in on this device. Other devices are signed out, and we email you “Your password was changed”.</p>
      <ChangePasswordForm />
    </section>
    <section className="account-card" aria-labelledby="billing-heading">
      <span className="ws-eyebrow">BILLING DETAILS</span>
      <h2 id="billing-heading">Billing details</h2>
      <p className="hint">Used to fill in checkout. Enter them in English letters.</p>
      <BillingDetailsForm details={profile.details} accountEmail={user.email} />
    </section>
    <section className="account-card account-danger" aria-labelledby="close-heading">
      <span className="ws-eyebrow">CLOSE ACCOUNT</span>
      <h2 id="close-heading">Close your account</h2>
      <p className="hint">We delete your personal data, billing details, descriptions and creations. You can’t undo this. Download anything you want to keep first. Unused purchased credits are refunded to the card you paid with within {quote.refundDays.max} days.</p>
      {quote.activeGenerations > 0
        ? <p role="status" className="account-success">A generation is still in progress. You can close your account once it finishes.</p>
        : <CloseAccountForm unusedCredits={quote.unusedCredits} refund={refund} refundDays={quote.refundDays.max} />}
    </section>
  </div>;
}
