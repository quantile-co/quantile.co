import { SiteLayout } from "@/components/SiteLayout/SiteLayout";
import { ThemeSwitcher } from "@/components/ThemeSwitcher/ThemeSwitcher";
import TrustPage from "@/features/consulting/TrustPage";
import { NewsletterSubscribeForm } from "@/features/newsletter/components/NewsletterSubscribeForm/NewsletterSubscribeForm";

export { metadata } from "@/features/consulting/TrustPage";

export default function TrustRoute() {
  return (
    <SiteLayout theme={<ThemeSwitcher />}>
      <TrustPage newsletterForm={<NewsletterSubscribeForm />} />
    </SiteLayout>
  );
}
