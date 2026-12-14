import type { Metadata } from "next";
import { api } from "@/lib/api";
import { pageMetadata } from "@/lib/seo";
import type { Plan } from "@/lib/admin";
import type { CreditRates } from "@/lib/billing-types";
import { getCurrentUser } from "@/lib/session";
import { StudioLanding } from "@/components/studio-landing";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import "./studio.css";

export const metadata: Metadata = pageMetadata("/", null, "Listing cards, product photos, portraits, social covers, ad creatives and short product videos made with AI from one photo. Pay once, no subscription.");

export default async function HomePage() {
  const user = await getCurrentUser();
  const [plans, rates] = await Promise.all([
    api<Plan[]>("/plans", { auth: false }).catch(() => []),
    api<CreditRates>("/generation/pricing", { auth: false }).catch(() => null),
  ]);
  const startHref = user ? "/dashboard" : "/register";

  return (
    <div className="restored-home">
      <SiteHeader user={user} />
      <StudioLanding startHref={startHref} signedIn={Boolean(user)} rates={rates} plans={plans.map(({ id, credits, monthlyCents }) => ({ id, credits, monthlyCents }))} />
      <div className="studio"><SiteFooter /></div>
    </div>
  );
}
