import type { Metadata } from "next";
import ScotsmanIceContent from "./content";

const PAGE_URL = "https://ilktechnology.com/scotsman-ice";

/* ─────────────────────────────────────────────
   SEO METADATA
───────────────────────────────────────────── */
export const metadata: Metadata = {
  title:
    "Scotsman Ice Machines UK | Distributor — Gourmet, Dice, Nugget & Flake Ice Makers",
  description:
    "ILK Technology supplies Scotsman Ice Systems across the UK: gourmet Super Cube, new square gourmet, dice, cubelet, nugget, flake and scale ice machines from 25 kg to 2,500 kg a day. R290 EcoX refrigerant and XSafe 24/7 sanitation.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: PAGE_URL,
    siteName: "ILK Technology",
    title: "Scotsman Ice Machines UK | ILK Technology",
    description:
      "Find your ice type: gourmet, dice, cubelet, nugget, flake and scale ice makers from Scotsman, supplied across the UK by ILK Technology.",
    images: [
      {
        url: "https://ilktechnology.com/og-default.png",
        width: 1200,
        height: 630,
        alt: "Scotsman Ice Systems from ILK Technology",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Scotsman Ice Machines UK | ILK Technology",
    description:
      "Gourmet, dice, cubelet, nugget, flake and scale ice machines from Scotsman. 25 to 2,500 kg of ice a day.",
    images: ["https://ilktechnology.com/og-default.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  keywords: [
    "Scotsman ice machine UK",
    "Scotsman ice maker distributor UK",
    "Scotsman Ice Systems",
    "buy Scotsman ice machine",
    "commercial ice machine UK",
    "commercial ice maker UK",
    "gourmet ice machine",
    "Super Cube ice",
    "square gourmet ice cube machine",
    "dice ice machine",
    "nugget ice machine UK",
    "cubelet ice dispenser",
    "flake ice machine UK",
    "superflake ice machine",
    "scale ice machine",
    "ice machine for bars",
    "ice machine for restaurants",
    "ice machine for hotels",
    "ice machine for fishmongers",
    "Scotsman EC 47",
    "Scotsman EC 57",
    "Scotsman EC 87",
    "Scotsman EC 107",
    "Scotsman EC 127",
    "Scotsman AC 177",
    "Scotsman NU 157",
    "Scotsman AFC 137",
    "Scotsman AF 107",
    "Scotsman EF 107",
    "Scotsman EF 127",
    "Scotsman EF 157",
    "Scotsman EXS square gourmet",
    "R290 ice machine",
    "XSafe ice machine sanitation",
    "ILK Technology Scotsman",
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
  name: "Scotsman Ice Machines UK | ILK Technology",
  description:
    "Scotsman Ice Systems supplied across the UK by ILK Technology: gourmet, dice, cubelet, nugget, flake and scale ice machines.",
  isPartOf: { "@id": "https://ilktechnology.com/#website" },
  about: { "@id": "https://ilktechnology.com/#organization" },
  breadcrumb: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://ilktechnology.com" },
      { "@type": "ListItem", position: 2, name: "Distributors", item: PAGE_URL },
      { "@type": "ListItem", position: 3, name: "Scotsman Ice Systems", item: PAGE_URL },
    ],
  },
  inLanguage: "en-GB",
};

const brandSchema = {
  "@context": "https://schema.org",
  "@type": "Brand",
  name: "Scotsman Ice Systems",
  url: "https://www.scotsman-ice.co.uk",
  logo: "https://ilktechnology.com/scotsman/scotsman-logo.jpg",
  slogan: "Your perfect ice partner",
};

/* "Thing" rather than "Product": this is a distributor listing without
   prices or reviews, the same approach as the True Refrigeration page. */
const MODELS: [string, string][] = [
  ["Scotsman EC 47", "Self-contained gourmet ice maker, 25 kg/24h, 9 kg bin."],
  ["Scotsman EC 57", "Self-contained gourmet ice maker, 33 kg/24h, 12 kg bin."],
  ["Scotsman EC 87", "Self-contained gourmet ice maker, 44 kg/24h, 19 kg bin."],
  ["Scotsman EC 107", "Self-contained gourmet ice maker, 53 kg/24h, 23 kg bin."],
  ["Scotsman EC 127", "Self-contained gourmet ice maker, 70 kg/24h, 39 kg bin."],
  ["Scotsman AC 177", "Self-contained gourmet ice maker, 83 kg/24h, 48 kg bin."],
  ["Scotsman NU 157", "Self-contained dice ice maker, 89 kg/24h, 20 kg bin."],
  ["Scotsman AFC 137", "Self-contained cubelet ice maker, 157 kg/24h, 40 kg bin."],
  ["Scotsman AF 107", "Self-contained flake ice maker, 130 kg/24h."],
  ["Scotsman EF 107", "Self-contained flake ice maker with drain pump, 130 kg/24h."],
  ["Scotsman EF 127", "Self-contained flake ice maker with drain pump, 122 kg/24h, 40 kg bin."],
  ["Scotsman EF 157", "Self-contained flake ice maker with drain pump, 190 kg/24h."],
];

const productListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Scotsman Ice Machines — ILK Technology",
  numberOfItems: MODELS.length,
  itemListElement: MODELS.map(([name, description], i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: { "@type": "Thing", name, description, url: PAGE_URL },
  })),
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Which type of ice is best for a bar?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "For spirits and premium drinks, the gourmet Super Cube: it is hard, crystal clear and melts slowly, so drinks are diluted less. For high-volume and blended drinks, dice ice freezes quickly and is gentler on blender blades.",
      },
    },
    {
      "@type": "Question",
      name: "How much ice storage do I need?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "For Super Cube or dice ice, plan storage of about half the machine's daily production. A machine making 40 kg of ice a day should have around 20 kg of storage.",
      },
    },
    {
      "@type": "Question",
      name: "Does an ice machine need plumbing?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "All but the smallest ice machines need a water supply and a waste connection, plus a water filter to protect against limescale. Filters last around six months. If the machine sits lower than the drain you also need a drain pump. Scotsman models marked PWD have one built in.",
      },
    },
    {
      "@type": "Question",
      name: "What are XSafe and EcoX?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "XSafe is Scotsman's 24/7 natural sanitation system, which keeps ice hygienic between services. EcoX models use R290, a natural refrigerant with a very low global warming potential.",
      },
    },
  ],
};

/* ─────────────────────────────────────────────
   PAGE
───────────────────────────────────────────── */
export default function ScotsmanIcePage() {
  const schemas = [pageSchema, brandSchema, productListSchema, faqSchema];
  return (
    <>
      {schemas.map((s, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }}
        />
      ))}
      <ScotsmanIceContent />
    </>
  );
}
