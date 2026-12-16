import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/geist-mono";
import { PORTFOLIO_PROFILE } from "@open-studio/portfolio-schema";
import "./globals.css";

export const metadata: Metadata = {
  title: `${PORTFOLIO_PROFILE.name} — Open Studio`,
  description: PORTFOLIO_PROFILE.headline,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
