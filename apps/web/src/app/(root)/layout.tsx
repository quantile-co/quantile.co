import type { ReactNode } from "react";
import { CTAButton } from "@/components/CTAButton/CTAButton";
import { Header } from "@/components/Header/Header";
import { SiteLayout } from "@/components/SiteLayout/SiteLayout";
import { ThemeSwitcher } from "@/components/ThemeSwitcher/ThemeSwitcher";

export default function BrandLayout({ children }: { children: ReactNode }) {
  return (
    <SiteLayout
      header={<Header action={<CTAButton />} />}
      theme={<ThemeSwitcher />}
    >
      {children}
    </SiteLayout>
  );
}
