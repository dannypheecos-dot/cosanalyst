import { SectionPage } from "@/app/section-page";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Crypto",
  description: "No Cos-verified crypto tape on the desk this week.",
  path: "/crypto/",
});

export default function Page() {
  return <SectionPage id="crypto" />;
}
