import type { ReactNode } from "react";
import { BookingButton } from "@/components/CTAButton/CTAButton";
import { SocialProofSection } from "@/components/SocialProofSection/SocialProofSection";
import { LandingPage } from "@/features/lp/components/LandingPage/LandingPage";
import { createPageMetadata } from "@/fns/metadata";
import classes from "./TrustPage.module.css";

export const metadata = createPageMetadata({
  title: "Trust in data and AI",
  description:
    "Data and AI engineering consulting for teams who need to trust their results.",
  pathname: "/lp/trust",
  noindex: true,
});

export default function TrustPage({
  newsletterForm,
}: {
  newsletterForm: ReactNode;
}) {
  return (
    <LandingPage
      className={classes.campaign}
      heading={
        <h1 className={classes.title} id="founder-letter-title">
          Can your team trust this result?
        </h1>
      }
      introduction="Hi, I’m AJ. I work with small data teams on the systems behind their decisions."
      proof={
        <SocialProofSection ariaLabel="Company experience and client work" />
      }
      action={<BookingButton />}
      showVideo
      postscript={
        <div className={classes.postscript}>
          <p>P.S. Subscribe to the AI newsletter for data leaders below.</p>
          {newsletterForm}
        </div>
      }
    >
      <p>
        When two reports disagree, where do you look first? Can you trace a
        number back to its source? Can you tell when an AI workflow returns the
        wrong answer?
      </p>
      <p>If those are questions your team is working through, let’s talk.</p>
    </LandingPage>
  );
}
