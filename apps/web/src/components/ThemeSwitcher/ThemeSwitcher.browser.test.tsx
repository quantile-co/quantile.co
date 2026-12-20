import { MantineProvider } from "@mantine/core";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { ThemeSwitcher } from "./ThemeSwitcher";

let container: HTMLDivElement;
let root: Root;

afterEach(() => {
  root?.unmount();
  container?.remove();
  localStorage.removeItem("mantine-color-scheme-value");
});

it.each([undefined, "sm"] as const)(
  "supports pointer and keyboard selection at size %s",
  async (size) => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    root.render(
      <MantineProvider defaultColorScheme="auto">
        <ThemeSwitcher size={size} />
      </MantineProvider>,
    );
    await vi.waitFor(() =>
      expect(container.querySelector("fieldset")).not.toBeNull(),
    );
    const dark = container.querySelector(
      'input[aria-label="Dark"]',
    ) as HTMLInputElement;
    const label = container.querySelector(
      `label[for="${dark.id}"]`,
    ) as HTMLLabelElement;
    await userEvent.click(label);
    await vi.waitFor(() => {
      expect(dark.checked).toBe(true);
      expect(document.documentElement.dataset.mantineColorScheme).toBe("dark");
    });

    dark.focus();
    await userEvent.keyboard("{ArrowLeft}");
    const light = container.querySelector(
      'input[aria-label="Light"]',
    ) as HTMLInputElement;
    await vi.waitFor(() => {
      expect(light.checked).toBe(true);
      expect(document.activeElement).toBe(light);
      expect(document.documentElement.dataset.mantineColorScheme).toBe("light");
    });
    await userEvent.keyboard("{ArrowLeft}");
    await vi.waitFor(() =>
      expect(
        (
          container.querySelector(
            'input[aria-label="System"]',
          ) as HTMLInputElement
        ).checked,
      ).toBe(true),
    );
  },
);
