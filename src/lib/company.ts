// Legal entity operating intexa-ai.com. Single source for the footer, legal pages and metadata.
export const company = {
  name: "Intexa Group UAB",
  legalForm: "UAB (Uždaroji akcinė bendrovė) — private limited liability company",
  code: "307638275",
  registry: "Register of Legal Entities of the Republic of Lithuania (Registrų centras)",
  registeredOn: "2026-04-10",
  address: "Vištyčio g. 43A, Kybartai, LT-70428, Vilkaviškio r. sav., Lithuania",
  country: "Lithuania",
  // Not VAT-registered at the time of writing; set the LT VAT code here once issued.
  vatCode: null as string | null,
  // TODO: confirm this mailbox exists before launch.
  email: "support@intexa-ai.com",
  website: "intexa-ai.com",
  /** Company phone in international format and its hours with the time zone. Null hides the phone line everywhere. */
  phone: "+371 2671 6912" as string | null,
  phoneHours: "Mon–Fri, 9:00–17:00 (Vilnius time, EET/EEST)",
  /** The provider that hosts the support mailbox and sends service emails (MX and SPF of intexa-ai.com point to it). */
  mailProvider: { name: "Namecheap Private Email (Namecheap, Inc.)", location: "United States" } as { name: string; location: string } | null,
  paymentProvider: "Wemopay",
  replyTime: "2 business days",
} as const;

/** tel: link for the phone number: digits and a leading + only */
export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** Site pages linked from every footer */
export const siteLinks = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
] as const;

export const legalLinks = [
  { href: "/legal/terms", label: "Terms of Service" },
  { href: "/legal/privacy", label: "Privacy Policy" },
  { href: "/legal/cookies", label: "Cookie Policy" },
  { href: "/legal/refunds", label: "Refund & Withdrawal Policy" },
  { href: "/legal/acceptable-use", label: "Acceptable Use Policy" },
  { href: "/legal/imprint", label: "Legal Notice" },
] as const;

/** Contact form topics: the keys must match the backend (CONTACT_TOPICS in mail/templates.ts) */
export const CONTACT_TOPICS: Record<string, string> = {
  payments: "Payments and credits",
  refund: "Refund or withdrawal",
  account: "Account and sign-in",
  generation: "Generation result",
  report: "Report content",
  other: "Other",
};
