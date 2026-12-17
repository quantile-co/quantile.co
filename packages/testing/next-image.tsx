import type { ComponentProps, ReactElement } from "react";

// Browser layout tests run in Vite, not Next.js. Keep the fill positioning.
export default function BrowserImage({
  alt,
  fill,
  ...props
}: ComponentProps<"img"> & { fill?: boolean }): ReactElement {
  return (
    // oxlint-disable-next-line nextjs/no-img-element -- The browser test runner runs in Vite, not Next.js.
    <img
      alt={alt ?? ""}
      {...props}
      style={
        fill === true
          ? {
              ...props.style,
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
            }
          : props.style
      }
    />
  );
}
