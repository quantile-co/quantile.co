"use client";

import classes from "./NewsletterSubscribeForm.module.css";

export function NewsletterSubscribeForm({
  layout = "stacked",
  inputSize = "md",
  showLabel = false,
}: {
  layout?: "stacked" | "inline" | "compact";
  inputSize?: "sm" | "md";
  showLabel?: boolean;
}) {
  const compact = layout === "compact";
  const labeled = !compact || showLabel;

  return (
    <form
      aria-label="Newsletter subscription"
      onSubmit={(event) => event.preventDefault()}
      className={classes.form}
      data-layout={layout}
      data-size={inputSize}
      data-labeled={labeled}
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
        aria-label={labeled ? undefined : "Subscribe"}
        className={`${classes.submit} inline-flex items-center justify-center gap-1`}
      >
        {labeled && "Subscribe"}
        {compact && (
          <svg
            aria-hidden="true"
            width={labeled ? 14 : 18}
            height={labeled ? 14 : 18}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14m-7-7 7 7-7 7" />
          </svg>
        )}
      </button>
    </form>
  );
}
