import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";
import { company, legalLinks, phoneHref, siteLinks } from "@/lib/company";
import "./site-legal-footer.css";

// Company identification required on the site (LT Law on Companies, E-Commerce Directive Art. 5).
export function SiteLegalFooter() {
  return (
    <div className="site-legal-footer">
      <div className="site-payments">
        <div className="site-payment-marks" aria-label="Payment methods and security">
          <span className="site-payment-card" role="img" aria-label="Visa">
            <svg viewBox="0 8 24 8" width="38" height="13" aria-hidden="true"><path fill="#1434CB" d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z" /></svg>
          </span>
          <span className="site-payment-card" role="img" aria-label="Mastercard">
            <svg viewBox="0 0 32 20" width="30" height="19" aria-hidden="true">
              <circle cx="10" cy="10" r="10" fill="#EB001B" />
              <circle cx="22" cy="10" r="10" fill="#F79E1B" />
              <path fill="#FF5F00" d="M16 2a10 10 0 0 1 0 16 10 10 0 0 1 0-16Z" />
            </svg>
          </span>
          <span className="site-payment-badge"><Lock size={14} aria-hidden="true" />Secure Payment</span>
          <span className="site-payment-badge"><ShieldCheck size={14} aria-hidden="true" />PCI DSS</span>
        </div>
        <p>
          Payments are securely processed by licensed payment service providers. We do not store full card details on our
          servers. All transactions are handled in compliance with PCI-DSS standards.
        </p>
      </div>
      <nav aria-label="Site">
        {siteLinks.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
      </nav>
      <nav aria-label="Legal">
        {legalLinks.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}
      </nav>
      <address>
        <span>Seller: {company.name}</span>
        <span>Company code {company.code}</span>
        <span>{company.address}</span>
        {company.phone && <a href={phoneHref(company.phone)}>{company.phone}</a>}
        <a href={`mailto:${company.email}`}>{company.email}</a>
      </address>
      <p className="site-copyright">© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
    </div>
  );
}
