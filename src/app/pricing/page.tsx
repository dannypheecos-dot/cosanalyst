import { UnpublishedLedger } from "@/components/UnpublishedLedger";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Pricing",
  description: "Unpublished CosAnalyst membership page.",
  path: "/pricing/",
  robots: { index: false, follow: true },
});

export default function Page() {
  return (
    <UnpublishedLedger kicker="Membership" title="Pricing">
      <p>
        No pricing, no urgency, no invented subscriber count. The desk is free
        to read until membership is actually switched on.
      </p>
    </UnpublishedLedger>
  );
}
