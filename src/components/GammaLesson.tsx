"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { HTMLAttributes } from "react";

type BarItem = { label: string; value: number; display: string };

export function WallBars({
  label,
  caption,
  items,
}: {
  label: string;
  caption?: string;
  items: BarItem[];
}) {
  const peak = Math.max(...items.map((item) => item.value), 1);
  return (
    <figure className="wall-bars">
      {caption ? <figcaption>{caption}</figcaption> : null}
      <ul aria-label={label}>
        {items.map((item) => (
          <li key={item.label}>
            <span className="wall-bar-label">{item.label}</span>
            <span className="wall-bar-track" aria-hidden="true">
              <span
                className="wall-bar-fill"
                style={{ width: `${Math.max(8, (item.value / peak) * 100)}%` }}
              />
            </span>
            <span className="wall-bar-value">{item.display}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

type DayOption = { id: string; label: string; title: string; points: string[] };

export function DayTypeBook({
  label,
  options,
}: {
  label: string;
  options: DayOption[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const skipScroll = useRef(true);
  const [day, setDay] = useState(options[0]?.id ?? "");
  const [roving, setRoving] = useState(false);

  useEffect(() => {
    setRoving(!("focusGroup" in HTMLElement.prototype));
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onMatch = (event: Event) => {
      const panel = event.currentTarget as HTMLElement | null;
      const id = panel?.dataset.panel;
      if (id) setDay(id);
    };
    const panels = [...root.querySelectorAll<HTMLElement>("[data-panel]")];
    for (const panel of panels) panel.addEventListener("beforematch", onMatch);

    const tablist = root.querySelector<HTMLElement>("[data-tablist]");
    const onKeyDown = (event: KeyboardEvent) => {
      if ("focusGroup" in HTMLElement.prototype) return;
      const tabs = [...root.querySelectorAll<HTMLButtonElement>("button[data-day]")];
      const index = tabs.findIndex((tab) => tab === document.activeElement);
      if (index < 0) return;
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[next]?.focus();
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const tab = target.closest("button[data-day]");
      const id = tab?.getAttribute("data-day");
      if (id) setDay(id);
    };
    tablist?.addEventListener("keydown", onKeyDown);
    tablist?.addEventListener("focusin", onFocusIn);
    return () => {
      for (const panel of panels) panel.removeEventListener("beforematch", onMatch);
      tablist?.removeEventListener("keydown", onKeyDown);
      tablist?.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  useEffect(() => {
    if (skipScroll.current) {
      skipScroll.current = false;
      return;
    }
    const tab = rootRef.current?.querySelector<HTMLButtonElement>(`button[data-day="${day}"]`);
    tab?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      container: "nearest",
    } as ScrollIntoViewOptions);
  }, [day]);

  const tablistProps = {
    focusgroup: "tablist nomemory",
    role: "tablist",
    "data-tablist": "",
  } as HTMLAttributes<HTMLDivElement>;

  return (
    <div className="daybook" ref={rootRef}>
      <div className="daybook-tabs" {...tablistProps} aria-label={label}>
        {options.map((option) => {
          const selected = option.id === day;
          const tabProps = {
            ...(selected ? { focusgroupstart: "" } : {}),
          } as HTMLAttributes<HTMLButtonElement>;
          return (
              <button
                {...tabProps}
                key={option.id}
                type="button"
                role="tab"
                id={`day-tab-${option.id}`}
              data-day={option.id}
              aria-selected={selected}
              tabIndex={roving ? (selected ? 0 : -1) : undefined}
              onClick={() => setDay(option.id)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <div className="daybook-panels">
        {options.map((option) => {
          const selected = option.id === day;
          const panelProps = {
            role: "tabpanel",
            id: `day-panel-${option.id}`,
            "aria-labelledby": `day-tab-${option.id}`,
            "data-panel": option.id,
            ...(selected ? { tabIndex: 0 } : { hidden: "until-found" }),
          } as unknown as HTMLAttributes<HTMLDivElement>;
          return (
            <div key={option.id} {...panelProps}>
              <div className="daybook-panel">
                <h3>{option.title}</h3>
                <ul>
                  {option.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type CheckItem = { day: string; setup: string; question: string; answer: string };

export function LessonChecks({ items }: { items: CheckItem[] }) {
  return (
    <div className="check-list">
      {items.map((item, index) => (
        <article className="check-card" key={item.day}>
          <p className="kicker">Scenario {index + 1}</p>
          <h3>{item.day}</h3>
          <p>{item.setup}</p>
          <p>
            <strong>{item.question}</strong>
          </p>
          <details className="check-reveal">
            <summary>
              <span className="check-show">Reveal answer</span>
              <span className="check-hide">Hide answer</span>
            </summary>
            <p className="callout">
              <strong>Desk read. </strong>
              {item.answer}
            </p>
          </details>
        </article>
      ))}
    </div>
  );
}

export function LessonCta({
  href,
  label,
  text,
}: {
  href: string;
  label: string;
  text: string;
}) {
  return (
    <aside className="lesson-cta">
      <p>{text}</p>
      <Link className="btn" href={href}>
        {label}
      </Link>
    </aside>
  );
}
