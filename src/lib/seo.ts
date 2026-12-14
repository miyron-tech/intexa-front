import type { Metadata } from "next";

const OG_IMAGE = { url: "/og-image.jpg", width: 1200, height: 630, alt: "intexa-ai.com — AI images and videos for your products" };

/** Title, description, canonical URL and Open Graph for a public page. Child openGraph replaces the parent's, so it is complete here. */
export function pageMetadata(path: string, title: string | null, description: string): Metadata {
  const ogTitle = title ? `${title} | intexa-ai.com` : "intexa-ai.com — AI images and videos for your products";
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: "intexa-ai.com", locale: "en_GB", url: path, title: ogTitle, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: [OG_IMAGE.url] },
  };
}
