import type { ComponentProps } from "react";

// Browser layout tests run in Vite, not Next.js. Keep the fill positioning.
export default function BrowserImage({
  alt,
  fill,
  ...props
}: ComponentProps<"img"> & { fill?: boolean }) {
  return (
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
