import Link from "next/link";
import type { ReactNode } from "react";
import classes from "./Header.module.css";

export function Header({ action }: { action: ReactNode }) {
  return (
    <header className={classes.header}>
      <div className="mx-auto flex h-(--site-header-height) w-full max-w-[82.5rem] items-center justify-between px-(--site-page-padding)">
        <Link aria-label="Quantile home" className={"block w-fit"} href="/">
          <span aria-hidden="true" className={classes.wordmark} />
        </Link>
        {action}
      </div>
    </header>
  );
}
