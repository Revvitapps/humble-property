import { ViewTransition } from "react";
import type { Metadata, Viewport } from "next";
import { Wix_Madefor_Display, Wix_Madefor_Text } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Reveal } from "@/components/reveal";
import { Pwa } from "@/components/pwa";
import { TabBar } from "@/components/tab-bar";
import { InstallPrompt } from "@/components/install-prompt";
import { RevvSwitch } from "@/components/revv-switch";
import { AskHelper } from "@/components/ask-helper";
import { business } from "@/data/business";
import { indexingEnabled, siteUrl } from "@/lib/site";
import { siteJsonLd } from "@/lib/seo";

// The client's own faces: Wix Madefor Display is the uploaded headline font on
// their Wix site; Wix Madefor Text is their body text.
const display = Wix_Madefor_Display({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-display-face", display: "swap" });
const text = Wix_Madefor_Text({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-text", display: "swap" });

export const viewport: Viewport = {
  themeColor: "#12374B",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const description = "HOA and condo association consulting, interim management and business operations support in Northwest Florida. Founded by LCAM April Knight.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${business.name} | ${business.tagline}`, template: `%s | ${business.name}` },
  description,
  applicationName: business.shortName,
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: business.shortName },
  other: { "apple-mobile-web-app-capable": "yes" },
  formatDetection: { telephone: true },
  robots: indexingEnabled() ? { index: true, follow: true } : { index: false, follow: false },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/pwa/apple-touch-icon.png",
  },
  openGraph: {
    siteName: business.name,
    type: "website",
    title: business.name,
    description,
    images: [{ url: "/og-share.png", width: 1200, height: 630, alt: business.name }],
  },
  twitter: { card: "summary_large_image", images: ["/og-share.png"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <body>
        {/* Marks that scripts run, so a held section (.rv-hold) can start hidden and the home intro layer can show (once per session) without a flash; Save-Data keeps the RevvedUp page to its still version. */}
        <script dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.dataset.js='1';try{if(sessionStorage.getItem('hpig-intro'))d.dataset.intro='seen'}catch(e){}var c=navigator.connection;if(c&&c.saveData)d.dataset.lite='1'" }} />
        <a href="#main" className="skip-link">Skip to content</a>
        <Header />
        <Pwa />
        <main id="main"><ViewTransition default="page-fade">{children}</ViewTransition></main>
        <Footer />
        <Reveal />
        <AskHelper />
        {!indexingEnabled() && <RevvSwitch />}
        <TabBar />
        <InstallPrompt />
        <Analytics />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd()) }} />
      </body>
    </html>
  );
}
