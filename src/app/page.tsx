import About from "@/components/About";
import Destinations from "@/components/Destinations";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Restaurant from "@/components/Restaurant";
import Rooms from "@/components/Rooms";
import Settings from "@/components/Settings";
import RevealObserver from "@/components/RevealObserver";
import Wellness from "@/components/Wellness";

import type { Metadata } from "next";
import { FAQS } from "@/data/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/* FAQ structured data, so search engines can show the questions and answers in results. */
const FAQ_JSONLD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
};

export default function HomePage() {
  return (
    <>
      <main>
        <Hero />
        <About />
        <Rooms />
        <Restaurant />
        <Settings />
        <Destinations />
        <Wellness />
        <Faq />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSONLD).replace(/</g, "\\u003c") }} />
      <Footer />
      <RevealObserver />
    </>
  );
}
