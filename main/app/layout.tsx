import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { GoogleTagManager } from "@next/third-parties/google";
import Chat from "@/components/chat";
import Script from "next/script";

/* ─────────────────────────────────────────────
   FONTS
───────────────────────────────────────────── */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

/* ─────────────────────────────────────────────
   SITE-WIDE CONSTANTS
───────────────────────────────────────────── */
const SITE_URL  = "https://ilktechnology.com";
const SITE_NAME = "ILK Technology";
const OG_IMAGE  = `${SITE_URL}/og-default.png`;

/* ─────────────────────────────────────────────
   VIEWPORT
───────────────────────────────────────────── */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#001845",
};

/* ─────────────────────────────────────────────
   ROOT METADATA
───────────────────────────────────────────── */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Commercial Refrigeration, Fridges & Ice Machines UK | ILK Technology",
    template: "%s | ILK Technology",
  },
  description:
    "UK commercial refrigeration supplier: display fridges, multidecks, freezers, bar fridges, ice machines and soft serve machines from Arneg, True, Scotsman, SKOPE and Taylor. UK-wide delivery.",
  keywords: [
    "commercial refrigeration",
    "commercial refrigeration supplier UK",
    "commercial refrigeration London",
    "refrigeration supplier near me",
    "commercial fridge freezer",
    "catering equipment refrigeration",
    "ice machine UK",
    "commercial ice machine",
    "ice maker for bars",
    "Scotsman ice machine",
    "Scotsman ice machines UK",
    "flake ice machine",
    "nugget ice machine",
    "soft serve machine UK",
    "soft serve ice cream machine",
    "Taylor soft serve",
    "Taylor C708",
    "Taylor C152",
    "Icetro soft serve",
    "SKOPE fridge",
    "SKOPE ReFlex",
    "SKOPE commercial refrigeration",
    "pizza prep counter",
    "undercounter freezer commercial",
    "upright freezer commercial",
    "J&E Hall condensing units",
    "condensing units UK",
    "cold room supplier UK",
    "Osaka 2",
    "Osaka 3",
    "Osaka 3 SC",
    "Osaka 3P",
    "Panama 2",
    "Panama 3",
    "Panama 3 SC",
    "Panama 3P",
    "Arneg Osaka 2",
    "Arneg Osaka 3",
    "Arneg Osaka 3 SC",
    "Arneg Osaka 3P",
    "Arneg Panama 2",
    "Arneg Panama 3",
    "Arneg Panama 3 SC",
    "Arneg Panama 3P",
    "commercial fridge UK",
    "commercial fridges",
    "commercial fridge supplier UK",
    "commercial freezer UK",
    "display fridge UK",
    "multideck fridge",
    "supermarket fridge",
    "shop display fridge",
    "glass door display fridge",
    "bar fridge UK",
    "back bar bottle cooler",
    "undercounter fridge commercial",
    "upright commercial fridge",
    "catering fridge UK",
    "restaurant fridge",
    "convenience store fridge",
    "drinks fridge commercial",
    "commercial fridge London",
    "commercial fridge installation",
    "buy commercial fridge",
    "commercial freezers",
    "commercial refrigeration supplier",
    "commercial chiller cabinet",
    "deli counter fridge",
    "pizza prep fridge",
    "commercial fridge Birmingham",
    "commercial fridge Manchester",
    "commercial refrigeration UK",
    "Arneg distribution partner UK",
    "Arneg dealer UK",
    "True Refrigeration UK distribution partner",
    "True Refrigeration authorised dealer UK",
    "True Refrigeration UK",
    "True bar refrigerator UK",
    "commercial refrigeration cabinets",
    "remote multideck cabinets",
    "Osaka 2 refrigeration",
    "Osaka 3 refrigeration",
    "Panama 3 display cabinet",
    "cold rooms UK",
    "plug-in refrigeration",
    "bar refrigeration UK",
    "supermarket refrigeration",
    "retail refrigeration supplier",
    "Oscartielle UK",
    "Intrac UK",
    "Incold UK",
    "ILK Technology",
    "refrigeration Wembley",
    "commercial checkouts shelving",
  ],

  authors: [{ name: "ILK Technology", url: SITE_URL }],
  creator: "ILK Technology",
  publisher: "ILK Technology",

  openGraph: {
    type: "website",
    locale: "en_GB",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "ILK Technology | Commercial Refrigeration Supplier UK",
    description:
      "Distribution partner for Arneg, True Refrigeration, Scotsman Ice, SKOPE and Taylor, plus Oscartielle, Intrac, Incold and J&E Hall. Commercial fridges, freezers, multidecks, cold rooms, ice machines and soft serve machines across the UK. 20+ years experience.",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "ILK Technology — Commercial Refrigeration Supplier UK",
        type: "image/png",
      },
    ],
  },

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  applicationName: SITE_NAME,
  category: "Commercial Refrigeration",

  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon-16.png",  sizes: "16x16",  type: "image/png" },
      { url: "/icon-32.png",  sizes: "32x32",  type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },

  manifest: "/site.webmanifest",
};

/* ─────────────────────────────────────────────
   STRUCTURED DATA (JSON-LD)
───────────────────────────────────────────── */
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness"],
  "@id": `${SITE_URL}/#organization`,
  name: "ILK Technology",
  legalName: "ILK Technology Ltd",
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/logo.png`,
    width: 200,
    height: 60,
  },
  image: OG_IMAGE,
  description:
    "ILK Technology is a UK commercial refrigeration supplier and distribution partner for Arneg, True Refrigeration, Scotsman Ice Systems, SKOPE and Taylor, and for Oscartielle, Intrac, Incold and J&E Hall. It supplies commercial fridges and freezers, multideck cabinets, cold rooms, bar refrigeration, ice machines, soft serve machines, condensing units, checkouts and shelving to retailers, hospitality and food service businesses across the UK.",
  foundingDate: "2005",
  numberOfEmployees: {
    "@type": "QuantitativeValue",
    minValue: 10,
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "2 Poplar View, East Lane Business Park",
    addressLocality: "Wembley",
    addressRegion: "England",
    postalCode: "HA9 7RD",
    addressCountry: "GB",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 51.5654417,
    longitude: -0.3055085,
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: "+44-203-051-0367",
      contactType: "sales",
      areaServed: "GB",
      availableLanguage: "English",
      hoursAvailable: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday"],
          opens: "08:30",
          closes: "17:30",
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: "Saturday",
          opens: "09:00",
          closes: "14:00",
        },
      ],
    },
    {
      "@type": "ContactPoint",
      email: "sales@ilktechnology.com",
      contactType: "sales",
      areaServed: "GB",
    },
    {
      "@type": "ContactPoint",
      email: "technical@ilktechnology.com",
      contactType: "technical support",
      areaServed: "GB",
    },
  ],
  telephone: "+44-203-051-0367",
  email: "info@ilktechnology.com",
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday"],
      opens: "08:30",
      closes: "17:30",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: "Saturday",
      opens: "09:00",
      closes: "14:00",
    },
  ],
  sameAs: [
    "https://www.linkedin.com/company/ilk-technology27/",
    "https://www.facebook.com/profile.php?id=61570825201141",
    "https://www.instagram.com/ilktechnology",
  ],
  brand: [
    { "@type": "Brand", name: "Arneg" },
    { "@type": "Brand", name: "True Refrigeration" },
    { "@type": "Brand", name: "Oscartielle" },
    { "@type": "Brand", name: "Intrac" },
    { "@type": "Brand", name: "Incold" },
    { "@type": "Brand", name: "Scotsman Ice Systems" },
    { "@type": "Brand", name: "SKOPE" },
    { "@type": "Brand", name: "Taylor" },
    { "@type": "Brand", name: "Icetro" },
    { "@type": "Brand", name: "J&E Hall" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Commercial Refrigeration Products",
    itemListElement: [
      {
        "@type": "OfferCatalog",
        name: "Remote Multideck Cabinets",
        description: "Arneg Osaka 2, Osaka 3 remote vertical multideck refrigeration cabinets",
      },
      {
        "@type": "OfferCatalog",
        name: "Open Multideck Cabinets",
        description: "Arneg Panama 3 open vertical multideck display cabinets",
      },
      {
        "@type": "OfferCatalog",
        name: "Cold Rooms",
        description: "Commercial cold rooms and isothermal solutions",
      },
      {
        "@type": "OfferCatalog",
        name: "Plug-in Refrigeration",
        description: "Self-contained plug-in refrigeration and freezer units",
      },
      {
        "@type": "OfferCatalog",
        name: "True Refrigeration",
        description: "True Refrigeration undercounter fridges & freezers, pizza prep tables, sandwich/salad units, upright refrigeration and glass door merchandisers",
      },
      {
        "@type": "OfferCatalog",
        name: "Commercial Fridges & Freezers",
        description: "Commercial display fridges, upright and undercounter fridges, multideck chillers, drinks fridges and commercial freezers for shops, supermarkets, restaurants and bars across the UK",
      },
      {
        "@type": "OfferCatalog",
        name: "Bar Refrigeration",
        description: "True Refrigeration bar refrigerators for pubs, restaurants and hospitality venues",
      },
      {
        "@type": "OfferCatalog",
        name: "Commercial Ice Machines",
        description: "Scotsman gourmet, dice, cubelet, nugget, flake and scale ice machines for bars, restaurants, hotels, healthcare and food production",
        url: `${SITE_URL}/scotsman-ice`,
      },
      {
        "@type": "OfferCatalog",
        name: "SKOPE Commercial Fridges & Freezers",
        description: "SKOPE ReFlex upright and undercounter fridges and freezers and pizza preparation counters",
        url: `${SITE_URL}/skope`,
      },
      {
        "@type": "OfferCatalog",
        name: "Soft Serve Ice Cream Machines",
        description: "Taylor C152 and C708 and Icetro ISI-301THP soft serve ice cream machines",
        url: `${SITE_URL}/soft-serve`,
      },
      {
        "@type": "OfferCatalog",
        name: "Condensing Units",
        description: "J&E Hall Fusion Hybrid and Fusion Scroll condensing units",
        url: `${SITE_URL}/condensing-units`,
      },
      {
        "@type": "OfferCatalog",
        name: "Checkouts & Shelving",
        description: "Retail checkout counters and shelving systems",
      },
    ],
  },
  areaServed: [
    { "@type": "Country", name: "United Kingdom" },
    { "@type": "City", name: "London" },
    { "@type": "City", name: "Birmingham" },
    { "@type": "City", name: "Manchester" },
    { "@type": "City", name: "Leeds" },
    { "@type": "City", name: "Glasgow" },
    { "@type": "City", name: "Bristol" },
  ],
  knowsAbout: [
    "Commercial Refrigeration",
    "Commercial Fridges",
    "Commercial Freezers",
    "Display Fridges",
    "Retail Display Cabinets",
    "Cold Rooms",
    "Supermarket Refrigeration",
    "Bar Refrigeration",
    "Arneg Products",
    "True Refrigeration Products",
    "Commercial Ice Machines",
    "Scotsman Ice Machines",
    "SKOPE Refrigeration",
    "Soft Serve Ice Cream Machines",
    "Condensing Units",
    "Retail Fit-out",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: "ILK Technology",
  description: "UK commercial refrigeration supplier and distribution partner for Arneg, True Refrigeration, Scotsman Ice, SKOPE and Taylor",
  publisher: { "@id": `${SITE_URL}/#organization` },
  inLanguage: "en-GB",
};

/* ─────────────────────────────────────────────
   ROOT LAYOUT
───────────────────────────────────────────── */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-GB"
      className={`${inter.variable} ${jakarta.variable} h-full antialiased`}
    >
      <GoogleTagManager gtmId="AW-18161039363" />
      <head>
        {/* Preconnect to external origins */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Geo / region meta */}
        <meta name="geo.region"    content="GB" />
        <meta name="geo.placename" content="Wembley, London" />
        <meta name="geo.position"  content="51.5654417;-0.3055085" />
        <meta name="ICBM"          content="51.5654417, -0.3055085" />

        {/* Dublin Core meta */}
        <meta name="DC.title"       content="ILK Technology — Commercial Refrigeration Supplier UK" />
        <meta name="DC.description" content="UK distribution partner for Arneg, True Refrigeration, Scotsman Ice, SKOPE and Taylor. 20+ years experience in commercial refrigeration." />
        <meta name="DC.subject"     content="Commercial Refrigeration, Arneg, True Refrigeration, Scotsman Ice Machines, SKOPE, Soft Serve Machines, Cold Rooms, Bar Refrigeration" />
        <meta name="DC.language"    content="en-GB" />
        <meta name="DC.coverage"    content="United Kingdom" />
        <meta name="DC.publisher"   content="ILK Technology Ltd" />

        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>

      <body className="min-h-full flex flex-col">
        {/* Microsoft Clarity */}
        <Script
          id="microsoft-clarity"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "wqnqrz0ed6");
            `,
          }}
        />
        <Chat/>
        <Navbar />
        <main id="main-content">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}