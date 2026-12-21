import type { Metadata } from "next";
import SoftServeContent from "./content";
import { FAQS, MACHINES } from "./data";

const PAGE_URL = "https://ilktechnology.com/soft-serve";

/* ─────────────────────────────────────────────
   SEO METADATA
───────────────────────────────────────────── */
export const metadata: Metadata = {
  title: "Soft Serve Ice Cream Machines UK | Taylor C152, C708 & Icetro ISI-301THP",
  description:
    "Taylor and Icetro soft serve ice cream machines from ILK Technology: the gravity-fed Taylor C152, the heat treatment Taylor C708 and the Icetro ISI-301THP. Specs, spec sheets and free consultations.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: PAGE_URL,
    siteName: "ILK Technology",
    title: "Taylor & Icetro Soft Serve Machines | ILK Technology",
    description:
      "Gravity and heat treatment soft serve machines from Taylor and Icetro, supplied across the UK by ILK Technology.",
    images: [
      {
        url: "https://ilktechnology.com/og-default.png",
        width: 1200,
        height: 630,
        alt: "Taylor and Icetro soft serve machines from ILK Technology",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Taylor & Icetro Soft Serve Machines | ILK Technology",
    description: "Taylor C152, Taylor C708 and Icetro ISI-301THP soft serve machines. Spec sheets and enquiries.",
    images: ["https://ilktechnology.com/og-default.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  keywords: [
    "soft serve machine UK",
    "soft serve ice cream machine",
    "commercial soft serve machine",
    "heat treatment soft serve machine",
    "Taylor soft serve",
    "Taylor C152",
    "Taylor C708",
    "Icetro soft serve",
    "Icetro ISI-301THP",
    "whippy ice cream machine",
    "ILK Technology soft serve",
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
  name: "Soft Serve Ice Cream Machines UK | ILK Technology",
  description: "Taylor and Icetro soft serve ice cream machines supplied across the UK by ILK Technology.",
  isPartOf: { "@id": "https://ilktechnology.com/#website" },
  about: { "@id": "https://ilktechnology.com/#organization" },
  breadcrumb: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://ilktechnology.com" },
      { "@type": "ListItem", position: 2, name: "Distributors", item: PAGE_URL },
      { "@type": "ListItem", position: 3, name: "Soft Serve Machines", item: PAGE_URL },
    ],
  },
  inLanguage: "en-GB",
};

const brandSchemas = [
  { "@context": "https://schema.org", "@type": "Brand", name: "Taylor", logo: "https://ilktechnology.com/soft-serve/logos/taylor.webp" },
  { "@context": "https://schema.org", "@type": "Brand", name: "Icetro", logo: "https://ilktechnology.com/soft-serve/logos/icetro.webp" },
];

/* "Thing" rather than "Product": a distributor listing without prices
   or reviews, the same approach as the other brand pages. */
const productListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Soft serve ice cream machines — ILK Technology",
  numberOfItems: MACHINES.length,
  itemListElement: MACHINES.map((m, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Thing",
      name: m.name,
      description: `${m.type}. About ${m.output.value} ${m.output.unit === "L" ? "litres" : "kg"} an hour, ${m.w} × ${m.d} × ${m.h} mm.`,
      image: `https://ilktechnology.com/soft-serve/${m.id}.jpg`,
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
export default function SoftServePage() {
  const schemas = [pageSchema, ...brandSchemas, productListSchema, faqSchema];
  return (
    <>
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}
      <SoftServeContent />
    </>
  );
}
