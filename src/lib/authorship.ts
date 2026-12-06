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
  personId: `${site.url}/#author`,
  organizationId: `${site.url}/#organization`,
  websiteId: `${site.url}/#website`,
} as const;

export function personSchema() {
  return {
    "@type": "Person",
    "@id": authorship.personId,
    name: authorship.personName,
    url: `${site.url}${authorship.howPath}`,
    worksFor: { "@id": authorship.organizationId },
    description: "Directs the CosAnalyst research and signs off on every piece.",
  };
}

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": authorship.organizationId,
    name: site.name,
    url: site.url,
    email: site.email,
    sameAs: [site.xUrl, site.facebookUrl],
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
