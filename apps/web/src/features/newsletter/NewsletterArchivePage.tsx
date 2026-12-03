import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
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
import { createPageMetadata } from "@/fns/metadata";
import listingClasses from "./newsletter.module.css";
import classes from "./NewsletterArchivePage.module.css";

// Reserve one item per page for the consulting preview.
const articlesPerPage = 10 - 1;

export async function generateMetadata({
  searchParams,
}: PageProps<"/newsletter">): Promise<Metadata> {
  const { currentPage, sort } = await getNewsletterPage({
    ...(await searchParams),
    perPage: articlesPerPage,
  });
  const query = new URLSearchParams();
  if (sort === "oldest") query.set("sort", "oldest");
  if (currentPage > 1) query.set("page", String(currentPage));
  return createPageMetadata({
    title: "AI Newsletter for Data Leaders",
    description: "The AI newsletter for data leaders.",
    pathname: `/newsletter${query.size ? `?${query}` : ""}`,
    noindex: sort === "oldest",
  });
}

export default async function Newsletter({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[]; sort?: string | string[] }>;
}) {
  const result = await getNewsletterPage({
    ...(await searchParams),
    perPage: articlesPerPage,
  });
  return (
    <main id="main-content" tabIndex={-1}>
      <div className="mx-auto max-w-(--site-width) px-(--site-page-padding) pb-8">
        <NewsletterHero>
          <NewsletterSubscribeForm layout="compact" showLabel />
        </NewsletterHero>
        <div className="mx-auto max-w-[45rem]" id="articles">
          <nav
            aria-label="Article order"
            className="mb-4 flex justify-center gap-4"
          >
            <Link
              href="/newsletter#articles"
              className={classes.sortLink}
              aria-current={result.sort === "newest" ? "page" : undefined}
            >
              Newest
            </Link>
            <Link
              href="/newsletter?sort=oldest#articles"
              className={classes.sortLink}
              aria-current={result.sort === "oldest" ? "page" : undefined}
            >
              Oldest
            </Link>
          </nav>
          <section aria-label="Newsletter articles">
            {result.articles.map((article, index) => (
              <Fragment key={article.slug}>
                <NewsletterArticleListItem
                  href={`/newsletter/${article.slug}`}
                  title={article.title}
                  subtitle={article.subtitle}
                  date={article.date}
                  byline={
                    <NewsletterArticleByline
                      contributor={article.contributor}
                    />
                  }
                  variant="list"
                  image={
                    <Image
                      src={article.image}
                      alt={article.imageAlt}
                      fill
                      sizes="(max-width: 48em) 96px, 160px"
                    />
                  }
                />
                {index + 1 === Math.ceil(result.articles.length / 2) && (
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
                    variant="list"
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
            page={result.currentPage}
            total={result.totalPages}
            pathname="/newsletter"
            query={result.sort === "oldest" ? { sort: "oldest" } : undefined}
            anchor="articles"
            label="Article pages"
          />
        </div>
      </div>
    </main>
  );
}
