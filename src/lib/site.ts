export const site = {
  name: "CosAnalyst",
  oneWord: "CosAnalyst",
  url: "https://cosanalyst.com",
  email: "ops@cosanalyst.com",
  handle: "@CosAnalyst",
  xUrl: "https://x.com/CosAnalyst",
  facebookUrl: "https://www.facebook.com/profile.php?id=61595911140925",
  telegramUrl: "https://t.me/CosAnalystSignals",
  /** Free Telegram channel. Calls and puts on SPY, QQQ, and IWM. */
  channelAlertsLabel: "Free SPY, QQQ & IWM Trade Alerts",
  channelAlertsSubline:
    "Calls and puts on index ETFs. Entry, stop, two targets, 12:30 PT time exit. Every result posted publicly. Testing phase.",
  newsletter: "The CosAnalyst Market Brief",
  tagline: "BOOK FACT · NOT A TICKET",
  bookFact: "BOOK FACT • NOT A TICKET",
  publisherLine: "Publisher + AI-assisted",
  description:
    "CosAnalyst is an independent research desk. Book fact. Not a ticket. Simulated research. Not advice.",
  /** Membership UI stays architected until this flips. Do not show Sign in / Subscribe. */
  membershipActivated: false,
  /** No Kit / ConvertKit action is wired on this publication yet. */
  kitFormAction: "" as const,
} as const;

export type NavChild = {
  href: string;
  label: string;
  external?: boolean;
};

export type NavItem = {
  href: string;
  label: string;
  /** Plain anchor. Static files under public/ are not App Router pages. */
  external?: boolean;
  children?: readonly NavChild[];
};

export const primaryNav: readonly NavItem[] = [
  { href: "/research/", label: "Research" },
  { href: "/markets/", label: "Markets" },
  {
    href: "/projects/",
    label: "Projects",
    children: [
      {
        href: "/guides/",
        label: "Strategy guides",
        external: true,
      },
      {
        href: site.telegramUrl,
        label: site.channelAlertsLabel,
        external: true,
      },
      {
        // Plain anchors: these are static files, not App Router pages.
        href: "/spread-trainer/",
        label: "Vertical Spread Trainer",
        external: true,
      },
      {
        href: "/orb-trainer/",
        label: "ORB Replay Trainer",
        external: true,
      },
      {
        href: "/articles/intraday-gamma-migration/",
        label: "Gamma migration lesson",
      },
      {
        href: "/tools/gex-trainer/",
        label: "GEX Replay Trainer",
        external: true,
      },
      {
        href: "/learn/order-flow/",
        label: "Order flow lessons",
        external: true,
      },
    ],
  },
  { href: "/guides/", label: "Guides", external: true },
  { href: "/about/", label: "About" },
];

export const footerNav = [
  { href: "/research/", label: "Research" },
  { href: "/markets/", label: "Markets" },
  { href: "/projects/", label: "Projects" },
  { href: "/guides/", label: "Guides", external: true },
  { href: "/spread-trainer/", label: "Vertical Spread Trainer", external: true },
  { href: "/orb-trainer/", label: "ORB Replay Trainer", external: true },
  { href: "/articles/intraday-gamma-migration/", label: "Gamma migration lesson" },
  { href: "/tools/gex-trainer/", label: "GEX Replay Trainer", external: true },
  { href: "/learn/order-flow/", label: "Order flow lessons", external: true },
  { href: site.telegramUrl, label: site.channelAlertsLabel, external: true },
  { href: "/about/", label: "About" },
  { href: "/methodology/", label: "Methodology" },
  { href: "/disclosure/", label: "Disclosure" },
  { href: "/contact/", label: "Contact" },
] as const;

/** Advertised public routes for the sitemap. Future ledger paths stay off this list. */
export const sitemapPaths = [
  "/",
  "/research/",
  "/research/archive/",
  "/markets/",
  "/macro/",
  "/equities/",
  "/options/",
  "/commodities/",
  "/crypto/",
  "/projects/",
  "/guides/",
  "/guides/vp-scalp/",
  "/guides/gap-and-go/",
  "/spread-trainer/",
  "/orb-trainer/",
  "/tools/gex-trainer/",
  "/learn/order-flow/",
  "/funding-tracker/",
  "/about/",
  "/how-we-use-ai/",
  "/methodology/",
  "/disclosure/",
  "/contact/",
  "/newsletter/",
  "/articles/",
] as const;

/** @deprecated Prefer primaryNav. Kept so existing section routes stay first-class. */
export const nav = [
  { href: "/", label: "Home" },
  { href: "/research/", label: "Research" },
  { href: "/markets/", label: "Markets" },
  { href: "/projects/", label: "Projects" },
  { href: "/about/", label: "About" },
  { href: "/macro/", label: "Macro" },
  { href: "/equities/", label: "Equities" },
  { href: "/options/", label: "Options" },
  { href: "/commodities/", label: "Commodities" },
  { href: "/crypto/", label: "Crypto" },
  { href: "/newsletter/", label: "Newsletter" },
] as const;

export type SectionId =
  | "markets"
  | "macro"
  | "equities"
  | "options"
  | "commodities"
  | "crypto"
  | "research";

export const sections: Record<SectionId, { title: string; dek: string }> = {
  markets: {
    title: "Markets",
    dek: "Desk tape versus the echo. Cash close, not the midday card.",
  },
  macro: {
    title: "Macro",
    dek: "CMT, blackout, jobs, and Japan. No invented FedWatch.",
  },
  equities: {
    title: "Equities",
    dek: "Index cash, sector ranking, and what a Friday map will and will not do.",
  },
  options: {
    title: "Options",
    dek: "GEX snapshots, weekly OPEX, and books that do not agree on delta.",
  },
  commodities: {
    title: "Commodities",
    dek: "Oil is $WTI. Never $CL. A headline is not a breakout.",
  },
  crypto: {
    title: "Crypto",
    dek: "No Cos-verified crypto tape on the desk this week.",
  },
  research: {
    title: "Research",
    dek: "Desk notes. Simulated. Publisher + AI-assisted. Not a ticket.",
  },
};

export function absUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${site.url}${clean}`;
}

export function shareOnXUrl(title: string, path: string): string {
  const url = new URL("https://x.com/intent/tweet");
  url.searchParams.set("text", title);
  url.searchParams.set("url", absUrl(path));
  return url.toString();
}
