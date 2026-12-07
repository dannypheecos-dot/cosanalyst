import { site } from "@/lib/site";

/** Shared authorship strings. Change them here when the byline or schema needs a tweak. */
export const authorship = {
  personName: "Danny Phee",
  byline: "By Danny Phee & Cos Analyst (AI research desk)",
  /** Visible credit under the byline. "Cos Analyst" links to the explainer. */
  creditLead: "Researched with",
  creditDesk: "Cos Analyst",
  creditRest:
    ", the AI market-research desk Danny Phee built and runs. Danny directs the research and signs off on every piece.",
  brandLine: "CosAnalyst by Danny Phee",
  howPath: "/how-we-use-ai/",
  aboutPath: "/about/",
  /** Person node lives on the About page. */
  personId: `${site.url}/about/#danny-phee`,
  organizationId: `${site.url}/#organization`,
  websiteId: `${site.url}/#website`,
  /** Short bio. Also the About meta description and Person description. */
  personDescription:
    "Las Vegas-based investor and trader who built and runs Cos Analyst, an AI market-research desk.",
  personSameAs: ["https://dannyphee.com", "https://x.com/DannyPhee"] as readonly string[],
  /** @CosAnalyst organization profile. Personal profiles stay on the Person node. */
  organizationSameAs: [site.xUrl] as readonly string[],
  headshotJpg: "/assets/img/danny-phee-headshot.jpg",
  headshotWebp: "/assets/img/danny-phee-headshot.webp",
  headshotOg: "/assets/img/danny-phee-headshot-og.jpg",
} as const;

export function personSchema() {
  return {
    "@type": "Person",
    "@id": authorship.personId,
    name: authorship.personName,
    url: `${site.url}${authorship.aboutPath}`,
    image: {
      "@type": "ImageObject",
      url: `${site.url}${authorship.headshotJpg}`,
      contentUrl: `${site.url}${authorship.headshotWebp}`,
      width: 800,
      height: 800,
      caption: authorship.personName,
    },
    description: authorship.personDescription,
    worksFor: { "@id": authorship.organizationId },
    sameAs: [...authorship.personSameAs],
  };
}

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": authorship.organizationId,
    name: site.name,
    alternateName: "Cos Analyst",
    url: site.url,
    email: site.email,
    sameAs: [...authorship.organizationSameAs],
    logo: `${site.url}/brand/fox-mark-arrow.png`,
    description: site.description,
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": authorship.websiteId,
    name: site.name,
    url: site.url,
    publisher: { "@id": authorship.organizationId },
    description: site.description,
  };
}
