import { ThemeProvider } from "next-themes";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { ThemeSwitcher } from "./ThemeSwitcher";

let container: HTMLDivElement;
let root: Root;

afterEach(() => {
  root?.unmount();
  container?.remove();
  localStorage.removeItem("theme");
  document.documentElement.classList.remove("light", "dark");
});

it.each([undefined, "sm"] as const)(
  "supports pointer and keyboard selection at size %s",
  async (size) => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    root.render(
      <ThemeProvider attribute="class" defaultTheme="system">
        <ThemeSwitcher size={size} />
      </ThemeProvider>,
    );
    await vi.waitFor(() =>
      expect(container.querySelector("fieldset")).not.toBeNull(),
    );
    const dark = container.querySelector(
      'input[value="dark"]',
    ) as HTMLInputElement;
    const label = container.querySelector(
      `label[for="${dark.id}"]`,
    ) as HTMLLabelElement;
    await userEvent.click(label);
    await vi.waitFor(() => {
      expect(dark.checked).toBe(true);
      expect(document.documentElement.classList.contains("dark")).toBe(true);
    });

    dark.focus();
    await userEvent.keyboard("{ArrowLeft}");
    const light = container.querySelector(
      'input[value="light"]',
    ) as HTMLInputElement;
    await vi.waitFor(() => {
      expect(light.checked).toBe(true);
      expect(document.activeElement).toBe(light);
      expect(document.documentElement.classList.contains("light")).toBe(true);
    });
    await userEvent.keyboard("{ArrowLeft}");
    await vi.waitFor(() =>
      expect(
        (container.querySelector('input[value="system"]') as HTMLInputElement)
          .checked,
      ).toBe(true),
    );
  },
);
