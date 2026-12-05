import type { Article } from "@/content/types";

const article: Article = {
  "slug": "did-anthropic-break-post-quantum-encryption-ml-kem-bitcoin-2026-11-30",
  "title": "Did Anthropic Break Post-Quantum Encryption? What It Means for Bitcoin and Crypto",
  "titleTag": "Did Anthropic Break Encryption? ML-KEM, RSA-2048 and Bitcoin",
  "schemaHeadline": "Did Anthropic Break Post-Quantum Encryption? What It Means for Bitcoin and Crypto",
  "dek": "Anthropic is reported to have found a quantum algorithm that breaks ML-KEM, the NIST post-quantum encryption standard. It is not an RSA break and not a Bitcoin break. Here is what was found, why bitcoin is down, why Anthropic stock is up, and what to watch.",
  "metaDescription": "Did Anthropic break encryption? Reports say it found a quantum attack on ML-KEM, not RSA-2048. What it means for Bitcoin, why BTC is down, and ANT stock.",
  "date": "2026-11-30",
  "section": "crypto",
  "also": [
    "markets"
  ],
  "kicker": "Crypto",
  "asOf": "Crypto prices as of about 11:12 AM PT Nov 30, 2026 (CoinGecko); ANT late morning PT (StockAnalysis)",
  "displayTime": "Nov 30, 2026 · 11:18 AM PT",
  "publishedAt": "2026-11-30T11:18:00-08:00",
  "updatedAt": "2026-12-05T10:20:00-08:00",
  "ogImage": "/og/did-anthropic-break-post-quantum-encryption-ml-kem-bitcoin-2026-11-30-og.png",
  "ogAlt": "CosAnalyst card: Did Anthropic break post-quantum encryption? A cracked paper-cut padlock over a lattice grid, with chips reading QUANTUM ALGORITHM REPORTED and NOT RSA, NOT BITCOIN.",
  "body": [
    {
      "type": "figure",
      "src": "/og/did-anthropic-break-post-quantum-encryption-ml-kem-bitcoin-2026-11-30.png",
      "alt": "CosAnalyst card: Did Anthropic break post-quantum encryption? A cracked paper-cut padlock over a lattice grid, with chips reading QUANTUM ALGORITHM REPORTED and NOT RSA, NOT BITCOIN.",
      "caption": "Anthropic is reported to be preparing research on a quantum attack on ML-KEM, the lattice-based post-quantum encryption standard. Reports from the Guardian, Reuters and WIRED, Nov. 30, 2026 · NOT ADVICE"
    },
    {
      "type": "p",
      "text": "**UPDATE Dec. 5, 2026, 1:20 PM ET: OpenAI and Anthropic published a joint statement on recent advances in cryptography. They said researchers at both companies, while testing unreleased models in recent months, separately found weaknesses in some of the cryptography that protects the internet. They said the weaknesses are in the underlying mathematics and have always existed, that the findings do not affect NIST's post-quantum standards, and that they are not an immediate threat to the public. Both companies said they reported the weaknesses to the US government, which referred to them in its Dec. 2 announcement, and that they are moving their own systems to post-quantum cryptography in the first half of 2027. They are not publishing their methods or exact discovery timelines. Axios reported the administration also issued a statement aimed at calming encryption fears. Binance said it is moving its cold wallets to fresh addresses as a post-quantum precaution and putting at least $10 million toward Bitcoin and Ethereum security work. A Coinbase spot check at 1:15 PM ET showed bitcoin at $44,282 and ether at $1,346, up about 7.8% and 7.5% from the 8:09 AM ET check. Still not public: which schemes the weaknesses touch and whether they bear on the elliptic-curve signatures Bitcoin uses.**"
    },
    {
      "type": "p",
      "text": "**UPDATE Dec. 3, 2026, 2:24 AM PT:** Bitcoin broke under $53,000 this morning, through last month's two-year low near $55,500, as more than $1.4 billion in leveraged bets were wiped out. Officials said the AI cryptography findings do not present an immediate and widespread threat. Timing is not proof. Our recap: [Why Is Bitcoin Crashing Today? BTC Breaks Below $53,000](/articles/why-is-bitcoin-crashing-today-btc-breaks-53000-two-year-low-2026-12-03/)."
    },
    {
      "type": "p",
      "text": "**UPDATE Dec. 2, 2026, 10:23 PM PT:** Bitcoin broke under $57,000 tonight as more than $309 million in longs were liquidated in an hour. In the same hour, Cloudflare CEO Matthew Prince and Elon Musk again urged a faster shift to post-quantum encryption. No credible source has tied the drop to those warnings. Our recap: [Why Is Bitcoin Crashing Tonight? BTC Breaks $57K](/articles/why-is-bitcoin-crashing-tonight-btc-breaks-57k-longs-liquidated-2026-12-02/)."
    },
    {
      "type": "p",
      "text": "**UPDATE Nov. 30, 2026, 3:12 PM PT: Anthropic has now published its findings, and its own wording is calm.** In a post at 3:01 PM PT, Anthropic said it \"released a set of theoretical papers on lattice cryptography\" and that \"the results do not have practical, real-world consequences for today's security systems.\" The main result is an algorithm that, in theory, solves some of the math behind two post-quantum standards, ML-KEM and ML-DSA, on quantum computers faster than previously known methods, but only for key sizes much larger than are used in reality. For real-world key sizes, Anthropic says the method is \"still dramatically slower than the methods that already exist,\" and it still calls ML-KEM and ML-DSA \"two of the strongest public key algorithms available.\" The catch: the results \"lower our long-term confidence in structured lattices, on which both schemes rely,\" which Anthropic calls \"a limited signal that weaknesses in structured lattices could be found in the future.\" Three other papers, it says, raise its confidence in unstructured lattices. The results were found using unreleased Claude models, and Anthropic recommends continuing the transition to post-quantum cryptography with hybrid setups and systems that can be switched quickly ([Anthropic on X](https://x.com/AnthropicAI/status/2127538548119339339); [papers on GitHub](https://github.com/anthropics/formal-math/tree/main/lattices)). The Cryptography Incident Review Group, outside cryptographers Anthropic briefed on Nov. 16, says the attack \"falls far short of compromising the current NIST standards\" and also recommends continuing the transition ([CIRG](https://cirg.org/statements/1/)). **What it means for Bitcoin:** nothing changes today. Bitcoin signs transactions with ECDSA and Schnorr signatures on the secp256k1 elliptic curve, not lattices, so this research does not target it. Bitcoin's long-run quantum question is still about elliptic curves, and work like this may shape which post-quantum signatures developers trust if Bitcoin ever upgrades. Separately, The Information reported that OpenAI told researchers to avoid cryptography-breaking math, per wire headlines; we have not independently confirmed that report."
    },
    {
      "type": "p",
      "text": "**UPDATE Nov. 30, 2026, 2:16 PM PT: Anthropic still had not posted the paper or any statement on its newsroom as of about 2:20 PM PT, but the picture is clearer, and calmer. NPR, citing three independent researchers who reviewed an unpublished Anthropic paper, reports the attack is real in theory but \"completely impractical\": it would need a quantum computer with at least 2 to the 1,000th power qubits, a machine that would require more atoms than exist in the observable universe. Those researchers say it affects only lattice-based encryption, not RSA, and that a relatively simple change to lattice-based methods could protect against it; one told NPR, \"This is not a concern right now\" ([NPR](https://www.npr.org/2026/11/30/nx-s1-6058206/anthropic-ai-lattice-advanced-encryption)). NBC News, also citing three people familiar with the matter, calls it a theoretical attack on encryption designed to resist quantum computers and says Anthropic briefed a group of experts on it earlier this month ([NBC News](https://www.nbcnews.com/tech/security/anthropic-discovers-theoretical-attack-post-quantum-encryption-sources-rcna612068)). The Guardian's explainer says the breakthrough does not appear to pose an immediate risk to encryption and data security on the internet, though ML-KEM users such as Amazon, Signal and VPN providers may need to shift strategy over time ([The Guardian](https://www.theguardian.com/technology/2026/nov/30/anthropic-encryption-algorithm-data-security-post-quantum-cryptography-claude-explainer)). Quantum computing researcher Scott Aaronson writes that Anthropic appears set to release a paper titled \"Quasi-Polynomial Quantum Algorithms for Integral Lattices and Module Lattices of Small Rank Over Power-of-Two Cyclotomic Rings,\" a title decoded from a hash posted by a briefed cryptographer and not confirmed by Anthropic ([Shtetl-Optimized](https://scottaaronson.blog/?p=10405)). Some posts online cite 2,000 or 21,000 qubits; NPR's figure is 2 to the 1,000th power. Bitcoin was about $59,005 at 2:08 PM PT, down about 0.8% in 24 hours and back above this morning's $58,250 (CoinGecko).**"
    },
    {
      "type": "stats",
      "items": [
        {
          "label": "Bitcoin",
          "value": "$58,250",
          "note": "Down about 3.9% in 24 hours (CoinGecko, about 11:12 AM PT Nov 30)"
        },
        {
          "label": "Ether",
          "value": "$1,628",
          "note": "Down about 2.6% in 24 hours (CoinGecko, same time)"
        },
        {
          "label": "Anthropic (ANT)",
          "value": "~$101 to $102",
          "note": "Up about 10% to 11% vs. $91.88 prior close (late morning PT)"
        },
        {
          "label": "Paper published?",
          "value": "Not yet",
          "note": "No Anthropic paper or post as of about 2:20 PM PT"
        }
      ]
    },
    {
      "type": "lede",
      "text": "**Short answer:** Not the encryption you use today, and not Bitcoin. The Guardian reported on Monday, Nov. 30, that Anthropic will announce it has found a way to break ML-KEM, the lattice-based encryption standard that the US National Institute of Standards and Technology picked to protect data from future quantum computers ([The Guardian](https://www.theguardian.com/technology/2026/nov/30/anthropic-to-announce-it-has-cracked-encryption-designed-to-protect-against-quantum-computers)). The catch: what Anthropic reportedly found is a quantum algorithm, so it needs a large quantum computer that, as far as anyone knows, does not exist yet. It does not touch RSA, and cryptographers say it does not threaten Bitcoin or Ethereum as they run today ([WIRED](https://www.wired.com/story/anthropic-lattice-post-quantum-encryption-research/), [Decrypt](https://decrypt.co/384254/anthropic-crypto-breakthrough-real-bitcoin-safe-cryptography)). Anthropic had not published the research or commented as of about 11:15 AM PT, so the details below are reported, not confirmed."
    },
    {
      "type": "h2",
      "text": "What did Anthropic reportedly find?"
    },
    {
      "type": "p",
      "text": "Reuters reported earlier Monday, citing three people familiar with the matter, that Anthropic plans an announcement about the security of post-quantum encryption, possibly as soon as Monday. Reuters said it could not determine the exact nature of the issue ([Reuters via The Next Web](https://thenextweb.com/news/anthropic-post-quantum-encryption-announcement)). The Guardian then reported that the new Anthropic algorithm affects ML-KEM, and that it is unlikely to cause chaos in the near term because it requires a quantum computer to run. The Guardian also said the algorithm may still be difficult to deploy even in a post-quantum future ([The Guardian](https://www.theguardian.com/technology/2026/nov/30/anthropic-to-announce-it-has-cracked-encryption-designed-to-protect-against-quantum-computers))."
    },
    {
      "type": "p",
      "text": "Applied cryptographer Nadim Kobeissi said on X that he has a copy of the result Anthropic plans to publish this week, that it is \"very significant,\" that it does not involve RSA, and that it \"seems to have been entirely discovered by prompting Claude\" ([Decrypt](https://decrypt.co/384254/anthropic-crypto-breakthrough-real-bitcoin-safe-cryptography)). A paper title that matches hashes posted by Kobeissi and by Cardano founder Charles Hoskinson is circulating: \"Quasi-polynomial quantum algorithms for integral lattices and module lattices of small rank over power-of-two cyclotomic rings\" ([Adaptive Systems Institute](https://blog.adaptivesystems.institute/p/ai-cryptanalysis-rumors)). That is the same family of math ML-KEM is built on. The title has not been confirmed by Anthropic."
    },
    {
      "type": "h2",
      "text": "What is ML-KEM, in plain English?"
    },
    {
      "type": "p",
      "text": "ML-KEM (Module-Lattice-Based Key-Encapsulation Mechanism) is how two computers agree on a secret key over the open internet in a way that is meant to survive a future quantum computer. NIST finalized it as FIPS 203 in August 2024 ([NIST](https://csrc.nist.gov/pubs/fips/203/final)). Its security rests on hard geometry problems in lattices, which are huge multi-dimensional grids of points. Big tech has already started rolling it out, usually in a \"hybrid\" mode alongside today's elliptic-curve key exchange. The Guardian lists Signal, Amazon and the NSA among users of the standard ([The Guardian](https://www.theguardian.com/technology/2026/nov/30/anthropic-to-announce-it-has-cracked-encryption-designed-to-protect-against-quantum-computers))."
    },
    {
      "type": "p",
      "text": "The reported result is a quantum attack, not a classical one. Today's attackers have regular computers, and against them both halves of a hybrid connection still hold. The concern is the future: if this method works at real ML-KEM sizes, a large enough quantum computer could open traffic recorded today, the \"harvest now, decrypt later\" threat ([Adaptive Systems Institute](https://blog.adaptivesystems.institute/p/ai-cryptanalysis-rumors), [WIRED](https://www.wired.com/story/anthropic-lattice-post-quantum-encryption-research/))."
    },
    {
      "type": "h2",
      "text": "Is RSA-2048 cracked?"
    },
    {
      "type": "p",
      "text": "No public evidence says so. Over the weekend, Elon Musk said on X he had \"heard this from a few people\" in reply to a claim that an AI lab might have cracked RSA-2048. On Monday, Germany's Federal Office for Information Security (BSI) said its cryptography experts were reviewing the claims \"intensively\" and would not give a further assessment until that review was done. No AI lab has publicly claimed an RSA break ([Reuters via CNA](https://www.channelnewsasia.com/business/german-cybersecurity-agency-examines-claim-rsa-2048-encryption-was-cracked-6593351)). Kobeissi says the Anthropic result does not involve RSA, and computer scientist Scott Aaronson told the Guardian that RSA is, so far, untouched ([Decrypt](https://decrypt.co/384254/anthropic-crypto-breakthrough-real-bitcoin-safe-cryptography), [The Guardian](https://www.theguardian.com/technology/2026/nov/30/anthropic-to-announce-it-has-cracked-encryption-designed-to-protect-against-quantum-computers))."
    },
    {
      "type": "h2",
      "text": "Is Bitcoin safe from this?"
    },
    {
      "type": "p",
      "text": "As deployed today, yes, according to the cryptographers quoted so far. Bitcoin signs transactions with ECDSA and Schnorr signatures on the secp256k1 elliptic curve. It does not use RSA, and it does not use lattices. Kobeissi said he does not believe the result affects \"major cryptocurrencies like Bitcoin or Ethereum as they are deployed today,\" and Blockstream CEO Adam Back said \"the cryptography sky is not falling\" ([Decrypt](https://decrypt.co/384254/anthropic-crypto-breakthrough-real-bitcoin-safe-cryptography)). Coinbase said on Nov. 28 that client assets are safe and that it does not see an AI breakthrough posing an immediate, practical threat to the cryptography modern systems rely on ([Coinbase](https://www.coinbase.com/blog/ai-and-cryptography-what-we-know-and-how-we-protect-client-assets))."
    },
    {
      "type": "p",
      "text": "The real crypto angle is the long game. A big enough quantum computer would threaten elliptic-curve signatures too, which is why several blockchains are debating how to swap them out. Lattice-based signatures are among the leading replacement candidates. If lattices look weaker than expected, those plans get harder, and hash-based options, which Ethereum Foundation researcher Justin Drake has argued for, may get more attention ([Decrypt](https://decrypt.co/384254/anthropic-crypto-breakthrough-real-bitcoin-safe-cryptography))."
    },
    {
      "type": "h2",
      "text": "Why is Bitcoin down today?"
    },
    {
      "type": "p",
      "text": "Bitcoin was near $58,250 at about 11:12 AM PT, down about 3.9% in 24 hours, and ether was near $1,628, down about 2.6% ([CoinGecko](https://www.coingecko.com/en/coins/bitcoin), [CoinGecko](https://www.coingecko.com/en/coins/ethereum)). The encryption headlines landed on a market that was already weak; bitcoin broke below $60,000 on Nov. 20 ([our Nov. 20 explainer](/articles/why-is-bitcoin-crashing-today-btc-below-60000-2026-11-20/)). We cannot prove how much of today's drop is fear about cryptography versus ordinary selling. The cryptographers quoted here say the reported result does not put coins at risk today."
    },
    {
      "type": "h2",
      "text": "Why is Anthropic stock up?"
    },
    {
      "type": "p",
      "text": "Anthropic shares were around $101 to $102 late Monday morning PT, up about 10% to 11% from Friday's $91.88 close, with an intraday high of $103.75 ([StockAnalysis](https://stockanalysis.com/stocks/ant/)). Forbes noted the stock moved back above its first-day closing price of $97.17 for the first time, and is up more than 20% since trading resumed after Thanksgiving ([Forbes via Yahoo Finance](https://finance.yahoo.com/markets/stocks/articles/anthropic-stock-soars-again-now-180121373.html)). The rally came alongside a broad chip and AI bounce, and after CEO Dario Amodei said Anthropic is delaying pretraining of its next model by at least six weeks, from November to January, to raise its alignment and security bar. Amodei wrote that the delay was not due to any safety incident ([The Guardian](https://www.theguardian.com/technology/2026/nov/30/anthropic-to-announce-it-has-cracked-encryption-designed-to-protect-against-quantum-computers)). Background: [our Anthropic IPO explainer](/articles/anthropic-ipo-date-ticker-valuation-how-to-buy-2026-10-27/)."
    },
    {
      "type": "h2",
      "text": "What it means for banks, apps and the PQC migration"
    },
    {
      "type": "list",
      "items": [
        "**No emergency today.** \"For a lay person, there's nothing they need to immediately worry about,\" King's College London cryptographer Martin Albrecht told WIRED ([WIRED](https://www.wired.com/story/anthropic-lattice-post-quantum-encryption-research/)).",
        "**Cost and time for the migration.** If confirmed, cloud providers, VPNs and messaging apps that adopted ML-KEM would need to plan for a different or additional scheme ([The Guardian](https://www.theguardian.com/technology/2026/nov/30/anthropic-to-announce-it-has-cracked-encryption-designed-to-protect-against-quantum-computers)).",
        "**Hybrids help, but not forever.** Most deployments pair ML-KEM with an elliptic-curve exchange. A quantum computer big enough to run this algorithm could likely break both halves ([Adaptive Systems Institute](https://blog.adaptivesystems.institute/p/ai-cryptanalysis-rumors)).",
        "**Backups exist.** Non-lattice post-quantum options such as HQC and SPHINCS+ are already on the table, and \"crypto agility\" was always the plan ([WIRED](https://www.wired.com/story/anthropic-lattice-post-quantum-encryption-research/))."
      ]
    },
    {
      "type": "h2",
      "text": "What to watch next"
    },
    {
      "type": "list",
      "items": [
        "**Anthropic's paper.** The key questions are which problem it solves, whether it reaches real ML-KEM sizes (ML-KEM-768 is the common one), and how many qubits it would need.",
        "**Cryptography Incident Review Group.** A group of 21 cryptographers, independent of Anthropic, has promised a statement that had not appeared as of Monday ([Decrypt](https://decrypt.co/384254/anthropic-crypto-breakthrough-real-bitcoin-safe-cryptography)).",
        "**NIST and the BSI.** Any guidance change on ML-KEM, and the BSI's verdict on the RSA-2048 rumor ([Reuters via CNA](https://www.channelnewsasia.com/business/german-cybersecurity-agency-examines-claim-rsa-2048-encryption-was-cracked-6593351)).",
        "**Bitcoin near $58,000.** Whether the selling fades once the paper shows the scope is post-quantum only."
      ]
    },
    {
      "type": "h2",
      "text": "FAQ"
    },
    {
      "type": "h3",
      "text": "Did Anthropic break encryption?"
    },
    {
      "type": "p",
      "text": "Not in any practical sense. On Nov. 30, 2026 Anthropic published theoretical papers describing a quantum algorithm that, in theory, attacks the structured-lattice math behind ML-KEM and ML-DSA, but only at key sizes much larger than are used in reality. Anthropic says the results \"do not have practical, real-world consequences for today's security systems\" ([Anthropic on X](https://x.com/AnthropicAI/status/2127538548119339339))."
    },
    {
      "type": "h3",
      "text": "Is ML-KEM broken?"
    },
    {
      "type": "p",
      "text": "No. Anthropic says that for real-world key sizes its method is still dramatically slower than existing attacks, and it still calls ML-KEM and ML-DSA two of the strongest public key algorithms available. The results do lower its long-term confidence in the structured lattices both schemes rely on, and outside reviewers at CIRG recommend continuing the post-quantum transition ([CIRG](https://cirg.org/statements/1/))."
    },
    {
      "type": "h3",
      "text": "Is RSA-2048 cracked?"
    },
    {
      "type": "p",
      "text": "There is no public evidence that RSA-2048 has been broken. Germany's BSI is reviewing the rumor, and cryptographers who have seen Anthropic's result say it does not involve RSA (Reuters, Decrypt)."
    },
    {
      "type": "h3",
      "text": "Is Bitcoin safe from quantum computers?"
    },
    {
      "type": "p",
      "text": "Today, yes. Bitcoin uses ECDSA and Schnorr signatures on secp256k1, not RSA or lattices, and the reported result does not target them. A large future quantum computer would threaten elliptic-curve signatures, which is why Bitcoin developers discuss post-quantum upgrades."
    },
    {
      "type": "h3",
      "text": "Why is Bitcoin down today?"
    },
    {
      "type": "p",
      "text": "Bitcoin was about $58,250 at 11:12 AM PT Nov. 30, down about 3.9% in 24 hours (CoinGecko), as encryption rumors hit an already weak market. How much of the drop is tied to the rumors cannot be measured."
    },
    {
      "type": "h3",
      "text": "Why is Anthropic stock up today?"
    },
    {
      "type": "p",
      "text": "ANT rose about 10% to 11% to around $101 to $102 on Nov. 30, back above its $97.17 first-day close, as AI and chip stocks bounced and after Anthropic said it would delay its next model's pretraining by at least six weeks for safety."
    },
    {
      "type": "h3",
      "text": "Should I do anything right now?"
    },
    {
      "type": "p",
      "text": "Cryptographers quoted by WIRED say regular users do not need to act now. Keep apps and devices updated so they pick up whatever encryption changes vendors make."
    },
    {
      "type": "callout",
      "text": "Not financial advice. Crypto prices from CoinGecko at about 11:12 AM PT Nov. 30, 2026; Anthropic share prices from StockAnalysis late morning PT. Details of Anthropic's research are as reported by the Guardian, Reuters and WIRED and by cryptographers who say they have seen it; Anthropic published its papers and a statement at about 3:01 PM PT; see the update at the top. Nothing here predicts where bitcoin or ANT trades next."
    },
    {
      "type": "p",
      "text": "Follow [@CosAnalyst on X](https://x.com/CosAnalyst), like the [CosAnalyst Facebook Page](https://www.facebook.com/profile.php?id=61595911140925) for plain-English market notes, and join our Telegram at [@CosAnalystSignals](https://t.me/CosAnalystSignals)."
    },
    {
      "type": "p",
      "text": "**Your call:** Is the AI encryption scare a real reason to sell bitcoin, or the most overhyped sell-off of the year? Pick a side in the comments."
    }
  ]
};

export default article;
