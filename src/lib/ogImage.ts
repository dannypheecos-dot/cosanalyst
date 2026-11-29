import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Article, Block } from "@/content/types";

/** Site card used when an article has no usable image of its own. */
export const defaultOgImage = "/og/home.png";

export type OgResolution = {
  ogImage: string;
  ogAlt: string;
  /** field: the article named a file that exists. hero: first figure. default: site card. */
  source: "field" | "hero" | "default";
  /** Set when ogImage was present but the file was not in public/. */
  missingField?: string;
};

function localImage(path: string | undefined): path is string {
  if (!path || !path.startsWith("/") || path.includes("..")) return false;
  return existsSync(join(process.cwd(), "public", path));
}

function firstFigure(body: Block[]): Extract<Block, { type: "figure" }> | undefined {
  return body.find((block): block is Extract<Block, { type: "figure" }> => block.type === "figure");
}

/**
 * Pick the social image for an article. A new article does not need an ogImage
 * field: the first figure is used, then the site card.
 */
export function resolveArticleImage(
  article: Pick<Article, "ogImage" | "ogAlt" | "title" | "body">,
): OgResolution {
  const alt = article.ogAlt?.trim() || article.title;
  if (localImage(article.ogImage)) {
    return { ogImage: article.ogImage, ogAlt: alt, source: "field" };
  }

  const missingField = article.ogImage;
  const hero = firstFigure(article.body);
  if (hero && localImage(hero.src)) {
    return {
      ogImage: hero.src,
      ogAlt: article.ogAlt?.trim() || hero.alt || article.title,
      source: "hero",
      missingField,
    };
  }

  if (!localImage(defaultOgImage)) {
    throw new Error(`Default social image is missing: public${defaultOgImage}`);
  }

  return {
    ogImage: defaultOgImage,
    ogAlt: alt,
    source: "default",
    missingField,
  };
}
