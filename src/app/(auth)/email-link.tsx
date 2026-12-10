"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { confirmEmailLink, type EmailLinkResult } from "@/app/actions/auth";

/** Confirms a one-time link from an email. The token travels in the URL fragment, so it never reaches server logs. */
export function EmailLink({ kind }: { kind: "verify" | "change" }) {
  const [result, setResult] = useState<EmailLinkResult | null>(null);
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
    window.history.replaceState(null, "", window.location.pathname);
    void confirmEmailLink(kind, token).then(setResult);
  }, [kind]);
  const title = !result ? "Confirming…" : result.ok
    ? kind === "verify" ? "Email confirmed" : "Email changed"
    : "This link doesn’t work";
  return <>
    <h1 className="mb-4 text-2xl font-bold">{title}</h1>
    <p role={result ? "status" : undefined} className="mb-6 text-sm text-ink-muted">
      {result?.message ?? "One moment, we’re checking your link."}
    </p>
    {result && !result.ok && <p className="mb-6 text-sm text-ink-muted">
      {kind === "verify"
        ? "Sign in and request a new confirmation link on your account page."
        : "Sign in and request the email change again on your account page."}
    </p>}
    {result && <Link href="/dashboard/account" className="btn btn-primary">Go to your account</Link>}
  </>;
}
