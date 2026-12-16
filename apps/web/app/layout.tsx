import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/geist-mono";
import { PORTFOLIO_PROFILE } from "@open-studio/portfolio-schema";
import "./globals.css";

const SITE_URL =
  process.env.SITE_URL?.trim().replace(/\/+$/, "") || "http://localhost:3000";
const ORIGIN_TRIAL_TOKEN = process.env.WEBMCP_ORIGIN_TRIAL_TOKEN?.trim() || "";

export const metadata: Metadata = {
  title: `${PORTFOLIO_PROFILE.name} — Open Studio`,
  description: `${PORTFOLIO_PROFILE.headline} ${PORTFOLIO_PROFILE.subhead}`,
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: `${PORTFOLIO_PROFILE.name} — Open Studio`,
    description: PORTFOLIO_PROFILE.headline,
    url: SITE_URL,
    siteName: "Open Studio",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        {ORIGIN_TRIAL_TOKEN ? (
          <meta httpEquiv="origin-trial" content={ORIGIN_TRIAL_TOKEN} />
        ) : null}
      </head>
      <body>
        <a
          href="#studio-main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--studio-colors-selection)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to studio content
        </a>
        {children}
      </body>
    </html>
  );
}
