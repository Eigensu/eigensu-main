import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans, Space_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import PageShell from "./components/PageShell";
import ConsentedAnalytics from "./components/analytics/ConsentedAnalytics";
import { GTM_ID } from "./lib/analytics";
import { CONSENT_DEFAULTS_SCRIPT } from "./lib/consent";
import { SITE_NAME, SITE_URL } from "./lib/seo";
import { SITE_JSON_LD } from "./lib/structuredData";
import JsonLd from "./components/content/JsonLd";

const bricolageLogo = Bricolage_Grotesque({
  variable: "--font-logo",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const bricolageHead = Bricolage_Grotesque({
  variable: "--font-head",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const spaceMono = Space_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const DESCRIPTION =
  "Eigensu is a custom software development company in Mumbai. We build internal tools, CRMs, websites and products that run operations for growing teams.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Eigensu: Custom software development in Mumbai", template: "%s | Eigensu" },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    url: "/",
    title: "Eigensu: Custom software development in Mumbai",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "Eigensu: Custom software development in Mumbai", description: DESCRIPTION },
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${bricolageLogo.variable} ${bricolageHead.variable} ${instrumentSans.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <head>
        {/* Set the theme before first paint to avoid a flash of the wrong palette. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(!t){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.dataset.theme=t;}catch(e){}})();`,
          }}
        />
        {/* Google consent mode defaults (all denied) must be set before Tag Manager loads. */}
        {GTM_ID && <script dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULTS_SCRIPT }} />}
        <JsonLd data={SITE_JSON_LD} />
      </head>
      <body className="min-h-full">
        <PageShell>{children}</PageShell>
        <ConsentedAnalytics />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
