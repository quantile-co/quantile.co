import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { NewsletterArticleByline } from "@/features/newsletter/components/NewsletterArticleByline/NewsletterArticleByline";
import { NewsletterSubscribeFooter } from "@/features/newsletter/components/NewsletterSubscribeFooter/NewsletterSubscribeFooter";
import { NewsletterSubscribeForm } from "@/features/newsletter/components/NewsletterSubscribeForm/NewsletterSubscribeForm";
import {
  getNewsletterArticle,
  getNewsletterArticles,
} from "@/features/newsletter/server/articles";
import { createPageMetadata, organization, site } from "@/fns/metadata";
import classes from "./NewsletterArticlePage.module.css";

export async function generateStaticParams() {
  return (await getNewsletterArticles()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const article = await getNewsletterArticle((await params).slug);
  if (!article) notFound();
  return {
    ...createPageMetadata({
      title: article.title,
      description: article.subtitle,
      pathname: `/newsletter/${article.slug}`,
      noindex: article.placeholder,
      publishedTime: article.date,
      image: article.placeholder
        ? undefined
        : { url: article.image, alt: article.imageAlt },
    }),
    authors: [{ name: article.contributor.name }],
  };
}

export default async function NewsletterArticle({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const article = await getNewsletterArticle((await params).slug);
  if (!article) notFound();

  return (
    <main id="main-content" tabIndex={-1}>
      {!article.placeholder && (
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "@id": `${site.url}/newsletter/${article.slug}#article`,
            mainEntityOfPage: `${site.url}/newsletter/${article.slug}`,
            headline: article.title,
            description: article.subtitle,
            image: new URL(article.image, site.url).href,
            datePublished: article.date,
            author: {
              "@type": "Person",
              name: article.contributor.name,
              image: new URL(article.contributor.image, site.url).href,
            },
            publisher: {
              "@type": "Organization",
              "@id": organization["@id"],
              name: site.name,
              url: site.url,
              logo: organization.logo,
            },
          }).replace(/</g, "\\u003c")}
        </script>
      )}
      <div className="mx-auto max-w-[50rem] px-(--site-page-padding) py-8">
        <article className={`${classes.article} flex flex-col gap-8`}>
          <header className="flex flex-col gap-3">
            <h1 className={classes.title}>{article.title}</h1>
            <p className={classes.summary}>{article.subtitle}</p>
            <div className={classes.bylineRow}>
              <NewsletterArticleByline
                contributor={article.contributor}
                date={article.date}
              />
            </div>
          </header>
          <section
            aria-labelledby="article-forwarded-title"
            className={classes.forwarded}
          >
            <p
              id="article-forwarded-title"
              className={`${classes.summary} ${classes.forwardedPrompt}`}
            >
              <span>Was this forwarded to you?</span>{" "}
              <span>Get it straight to your inbox:</span>
            </p>
            <div className={classes.forwardedForm}>
              <NewsletterSubscribeForm
                layout="compact"
                inputSize="sm"
                showLabel
              />
            </div>
          </section>
          <Image
            className={classes.image}
            src={article.image}
            alt={article.imageAlt}
            width={1200}
            height={675}
            sizes="(max-width: 50em) 100vw, 800px"
          />
          <div className={classes.prose}>
            <Markdown>{article.content}</Markdown>
          </div>
          <NewsletterSubscribeFooter
            titleId="article-subscribe-title"
            form={<NewsletterSubscribeForm layout="compact" showLabel />}
          />
        </article>
      </div>
    </main>
  );
}
