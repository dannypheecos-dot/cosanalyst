import { SectionPage } from "@/app/section-page";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Equities",
  description:
    "Index cash, sector ranking, and what a Friday map will and will not do.",
  path: "/equities/",
});

export default function Page() {
  return <SectionPage id="equities" />;
}
