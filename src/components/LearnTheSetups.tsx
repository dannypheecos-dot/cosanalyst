const setups = [
  {
    href: "/guides/vp-scalp/",
    title: "VP Scalp",
    text: "A fast intraday SPY options setup, with a real worked example.",
  },
  {
    href: "/guides/gap-and-go/",
    title: "Gap-and-Go",
    text: "The first-5-minute SPY gap setup, backtested.",
  },
  {
    href: "/spread-trainer/",
    title: "Spread Trainer",
    text: "Practice debit spreads.",
  },
  {
    href: "/orb-trainer/",
    title: "ORB Trainer",
    text: "Practice opening-range breakouts.",
  },
  {
    href: "/articles/intraday-gamma-migration/",
    title: "Gamma migration",
    text: "How walls move during the day. Then practice on the GEX Replay Trainer.",
  },
  {
    href: "/tools/gex-trainer/",
    title: "GEX Replay Trainer",
    text: "Replay a session and read the walls.",
  },
] as const;

export function LearnTheSetups() {
  return (
    <aside className="learn-setups" aria-labelledby="learn-setups-title">
      <div className="learn-setups-copy">
        <p className="kicker">Practice</p>
        <h2 id="learn-setups-title">Learn the setups</h2>
        <p>
          Plain guides for the desk&apos;s SPY setups, and trainers to practice
          them. Educational only.
        </p>
        <a className="btn" href="/guides/">
          Read the guides →
        </a>
      </div>
      <ul className="learn-list">
        {setups.map((item) => (
          <li key={item.href}>
            <a href={item.href}>
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
