import Image from "next/image";
import HeroSection from "@/components/Hero";
import LogoTicker from "@/components/logos";
import WhoWeAre from "@/components/WhoWeAre";
import BrandPartners from "@/components/BrandPartners";
import OurProducts from "@/components/ourProduct";
import HowItWorks from "@/components/HowItsWork";
import ArnegProducts from "@/components/ProductDesc";
import CaseStudies from "@/components/CaseStudies";
import Reviews from "@/components/Reviews";
import OurCustomers from "@/components/ourCustomers";
import Faqs from "@/components/Faqs";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Commercial Refrigeration, Fridges & Ice Machines UK | ILK Technology",
  description:
    "UK commercial refrigeration supplier: display fridges, multidecks, freezers, bar fridges, ice machines and soft serve machines from Arneg, True, Scotsman, SKOPE and Taylor. UK-wide delivery.",
  alternates: {
    canonical: "https://ilktechnology.com",
  },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "https://ilktechnology.com",
    title: "Commercial Refrigeration, Fridges & Ice Machines UK | ILK Technology",
    description:
      "Distribution partner for Arneg, True Refrigeration, Scotsman Ice, SKOPE and Taylor. Commercial fridges, freezers, multidecks, cold rooms, ice machines and soft serve machines across the UK. 20+ years experience.",
    images: [
      {
        url: "https://ilktechnology.com/og-default.png",
        width: 1200,
        height: 630,
        alt: "ILK Technology — Commercial Refrigeration Supplier UK",
        type: "image/png",
      },
    ],
  },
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
    "commercial refrigeration UK",
    "Arneg UK distributor",
    "Arneg dealer UK",
    "remote multideck cabinets",
    "Osaka 2 Osaka 3 refrigeration",
    "Panama 3 display cabinet",
    "cold rooms UK",
    "plug-in refrigeration units",
    "supermarket refrigeration supplier",
    "retail refrigeration UK",
    "commercial checkouts shelving",
    "ILK Technology Wembley",
  ],
};

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <HeroSection />
        <LogoTicker />
        <WhoWeAre />
        <BrandPartners />
        <OurProducts />
        <ArnegProducts />
        <HowItWorks />
        <CaseStudies />
        <Reviews />
        <OurCustomers />

        <Faqs />
        


     
    </div>
  );
}
