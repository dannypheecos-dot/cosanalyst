import { SectionPage } from "@/app/section-page";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Options",
  description: "GEX snapshots, weekly OPEX, and books that do not agree on delta.",
  path: "/options/",
});

export default function Page() {
  return <SectionPage id="options" />;
}
