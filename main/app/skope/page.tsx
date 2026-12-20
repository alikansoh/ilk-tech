import type { Metadata } from "next";
import SkopeContent from "./content";
import { FAQS, KIND_LABEL, MODELS } from "./data";

const PAGE_URL = "https://ilktechnology.com/skope";

/* ─────────────────────────────────────────────
   SEO METADATA
───────────────────────────────────────────── */
export const metadata: Metadata = {
  title: "SKOPE Commercial Fridges & Freezers UK | ReFlex Upright, Undercounter & Pizza Prep",
  description:
    "ILK Technology supplies SKOPE ReFlex commercial refrigeration across the UK: upright fridges and freezers, GN 1/1 undercounters and pizza preparation counters. 304 stainless steel, R290 natural refrigerant and the SKOPE-connect app.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: PAGE_URL,
    siteName: "ILK Technology",
    title: "SKOPE Commercial Refrigeration UK | ILK Technology",
    description:
      "SKOPE ReFlex upright, undercounter and pizza prep refrigeration for professional kitchens, supplied across the UK by ILK Technology.",
    images: [
      {
        url: "https://ilktechnology.com/og-default.png",
        width: 1200,
        height: 630,
        alt: "SKOPE commercial refrigeration from ILK Technology",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SKOPE Commercial Refrigeration UK | ILK Technology",
    description:
      "SKOPE ReFlex upright fridges and freezers, undercounters and pizza prep counters. Spec sheets and enquiries.",
    images: ["https://ilktechnology.com/og-default.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  keywords: [
    "SKOPE fridge UK",
    "SKOPE refrigeration UK",
    "SKOPE ReFlex",
    "SKOPE distributor UK",
    "SKOPE-connect",
    "commercial upright fridge",
    "commercial upright freezer",
    "undercounter fridge GN 1/1",
    "undercounter freezer commercial",
    "pizza preparation fridge",
    "pizza prep counter",
    "R290 commercial fridge",
    "stainless steel commercial fridge",
    ...MODELS.map((m) => `SKOPE ${m.code}`),
    "ILK Technology SKOPE",
  ],
};

/* ─────────────────────────────────────────────
   JSON-LD
───────────────────────────────────────────── */
const pageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${PAGE_URL}/#webpage`,
  url: PAGE_URL,
  name: "SKOPE Commercial Refrigeration UK | ILK Technology",
  description:
    "SKOPE ReFlex commercial fridges, freezers and pizza preparation counters supplied across the UK by ILK Technology.",
  isPartOf: { "@id": "https://ilktechnology.com/#website" },
  about: { "@id": "https://ilktechnology.com/#organization" },
  breadcrumb: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://ilktechnology.com" },
      { "@type": "ListItem", position: 2, name: "Distributors", item: PAGE_URL },
      { "@type": "ListItem", position: 3, name: "SKOPE", item: PAGE_URL },
    ],
  },
  inLanguage: "en-GB",
};

const brandSchema = {
  "@context": "https://schema.org",
  "@type": "Brand",
  name: "SKOPE",
  url: "https://www.skope.com",
  logo: "https://ilktechnology.com/skope/skope-logo.png",
};

/* "Thing" rather than "Product": a distributor listing without prices
   or reviews, the same approach as the other brand pages. */
const productListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "SKOPE ReFlex refrigeration — ILK Technology",
  numberOfItems: MODELS.length,
  itemListElement: MODELS.map((m, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Thing",
      name: `SKOPE ${m.code} ${m.name}`,
      description: `${KIND_LABEL[m.kind]}, ${m.range}, ${m.w} × ${m.d} × ${m.h} mm, ${m.net ?? m.gross} L${m.net ? " net" : " gross"}.`,
      image: `https://ilktechnology.com/skope/${m.id}.jpg`,
      url: PAGE_URL,
    },
  })),
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

/* ─────────────────────────────────────────────
   PAGE
───────────────────────────────────────────── */
export default function SkopePage() {
  const schemas = [pageSchema, brandSchema, productListSchema, faqSchema];
  return (
    <>
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}
      <SkopeContent />
    </>
  );
}
