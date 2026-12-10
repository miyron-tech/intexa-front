import type { Metadata } from "next";
import { EmailLink } from "../email-link";
export const metadata: Metadata = { title: "Confirm your email", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default function Page() { return <EmailLink kind="verify" />; }
