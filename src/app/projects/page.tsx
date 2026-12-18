import { TelegramMark } from "@/components/TelegramMark";
import { asset } from "@/lib/asset";
import { pageMeta } from "@/lib/pageMeta";
import { site } from "@/lib/site";

export const metadata = pageMeta({
  title: "Projects",
  description:
    "Strategy guides, Funding Liquidity Tracker, Vertical Spread Trainer, ORB Replay Trainer, GEX Replay Trainer, the intraday gamma migration lesson, and free SPY, QQQ, and IWM trade alerts. CosAnalyst stays the publication.",
  path: "/projects/",
});

export default function Page() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="page-head">
          <p className="kicker">Research projects</p>
          <h1>Projects</h1>
          <p>
            {site.name} is the publication. Projects are separate desks: the
            strategy guides, the funding tracker, the practice trainers, and
            the free Telegram channel.
          </p>
        </div>
        <div className="grid">
          <a className="card" href="/guides/">
            <div className="meta">Guides</div>
            <h3>Strategy guides</h3>
            <p>
              VP Scalp: a fast intraday SPY options setup, with a real worked
              example. Gap-and-Go: the first-5-minute SPY gap setup,
              backtested. Educational only.
            </p>
          </a>
          <article className="card project-card">
            <img
              className="art"
              src={asset("/projects/fox-alerts.png")}
              width={1200}
              height={630}
              alt="FOX ALERTS on black, with the red line Every trade gets a receipt, beside a phone of SPY, QQQ and IWM alerts showing entry, stop, T1 and T2."
            />
            <div className="copy">
              <div className="meta">Live</div>
              <h3>{site.channelAlertsLabel}</h3>
              <p>
                {site.channelAlertsSubline} Fox Alerts is one alert type.
                Educational only, not financial advice.
              </p>
              <a
                className="join-tg"
                href={site.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <TelegramMark />
                Join free on Telegram
              </a>
            </div>
          </article>
          <a className="card" href="/spread-trainer/">
            <div className="meta">Practice tool</div>
            <h3>Vertical Spread Trainer</h3>
            <p>
              Debit and credit verticals on SPY, XSP, and SPX. Twenty random
              setups on max risk, max reward, breakeven, and the line in the
              sand. Practice only. No money at risk.
            </p>
          </a>
          <a className="card" href="/orb-trainer/">
            <div className="meta">Practice tool</div>
            <h3>ORB Replay Trainer</h3>
            <p>
              Opening-range replays of real SPY and SPX mornings. Call long,
              short, or skip, then see the result in R. Practice only. No
              money at risk.
            </p>
          </a>
          <a className="card" href="/tools/gex-trainer/">
            <div className="meta">Practice tool</div>
            <h3>GEX Replay Trainer</h3>
            <p>
              Replay a real session with the gamma flip, call wall, and put
              wall. Pause at the level, then read what price did. Practice
              only. No money at risk.
            </p>
          </a>
          <a className="card" href="/articles/intraday-gamma-migration/">
            <div className="meta">Lesson</div>
            <h3>Intraday gamma migration</h3>
            <p>
              How the strike in control moves during the day, on normal 0DTE,
              monthly OPEX, and Friday weekly expirations. Then practice it on
              the GEX Replay Trainer.
            </p>
          </a>
          <a className="card" href="/funding-tracker/">
            <div className="meta">Research tool</div>
            <h3>Funding Liquidity Tracker</h3>
            <p>
              The SOFR–IORB spread, the Fed’s overnight window, and the
              December dates that would ease the cash squeeze or make it
              worse. Official prints. Education only.
            </p>
          </a>
          <div className="card" aria-label="Future desks">
            <div className="meta">Future desks</div>
            <h3>More when they are public</h3>
            <p>
              Additional projects will appear here when they have a published
              desk. We do not advertise an empty product.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
