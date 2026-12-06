import { Byline } from "@/components/Byline";
import { ProfilePageJsonLd } from "@/components/JsonLd";
import { pageMeta } from "@/lib/pageMeta";
import { site } from "@/lib/site";

export const metadata = pageMeta({
  title: "Danny Phee",
  description:
    "Danny Phee directs CosAnalyst and signs off on every piece. Cos Analyst is the AI research desk. Research and education, not financial advice.",
  path: "/about/",
});

export default function Page() {
  return (
    <section className="section legal-page">
      <div className="wrap">
        <ProfilePageJsonLd />
        <div className="page-head">
          <p className="kicker">Person</p>
          <h1>Danny Phee</h1>
          <Byline />
        </div>
        <p>
          Danny Phee directs CosAnalyst. He sets the thesis, kills the bad
          ideas, and signs off on every piece.
        </p>
        <p>
          Cos Analyst is the AI market-research desk he built and runs. It
          gathers data, checks levels against live sources, and drafts. It does
          not place trades, make picks, or give personal advice. The work is
          research and education, not financial advice. How that split works is
          on <a href="/how-we-use-ai/">How we use AI</a>.
        </p>
        <p>
          <strong>TODO:</strong> Bio facts the attribution spec marks as
          unconfirmed are not printed here. That includes location, earlier
          roles, education, and any profile besides the desk&apos;s published{" "}
          <a href={site.xUrl} target="_blank" rel="noopener noreferrer">
            {site.handle}
          </a>{" "}
          account. Do not invent them.
        </p>
        <p>
          CosAnalyst is one word. An independent market-research desk.
          Simulated research. Not a broker, not a signal service, and not a
          ticket.
        </p>
        <p>
          Desk notes live here. Strategy guides and practice trainers live
          under <a href="/guides/">Guides</a>. {site.channelAlertsLabel} is the
          free Telegram channel. Fox Alerts is one alert type:{" "}
          <a href={site.telegramUrl} target="_blank" rel="noopener noreferrer">
            t.me/CosAnalystSignals
          </a>
          .
        </p>
        <p>
          Oil is $WTI. Never $CL. Public copy says GEX snapshot, never a vendor
          brand. We do not invent GEX, CMT, or FedWatch.
        </p>
        <p>
          {site.bookFact}. Desk:{" "}
          <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
      </div>
    </section>
  );
}
