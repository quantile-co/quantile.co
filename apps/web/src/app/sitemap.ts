import type { MetadataRoute } from "next";
import { getNewsletterArticles } from "@/features/newsletter/server/articles";
import { site } from "@/fns/metadata";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getNewsletterArticles();
  return [
    { url: site.url },
    { url: `${site.url}/newsletter` },
    { url: `${site.url}/consulting` },
    { url: `${site.url}/brand` },
    ...articles
      .filter((article) => !article.placeholder)
      .map((article) => ({ url: `${site.url}/newsletter/${article.slug}` })),
  ];
}
