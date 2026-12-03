"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NewsletterNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main navigation" className="flex items-center gap-1">
      {[
        ["/newsletter", "Newsletter"],
        ["/consulting", "Consulting"],
      ].map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="inline-flex min-h-9 items-center rounded-xs p-2 text-[.8125rem] leading-none font-medium text-(--site-text-secondary) last:pe-0 hover:text-(--site-text-primary) aria-[current]:text-(--site-text-primary)"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
