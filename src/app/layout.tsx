import type { Metadata } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import { Header } from "@/components/header";
import { SiteLegalFooter } from "@/components/site-legal-footer";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const SITE_TITLE = "intexa-ai.com — AI images and videos for your products";
const SITE_DESCRIPTION =
  "Listing cards, product photos, portraits, social covers, ad creatives and short product videos made with AI from one photo. Pay once, no subscription.";

export const metadata: Metadata = {
  metadataBase: new URL("https://intexa-ai.com"),
  // Every tab shows the site name and what it does; inner pages put their own name first
  title: { default: SITE_TITLE, template: `%s | ${SITE_TITLE}` },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "intexa-ai.com",
    locale: "en_GB",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "intexa-ai.com — AI images and videos for your products" }],
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION, images: ["/og-image.jpg"] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex flex-1 flex-col">{children}</main>
        <SiteLegalFooter />
      </body>
    </html>
  );
}
