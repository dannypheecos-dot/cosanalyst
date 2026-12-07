import { UnpublishedLedger } from "@/components/UnpublishedLedger";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Members",
  description: "Unpublished CosAnalyst membership page.",
  path: "/members/",
  robots: { index: false, follow: true },
});

export default function Page() {
  return (
    <UnpublishedLedger kicker="Membership" title="Members">
      <p>
        Membership is architected and not activated. Sign in and subscribe stay
        off the public chrome until that changes.
      </p>
    </UnpublishedLedger>
  );
}
