import "../styles/globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { FathomAnalytics } from "@/components/FathomAnalytics/FathomAnalytics";
import { SkipLink } from "@/components/SkipLink/SkipLink";
import { site } from "@/fns/metadata";

const outfit = localFont({
  src: "../../public/fonts/outfit-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={outfit.variable}>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <div className="flex min-h-svh flex-col">
            <SkipLink href="#main-content">Skip to content</SkipLink>
            {children}
          </div>
        </ThemeProvider>
        <FathomAnalytics />
      </body>
    </html>
  );
}
