import type { Metadata } from "next";
import { IBM_Plex_Mono, Newsreader, Source_Sans_3 } from "next/font/google";
import { OrganizationJsonLd } from "@/components/JsonLd";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { asset } from "@/lib/asset";
import { authorship } from "@/lib/authorship";
import { brandTitle, homeTitle } from "@/lib/pageMeta";
import { site } from "@/lib/site";
import "./globals.css";

const display = Newsreader({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const sans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: homeTitle,
    template: `%s | ${brandTitle}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: authorship.personName, url: authorship.aboutPath }],
  creator: authorship.personName,
  publisher: site.name,
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  icons: {
    icon: asset("/brand/fox-mark-arrow.png"),
    apple: asset("/brand/fox-mark-arrow.png"),
  },
  openGraph: {
    type: "website",
    siteName: brandTitle,
    locale: "en_US",
    url: `${site.url}/`,
    title: {
      default: homeTitle,
      template: `%s | ${brandTitle}`,
    },
    description: site.description,
    images: [
      {
        url: "/og/home.png",
        width: 1200,
        height: 630,
        alt: "CosAnalyst by Danny Phee. Book fact. Not a ticket.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@CosAnalyst",
    creator: "@CosAnalyst",
    title: {
      default: homeTitle,
      template: `%s | ${brandTitle}`,
    },
    description: site.description,
    images: ["/og/home.png"],
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <OrganizationJsonLd />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
