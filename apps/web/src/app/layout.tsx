import "../styles/globals.css";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { FathomAnalytics } from "@/components/FathomAnalytics/FathomAnalytics";
import { SkipLink } from "@/components/SkipLink/SkipLink";
import { site } from "@/fns/metadata";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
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
