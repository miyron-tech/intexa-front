import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { company, phoneHref } from "@/lib/company";
import { getCurrentUser } from "@/lib/session";
import { ContactForm } from "./contact-form";
import "../studio.css";
import "../site-pages.css";

export const metadata: Metadata = pageMetadata("/contact", "Contact", "Questions about your account, payments or results? Write to intexa-ai.com. We reply within 2 business days.");

export default async function ContactPage() {
  const user = await getCurrentUser();
  return (
    <div className="restored-home">
      <SiteHeader user={user} />
      <div className="studio site-page">
        <section className="site-hero">
          <h1>Contact us</h1>
          <p>Questions about your account, payments or results — write to us. We reply within {company.replyTime}.</p>
        </section>

        <section className="site-block" aria-label="How to reach us">
          <div className={`site-cards ${company.phone ? "three" : "two"}`}>
            <article>
              <Mail size={20} aria-hidden="true" />
              <h2>Email</h2>
              <p><a href={`mailto:${company.email}`}>{company.email}</a></p>
            </article>
            {company.phone && (
              <article>
                <Phone size={20} aria-hidden="true" />
                <h2>Phone</h2>
                <p><a href={phoneHref(company.phone)}>{company.phone}</a></p>
                <p className="site-muted">{company.phoneHours}</p>
              </article>
            )}
            <article>
              <MapPin size={20} aria-hidden="true" />
              <h2>Address</h2>
              <p>{company.name}<br />Vištyčio g. 43A, Kybartai, LT-70428, Lithuania</p>
            </article>
          </div>
        </section>

        <section className="site-block site-split" aria-labelledby="form-title">
          <div>
            <h2 id="form-title">Write to us</h2>
            <ContactForm defaultEmail={user?.email} />
          </div>
          <aside aria-labelledby="before-title">
            <h2 id="before-title">Before you write</h2>
            <ul className="site-list">
              <li><Link href="/#faq">Frequently asked questions</Link></li>
              <li><Link href="/legal/refunds">Refund &amp; Withdrawal Policy</Link></li>
              <li><Link href="/forgot-password">Forgot password</Link></li>
            </ul>
            <h2>Company details</h2>
            <dl className="site-details">
              <div><dt>Company</dt><dd>{company.name}</dd></div>
              <div><dt>Company code</dt><dd>{company.code}</dd></div>
              <div><dt>Registered office</dt><dd>{company.address}</dd></div>
              <div><dt>VAT</dt><dd>{company.vatCode ?? "Not VAT-registered"}</dd></div>
              {company.phone && <div><dt>Phone</dt><dd><a href={phoneHref(company.phone)}>{company.phone}</a></dd></div>}
              <div><dt>Email</dt><dd><a href={`mailto:${company.email}`}>{company.email}</a></dd></div>
            </dl>
            <p className="site-links"><Link href="/legal/imprint">Legal Notice</Link></p>
          </aside>
        </section>
        <SiteFooter />
      </div>
    </div>
  );
}
