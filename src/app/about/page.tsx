import { Byline } from "@/components/Byline";
import { ProfilePageJsonLd } from "@/components/JsonLd";
import { authorship } from "@/lib/authorship";
import { pageMeta } from "@/lib/pageMeta";

export const metadata = pageMeta({
  title: "Danny Phee",
  description: authorship.personDescription,
  path: "/about/",
  images: [
    {
      url: authorship.headshotOg,
      width: 1200,
      height: 630,
      alt: "Danny Phee",
    },
  ],
});

export default function Page() {
  return (
    <section className="section legal-page">
      <div className="wrap">
        <ProfilePageJsonLd />
        <div className="page-head">
          <p className="kicker">Person</p>
          <picture>
            <source srcSet={authorship.headshotWebp} type="image/webp" />
            <img
              className="about-portrait"
              src={authorship.headshotJpg}
              alt="Danny Phee"
              width={800}
              height={800}
            />
          </picture>
          <h1>Danny Phee</h1>
          <Byline />
        </div>
        <p>
          Danny Phee is a Las Vegas-based investor, active trader, and
          professional webinar presenter. He built and runs Cos Analyst, an AI
          market-research desk, and directs the research published on this
          site.
        </p>
        <p>
          He has been an investor for more than a decade, across real estate,
          equities, and crypto, and he bought his first whole Bitcoin in 2013.
          He presents professionally — webinars, often around financial
          products — and is listed as a webinar analyst with StocksToTrade. He
          is also a licensed Nevada real estate agent.
        </p>
        <p>
          These are not chapters he has left behind: real estate, presenting,
          and markets remain active parts of his work. His public research
          focuses on market structure, probability, and decision-making under
          uncertainty. It is education and research, not investment advice.
        </p>
      </div>
    </section>
  );
}
