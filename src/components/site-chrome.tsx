import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { Wordmark } from "@/components/logo";
import { MobileNavigation } from "@/components/mobile-navigation";
import type { User } from "@/lib/auth-cookies";
import "./site-chrome.css";

/** The site header shared by the home page, About, Contact and the 404 page. */
export function SiteHeader({ user }: { user: User | null }) {
  const startHref = user ? "/dashboard" : "/register";
  return (
    <header className="landing-header" id="top">
      <Link className="studio-wordmark brand-wordmark" href="/" aria-label="intexa-ai.com home">
        <Wordmark />
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        <Link href="/#possibilities">Explore</Link>
        <Link href="/#use-cases">For creators</Link>
        <Link href="/#how-it-works">How it works</Link>
        <Link href="/#pricing">Pricing</Link>
        <Link href="/about">About</Link>
      </nav>
      <div className="header-actions">
        {user ? (
          <form action={logout}>
            <button type="submit" className="header-login">Sign out</button>
          </form>
        ) : (
          <Link className="header-login" href="/login">Sign in</Link>
        )}
        <Link className="header-start" href={startHref}>
          {user ? "Open workspace" : "Start creating"}
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <MobileNavigation signedIn={Boolean(user)}>
        {user && (
          <form action={logout}>
            <button type="submit">Sign out</button>
          </form>
        )}
      </MobileNavigation>
    </header>
  );
}

/** The closing strip above the company footer: the same on every site page. */
export function SiteFooter() {
  return (
    <footer className="studio-footer">
      <Link className="studio-wordmark" href="/" aria-label="intexa-ai.com home"><Wordmark /></Link>
      <p>AI images and short videos for your products, made from one photo.</p>
      <a href="#top">Back to top ↑</a>
    </footer>
  );
}
