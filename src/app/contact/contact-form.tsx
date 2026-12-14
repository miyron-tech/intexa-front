"use client";

import Link from "next/link";
import { useActionState } from "react";
import { sendContactMessage } from "@/app/actions/contact";
import { Field } from "@/components/field";
import { CONTACT_TOPICS } from "@/lib/company";

export function ContactForm({ defaultEmail }: { defaultEmail?: string }) {
  const [state, action, pending] = useActionState(sendContactMessage, {});
  if (state.ok)
    return (
      <div className="contact-success" role="status">
        <p>{state.message}</p>
        <p className="site-muted">Your reference: <b>{state.reference}</b>. We have also sent a copy of your message to your email.</p>
      </div>
    );
  const error = (name: keyof NonNullable<typeof state.errors>) => state.errors?.[name];
  return (
    <form action={action} className="contact-form" noValidate>
      <Field label="Name" name="name" autoComplete="name" required maxLength={100} defaultValue={state.values?.name} errors={error("name")} />
      <Field label="Email" name="email" type="email" autoComplete="email" required maxLength={320} defaultValue={state.values?.email ?? defaultEmail} errors={error("email")} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="topic" className="label">Topic</label>
        <select id="topic" name="topic" className="field" required defaultValue={state.values?.topic ?? ""} aria-invalid={error("topic") ? true : undefined} aria-describedby={error("topic") ? "topic-error" : undefined}>
          <option value="" disabled>Choose a topic</option>
          {Object.entries(CONTACT_TOPICS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        {error("topic") && <p id="topic-error" className="text-sm text-danger">{error("topic")![0]}</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="message" className="label">Message</label>
        <textarea id="message" name="message" className="field" rows={7} required minLength={20} maxLength={5000} defaultValue={state.values?.message} aria-invalid={error("message") ? true : undefined} aria-describedby={`message-rule${error("message") ? " message-error" : ""}`} />
        <p id="message-rule" className="hint">At least 20 characters.</p>
        {error("message") && <p id="message-error" className="text-sm text-danger">{error("message")![0]}</p>}
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="flex items-start gap-2.5 text-sm leading-relaxed">
          <input type="checkbox" name="acceptPrivacy" required className="mt-1 size-5 shrink-0 accent-[var(--accent)]" aria-invalid={error("acceptPrivacy") ? true : undefined} aria-describedby={error("acceptPrivacy") ? "acceptPrivacy-error" : undefined} />
          <span>I agree to the <Link href="/legal/privacy" target="_blank" className="font-medium underline">Privacy Policy</Link></span>
        </label>
        {error("acceptPrivacy") && <p id="acceptPrivacy-error" className="text-sm text-danger">{error("acceptPrivacy")![0]}</p>}
      </div>
      {state.message && <p role="alert" className="text-sm text-danger">{state.message}</p>}
      <button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Sending…" : "Send message"}</button>
    </form>
  );
}
