import "@fontsource-variable/outfit";
import "@/styles/globals.css";
import {
  ColorSchemeScript,
  MantineProvider,
  mantineHtmlProps,
} from "@mantine/core";
import type { Metadata } from "next";
import type { ReactElement, ReactNode } from "react";
import { SkipLink } from "@/components/SkipLink/SkipLink";
import { WebAnalytics } from "@/components/WebAnalytics/WebAnalytics";
import { site } from "@/utils/metadata";
import { theme } from "./theme";
import classes from "./layout.module.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="auto" />
      </head>
      <body>
        <MantineProvider defaultColorScheme="auto" theme={theme}>
          <div className={classes.page}>
            <SkipLink href="#main-content">Skip to content</SkipLink>
            {children}
          </div>
        </MantineProvider>
        {process.env.NODE_ENV === "production" && <WebAnalytics />}
      </body>
    </html>
  );
}
