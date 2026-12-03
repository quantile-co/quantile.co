import type { ReactNode } from "react";
import { Header } from "@/components/Header/Header";
import { SiteNav } from "@/components/Header/SiteNav";
import { SiteLayout } from "@/components/SiteLayout/SiteLayout";
import { ThemeSwitcher } from "@/components/ThemeSwitcher/ThemeSwitcher";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <SiteLayout
      header={<Header action={<SiteNav />} />}
      theme={<ThemeSwitcher />}
    >
      {children}
    </SiteLayout>
  );
}
