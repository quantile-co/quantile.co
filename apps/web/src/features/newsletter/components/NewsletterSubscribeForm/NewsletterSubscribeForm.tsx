"use client";

import { ArrowRight } from "lucide-react";
import classes from "./NewsletterSubscribeForm.module.css";

export function NewsletterSubscribeForm({
  inputSize = "md",
}: {
  inputSize?: "sm" | "md";
}) {
  return (
    <form
      aria-label="Newsletter subscription"
      onSubmit={(event) => event.preventDefault()}
      className={classes.form}
      data-size={inputSize}
    >
      <input
        aria-label="Email address"
        type="email"
        required
        name="email"
        autoComplete="email"
        placeholder="Email address..."
        className={classes.input}
      />
      <button
        type="submit"
        className={`${classes.submit} inline-flex items-center justify-center gap-1`}
      >
        Subscribe <ArrowRight aria-hidden="true" size={14} />
      </button>
    </form>
  );
}
