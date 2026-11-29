"use client";

import { useEffect, useRef, useState } from "react";
import { articleShareLinks } from "@/lib/share";

/**
 * Share row for every article. Rendered by the article page, so a new article
 * gets it with no extra step. Links are plain URLs. Copy and the system share
 * sheet use the browser APIs directly.
 */
export function ShareRow({ title, path }: { title: string; path: string }) {
  const links = articleShareLinks(title, path);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [canNative, setCanNative] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setCanNative(typeof navigator.share === "function");
    return () => window.clearTimeout(timer.current);
  }, []);

  function report(state: "copied" | "failed") {
    window.clearTimeout(timer.current);
    setCopyState(state);
    timer.current = window.setTimeout(() => setCopyState("idle"), 2000);
  }

  async function onCopy() {
    try {
      if (!navigator.clipboard?.writeText) {
        report("failed");
        return;
      }
      await navigator.clipboard.writeText(links.url);
      report("copied");
    } catch {
      report("failed");
    }
  }

  async function onNative() {
    try {
      await navigator.share({ title, url: links.url });
    } catch {
      // The sheet was dismissed, or this browser has no share target.
    }
  }

  const copyLabel =
    copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy link";
  const live = copyState === "idle" ? "" : copyLabel;

  const web = [
    { href: links.x, label: "Share on X", text: "X" },
    { href: links.telegram, label: "Share on Telegram", text: "Telegram" },
    { href: links.facebook, label: "Share on Facebook", text: "Facebook" },
    { href: links.reddit, label: "Share on Reddit", text: "Reddit" },
  ];

  return (
    <section className="share-row" aria-label="Share this article" data-share-url={links.url}>
      <h2>Share</h2>
      <ul className="share-links">
        {web.map((item) => (
          <li key={item.label}>
            <a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={item.label}>
              {item.text}
            </a>
          </li>
        ))}
        <li>
          <a href={links.sms} aria-label="Share by text message">
            SMS
          </a>
        </li>
        <li>
          <button
            type="button"
            data-share-copy=""
            data-copied={copyState === "copied" ? "" : undefined}
            aria-label={copyLabel}
            onClick={onCopy}
          >
            {copyLabel}
          </button>
        </li>
        <li hidden={!canNative}>
          <button type="button" data-share-native="" aria-label="Share" onClick={onNative}>
            Share
          </button>
        </li>
      </ul>
      <p className="share-live" role="status">
        {live}
      </p>
    </section>
  );
}
