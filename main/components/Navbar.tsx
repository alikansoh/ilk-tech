"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const products = [
  { name: "Osaka 2", href: "/products/osaka-2" },
  { name: "Osaka 3", href: "/products/osaka-3", colorClass: "text-[#293133]" },
  { name: "Osaka 3 SC", href: "/products/osaka-3-sc" },
  { name: "Panama 3", href: "/products/panama-3", colorClass: "text-[#293133]" },
  { name: "Panama 3 SC", href: "/products/panama-3-sc" },
  { name: "Bar Refrigeration", href: "/products/bar-refrigeration" },
  { name: "Bar Refrigeration 1", href: "/products/bar-refrigeration-1" },
];

/* Distributor pages: Scotsman, SKOPE and Taylor / Icetro */
const distributors = [
  { name: "Scotsman Ice", sub: "Commercial ice machines", href: "/scotsman-ice", logo: "/scotsman/scotsman-ice-systems-logo.png", lw: 640, lh: 162, colour: "#1C3F94" },
  { name: "SKOPE", sub: "Commercial refrigeration", href: "/skope", logo: "/skope/skope-logo.png", lw: 1200, lh: 351, colour: "#D7141B" },
  { name: "Taylor Soft Serve", sub: "Taylor & Icetro machines", href: "/soft-serve", logo: "/soft-serve/logos/taylor.webp", lw: 300, lh: 101, colour: "#0A6EBD" },
];

const navLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "ARNEG", href: "/arneg" },
  { name: "True Refrigeration", href: "/truerefrigeration" },
  { name: "Condensing units", href: "/condensing-units" },
];

const socials = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61570825201141",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/ilktechnology?igsh=MTZpdWtuZW1scXdkOQ%3D%3D&utm_source=qr",
    icon: (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/ilk-technology27/",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
];

/* ── Typing animation phrases ── */
const PARTNER_PHRASES = [
  "Arneg Distribution Partner",
  "True Refrigeration Distribution Partner",
  "Scotsman Ice Distribution Partner",
  "SKOPE Distribution Partner",
  "Taylor Distribution Partner",
];

const TYPE_SPEED = 48;
const DELETE_SPEED = 28;
const HOLD_DURATION = 2200;

function useTypingAnimation(phrases: string[]) {
  const [displayed, setDisplayed] = useState("");

  const state = useRef({
    phraseIdx: 0,
    charIdx: 0,
    deleting: false,
    holding: false,
  });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    function tick() {
      const s = state.current;
      const current = phrases[s.phraseIdx];

      if (s.holding) {
        s.holding = false;
        s.deleting = true;
        timer = setTimeout(tick, DELETE_SPEED);
        return;
      }

      if (!s.deleting) {
        if (s.charIdx < current.length) {
          s.charIdx += 1;
          setDisplayed(current.slice(0, s.charIdx));
          timer = setTimeout(tick, TYPE_SPEED);
        } else {
          s.holding = true;
          timer = setTimeout(tick, HOLD_DURATION);
        }
      } else {
        if (s.charIdx > 0) {
          s.charIdx -= 1;
          setDisplayed(current.slice(0, s.charIdx));
          timer = setTimeout(tick, DELETE_SPEED);
        } else {
          s.deleting = false;
          s.phraseIdx = (s.phraseIdx + 1) % phrases.length;
          timer = setTimeout(tick, TYPE_SPEED);
        }
      }
    }

    timer = setTimeout(tick, TYPE_SPEED);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return displayed;
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  // Desktop dropdown: track both hover and click-toggle states
  const [desktopDropdownOpen, setDesktopDropdownOpen] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  // Distributors dropdown (desktop) and accordion (mobile)
  const [distClickOpen, setDistClickOpen] = useState(false);
  const [distHovering, setDistHovering] = useState(false);
  const [distMobileOpen, setDistMobileOpen] = useState(false);
  const distRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname() ?? "";
  const typedText = useTypingAnimation(PARTNER_PHRASES);

  // Combined open state: open if hovering OR click-toggled
  const dropdownVisible = desktopDropdownOpen || isHovering;
  const distVisible = distClickOpen || distHovering;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (distRef.current && !distRef.current.contains(e.target as Node)) setDistClickOpen(false);
    }
    if (distClickOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [distClickOpen]);

  // Close desktop dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDesktopDropdownOpen(false);
      }
    }
    if (desktopDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [desktopDropdownOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const isProductPath = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const isProductActive = products.some((p) => isProductPath(p.href));
  const isDistActive = distributors.some((d) => isProductPath(d.href));

  return (
    <nav className="sticky top-0 z-50 w-full">
      <div className="h-[2px] w-full bg-gradient-to-r from-[#001845] via-red-600 to-[#001845]" />

      <div className="bg-white shadow-[0_1px_0_rgba(0,24,69,0.06),0_4px_32px_rgba(0,24,69,0.08)]">
        <div className="mx-auto flex h-[84px] max-w-7xl items-center justify-between px-6 sm:px-8 lg:px-14">
          {/* Brand */}
          <Link href="/" className="group flex-shrink-0">
            <div className="relative h-[72px] w-[108px] transition-all duration-500 group-hover:opacity-80">
              <Image src="/logo.webp" alt="Logo" fill className="object-contain" priority />
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden xl:flex items-center">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-item relative py-[30px] text-[12px] font-bold tracking-[0.18em] uppercase transition-colors duration-200 group/link
                    ${
                      link.name === "ARNEG"
                        ? active
                          ? "text-red-600"
                          : "text-red-500 hover:text-red-600"
                        : link.name === "True Refrigeration"
                          ? active
                            ? "text-[#651641]"
                            : "text-[#791F52]/75 hover:text-[#651641]"
                          : active
                            ? "text-[#001845]"
                            : "text-[#001845]/45 hover:text-[#001845]"
                    }`}
                >
                  {link.name}
                  <span
                    className={`absolute bottom-0 left-0 h-[2px] transition-all duration-300
                      ${
                        link.name === "ARNEG"
                          ? "bg-red-600"
                          : link.name === "True Refrigeration"
                            ? "bg-[#651641]"
                            : "bg-[#001845]"
                      }
                      ${active ? "w-full" : "w-0 group-hover/link:w-full"}
                    `}
                  />
                </Link>
              );
            })}

            {/* Distributors Dropdown — click OR hover */}
            <div
              ref={distRef}
              className="relative"
              onMouseEnter={() => setDistHovering(true)}
              onMouseLeave={() => setDistHovering(false)}
            >
              <button
                onClick={() => setDistClickOpen((prev) => !prev)}
                aria-expanded={distVisible}
                className={`nav-item relative flex items-center gap-1.5 py-[30px] text-[12px] font-bold tracking-[0.18em] uppercase transition-colors duration-200 group/link
                  ${isDistActive ? "text-[#001845]" : "text-[#001845]/45 hover:text-[#001845]"}`}
              >
                Distributors
                <svg
                  className={`h-3 w-3 transition-transform duration-300 ${distVisible ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
                <span
                  className={`absolute bottom-0 left-0 h-[2px] bg-red-600 transition-all duration-300
                    ${isDistActive || distVisible ? "w-full" : "w-0 group-hover/link:w-full"}`}
                />
              </button>

              <div
                className={`absolute left-1/2 -translate-x-1/2 top-full mt-0 w-[340px] transition-all duration-200 ease-out
                  ${distVisible ? "opacity-100 visible translate-y-0" : "opacity-0 invisible translate-y-2"}`}
              >
                <div className="flex justify-center">
                  <div className="h-2 w-4 overflow-hidden">
                    <div className="mx-auto h-3 w-3 rotate-45 border-l border-t border-[#001845]/10 bg-[#001845] translate-y-1.5" />
                  </div>
                </div>
                <div className="overflow-hidden border border-[#001845]/10 bg-white shadow-[0_20px_60px_rgba(0,24,69,0.16)]">
                  <div className="bg-[#001845] px-6 py-4 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.45em] text-white/40">Distribution Partner</p>
                      <p className="text-[13px] font-bold text-white mt-0.5">Our Distributors</p>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                      <span className="text-[10px] font-bold tracking-widest text-white/50 uppercase">
                        {distributors.length} Brands
                      </span>
                    </div>
                  </div>
                  <div className="divide-y divide-[#001845]/6">
                    {distributors.map((d) => {
                      const active = isProductPath(d.href);
                      return (
                        <Link
                          key={d.href}
                          href={d.href}
                          onClick={() => {
                            setDistClickOpen(false);
                            setDistHovering(false);
                          }}
                          className={`group/item flex items-center gap-4 px-6 py-4 transition-all duration-150 border-l-[3px]
                            ${active ? "bg-[#001845]/[0.03]" : "border-transparent hover:bg-[#001845]/[0.025]"}`}
                          style={active ? { borderLeftColor: d.colour } : undefined}
                        >
                          <span className="flex h-10 w-[92px] flex-shrink-0 items-center">
                            <Image
                              src={d.logo}
                              alt=""
                              width={Math.round((d.lw / d.lh) * 26)}
                              height={26}
                              className="max-w-full object-contain object-left"
                              style={{ height: "auto", maxHeight: 26, width: "auto" }}
                            />
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-[13px] font-bold tracking-wide" style={{ color: active ? d.colour : "#001845" }}>
                              {d.name}
                            </span>
                            <span className="block text-[11px] text-[#001845]/45 mt-0.5">{d.sub}</span>
                          </span>
                          <svg
                            className="h-3.5 w-3.5 flex-shrink-0 text-[#001845]/20 -translate-x-1 transition-all duration-200 group-hover/item:translate-x-0"
                            style={active ? { color: d.colour } : undefined}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Products Dropdown — click OR hover */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setIsHovering(true)}
              onMouseLeave={() => setIsHovering(false)}
            >
              <button
                onClick={() => setDesktopDropdownOpen((prev) => !prev)}
                className={`nav-item relative flex items-center gap-1.5 py-[30px] text-[12px] font-bold tracking-[0.18em] uppercase transition-colors duration-200 group/link
                  ${isProductActive ? "text-[#001845]" : "text-[#001845]/45 hover:text-[#001845]"}`}
              >
                Products
                <svg
                  className={`h-3 w-3 transition-transform duration-300 ${dropdownVisible ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
                <span
                  className={`absolute bottom-0 left-0 h-[2px] bg-red-600 transition-all duration-300
                    ${isProductActive || dropdownVisible ? "w-full" : "w-0 group-hover/link:w-full"}`}
                />
              </button>

              {/* Dropdown panel */}
              <div
                className={`absolute left-1/2 -translate-x-1/2 top-full mt-0 w-[300px] transition-all duration-200 ease-out
                  ${dropdownVisible ? "opacity-100 visible translate-y-0" : "opacity-0 invisible translate-y-2"}`}
              >
                <div className="flex justify-center">
                  <div className="h-2 w-4 overflow-hidden">
                    <div className="mx-auto h-3 w-3 rotate-45 border-l border-t border-[#001845]/10 bg-[#001845] translate-y-1.5" />
                  </div>
                </div>

                <div className="overflow-hidden border border-[#001845]/10 bg-white shadow-[0_20px_60px_rgba(0,24,69,0.16)]">
                  <div className="bg-[#001845] px-6 py-4 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.45em] text-white/40">Browse</p>
                      <p className="text-[13px] font-bold text-white mt-0.5">Our Products</p>
                    </div>
                    <div className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                      <span className="text-[10px] font-bold tracking-widest text-white/50 uppercase">
                        {products.length} Lines
                      </span>
                    </div>
                  </div>

                  {/* Scrollable list */}
                  <div className="divide-y divide-[#001845]/6 max-h-[420px] overflow-y-auto">
                    {products.map((p, i) => {
                      const productActive = isProductPath(p.href);
                      const isBarFridge =
                        p.href === "/products/bar-refrigeration" ||
                        p.href === "/products/bar-refrigeration-1";
                      return (
                        <Link
                          key={p.href}
                          href={p.href}
                          onClick={() => setDesktopDropdownOpen(false)}
                          className={`group/item flex items-center gap-4 px-6 py-3.5 transition-all duration-150
                            ${productActive ? "bg-[#001845]/[0.03]" : "hover:bg-[#001845]/[0.025]"}`}
                        >
                          <div
                            className={`flex h-9 w-9 flex-shrink-0 items-center justify-center border transition-all duration-150
                              ${
                                productActive
                                  ? isBarFridge
                                    ? "border-[#651641] bg-[#651641] text-white"
                                    : "border-red-600 bg-red-600 text-white"
                                  : isBarFridge
                                    ? "border-[#001845]/12 bg-transparent text-[#001845]/25 group-hover/item:border-[#651641] group-hover/item:text-[#651641]"
                                    : "border-[#001845]/12 bg-transparent text-[#001845]/25 group-hover/item:border-red-600 group-hover/item:text-red-600"
                              }`}
                          >
                            <span className="text-[11px] font-black tabular-nums">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                          </div>

                          <p
                            className={`flex-1 text-[13px] font-bold tracking-wide transition-colors duration-150
                              ${
                                p.colorClass
                                  ? p.colorClass
                                  : productActive
                                    ? isBarFridge
                                      ? "text-[#651641]"
                                      : "text-[#001845]"
                                    : isBarFridge
                                      ? "text-[#001845]/70 group-hover/item:text-[#651641]"
                                      : "text-[#001845]/70 group-hover/item:text-[#001845]"
                              }`}
                          >
                            {p.name}
                          </p>

                          <svg
                            className={`h-3.5 w-3.5 flex-shrink-0 transition-all duration-200
                              ${
                                productActive
                                  ? isBarFridge
                                    ? "text-[#651641] translate-x-0"
                                    : "text-red-600 translate-x-0"
                                  : isBarFridge
                                    ? "text-[#001845]/20 -translate-x-1 group-hover/item:text-[#651641] group-hover/item:translate-x-0"
                                    : "text-[#001845]/20 -translate-x-1 group-hover/item:text-red-500 group-hover/item:translate-x-0"
                              }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="mx-5 h-5 w-px bg-[#001845]/12" />

            <Link
              href="/contact"
              className={`group/cta relative inline-flex items-center gap-2.5 border-[1.5px] px-7 py-2.5 text-[11.5px] font-black tracking-[0.22em] uppercase transition-all duration-300
                ${
                  isActive("/contact")
                    ? "border-[#001845] bg-white text-[#001845]"
                    : "border-[#001845] bg-[#001845] text-white hover:bg-white hover:text-[#001845]"
                }`}
            >
              Contact Us
              <svg
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:translate-x-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            className="xl:hidden inline-flex items-center justify-center border border-[#001845]/15 p-2.5 text-[#001845] transition-all hover:bg-[#001845]/5 active:scale-95"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* ── Margin Bar with typing animation ── */}
      <div className="w-full bg-[#001845] px-6 sm:px-8 lg:px-14 py-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-0 min-w-0">
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase text-red-500 whitespace-nowrap">
              {typedText}
            </span>
            <span
              className="ml-[2px] inline-block h-[10px] w-[1.5px] bg-red-500 align-middle"
              style={{ animation: "navbar-blink 1s step-end infinite" }}
            />
          </div>

          <div className="flex items-center gap-1 self-end sm:self-auto sm:ml-auto">
            {socials.map((s) => (
              <Link
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.name}
                className="flex items-center justify-center h-7 w-7 text-[#b0bec5] hover:text-white transition-colors duration-200"
              >
                {s.icon}
              </Link>
            ))}
          </div>
        </div>

        <style>{`
          .nav-item { padding-left: 0.7rem; padding-right: 0.7rem; white-space: nowrap; letter-spacing: 0.13em; }
          @keyframes navbar-blink {
            0%, 100% { opacity: 1; }
            50%       { opacity: 0; }
          }
        `}</style>
      </div>

      {/* ════════════════ Mobile Menu ════════════════ */}
      {open && (
        <div className="xl:hidden bg-white shadow-[0_16px_48px_rgba(0,24,69,0.12)]">
          <div className="h-[2px] w-full bg-gradient-to-r from-[#001845] via-red-600 to-[#001845]" />

          <div
            className="overflow-y-auto overscroll-contain"
            style={{ maxHeight: "calc(100svh - 84px - 36px)" }}
          >
            <div className="px-5 py-3">
              <div className="space-y-1 py-2">
                {navLinks.map((link) => {
                  const active = isActive(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => {
                        setOpen(false);
                        setProductsOpen(false);
                      }}
                      className={`flex items-center justify-between border-l-[2px] px-4 py-3.5 text-[12px] font-bold tracking-[0.18em] uppercase transition-all duration-200
                        ${
                          link.name === "ARNEG"
                            ? active
                              ? "border-red-600 bg-red-50/50 text-red-600"
                              : "border-transparent text-red-500 hover:border-red-400 hover:bg-red-50/30 hover:text-red-600"
                            : link.name === "True Refrigeration"
                              ? active
                                ? "border-[#651641] bg-[#651641]/10 text-[#651641]"
                                : "border-transparent text-[#791F52] hover:border-[#651641]/40 hover:bg-[#651641]/8 hover:text-[#651641]"
                              : active
                                ? "border-red-600 bg-[#001845]/[0.04] text-[#001845]"
                                : "border-transparent text-[#001845]/50 hover:border-[#001845]/30 hover:bg-[#001845]/[0.02] hover:text-[#001845]"
                        }`}
                    >
                      <span>{link.name}</span>
                      {active && (
                        <span
                          className={`flex items-center gap-1.5 text-[9px] font-black tracking-[0.2em] uppercase ${
                            link.name === "True Refrigeration" ? "text-[#651641]" : "text-red-600"
                          }`}
                        >
                          <span
                            className={`h-1 w-1 rounded-full animate-pulse ${
                              link.name === "True Refrigeration" ? "bg-[#651641]" : "bg-red-600"
                            }`}
                          />
                          Active
                        </span>
                      )}
                    </Link>
                  );
                })}

                {/* Mobile Distributors accordion */}
                <div>
                  <button
                    onClick={() => setDistMobileOpen(!distMobileOpen)}
                    aria-expanded={distMobileOpen}
                    className={`flex w-full items-center justify-between border-l-[2px] px-4 py-3.5 text-[12px] font-bold tracking-[0.18em] uppercase transition-all duration-200
                      ${
                        isDistActive
                          ? "border-red-600 bg-[#001845]/[0.04] text-[#001845]"
                          : "border-transparent text-[#001845]/50 hover:border-[#001845]/30 hover:bg-[#001845]/[0.02] hover:text-[#001845]"
                      }`}
                  >
                    <span>Distributors</span>
                    <svg
                      className={`h-3.5 w-3.5 transition-transform duration-300 ${distMobileOpen ? "rotate-180" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {distMobileOpen && (
                    <div className="mt-1 overflow-hidden border border-[#001845]/8 divide-y divide-[#001845]/6">
                      {distributors.map((d) => {
                        const active = isProductPath(d.href);
                        return (
                          <Link
                            key={d.href}
                            href={d.href}
                            onClick={() => setOpen(false)}
                            className={`flex items-center gap-4 px-5 py-4 transition-all ${active ? "bg-[#001845]/[0.03]" : "hover:bg-[#001845]/[0.02]"}`}
                          >
                            <span className="flex h-8 w-[84px] flex-shrink-0 items-center">
                              <Image
                                src={d.logo}
                                alt=""
                                width={Math.round((d.lw / d.lh) * 22)}
                                height={22}
                                className="max-w-full object-contain object-left"
                                style={{ height: "auto", maxHeight: 22, width: "auto" }}
                              />
                            </span>
                            <span className="flex-1 min-w-0">
                              <span className="block text-[12px] font-bold tracking-wide" style={{ color: active ? d.colour : "#001845" }}>
                                {d.name}
                              </span>
                              <span className="block text-[11px] text-[#001845]/45">{d.sub}</span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Mobile Products accordion */}
                <div>
                  <button
                    onClick={() => setProductsOpen(!productsOpen)}
                    className={`flex w-full items-center justify-between border-l-[2px] px-4 py-3.5 text-[12px] font-bold tracking-[0.18em] uppercase transition-all duration-200
                      ${
                        isProductActive
                          ? "border-red-600 bg-[#001845]/[0.04] text-[#001845]"
                          : "border-transparent text-[#001845]/50 hover:border-[#001845]/30 hover:bg-[#001845]/[0.02] hover:text-[#001845]"
                      }`}
                  >
                    <span>Products</span>
                    <div className="flex items-center gap-2">
                      {isProductActive && (
                        <span className="flex items-center gap-1.5 text-[9px] font-black tracking-[0.2em] uppercase text-red-600">
                          <span className="h-1 w-1 rounded-full bg-red-600 animate-pulse" />
                          Active
                        </span>
                      )}
                      <svg
                        className={`h-3.5 w-3.5 transition-transform duration-300 ${productsOpen ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {productsOpen && (
                    <div className="mt-1 overflow-hidden border border-[#001845]/8">
                      <div className="bg-[#001845] px-5 py-3 flex items-center justify-between">
                        <p className="text-[9px] font-black uppercase tracking-[0.45em] text-white/50">Product Line</p>
                        <span className="text-[9px] font-bold text-white/30 tracking-widest">{products.length} Lines</span>
                      </div>
                      <div className="divide-y divide-[#001845]/6">
                        {products.map((p, i) => {
                          const productActive = isProductPath(p.href);
                          const isBarFridge =
                            p.href === "/products/bar-refrigeration" ||
                            p.href === "/products/bar-refrigeration-1";
                          return (
                            <Link
                              key={p.href}
                              href={p.href}
                              onClick={() => setOpen(false)}
                              className={`flex items-center gap-4 px-5 py-4 transition-all
                                ${productActive ? "bg-[#001845]/[0.03]" : "hover:bg-[#001845]/[0.02]"}`}
                            >
                              <div
                                className={`flex h-8 w-8 flex-shrink-0 items-center justify-center border transition-all
                                  ${
                                    productActive
                                      ? isBarFridge
                                        ? "border-[#651641] bg-[#651641] text-white"
                                        : "border-red-600 bg-red-600 text-white"
                                      : "border-[#001845]/12 text-[#001845]/25"
                                  }`}
                              >
                                <span className="text-[10px] font-black">
                                  {String(i + 1).padStart(2, "0")}
                                </span>
                              </div>
                              <p
                                className={`flex-1 text-[12px] font-bold tracking-wide
                                  ${
                                    p.colorClass
                                      ? p.colorClass
                                      : productActive
                                        ? isBarFridge
                                          ? "text-[#651641]"
                                          : "text-[#001845]"
                                        : isBarFridge
                                          ? "text-[#001845]/65 group-hover:text-[#651641]"
                                          : "text-[#001845]/65"
                                  }`}
                              >
                                {p.name}
                              </p>
                              {productActive && (
                                <span
                                  className={`flex items-center gap-1.5 text-[9px] font-black tracking-[0.2em] uppercase flex-shrink-0
                                    ${isBarFridge ? "text-[#651641]" : "text-red-600"}`}
                                >
                                  <span
                                    className={`h-1 w-1 rounded-full animate-pulse
                                      ${isBarFridge ? "bg-[#651641]" : "bg-red-600"}`}
                                  />
                                  Active
                                </span>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="my-3 h-px bg-[#001845]/8" />

              {/* Mobile Social Links */}
              <div className="flex items-center justify-between py-3">
                <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#001845]/35">
                  Follow Us
                </p>
                <div className="flex items-center gap-1">
                  {socials.map((s) => (
                    <Link
                      key={s.name}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.name}
                      className="flex items-center justify-center h-8 w-8 border border-[#001845]/10 text-[#001845]/40 hover:border-[#001845]/30 hover:text-[#001845] transition-all duration-200"
                    >
                      {s.icon}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pb-3">
                <Link
                  href="/contact"
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between w-full border-[1.5px] px-5 py-4 text-[12px] font-black tracking-[0.22em] uppercase transition-all duration-200
                    ${
                      isActive("/contact")
                        ? "border-[#001845] bg-white text-[#001845]"
                        : "border-[#001845] bg-[#001845] text-white hover:bg-white hover:text-[#001845]"
                    }`}
                >
                  <span>Contact Us</span>
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}