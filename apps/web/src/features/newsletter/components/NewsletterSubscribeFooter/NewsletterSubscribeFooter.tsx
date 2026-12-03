import { NewsletterSubscribeForm } from "../NewsletterSubscribeForm/NewsletterSubscribeForm";
import classes from "./NewsletterSubscribeFooter.module.css";

export function NewsletterSubscribeFooter({ titleId }: { titleId: string }) {
  return (
    <footer
      aria-labelledby={titleId}
      className={`${classes.subscribe} flex flex-col items-center gap-5`}
    >
      <h2 id={titleId} className={classes.title}>
        The AI newsletter for data leaders.
      </h2>
      <div className={classes.form}>
        <NewsletterSubscribeForm />
      </div>
    </footer>
  );
}
