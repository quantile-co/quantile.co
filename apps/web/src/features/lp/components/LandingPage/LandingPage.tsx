import { Play } from "lucide-react";
import type { ReactNode } from "react";
import classes from "./LandingPage.module.css";

export function LandingPage({
  className,
  heading,
  introduction,
  proof,
  action,
  showVideo = false,
  postscript,
  children,
  footer,
}: {
  className?: string;
  heading: ReactNode;
  introduction: ReactNode;
  proof: ReactNode;
  action: ReactNode;
  showVideo?: boolean;
  postscript?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className={`${classes.page} ${className ?? ""}`} id="top">
      <main
        className="mx-auto w-full max-w-[50rem] px-(--site-page-padding)"
        id="main-content"
        tabIndex={-1}
      >
        {heading}
        {showVideo && (
          <section
            aria-label="Video introduction"
            className={classes.videoPlaceholder}
          >
            <span aria-hidden="true" className={classes.videoPlay}>
              <Play fill="currentColor" size={28} />
            </span>
            <p>Video coming soon</p>
          </section>
        )}
        <article
          aria-labelledby="founder-letter-title"
          className={classes.letter}
          data-with-video={showVideo || undefined}
        >
          <p>{introduction}</p>
          <div className={classes.proof}>{proof}</div>
          {children}
          <div className={classes.letterClosing}>
            <p className={classes.signature}>
              <span>AJ Welch</span>
              <a href="mailto:aj@quantile.co">aj@quantile.co</a>
            </p>
            <div className={classes.letterAction}>{action}</div>
          </div>
          {postscript != null && (
            <div className={classes.postscript}>{postscript}</div>
          )}
        </article>
        {footer}
      </main>
    </div>
  );
}
