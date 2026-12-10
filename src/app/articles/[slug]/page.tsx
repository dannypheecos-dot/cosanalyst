import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleBlocks } from "@/components/ArticleBlocks";
import { FollowShare } from "@/components/FollowShare";
import { ShareRow } from "@/components/ShareRow";
import { BreadcrumbJsonLd, FaqPageJsonLd, ImageObjectsJsonLd, NewsArticleJsonLd } from "@/components/JsonLd";
import { JoinTelegram } from "@/components/SiteChrome";
import { LearnTheSetups } from "@/components/LearnTheSetups";
import { TelegramPromo } from "@/components/TelegramPromo";
import { articles, getArticle, isSectorRelevant } from "@/content/articles";
import type { Block } from "@/content/types";
import { asset } from "@/lib/asset";
import { faqPairs } from "@/lib/faq";
import { Byline } from "@/components/Byline";
import { PublishTime } from "@/components/PublishTime";
import { authorship } from "@/lib/authorship";
import { sectionLabel } from "@/lib/format";
import { brandTitle } from "@/lib/pageMeta";
import { absUrl, site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

function publishedStaticArticle(slug: string) {
  return join(process.cwd(), "public", "articles", slug, "index.html");
}

export function generateStaticParams() {
  return articles
    .filter((article) => !existsSync(publishedStaticArticle(article.slug)))
    .map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};

  const path = `/articles/${article.slug}/`;
  const title = article.titleTag ?? article.title;
  const description = article.metaDescription ?? article.dek;
  const imageUrl = article.ogImage.startsWith("https://") ? article.ogImage : absUrl(article.ogImage);

  const documentTitle = article.titleTag ?? title;

  return {
    title: documentTitle,
    description,
    alternates: { canonical: path },
    authors: [{ name: authorship.personName, url: authorship.aboutPath }],
    creator: authorship.personName,
    publisher: site.name,
    robots: article.unlisted
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : undefined,
    openGraph: {
      type: "article",
      siteName: brandTitle,
      title: documentTitle,
      description,
      url: absUrl(path),
      authors: [authorship.personName],
      publishedTime: article.publishedAt ?? article.date,
      modifiedTime: article.updatedAt ?? article.publishedAt ?? article.date,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: article.ogAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@CosAnalyst",
      creator: "@CosAnalyst",
      title: documentTitle,
      description,
      images: [imageUrl],
    },
  };
}

function firstFigure(body: Block[]): Extract<Block, { type: "figure" }> | undefined {
  return body.find((block): block is Extract<Block, { type: "figure" }> => block.type === "figure");
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const path = `/articles/${article.slug}/`;
  const figure = firstFigure(article.body);
  const artSrc = figure?.src ?? article.ogImage;
  const artAlt = figure?.alt ?? article.ogAlt;

  return (
    <>
      <NewsArticleJsonLd
        title={article.schemaHeadline ?? article.title}
        dek={article.metaDescription ?? article.dek}
        date={article.publishedAt ?? article.date}
        modified={article.updatedAt ?? article.publishedAt}
        path={path}
        image={article.schemaImages ?? article.ogImage}
        section={sectionLabel(article.section)}
      />
      <BreadcrumbJsonLd title={article.title} path={path} />
      <FaqPageJsonLd pairs={faqPairs(article.body)} />
      <ImageObjectsJsonLd
        images={article.body.flatMap((block) =>
          block.type === "figure" && block.credit && block !== figure
            ? [
                {
                  src: block.src,
                  caption: block.caption,
                  credit: block.credit,
                  license: block.license,
                  licenseUrl: block.licenseUrl,
                  sourcePage: block.sourcePage,
                  width: block.width,
                  height: block.height,
                },
              ]
            : [],
        )}
      />
      <div className="article-art">
        <img
          src={asset(artSrc)}
          alt={artAlt}
          width={figure?.width}
          height={figure?.height}
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <article className="article article-layout">
        <header className="article-intro">
          <p className="kicker">
            {sectionLabel(article.section)} · {article.kicker ?? "desk note"}
          </p>
          <h1>{article.title}</h1>
          <p className="dek">{article.dek}</p>
          <p className="byline">
            <PublishTime
              publishedAt={article.publishedAt ?? article.date}
              updatedAt={article.updatedAt}
              label={article.displayTime}
            />
            {article.asOf ? <> · {article.asOf}</> : null}
          </p>
          <Byline />
        </header>
        <aside className="article-promo">
          <TelegramPromo titleId="article-telegram-promo-title" />
        </aside>
        <div className="article-body">
          <ArticleBlocks article={article} skipFirstFigure={Boolean(figure)} />
          {isSectorRelevant(article.slug) ? <LearnTheSetups /> : null}
          <div className="article-end">
            <ShareRow title={article.title} path={path} />
            <FollowShare title={article.title} path={path} />
            <JoinTelegram />
          </div>
        </div>
      </article>
    </>
  );
}
