"use server";

import * as z from "zod";
import { api, ApiError } from "@/lib/api";
import { CONTACT_TOPICS } from "@/lib/company";

export type ContactState = {
  ok?: boolean;
  message?: string;
  reference?: string;
  errors?: Partial<Record<"name" | "email" | "topic" | "message" | "acceptPrivacy", string[]>>;
  values?: { name: string; email: string; topic: string; message: string };
};

const ContactSchema = z.object({
  name: z.string().trim().min(1, { error: "Enter your name" }).max(100, { error: "Use no more than 100 characters" }),
  email: z.string().trim().toLowerCase().pipe(z.email({ error: "Enter a valid email address" }).max(320)),
  topic: z.enum(Object.keys(CONTACT_TOPICS) as [string, ...string[]], { error: "Choose a topic" }),
  message: z.string().trim().min(20, { error: "Write at least 20 characters" }).max(5000, { error: "Use no more than 5,000 characters" }),
  acceptPrivacy: z.literal("on", { error: "Agree to the Privacy Policy to send your message" }),
});

export async function sendContactMessage(_state: ContactState, data: FormData): Promise<ContactState> {
  const values = {
    name: String(data.get("name") ?? ""),
    email: String(data.get("email") ?? ""),
    topic: String(data.get("topic") ?? ""),
    message: String(data.get("message") ?? ""),
  };
  const parsed = ContactSchema.safeParse({ ...values, acceptPrivacy: data.get("acceptPrivacy") ?? undefined });
  if (!parsed.success) return { values, errors: z.flattenError(parsed.error).fieldErrors };
  try {
    const sent = await api<{ reference: string; message: string }>("/contact", {
      method: "POST",
      auth: false,
      body: JSON.stringify({ ...parsed.data, acceptPrivacy: true }),
    });
    return { ok: true, message: sent.message, reference: sent.reference };
  } catch (error) {
    if (error instanceof ApiError && error.status === 429)
      return { values, message: "You have sent several messages in a short time. Please wait 10 minutes and try again." };
    if (error instanceof ApiError && error.status < 500) return { values, message: error.messages.join(". ") };
    console.error(error);
    return { values, message: "We could not send your message right now. Please try again later, or email us directly." };
  }
}
