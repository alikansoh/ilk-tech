"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

/* Homepage sections for Scotsman, SKOPE and Taylor, built in the same
   style as the True Refrigeration section in WhoWeAre. */

interface Brand {
  id: string;
  colour: string;
  /** rgb triplet of `colour`, for tints */
  rgb: string;
  name: string;
  rest: string;
  body: ReactNode[];
  pills: string[];
  href: string;
  cta: string;
  second: { href: string; label: string; download?: boolean };
  badgeTitle: ReactNode;
  badgeSub: string;
  tags: [string, string];
  tagSub: string;
  logo: { src: string; w: number; h: number; alt: string; height?: number };
  visual: ReactNode;
  imageLeft: boolean;
}

const Strong = ({ children }: { children: ReactNode }) => <span className="text-[#001845] font-semibold">{children}</span>;

const BRANDS: Brand[] = [
  {
    id: "scotsman",
    colour: "#1C3F94",
    rgb: "28,63,148",
    name: "Scotsman",
    rest: "Ice Systems",
    body: [
      <>
        We are proud to be a <Strong>Distribution Partner</Strong> for{" "}
        <span className="font-semibold" style={{ color: "#1C3F94" }}>Scotsman Ice Systems</span>, the world&apos;s leading ice
        machine manufacturer.
      </>,
      <>
        From hotels, restaurants and bars to supermarkets, hospitals and food producers, Scotsman machines deliver a{" "}
        <Strong>dependable supply of cube, flake, nugget and gourmet ice</Strong>, from a single cube to 10 tons a day.
      </>,
    ],
    pills: ["Cube Ice", "Flake & Nugget Ice", "Hospitality", "Healthcare", "Food Production"],
    href: "/scotsman-ice",
    cta: "View Scotsman Ice",
    second: { href: "/scotsman/scotsman-product-list-2026.pdf", label: "2026 Catalogue", download: true },
    badgeTitle: (
      <>
        <span style={{ color: "#1C3F94" }}>Scotsman</span> Ice Systems
      </>
    ),
    badgeSub: "Distribution Partner",
    tags: ["Since the 1950s", "6 Ice Types"],
    tagSub: "Scotsman Ice",
    logo: { src: "/scotsman/scotsman-ice-systems-logo.png", w: 640, h: 162, alt: "Scotsman Ice Systems", height: 52 },
    visual: (
      <>
        <Image
          src="/scotsman/sectors/pubs-bars-nightclubs.jpg"
          alt="Ice for pubs, bars and nightclubs"
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(28,63,148,0.6) 0%, transparent 55%)" }} />
      </>
    ),
    imageLeft: true,
  },
  {
    id: "skope",
    colour: "#D7141B",
    rgb: "215,20,27",
    name: "SKOPE",
    rest: "Refrigeration",
    body: [
      <>
        We are a <Strong>Distribution Partner</Strong> for{" "}
        <span className="font-semibold" style={{ color: "#D7141B" }}>SKOPE</span>, supplying premium commercial foodservice
        refrigeration across the UK.
      </>,
      <>
        The SKOPE ReFlex range of <Strong>upright fridges and freezers, undercounters and pizza prep counters</Strong> keeps
        kitchens, bars, cafés, hotels and caterers running reliably, with a{" "}
        <Strong>3 year parts and labour warranty</Strong>.
      </>,
    ],
    pills: ["Upright Fridges & Freezers", "Undercounters", "Pizza Prep Counters", "R290 Refrigerant", "SKOPE-connect"],
    href: "/skope",
    cta: "View SKOPE",
    second: { href: "/skope#downloads", label: "Spec Sheets" },
    badgeTitle: (
      <>
        <span style={{ color: "#D7141B" }}>SKOPE</span> ReFlex Range
      </>
    ),
    badgeSub: "Distribution Partner",
    tags: ["3 Year Warranty", "Parts & Labour"],
    tagSub: "SKOPE",
    logo: { src: "/skope/skope-logo.png", w: 190, h: 56, alt: "SKOPE" },
    visual: (
      <div className="absolute inset-0" style={{ background: "radial-gradient(90% 80% at 50% 40%, #ffffff 0%, #F1F2F4 70%, #E4E6EA 100%)" }}>
        <div className="absolute inset-x-[8%] bottom-[9%] top-[10%] flex items-end justify-center gap-[3%]">
          <div className="relative h-full w-[42%]">
            <Image src="/skope/rf7-upr-2-sd.jpg" alt="SKOPE ReFlex 2 door upright fridge" fill sizes="25vw" className="object-contain object-bottom mix-blend-multiply" />
          </div>
          <div className="relative h-[52%] w-[52%]">
            <Image src="/skope/rf8-ppz-3-sd.jpg" alt="SKOPE ReFlex pizza preparation counter" fill sizes="25vw" className="object-contain object-bottom mix-blend-multiply" />
          </div>
        </div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(215,20,27,0.35) 0%, transparent 40%)" }} />
      </div>
    ),
    imageLeft: false,
  },
  {
    id: "taylor",
    colour: "#0A6EBD",
    rgb: "10,110,189",
    name: "Taylor",
    rest: "Soft Serve",
    body: [
      <>
        <span className="font-semibold" style={{ color: "#0A6EBD" }}>Taylor</span> and Icetro soft serve machines are trusted
        by leading brands worldwide for their <Strong>outstanding performance, reliability and innovation</Strong>.
      </>,
      <>
        Whether you run a <Strong>high-volume QSR or a small dessert bar</Strong>, they offer fast freeze times,
        energy-efficient operation and user-friendly controls, producing consistently smooth, creamy soft serve.
      </>,
    ],
    pills: ["Gravity & Pump Machines", "Heat Treatment", "Dairy & Plant-based", "QSR", "Dessert Bars"],
    href: "/soft-serve",
    cta: "View Soft Serve",
    second: { href: "/soft-serve#downloads", label: "Spec Sheets" },
    badgeTitle: (
      <>
        <span style={{ color: "#0A6EBD" }}>Taylor</span>{" "}&amp; Icetro Soft Serve
      </>
    ),
    badgeSub: "Distribution Partner",
    tags: ["Up to 51 L an Hour", "Heat Treatment"],
    tagSub: "Taylor Soft Serve",
    logo: { src: "/soft-serve/logos/taylor.webp", w: 300, h: 101, alt: "Taylor" },
    visual: (
      <div className="absolute inset-0" style={{ background: "radial-gradient(90% 80% at 50% 40%, #ffffff 0%, #EEF5FB 65%, #DCEAF6 100%)" }}>
        <div className="absolute inset-x-[6%] bottom-[9%] top-[12%] flex items-end justify-center gap-[1%]">
          {[
            { src: "/soft-serve/taylor-c152.jpg", h: 673, alt: "Taylor C152 soft serve machine" },
            { src: "/soft-serve/icetro-isi-301thp.jpg", h: 920, alt: "Icetro ISI-301THP soft serve machine" },
            { src: "/soft-serve/taylor-c708.jpg", h: 903, alt: "Taylor C708 soft serve machine" },
          ].map((m) => (
            <div key={m.src} className="relative w-[32%]" style={{ height: `${(m.h / 920) * 100}%` }}>
              <Image src={m.src} alt={m.alt} fill sizes="18vw" className="object-contain object-bottom mix-blend-multiply" />
            </div>
          ))}
        </div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(10,110,189,0.35) 0%, transparent 40%)" }} />
      </div>
    ),
    imageLeft: true,
  },
];

function Arrow() {
  return (
    <svg className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
    </svg>
  );
}

function BrandBlock({ b }: { b: Brand }) {
  const tint = (a: number) => `rgba(${b.rgb},${a})`;
  return (
    <div className="py-10 sm:py-12 lg:py-10" id={`partner-${b.id}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          {/* text */}
          <div className={`bp-reveal bp-from-${b.imageLeft ? "right" : "left"} flex flex-col order-2 ${b.imageLeft ? "lg:order-2" : "lg:order-1"}`}>
            <div className="mb-6">
              <Image src={b.logo.src} alt={b.logo.alt} width={Math.round((b.logo.w / b.logo.h) * (b.logo.height ?? 44))} height={b.logo.height ?? 44} style={{ height: b.logo.height ?? 44, width: "auto" }} />
            </div>
            <h2 className="text-[clamp(2rem,4.2vw,3rem)] font-black leading-[1.1] tracking-[-0.03em] uppercase mb-8">
              <span style={{ color: b.colour }}>{b.name}</span> <span className="text-[#001845]/25">{b.rest}</span>
            </h2>
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px flex-1" style={{ background: tint(0.1) }} />
              <div className="w-1.5 h-1.5 rotate-45" style={{ background: tint(0.35) }} />
            </div>
            <div className="space-y-5 mb-8">
              {b.body.map((p, i) => (
                <p key={i} className="text-[15px] sm:text-[16px] leading-[1.9] text-[#001845]/55 font-light">
                  {p}
                </p>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mb-10">
              {b.pills.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center px-3.5 py-2 text-[12px] font-semibold"
                  style={{ background: tint(0.04), border: `1px solid ${tint(0.14)}`, color: tint(0.8) }}
                >
                  {p}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={b.href}
                className="bp-cta group relative inline-flex items-center justify-center gap-3 self-start overflow-hidden px-8 py-4 text-[11px] sm:text-[12px] font-black tracking-[0.22em] uppercase transition-all duration-300"
                style={{ ["--c" as string]: b.colour }}
              >
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700" />
                <span className="relative flex items-center gap-3">
                  {b.cta}
                  <Arrow />
                </span>
              </Link>
              <a
                href={b.second.href}
                {...(b.second.download ? { download: true } : {})}
                className="bp-cta2 group inline-flex items-center justify-center gap-2 self-start px-6 py-4 text-[11px] sm:text-[12px] font-black tracking-[0.22em] uppercase transition-all duration-300"
                style={{ ["--c" as string]: b.colour, ["--c25" as string]: tint(0.25), ["--c04" as string]: tint(0.04) }}
              >
                {b.second.label}
                <svg className="w-3 h-3 transition-transform duration-300 group-hover:translate-y-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14" />
                </svg>
              </a>
            </div>
          </div>

          {/* image */}
          <div className={`bp-reveal bp-from-${b.imageLeft ? "left" : "right"} relative order-1 ${b.imageLeft ? "lg:order-1" : "lg:order-2"}`}>
            <div className={`absolute top-0 ${b.imageLeft ? "-left-3" : "-right-3"} w-[3px] h-24`} style={{ background: b.colour }} />
            <div className="relative overflow-hidden aspect-[4/3]" style={{ boxShadow: `0 24px 64px ${tint(0.12)}` }}>
              {b.visual}
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <div
                className="flex items-center gap-4 px-5 py-4"
                style={{ background: "rgba(255,255,255,0.97)", border: `1px solid ${tint(0.1)}`, boxShadow: `0 8px 32px ${tint(0.08)}` }}
              >
                <div className="flex-shrink-0 w-11 h-11 flex items-center justify-center" style={{ background: b.colour }}>
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-[#001845] font-bold text-sm leading-tight">{b.badgeTitle}</p>
                  <p className="text-[#001845]/45 text-xs mt-0.5 font-medium">{b.badgeSub}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {b.tags.map((label) => (
                  <div key={label} className="flex flex-1 items-center gap-3 px-4 py-3" style={{ background: b.colour }}>
                    <span className="w-[3px] h-8 flex-shrink-0" style={{ background: "rgba(255,255,255,0.35)" }} />
                    <div>
                      <p className="text-white font-black text-sm leading-none">{label}</p>
                      <p className="text-[10px] font-semibold tracking-widest uppercase mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>
                        {b.tagSub}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BrandPartners() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -22% 0px" }
    );
    root.querySelectorAll(".bp-reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className="w-full bg-white pb-6" aria-label="Our partner brands">
      {BRANDS.map((b) => (
        <div key={b.id}>
          <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-14">
            <div className="flex items-center gap-4">
              <div className="h-px flex-1" style={{ background: `rgba(${b.rgb},0.1)` }} />
              <div className="w-1.5 h-1.5 rotate-45" style={{ background: `rgba(${b.rgb},0.3)` }} />
              <div className="h-px flex-1" style={{ background: `rgba(${b.rgb},0.1)` }} />
            </div>
          </div>
          <BrandBlock b={b} />
        </div>
      ))}
      <style>{`
        .bp-reveal { opacity: 0; transition: opacity 1s ease, transform 1s cubic-bezier(.2,.7,.2,1); }
        .bp-from-left { transform: translateX(-40px); }
        .bp-from-right { transform: translateX(40px); }
        .bp-reveal.is-in { opacity: 1; transform: none; }
        .bp-cta { color: #fff; background: var(--c); border: 1.5px solid var(--c); }
        .bp-cta:hover { background: #fff; color: var(--c); }
        .bp-cta2 { color: var(--c); border: 1.5px solid var(--c25); background: transparent; }
        .bp-cta2:hover { border-color: var(--c); background: var(--c04); }
        @media (prefers-reduced-motion: reduce) { .bp-reveal { opacity: 1; transform: none; transition: none; } }
      `}</style>
    </section>
  );
}
