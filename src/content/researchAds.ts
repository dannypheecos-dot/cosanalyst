/**
 * Promo cards for the research desk.
 * We are testing strategies. Visitors can read the reports and open the
 * practice trainers. Do not add win rates, trade alerts, or a vendor brand.
 */

export type ResearchOffer = {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  /** Shorter line for the homepage stack, where the card sits beside a note. */
  compactText: string;
  href?: string;
  cta?: string;
  links?: readonly { href: string; label: string }[];
};

export const researchAds: {
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  subline: string;
  finePrint: string;
  offers: readonly ResearchOffer[];
} = {
  eyebrow: "Research in testing",
  headline: "Strategy reports and trainers",
  headlineAccent: "trainers",
  subline:
    "We are testing different strategies. Read the reports, then practice the setups.",
  finePrint: "Educational only. Not financial advice.",
  offers: [
    {
      id: "reports",
      eyebrow: "Reports",
      title: "Research archive",
      text: "Desk notes on the strategies under test. Simulated research. Not a ticket.",
      compactText: "Desk notes on the strategies under test.",
      href: "/research/",
      cta: "Read the reports",
    },
    {
      id: "guides",
      eyebrow: "Guides",
      title: "Strategy guides",
      text: "VP Scalp and Gap-and-Go, in plain English, including what the testing does and does not show.",
      compactText: "VP Scalp and Gap-and-Go, in plain English.",
      href: "/guides/",
      cta: "Read the guides",
    },
    {
      id: "trainers",
      eyebrow: "Practice",
      title: "Practice trainers",
      text: "Vertical Spread Trainer, ORB Replay Trainer, and GEX Replay Trainer, plus the intraday gamma migration lesson. Past sessions, in the browser. Nothing to install.",
      compactText: "Spread, ORB, GEX, and the gamma lesson.",
      links: [
        { href: "/spread-trainer/", label: "Spread trainer" },
        { href: "/orb-trainer/", label: "ORB trainer" },
        { href: "/tools/gex-trainer/", label: "GEX trainer" },
        { href: "/articles/intraday-gamma-migration/", label: "Gamma migration" },
      ],
    },
  ],
};

if (!researchAds.headline.includes(researchAds.headlineAccent)) {
  throw new Error("Research ad headline accent must appear in the headline.");
}
