import type { ReactNode } from "react";
import Link from "next/link";
import { researchAds } from "@/content/researchAds";

function accentedHeadline(text: string, accent: string) {
  const at = text.lastIndexOf(accent);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="research-ad-accent">{accent}</span>
      {text.slice(at + accent.length)}
    </>
  );
}

function OfferLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  if (href.startsWith("/research")) {
    return (
      <Link className={className} href={href}>
        {children}
      </Link>
    );
  }
  return (
    <a className={className} href={href}>
      {children}
    </a>
  );
}

export function ResearchAds({
  titleId,
  compact = false,
}: {
  titleId: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <section
        className="research-ad research-ad-compact"
        aria-labelledby={titleId}
      >
        <div className="research-ad-in">
          <p className="research-ad-eyebrow">{researchAds.eyebrow}</p>
          <h2 id={titleId}>
            {accentedHeadline(researchAds.headline, researchAds.headlineAccent)}
          </h2>
          <p className="research-ad-sub">{researchAds.subline}</p>
          <ul className="research-ad-links">
            {researchAds.offers.map((offer) =>
              offer.href ? (
                <li key={offer.id}>
                  <OfferLink href={offer.href}>
                    <strong>{offer.title}</strong>
                    <span>{offer.compactText}</span>
                  </OfferLink>
                </li>
              ) : (
                <li key={offer.id} className="research-ad-link-group">
                  <strong>{offer.title}</strong>
                  <span>{offer.compactText}</span>
                  <span className="research-ad-inline">
                    {offer.links?.map((link) => (
                      <a key={link.href} href={link.href}>
                        {link.label}
                      </a>
                    ))}
                  </span>
                </li>
              ),
            )}
          </ul>
          <p className="research-ad-fine">{researchAds.finePrint}</p>
        </div>
      </section>
    );
  }

  const [lead, ...rest] = researchAds.offers;

  return (
    <div className="research-ads" role="region" aria-labelledby={titleId}>
      <section className="research-ad">
        <div className="research-ad-in">
          <p className="research-ad-eyebrow">{researchAds.eyebrow}</p>
          <h2 id={titleId}>
            {accentedHeadline(researchAds.headline, researchAds.headlineAccent)}
          </h2>
          <p className="research-ad-sub">{researchAds.subline}</p>
          <p className="research-ad-text">{lead?.text}</p>
          {lead?.href && lead.cta ? (
            <OfferLink className="btn btn-on-dark" href={lead.href}>
              {lead.cta}
            </OfferLink>
          ) : null}
          <p className="research-ad-fine">{researchAds.finePrint}</p>
        </div>
      </section>
      {rest.map((offer) => (
        <section className="research-ad" key={offer.id} aria-labelledby={`${titleId}-${offer.id}`}>
          <div className="research-ad-in">
            <p className="research-ad-eyebrow">{offer.eyebrow}</p>
            <h3 id={`${titleId}-${offer.id}`}>{offer.title}</h3>
            <p className="research-ad-text">{offer.text}</p>
            {offer.href && offer.cta ? (
              <OfferLink className="btn btn-on-dark" href={offer.href}>
                {offer.cta}
              </OfferLink>
            ) : (
              <div className="research-ad-actions">
                {offer.links?.map((link) => (
                  <a className="btn btn-on-dark" key={link.href} href={link.href}>
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
