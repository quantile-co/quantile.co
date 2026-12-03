import Link from "next/link";
import type { ReactNode } from "react";
import classes from "./SiteLayout.module.css";

const year = new Date().getFullYear();

function HomeLink() {
  return (
    <Link aria-label="Quantile home" className={classes.homeLink} href="/">
      <span aria-hidden="true" className={classes.wordmark} />
    </Link>
  );
}

export function SiteLayout({
  children,
  header,
  theme,
}: {
  children: ReactNode;
  header?: ReactNode;
  theme: ReactNode;
}) {
  return (
    <>
      {header}
      <div className={classes.content}>{children}</div>
      <footer className={classes.footer}>
        <div aria-hidden="true" className={classes.divider}>
          <span className={classes.outerLeft} />
          <span className={classes.slopeLeft} />
          <span className={classes.innerLine} />
          <span className={classes.slopeRight} />
          <span className={classes.outerRight} />
        </div>
        <div
          className={`mx-auto max-w-[82.5rem] px-[var(--site-page-padding)] ${classes.footerInner}`}
        >
          <HomeLink />
          <p className={classes.copyright}>© {year} Quantile LLC</p>
          <div className={classes.theme}>{theme}</div>
        </div>
      </footer>
    </>
  );
}
