import type { Metadata } from "next";
import { authorship } from "@/lib/authorship";
import { absUrl, site } from "@/lib/site";

/** Document-title suffix. Pipe only. No dash and no ampersand. */
export const brandTitle = authorship.brandLine;
export const titleTemplate = `%s | ${brandTitle}`;
export const homeTitle = `${brandTitle} | Book fact. Not a ticket.`;

type SocialImage = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};

/** Shared title, canonical, Open Graph, and Twitter tags for one path. */
export function pageMeta({
  title,
  description,
  path,
  robots,
  type = "website",
  publishedTime,
  modifiedTime,
  images,
}: {
  title: string;
  description: string;
  path: string;
  robots?: Metadata["robots"];
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  images?: SocialImage[];
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    authors: [{ name: authorship.personName, url: "/about/" }],
    creator: authorship.personName,
    publisher: site.name,
    ...(robots ? { robots } : {}),
    openGraph: {
      type,
      siteName: brandTitle,
      url: absUrl(path),
      title,
      description,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      site: "@CosAnalyst",
      creator: "@CosAnalyst",
      title,
      description,
      ...(images ? { images: images.map((image) => image.url) } : {}),
    },
  };
}
