import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Account closed", robots: { index: false, follow: false } };
export default function Page() {
  return <>
    <h1 className="mb-4 text-2xl font-bold">Your account is closed</h1>
    <p className="mb-4 text-sm text-ink-muted">We deleted your personal data and creations. A confirmation is on its way to your email.</p>
    <p className="mb-6 text-sm text-ink-muted">If a refund is due for unused credits, it reaches the card you paid with within 3–7 days. The email states the amount and the latest date.</p>
    <Link href="/" className="btn btn-primary">Back to intexa-ai.com</Link>
  </>;
}
