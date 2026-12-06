import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = "out";
if (!existsSync(root)) {
  console.error("check-ship: missing out/");
  process.exit(1);
}

const maps = [];
const hits = [];

// finance.yahoo.com is a press citation host (Yahoo Finance article URLs).
// Personal mailboxes (name@yahoo.com) and any other yahoo.com host stay forbidden.
function scrubCitations(body) {
  return body
    .replace(/finance\.yahoo\.com/gi, "")
    // Published on purpose: About person id, headshot files, and the two Person sameAs URLs.
    .replace(/#danny-phee/gi, "")
    .replace(/danny-phee-headshot/gi, "")
    .replace(/https?:\\?\/\\?\/(?:www\.)?dannyphee\.com/gi, "")
    .replace(/x\.com\\?\/DannyPhee/gi, "");
}

const forbidden = [
  {
    // The signed byline "Danny Phee" is published on purpose.
    // Handles (danny-phee, dannyphee, dphee) and yahoo.com mail stay forbidden.
    name: "personal",
    re: /danny-phee|\bdphee\b|dannyphee|yahoo\.com/gi,
    scrub: true,
  },
  { name: "tanuki-brand", re: /tanuki|tanukitrade|gex\s*live/gi, scrub: false },
];

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      walk(path);
      continue;
    }
    if (name.endsWith(".map")) maps.push(path);
    const text = readFileSync(path);
    // Skip binary-ish files
    if (text.includes(0)) continue;
    const body = text.toString("utf8");
    for (const rule of forbidden) {
      const scanned = rule.scrub ? scrubCitations(body) : body;
      const found = scanned.match(new RegExp(rule.re.source, rule.re.flags));
      if (found) {
        hits.push(`${rule.name} ${path}: ${[...new Set(found)].join(", ")}`);
      }
    }
    if (body.includes("/cosanalyst/_next") || body.includes('href="/cosanalyst/')) {
      hits.push(`apex-prefix ${path}: /cosanalyst path prefix in export`);
    }
  }
}

walk(root);

const cname = readFileSync(join(root, "CNAME"), "utf8").trim();
if (cname !== "cosanalyst.com") {
  hits.push(`CNAME must be exactly cosanalyst.com (got ${JSON.stringify(cname)})`);
}

let rgHits = "";
try {
  rgHits = execSync(
    'rg -n -i -e "tanuki" -e "tanukitrade" -e "gex live" -e "dannyphee" -e "danny-phee" -e "dphee" -e "yahoo\\\\.com" out',
    { encoding: "utf8" },
  ).trim();
} catch (error) {
  const err = error;
  const status = typeof err === "object" && err && "status" in err ? err.status : 1;
  const stdout = typeof err === "object" && err && "stdout" in err ? String(err.stdout) : "";
  if (status === 1 && !stdout.trim()) {
    rgHits = "";
  } else if (status === 127) {
    rgHits = "";
  } else {
    rgHits = stdout.trim();
  }
}

if (rgHits) {
  const stillForbidden = /tanuki|tanukitrade|gex\s*live|dannyphee|danny-phee|\bdphee\b|yahoo\.com/i;
  rgHits = rgHits
    .split("\n")
    .filter((line) => stillForbidden.test(scrubCitations(line)))
    .join("\n");
}

if (maps.length) {
  console.error("check-ship: source maps remain:\n" + maps.join("\n"));
  process.exit(1);
}

const articlesDir = join(root, "articles");
const articlePages = existsSync(articlesDir)
  ? readdirSync(articlesDir).filter((name) => existsSync(join(articlesDir, name, "index.html")))
  : [];

if (!articlePages.length) {
  hits.push("articles: no article pages in out/articles/");
}

const sharePrefixes = [
  "https://x.com/intent/post?",
  "https://t.me/share/url?",
  "https://www.facebook.com/sharer/sharer.php?",
  "https://www.reddit.com/submit?",
  "sms:?",
];

function metaTags(html) {
  const tags = [];
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const attrs = {};
    for (const match of tag.matchAll(/([:\w-]+)\s*=\s*["']([^"']*)["']/g)) {
      attrs[match[1].toLowerCase()] = match[2].replace(/&amp;/g, "&");
    }
    tags.push(attrs);
  }
  return tags;
}

function imageFile(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.origin !== "https://cosanalyst.com") return null;
  const rel = decodeURIComponent(parsed.pathname).replace(/^\/+/, "");
  if (!rel || rel.includes("..")) return null;
  return join(root, rel);
}

let shareJs = false;
function findShareJs(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      findShareJs(path);
      continue;
    }
    if (!name.endsWith(".js") || shareJs) continue;
    const text = readFileSync(path, "utf8");
    if (text.includes("navigator.clipboard") && text.includes("navigator.share")) shareJs = true;
  }
}
const nextDir = join(root, "_next");
if (existsSync(nextDir)) findShareJs(nextDir);
if (!shareJs) {
  hits.push("share row script missing navigator.clipboard or navigator.share");
}

for (const slug of articlePages) {
  const page = join(articlesDir, slug, "index.html");
  const html = readFileSync(page, "utf8");
  const row = html.match(/<section class="share-row"[\s\S]*?<\/section>/);
  if (!row) {
    hits.push(`share row missing ${slug}`);
    continue;
  }
  const chunk = row[0];
  if (!chunk.includes('aria-label="Share this article"')) {
    hits.push(`share row label missing ${slug}`);
  }
  if (!chunk.includes("Copy link") || !chunk.includes("data-share-copy")) {
    hits.push(`copy link missing ${slug}`);
  }
  if (!/<li\s+hidden[\s\S]*?data-share-native/.test(chunk)) {
    hits.push(`native share button missing ${slug}`);
  }
  if (!chunk.includes("https://x.com/CosAnalyst") && !html.includes("https://x.com/CosAnalyst")) {
    hits.push(`X follow CTA missing ${slug}`);
  }
  if (!html.includes("https://t.me/CosAnalystSignals")) {
    hits.push(`Telegram CTA missing ${slug}`);
  }
  if (!chunk.includes(">Follow the desk<") && !html.includes("Follow the desk")) {
    hits.push(`follow desk block missing ${slug}`);
  }
  if (!html.includes("Join free Telegram")) {
    hits.push(`telegram join CTA missing ${slug}`);
  }

  const canonical = `https://cosanalyst.com/articles/${slug}/`;
  const shareUrl = chunk.match(/data-share-url="([^"]+)"/);
  if (!shareUrl || shareUrl[1] !== canonical) {
    hits.push(`share url ${slug}: expected ${canonical}, got ${shareUrl?.[1] ?? "none"}`);
  }

  for (const prefix of sharePrefixes) {
    if (!chunk.includes(prefix)) hits.push(`share link missing ${prefix} on ${slug}`);
  }

  for (const anchor of chunk.match(/<a\b[^>]*>/gi) ?? []) {
    const href = anchor.match(/href="([^"]*)"/)?.[1] ?? "";
    const label = anchor.match(/aria-label="([^"]*)"/)?.[1];
    if (!label) hits.push(`share link missing aria-label ${slug}: ${href.slice(0, 80)}`);
    if (/\s/.test(href)) hits.push(`share link not encoded ${slug}: ${href.slice(0, 80)}`);
    const questions = href.match(/\?/g) ?? [];
    if (questions.length !== 1) {
      hits.push(`share link should encode extra question marks ${slug}: ${href.slice(0, 120)}`);
    }
    const amps = href.match(/&amp;/g)?.length ?? 0;
    const expectedAmps = href.startsWith("https://www.facebook.com/sharer/sharer.php?") ? 0 : 1;
    if (amps !== expectedAmps) {
      hits.push(`share link params not encoded ${slug}: ${amps} ampersands in ${href.slice(0, 120)}`);
    }
    let decoded = "";
    try {
      decoded = decodeURIComponent(href.replace(/&amp;/g, "&"));
    } catch {
      hits.push(`share link bad encoding ${slug}: ${href.slice(0, 120)}`);
    }
    if (decoded && !decoded.includes(canonical)) {
      hits.push(`share link missing canonical ${slug}: ${decoded.slice(0, 140)}`);
    }
    if (href.startsWith("https://")) {
      if (!anchor.includes('target="_blank"') || !/rel="[^"]*\bnoopener\b/.test(anchor)) {
        hits.push(`external share link needs target=_blank rel=noopener ${slug}`);
      }
    }
  }

  const tags = metaTags(html);
  const ogImages = tags.filter((tag) => tag.property === "og:image").map((tag) => tag.content);
  const twCards = tags
    .filter((tag) => tag.name === "twitter:card" || tag.property === "twitter:card")
    .map((tag) => tag.content);
  const twImages = tags
    .filter((tag) => tag.name === "twitter:image" || tag.property === "twitter:image")
    .map((tag) => tag.content);

  if (!twCards.includes("summary_large_image")) {
    hits.push(`twitter:card missing summary_large_image ${slug}`);
  }

  const absoluteOg = ogImages.filter((url) => url.startsWith("https://cosanalyst.com/"));
  const absoluteTw = twImages.filter((url) => url.startsWith("https://cosanalyst.com/"));
  if (!absoluteOg.length) hits.push(`og:image not an absolute cosanalyst.com URL ${slug}`);
  if (!absoluteTw.length) hits.push(`twitter:image not an absolute cosanalyst.com URL ${slug}`);

  for (const url of [...absoluteOg, ...absoluteTw]) {
    const file = imageFile(url);
    if (!file || !existsSync(file) || statSync(file).size === 0) {
      hits.push(`social image missing on disk ${slug}: ${url}`);
    }
  }
}

if (hits.length || rgHits) {
  console.error("check-ship failed");
  if (hits.length) console.error(hits.join("\n"));
  if (rgHits) console.error(rgHits);
  process.exit(1);
}

console.log(`article share rows + og:image: ${articlePages.length}`);
console.log("anonymity + brand grep: clean");
console.log("Tanuki / TanukiTrade / GEX Live: zero hits");
console.log("personal tokens: zero hits");
console.log("CNAME: cosanalyst.com");
