import Link from "next/link";
import type { ReactElement } from "react";
import SiteLayout from "./(root)/layout";
import classes from "./not-found.module.css";

export default function NotFound(): ReactElement {
  return (
    <SiteLayout>
      <main className={classes.main} id="main-content" tabIndex={-1}>
        <div className={classes.content}>
          <p className={classes.code}>404</p>
          <h1 className={classes.title}>Page not found.</h1>
          <p className={classes.description}>We couldn’t find that page.</p>
          <Link className={classes.homeLink} href="/">
            Back to home
          </Link>
        </div>
      </main>
    </SiteLayout>
  );
}
