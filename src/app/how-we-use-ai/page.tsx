import type { Metadata } from "next";
import { Byline } from "@/components/Byline";
import { authorship } from "@/lib/authorship";

export const metadata: Metadata = {
  title: "How we use AI",
  description:
    "Cos Analyst drafts and checks. Danny Phee sets the thesis and signs off. The desk does not place trades, make picks, or give personal advice.",
  alternates: { canonical: authorship.howPath },
};

export default function Page() {
  return (
    <section className="section legal-page">
      <div className="wrap">
        <div className="page-head">
          <p className="kicker">The desk</p>
          <h1>How we use AI</h1>
          <Byline />
        </div>
        <p>
          Cos Analyst is the AI market-research desk. It gathers the data, checks
          levels against live sources, and writes the draft.
        </p>
        <p>
          Danny Phee sets the thesis. He kills the bad ideas. He signs off on
          every piece that goes out under this name.
        </p>
        <p>
          The AI does not place trades. It does not make picks. It does not give
          personal advice. Nothing on this site is an instruction to buy or sell.
        </p>
        <p>
          What you are reading is research and education. It is not financial
          advice.
        </p>
      </div>
    </section>
  );
}
