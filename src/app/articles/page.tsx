import { ArchiveCard } from "@/components/ArchiveCard";
import { Byline } from "@/components/Byline";
import { listedArticles, toTeaser } from "@/content/articles";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Articles",
  description:
    "Every published CosAnalyst desk note, newest first. Book fact. Not a ticket.",
  path: "/articles/",
});

export default function Page() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="page-head">
          <p className="kicker">Publication</p>
          <h1>Articles</h1>
          <p>
            {listedArticles.length} published notes, newest first. Search and
            filter the same book at <a href="/research/">/research/</a>.
          </p>
          <Byline />
        </div>
        <div className="archive-list">
          {listedArticles.map((article, index) => (
            <ArchiveCard
              key={article.slug}
              article={toTeaser(article)}
              priority={index < 2}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
