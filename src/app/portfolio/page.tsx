import { UnpublishedLedger } from "@/components/UnpublishedLedger";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Portfolio",
  description: "Unpublished CosAnalyst ledger page.",
  path: "/portfolio/",
  robots: { index: false, follow: true },
});

export default function Page() {
  return (
    <UnpublishedLedger kicker="Ledger" title="Portfolio">
      <p>
        No invented book of positions. This path exists so a future Cos ledger
        has a home — not so an empty portfolio can be advertised.
      </p>
    </UnpublishedLedger>
  );
}
