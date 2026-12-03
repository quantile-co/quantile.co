import type { ReactNode } from "react";
import { Header } from "@/components/Header/Header";
import { SiteLayout } from "@/components/SiteLayout/SiteLayout";
import { ThemeSwitcher } from "@/components/ThemeSwitcher/ThemeSwitcher";
import { NewsletterNav } from "@/features/newsletter/NewsletterNav";

export default function NewsletterLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <SiteLayout
      header={<Header action={<NewsletterNav />} />}
      theme={<ThemeSwitcher />}
    >
      {children}
    </SiteLayout>
  );
}
