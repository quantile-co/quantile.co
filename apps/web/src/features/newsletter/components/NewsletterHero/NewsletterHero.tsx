import type { ReactNode } from "react";
import classes from "./NewsletterHero.module.css";

export function NewsletterHero({ children }: { children: ReactNode }) {
  return (
    <section className={`${classes.hero} flex flex-col items-center gap-6`}>
      <h1 className={classes.title}>The AI newsletter for data leaders.</h1>
      <div className={classes.subscription}>{children}</div>
    </section>
  );
}
