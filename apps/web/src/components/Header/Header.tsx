import { Container } from "@mantine/core";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import classes from "./Header.module.css";

export function Header({ action }: { action: ReactNode }): ReactElement {
  return (
    <header className={classes.header}>
      <Container
        size="xl"
        px="var(--site-page-padding)"
        className={classes.inner}
      >
        <Link aria-label="Quantile home" className={classes.homeLink} href="/">
          {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- The wordmark is a CSS mask, not an image file. */}
          <span aria-label="Quantile" className={classes.wordmark} role="img" />
        </Link>
        {action}
      </Container>
    </header>
  );
}
