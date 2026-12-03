"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useId } from "react";
import classes from "./ThemeSwitcher.module.css";

const options = [
  { label: "System", value: "system", icon: Monitor },
  { label: "Light", value: "light", icon: Sun },
  { label: "Dark", value: "dark", icon: Moon },
] as const;

export function ThemeSwitcher({ size = "md" }: { size?: "sm" | "md" }) {
  const id = useId();
  const { theme, setTheme } = useTheme();

  return (
    <fieldset className={classes.root} data-size={size}>
      <legend className="sr-only">Select a display theme</legend>
      {options.map((option) => {
        const optionId = `${id}-${option.value}`;
        return (
          <span className={classes.option} key={option.value}>
            <input
              checked={(theme ?? "system") === option.value}
              className={classes.input}
              id={optionId}
              name={`${id}-theme`}
              onChange={() => setTheme(option.value)}
              type="radio"
              value={option.value}
            />
            <label className={classes.label} htmlFor={optionId}>
              <span className="sr-only">{option.label}</span>
              <option.icon
                aria-hidden="true"
                size={size === "sm" ? 10 : 13}
                strokeWidth={1.75}
              />
            </label>
          </span>
        );
      })}
    </fieldset>
  );
}
