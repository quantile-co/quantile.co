import type { Metadata } from "next";
import Image from "next/image";
import { Fragment } from "react";
import { NewsletterArticleByline } from "@/features/newsletter/components/NewsletterArticleByline/NewsletterArticleByline";
import { NewsletterArticleListItem } from "@/features/newsletter/components/NewsletterArticleListItem/NewsletterArticleListItem";
import { NewsletterHero } from "@/features/newsletter/components/NewsletterHero/NewsletterHero";
import { NewsletterSubscribeForm } from "@/features/newsletter/components/NewsletterSubscribeForm/NewsletterSubscribeForm";
import { PaginationControls } from "@/features/newsletter/components/PaginationControls/PaginationControls";
import {
  getNewsletterPage,
  newsletterContributors,
} from "@/features/newsletter/server/articles";
import {
  createPageMetadata,
  organization,
  site,
  website,
} from "@/fns/metadata";
import listingClasses from "./newsletter.module.css";

// Reserve one item per page for the consulting preview.
const articlesPerPage = 12 - 1;

export async function generateMetadata({
  searchParams,
}: PageProps<"/">): Promise<Metadata> {
  const { currentPage } = await getNewsletterPage({
    page: (await searchParams).page,
    perPage: articlesPerPage,
  });
  return createPageMetadata({
    title: "AI Newsletter & Consulting for Data Leaders",
    description: site.description,
    pathname: currentPage === 1 ? "/" : `/?page=${currentPage}`,
  });
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { articles, currentPage, totalPages } = await getNewsletterPage({
    page: (await searchParams).page,
    perPage: articlesPerPage,
  });
  return (
    <main id="main-content" tabIndex={-1}>
      {currentPage === 1 && (
        <script type="application/ld+json">
          {JSON.stringify([organization, website]).replace(/</g, "\\u003c")}
        </script>
      )}
      <div className="mx-auto max-w-(--site-width) px-(--site-page-padding) pb-8">
        <NewsletterHero>
          <NewsletterSubscribeForm layout="compact" showLabel />
        </NewsletterHero>
        <section
          aria-label="Newsletter articles"
          id="articles"
          className="grid grid-cols-1 gap-8 min-[48rem]:grid-cols-2 min-[62rem]:grid-cols-3"
        >
          {articles.map((article, index) => (
            <Fragment key={article.slug}>
              <NewsletterArticleListItem
                href={`/newsletter/${article.slug}`}
                title={article.title}
                subtitle={article.subtitle}
                byline={
                  <NewsletterArticleByline contributor={article.contributor} />
                }
                image={
                  <Image
                    src={article.image}
                    alt={article.imageAlt}
                    fill
                    sizes="(max-width: 48em) 100vw, (max-width: 62em) 50vw, 33vw"
                  />
                }
              />
              {index + 1 === Math.ceil(articles.length / 2) && (
                <NewsletterArticleListItem
                  component="aside"
                  href="/consulting"
                  label="Consulting"
                  title="Data and AI consulting"
                  byline={
                    <NewsletterArticleByline
                      contributor={newsletterContributors["aj-welch"]}
                    />
                  }
                  subtitle="Senior data and AI engineering, working alongside your team."
                  image={
                    <div className={listingClasses.consultingImage}>
                      <svg
                        viewBox="0 0 102 35"
                        className={listingClasses.wordmark}
                        aria-label="Quantile"
                      />
                    </div>
                  }
                />
              )}
            </Fragment>
          ))}
        </section>
        <PaginationControls
          page={currentPage}
          total={totalPages}
          pathname="/"
          anchor="articles"
          label="Article pages"
        />
      </div>
    </main>
  );
}
