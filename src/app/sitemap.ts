import type { MetadataRoute } from "next";

const SITE = "https://intexa-ai.com";
/** Date the public texts last changed: update it together with the legal documents */
const UPDATED = new Date("2026-12-11");

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly" = "monthly") =>
    ({ url: `${SITE}${path}`, lastModified: UPDATED, changeFrequency, priority });
  return [
    page("/", 1, "weekly"),
    page("/about", 0.8),
    page("/contact", 0.7),
    page("/register", 0.6),
    page("/login", 0.4),
    ...["terms", "privacy", "cookies", "refunds", "acceptable-use", "imprint"].map(slug => page(`/legal/${slug}`, 0.3, "yearly")),
  ];
}
