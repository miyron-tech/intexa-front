import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { LegalDocument } from "@/components/legal-document";
import { company } from "@/lib/company";

export const metadata: Metadata = pageMetadata("/legal/cookies", "Cookie Policy", "intexa-ai.com uses only the two cookies needed to keep you signed in. No analytics, advertising or tracking cookies.");

export default function CookiesPage() {
  return (
    <LegalDocument
      title="Cookie Policy"
      updated="2026-12-11"
      intro={
        <p>
          {company.website} uses only cookies that are strictly necessary for the Service you ask for. We do
          not use analytics, advertising or tracking cookies, so we do not show a cookie consent banner. If this changes, we will
          ask for your consent before setting any non-essential cookie.
        </p>
      }
    >
      <h2 id="what">1. What cookies and browser storage are</h2>
      <p>
        Cookies are small text files that a website stores in your browser. Browser storage (“local storage”) works similarly but
        stays on your device and is not sent to our servers automatically. Under Article 5(3) of the ePrivacy Directive and
        Article 61 of the Lithuanian Law on Electronic Communications, we may use them without consent only where they are
        strictly necessary to provide a service you have requested.
      </p>

      <h2 id="list">2. What we use</h2>
      <table>
        <thead>
          <tr><th>Name</th><th>Type</th><th>Purpose</th><th>Duration</th><th>Set by</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code>access_token</code></td>
            <td>Cookie (HttpOnly, Secure, SameSite=Lax)</td>
            <td>Keeps you signed in. Contains a signed, short-lived token that identifies your account and session.</td>
            <td>15 minutes</td>
            <td>{company.website} (first party)</td>
          </tr>
          <tr>
            <td><code>refresh_token</code></td>
            <td>Cookie (HttpOnly, Secure, SameSite=Lax)</td>
            <td>Renews your sign-in securely so that you do not have to sign in every 15 minutes. It is replaced each time it is used and cancelled when you sign out.</td>
            <td>30 days</td>
            <td>{company.website} (first party)</td>
          </tr>
        </tbody>
      </table>
      <p>
        Both cookies are set only when you sign in or register, and are deleted when you sign out. They are strictly necessary
        for the functions you request, so they do not require consent. We do not use local storage.
      </p>

      <h2 id="third-parties">3. Third-party content</h2>
      <ul>
        <li>
          Our fonts are served from our own servers. Your browser does not connect to Google or any other font service.
        </li>
        <li>
          All images and videos on our pages are served from our own servers. No social media plugins or tracking pixels are
          loaded.
        </li>
        <li>
          The payment page of our payment provider, {company.paymentProvider}, may set its own strictly necessary cookies for
          fraud prevention and secure payment. The provider’s cookie notice is linked at checkout.
        </li>
      </ul>

      <h2 id="control">4. How to control cookies</h2>
      <p>
        You can delete or block cookies and local storage in your browser settings. If you block our cookies, you will not be
        able to sign in.
      </p>

      <h2 id="more">5. More information</h2>
      <p>
        For more on how we process personal data, see our <Link href="/legal/privacy">Privacy Policy</Link>. Questions:{" "}
        <a href={`mailto:${company.email}`}>{company.email}</a>.
      </p>
    </LegalDocument>
  );
}
