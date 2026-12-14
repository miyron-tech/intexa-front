import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getCurrentUser } from "@/lib/session";
import "./site-pages.css";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist or has been moved.",
};

export default async function NotFound() {
  const user = await getCurrentUser();
  return (
    <div className="restored-home">
      <SiteHeader user={user} />
      <div className="studio site-page">
        <section className="not-found-page" aria-labelledby="not-found-title">
          <span className="not-found-code">ERROR 404</span>
          <h1 id="not-found-title">Page not found</h1>
          <p>The page you are looking for does not exist or has been moved.</p>
          <div className="not-found-actions">
            <Link href="/" className="studio-button lime">Go to homepage <ChevronRight size={18} aria-hidden="true" /></Link>
            <Link href={user ? "/dashboard" : "/login?next=%2Fdashboard"} className="studio-button outlined">Open workspace <ChevronRight size={18} aria-hidden="true" /></Link>
          </div>
        </section>
        <SiteFooter />
      </div>
    </div>
  );
}
