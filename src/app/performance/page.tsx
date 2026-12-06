import { UnpublishedLedger } from "@/components/UnpublishedLedger";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Performance",
  description: "Unpublished CosAnalyst ledger page.",
  path: "/performance/",
  robots: { index: false, follow: true },
});

export default function Page() {
  return (
    <UnpublishedLedger kicker="Ledger" title="Performance">
      <p>
        No backfilled track record, CAGR, or audited results. The route is
        reserved for when a Cos ledger is actually published.
      </p>
    </UnpublishedLedger>
  );
}
