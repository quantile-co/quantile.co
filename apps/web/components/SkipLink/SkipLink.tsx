import type { ComponentPropsWithoutRef, ReactElement } from "react";
import classes from "./SkipLink.module.css";

export function SkipLink(props: ComponentPropsWithoutRef<"a">): ReactElement {
  // oxlint-disable-next-line jsx-a11y/anchor-has-content -- Callers pass the link text as children.
  return <a className={classes.link} {...props} />;
}
