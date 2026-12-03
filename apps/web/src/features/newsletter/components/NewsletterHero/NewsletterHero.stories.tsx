import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NewsletterSubscribeForm } from "../NewsletterSubscribeForm/NewsletterSubscribeForm";
import { NewsletterHero } from "./NewsletterHero";

const meta = {
  title: "Newsletter/NewsletterHero",
  component: NewsletterHero,
  args: { children: <NewsletterSubscribeForm layout="compact" showLabel /> },
} satisfies Meta<typeof NewsletterHero>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
