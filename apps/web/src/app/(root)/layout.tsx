import { Container } from "@mantine/core";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { CTAButton } from "@/components/CTAButton/CTAButton";
import { Header } from "@/components/Header/Header";
import { ThemeSwitcher } from "@/components/ThemeSwitcher/ThemeSwitcher";
import classes from "../layout.module.css";

function HomeLink(): ReactElement {
  return (
    <Link aria-label="Quantile home" className={classes.homeLink} href="/">
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- The wordmark is a CSS mask, not an image file. */}
      <span aria-label="Quantile" className={classes.wordmark} role="img" />
    </Link>
  );
}

export default function SiteLayout({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  return (
    <>
      <Header action={<CTAButton />} />
      <div className={classes.content}>{children}</div>
      <Container component="footer" fluid px={0} className={classes.footer}>
        <div aria-hidden="true" className={classes.divider}>
          <span className={classes.outerLeft} />
          <span className={classes.slopeLeft} />
          <span className={classes.innerLine} />
          <span className={classes.slopeRight} />
          <span className={classes.outerRight} />
        </div>
        <Container
          size="xl"
          px="var(--site-page-padding)"
          className={classes.footerInner}
        >
          <HomeLink />
          <p className={classes.copyright}>
            {/* oxlint-disable-next-line react/purity -- Server-rendered once per request or build, so the year cannot change between renders. */}
            © {new Date().getFullYear()} Quantile LLC
          </p>
          <div className={classes.theme}>
            <ThemeSwitcher />
          </div>
        </Container>
      </Container>
    </>
  );
}
