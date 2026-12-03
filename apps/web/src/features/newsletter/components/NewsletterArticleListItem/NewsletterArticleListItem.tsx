import Link from "next/link";
import type { ReactNode } from "react";
import classes from "./NewsletterArticleListItem.module.css";

export function NewsletterArticleListItem({
  href,
  title,
  subtitle,
  image,
  date,
  byline,
  label,
  component: Item = "article",
  variant = "grid",
}: {
  href: string;
  title: string;
  subtitle: string;
  image: ReactNode;
  date?: string;
  byline?: ReactNode;
  label?: string;
  component?: "article" | "aside";
  variant?: "grid" | "list";
}) {
  return (
    <Item
      aria-label={Item === "aside" ? label : undefined}
      className={classes.article}
      data-layout={variant}
    >
      <Link href={href} className={classes.link}>
        <div className={classes.image}>{image}</div>
        <div className={`${classes.content} flex flex-col gap-2.5`}>
          {date !== undefined && date !== "" && (
            <time
              dateTime={date}
              className="text-xs/[1.4] text-(--site-text-secondary)"
            >
              {new Intl.DateTimeFormat("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                timeZone: "UTC",
              }).format(new Date(date))}
            </time>
          )}
          {variant === "list" && label !== undefined && label !== "" && (
            <p className="text-xs/[1.4] text-(--site-text-secondary)">
              {label}
            </p>
          )}
          <h2 className={classes.title}>{title}</h2>
          <p className={classes.subtitle}>{subtitle}</p>
          {byline}
        </div>
      </Link>
    </Item>
  );
}
