import { absUrl } from "@/lib/site";

function query(params: [string, string][]): string {
  return params
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
}

/** Plain share URLs. Every value is percent-encoded. No third-party scripts. */
export function articleShareLinks(title: string, path: string) {
  const url = absUrl(path);
  return {
    url,
    x: `https://x.com/intent/post?${query([
      ["text", title],
      ["url", url],
    ])}`,
    telegram: `https://t.me/share/url?${query([
      ["url", url],
      ["text", title],
    ])}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?${query([["u", url]])}`,
    reddit: `https://www.reddit.com/submit?${query([
      ["url", url],
      ["title", title],
    ])}`,
    sms: `sms:?&body=${encodeURIComponent(`${title} ${url}`)}`,
  };
}
