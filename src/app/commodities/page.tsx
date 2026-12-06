import { SectionPage } from "@/app/section-page";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Commodities",
  description: "Oil is $WTI. Never $CL. A headline is not a breakout.",
  path: "/commodities/",
});

export default function Page() {
  return <SectionPage id="commodities" />;
}
