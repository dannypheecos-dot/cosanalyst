import { SectionPage } from "@/app/section-page";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Macro",
  description: "CMT, blackout, jobs, and Japan. No invented FedWatch.",
  path: "/macro/",
});

export default function Page() {
  return <SectionPage id="macro" />;
}
