import { CTAButton } from "@/components/CTAButton/CTAButton";
import SiteLayout from "./(site)/layout";
import classes from "./not-found.module.css";

export default function NotFound() {
  return (
    <SiteLayout>
      <main className={classes.main} id="main-content" tabIndex={-1}>
        <div className={classes.content}>
          <p className={classes.code}>404</p>
          <h1 className={classes.title}>Page not found.</h1>
          <p className={classes.description}>We couldn’t find that page.</p>
          <CTAButton href="/" size="large">
            Back to home
          </CTAButton>
        </div>
      </main>
    </SiteLayout>
  );
}
