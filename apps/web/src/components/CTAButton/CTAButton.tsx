import Link from "next/link";
import type { ComponentProps } from "react";
import classes from "./CTAButton.module.css";

type CTAButtonProps = Pick<
  ComponentProps<typeof Link>,
  "children" | "href" | "target" | "rel"
> & {
  size?: "small" | "large";
};

export function CTAButton({ size = "small", ...props }: CTAButtonProps) {
  return <Link {...props} className={classes.button} data-size={size} />;
}

export function BookingButton() {
  return (
    <CTAButton
      data-site-cta="booking"
      href="https://cal.com/aj-welch/book-a-call"
      rel="noopener noreferrer"
      target="_blank"
    >
      Book a call
    </CTAButton>
  );
}
