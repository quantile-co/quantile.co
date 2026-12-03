export function CTAButton() {
  return (
    <a
      className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-full bg-(--site-text-primary) px-3.5 text-[0.8125rem] font-semibold tracking-[-0.01em] transition-colors hover:bg-(--site-text-secondary) motion-reduce:transition-none"
      data-site-cta="booking"
      href="https://cal.com/aj-welch/book-a-call"
      rel="noopener noreferrer"
      target="_blank"
    >
      <span className="text-(--site-surface-raised)">Book a call</span>
    </a>
  );
}
