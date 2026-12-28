import Link from "next/link";
import type { ArticleTeaser } from "@/content/articles";
import { PublishTime } from "@/components/PublishTime";
import { asset } from "@/lib/asset";
import { formatDate, sectionLabel } from "@/lib/format";

const FALLBACK_IMAGE = "/og/home.png";

export function ArchiveCard({
  article,
  priority = false,
}: {
  article: ArticleTeaser;
  priority?: boolean;
}) {
  const imageSrc = article.ogImage?.trim() ? article.ogImage : FALLBACK_IMAGE;
  const imageAlt = article.ogAlt?.trim() || article.title;

  return (
    <Link className="archive-card" href={`/articles/${article.slug}/`}>
      <img
        className="art"
        src={asset(imageSrc)}
        alt={imageAlt}
        width={1200}
        height={630}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
      <div className="copy">
        <div className="meta">
          {sectionLabel(article.section)} ·{" "}
          {article.publishedAt ? (
            <PublishTime
              publishedAt={article.publishedAt}
              updatedAt={article.updatedAt}
              label={article.displayTime}
            />
          ) : (
            formatDate(article.date)
          )}
        </div>
        <h2>{article.title}</h2>
        <p>{article.dek}</p>
      </div>
    </Link>
  );
}
