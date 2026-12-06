import type { Metadata } from "next";
import { Byline } from "@/components/Byline";
import { ResearchArchive } from "@/components/ResearchArchive";
import { articleTeasers, listedArticles } from "@/content/articles";

export const metadata: Metadata = {
  title: "Research",
  description:
    "CosAnalyst desk notes. Simulated. Publisher + AI-assisted. Not a ticket.",
  alternates: { canonical: "/research/" },
};

export default function Page() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="page-head">
          <p className="kicker">Publication</p>
          <h1>Research</h1>
          <p>
            {listedArticles.length} verified desk notes. Search and filter the
            archive. CosAnalyst.com is the publication home. We do not invent
            GEX, CMT, or FedWatch.
          </p>
          <Byline />
        </div>
        <ResearchArchive articles={articleTeasers()} />
      </div>
    </section>
  );
}
