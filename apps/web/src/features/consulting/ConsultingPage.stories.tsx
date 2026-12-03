import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import MainLayout from "@/app/(site)/layout";
import { SkipLink } from "../../components/SkipLink/SkipLink";
import Home from "./ConsultingPage";

const meta = {
  title: "Features/Consulting",
  component: Home,
  decorators: [
    (Story) => (
      <div className="flex min-h-svh flex-col">
        <SkipLink href="#main-content">Skip to content</SkipLink>
        <MainLayout>
          <Story />
        </MainLayout>
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: "Hi, I'm AJ." }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: "Book a call" }),
    ).toHaveAttribute("href", "https://cal.com/aj-welch/book-a-call");
  },
} satisfies Meta<typeof Home>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Light: Story = {};
export const Dark: Story = { globals: { theme: "dark" } };
export const Mobile: Story = {
  globals: { viewport: { value: "mobile", isRotated: false } },
};
export const MobileDark: Story = {
  globals: { theme: "dark", viewport: { value: "mobile", isRotated: false } },
};
