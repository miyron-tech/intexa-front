import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { company, phoneHref } from "@/lib/company";
import { getCurrentUser } from "@/lib/session";
import "../studio.css";
import "../site-pages.css";

export const metadata: Metadata = pageMetadata("/about", "About", "intexa-ai.com makes AI images and short videos for your products from one photo. Run by Intexa Group UAB, Lithuania.");

const makes = [
  { id: "marketplace_card", title: "Listing cards", text: "Marketplace cards with a clean background, a headline and a badge, in the size your marketplace needs." },
  { id: "product_shot", title: "Product photography", text: "Studio and in-context shots of your product from one photo." },
  { id: "avatar", title: "Portraits & avatars", text: "Business headshots and avatars from 1–3 selfies." },
  { id: "video_ad", title: "Video", text: "Short product videos from 2 to 60 seconds: product demos, unboxing and lifestyle scenes." },
];

export default async function AboutPage() {
  const user = await getCurrentUser();
  const tryHref = (id: string) => (user ? `/dashboard/${id}` : `/register?next=${encodeURIComponent(`/dashboard/${id}`)}`);
  return (
    <div className="restored-home">
      <SiteHeader user={user} />
      <div className="studio site-page">
        <section className="site-hero">
          <h1>About intexa-ai.com</h1>
          <p>AI images and short videos for your products, made from one photo.</p>
        </section>

        <section className="site-block" aria-labelledby="what-title">
          <h2 id="what-title">What you can make</h2>
          <div className="site-cards four">
            {makes.map(item => (
              <article key={item.id}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
                <Link href={tryHref(item.id)} className="site-arrow-link">Try it <ChevronRight size={16} aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
          <p className="site-note">The workspace also has Text to image, Social covers, Ad creatives and Presentation visuals. <Link href="/#modes">See every mode</Link>.</p>
        </section>

        <section className="site-block" aria-labelledby="how-title">
          <h2 id="how-title">How it works</h2>
          <ol className="site-steps">
            <li><span>1</span>Upload a photo</li>
            <li><span>2</span>Choose a mode and a style</li>
            <li><span>3</span>Get your result — it is saved in Your creations</li>
          </ol>
        </section>

        <section className="site-block" aria-labelledby="pay-title">
          <h2 id="pay-title">How you pay</h2>
          <p className="site-text">
            Buy a credit package once, with no subscription. An image costs 10 credits, video is priced per second. Credits are
            reserved when you start and returned if a generation fails. Purchased credits do not expire while your account is open.
          </p>
          <p className="site-links"><Link href="/#pricing">See prices</Link><Link href="/legal/refunds">Refund &amp; Withdrawal Policy</Link></p>
        </section>

        <section className="site-block" aria-labelledby="who-title">
          <h2 id="who-title">Who runs intexa-ai.com</h2>
          <dl className="site-details">
            <div><dt>Company</dt><dd>{company.name}</dd></div>
            <div><dt>Company code</dt><dd>{company.code}</dd></div>
            <div><dt>Registered office</dt><dd>{company.address}</dd></div>
            <div><dt>VAT</dt><dd>{company.vatCode ?? "Not VAT-registered"}</dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${company.email}`}>{company.email}</a></dd></div>
            {company.phone && <div><dt>Phone</dt><dd><a href={phoneHref(company.phone)}>{company.phone}</a> · {company.phoneHours}</dd></div>}
          </dl>
          <p className="site-links"><Link href="/legal/imprint">Legal Notice</Link><Link href="/contact">Contact us</Link></p>
        </section>

        <section className="site-cta">
          <h2>Start creating</h2>
          <Link href={user ? "/dashboard" : "/register"} className="studio-button lime">{user ? "Open workspace" : "Create a free account"} <ChevronRight size={18} aria-hidden="true" /></Link>
        </section>
        <SiteFooter />
      </div>
    </div>
  );
}
