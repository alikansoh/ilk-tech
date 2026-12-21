"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";

/* ═════════════════════════════════════════════
   TOKENS
═════════════════════════════════════════════ */
const ENQUIRY_API_ENDPOINT = "/api/send-enquiry";

const NIGHT = "#04132E"; // glacier night (hero / dark bands)
const BLUE = "#1C3F94"; // Scotsman blue
const INK = "#0B1B36";
const MUTED = "#5B6B82";
const FROST = "#F2F8FC";
const ICE = "#9ED8F0";
const LINE = "rgba(11,27,54,0.10)";

/* Ice-type colours: validated categorical palette (dataviz reference
   slots 1–6, fixed order). Colour follows the ice type everywhere. */
type IceKey = "gourmet" | "dice" | "cubelet" | "nugget" | "flake" | "scale";

const TYPE_COLOR: Record<IceKey, string> = {
  gourmet: "#257de0",
  dice: "#f47230",
  cubelet: "#00b894",
  nugget: "#f2a600",
  flake: "#ee7fac",
  scale: "#008a17",
};

/* ═════════════════════════════════════════════
   DATA — sourced from "What is ice type", the Scotsman Ice Guide
   and the Scotsman Product List 2026
═════════════════════════════════════════════ */
interface IceType {
  key: IceKey;
  name: string;
  sub: string;
  body: string;
  badge?: string;
  facts: { label: string; value: string }[];
  bestFor: string[];
  series: string[];
  melt: number; // 1 = melts fast … 5 = melts slowest
  meltLabel: string;
  output: string;
}

const ICE_TYPES: IceType[] = [
  {
    key: "gourmet",
    name: "Super Cube",
    sub: "Gourmet thimble ice",
    body: "The most popular ice cube, and the right choice for restaurants, hotels, pubs and clubs. Made in the famous Scotsman thimble shape and available in four sizes, Super Cube is hard ice with a slow melt rate. It chills ambient soft drinks quickly and serves premium drinks like Scotch on the rocks with minimal dilution.",
    badge: "New for 2026 — now in square cubes",
    facts: [
      { label: "Sizes", value: "8 g · 20 g · 39 g · 60 g" },
      { label: "Square gourmet", value: "24 g · 30 × 30 mm" },
      { label: "Clarity", value: "Crystal clear, very pure" },
    ],
    bestFor: ["Restaurants", "Hotels", "Pubs & clubs", "Premium spirits", "Ambient soft drinks"],
    series: ["EXS", "EC", "AC", "MXG", "DXG"],
    melt: 5,
    meltLabel: "Slow",
    output: "25–400 kg/day",
  },
  {
    key: "dice",
    name: "Dice Ice",
    sub: "Fast-freezing, high volume",
    body: "Dice cubes displace the most liquid, which makes them ideal for general-purpose drink cooling. They freeze quickly, so they suit outlets that need a lot of ice, such as fast-food sites, events and banqueting. Their softer texture blends quickly, which makes dice the usual choice for bars, cafés and coffee shops serving blended drinks.",
    facts: [
      { label: "Dice", value: "10 g · 22 × 22 × 22 mm" },
      { label: "Half dice", value: "6 g" },
      { label: "Large", value: "15 g" },
    ],
    bestFor: ["Fast food", "Events & banqueting", "Blended drinks", "Cafés & coffee shops", "Iced coffee"],
    series: ["NU", "NXW", "NW"],
    melt: 2,
    meltLabel: "Faster",
    output: "89–680 kg/day",
  },
  {
    key: "cubelet",
    name: "Cubelet Ice",
    sub: "Hands-free, self-serve",
    body: "Hands-free dispensed ice made from hard, compacted flake ice in a uniform cubelet shape with a slow melt rate. Cubelet dispensers suit operators who offer self-serve soft drinks: they are hygienic, hands-free, very reliable and simple to run.",
    facts: [
      { label: "Weight", value: "1 g · 16 × 15 × 8 mm" },
      { label: "Residual water", value: "8%" },
      { label: "Made from", value: "Compacted flake ice" },
    ],
    bestFor: ["Self-serve soft drinks", "Quick-service restaurants", "Bottomless drinks", "Hands-free dispensing"],
    series: ["AFC", "EFC", "DXN"],
    melt: 4,
    meltLabel: "Slow",
    output: "70–157 kg/day",
  },
  {
    key: "nugget",
    name: "Nugget Ice",
    sub: "Compact and quick to make",
    body: "Randomly sized cylindrical pieces of hard, compacted flake ice with a slow melt rate. Nugget machines suit busy quick-service restaurants, bars and other food service operators, because they make a lot of ice quickly for the space they take up. In the USA, nugget is fast becoming the standard cube.",
    facts: [
      { label: "Sizes", value: "Small 1 g · Medium 4 g" },
      { label: "Residual water", value: "8%" },
      { label: "Shape", value: "Cylindrical, compacted" },
    ],
    bestFor: ["Quick-service restaurants", "Busy bars", "Soft drinks", "Self-service"],
    series: ["MFN", "DXN Infinity"],
    melt: 4,
    meltLabel: "Slow",
    output: "290–1,900 kg/day",
  },
  {
    key: "flake",
    name: "Flake Ice",
    sub: "The most natural ice shape",
    body: "Extruded at a temperature just below zero, flake is the most natural ice shape. It suits fisheries, laboratories and industry: frozen retail displays, fast chilling of food during manufacturing, cocktails and wine buckets. Superflake is more compact, drier and lasts longer.",
    facts: [
      { label: "Flake", value: "25% residual water" },
      { label: "Superflake", value: "15% residual water" },
      { label: "Feel", value: "Soft, mouldable, gentle" },
    ],
    bestFor: ["Fisheries", "Laboratories", "Food display", "Food processing", "Cocktails & wine buckets"],
    series: ["AF", "EF", "MXF", "MF"],
    melt: 1,
    meltLabel: "Fast",
    output: "70–2,500 kg/day",
  },
  {
    key: "scale",
    name: "Scale Ice",
    sub: "Scotsman’s coldest ice",
    body: "Made in heavy-duty cylindrical evaporators built for the most rugged applications. Thickness ranges from 1.2 mm, preferred by food processors, to 2.2 mm, which the fishing industry needs. Scale ice forms at temperatures down to –12 °C, and its dry texture makes it ideal for packing and transporting fresh food. Freshwater and saltwater systems are available for marine use.",
    facts: [
      { label: "Thickness", value: "1.2–2.2 mm" },
      { label: "Formed at", value: "Down to –12 °C" },
      { label: "Residual water", value: "2%" },
    ],
    bestFor: ["Fishing & trawlers", "Food processing", "Supermarket display", "Packing & transport"],
    series: ["MAR"],
    melt: 5,
    meltLabel: "Very slow",
    output: "510–2,200 kg/day",
  },
];

interface Machine {
  id: string;
  model: string;
  series: string;
  type: IceKey;
  img: string;
  w: number;
  h: number;
  prod: number;
  prodNote?: string;
  bin?: number;
  dims: string;
  energy: number;
  cube: string;
  features: string[];
  specKb: number; // spec sheet at /scotsman/specs/<id>-spec-sheet.pdf
}

const MACHINES: Machine[] = [
  { id: "ec-47", model: "EC 47", series: "EC Series", type: "gourmet", img: "/scotsman/ec-47.jpg", w: 234, h: 320, prod: 25, prodNote: "27 kg water-cooled", bin: 9, dims: "386 × 600 × 645", energy: 5.8, cube: "Medium gourmet", features: ["R290 EcoX", "XSafe", "PWD pump"], specKb: 440 },
  { id: "ec-57", model: "EC 57", series: "EC Series", type: "gourmet", img: "/scotsman/ec-57.jpg", w: 214, h: 320, prod: 33, prodNote: "34 kg water-cooled", bin: 12, dims: "386 × 600 × 695", energy: 6.6, cube: "Medium · Small on request", features: ["R290 EcoX", "XSafe", "PWD pump"], specKb: 381 },
  { id: "ec-87", model: "EC 87", series: "EC Series", type: "gourmet", img: "/scotsman/ec-87.jpg", w: 225, h: 320, prod: 44, bin: 19, dims: "531 × 600 × 825", energy: 10.8, cube: "Medium · Small on request", features: ["R290 EcoX", "XSafe", "PWD pump"], specKb: 411 },
  { id: "ec-107", model: "EC 107", series: "EC Series", type: "gourmet", img: "/scotsman/ec-107.jpg", w: 211, h: 320, prod: 53, prodNote: "54 kg water-cooled", bin: 23, dims: "531 × 600 × 840", energy: 11.0, cube: "Medium · Large on request", features: ["R290 EcoX", "XSafe", "PWD pump"], specKb: 503 },
  { id: "ec-127", model: "EC 127", series: "EC Series", type: "gourmet", img: "/scotsman/ec-127.jpg", w: 240, h: 312, prod: 70, prodNote: "75 kg water-cooled", bin: 39, dims: "680 × 600 × 920", energy: 11.0, cube: "Medium · Large on request", features: ["R290 EcoX", "XSafe", "PWD pump"], specKb: 358 },
  { id: "ac-177", model: "AC 177", series: "AC Series", type: "gourmet", img: "/scotsman/ac-177.jpg", w: 239, h: 320, prod: 83, prodNote: "80 kg water-cooled", bin: 48, dims: "680 × 600 × 990", energy: 13.0, cube: "Medium · Large on request", features: ["R290 EcoX", "Air or water"], specKb: 346 },
  { id: "nu-157", model: "NU 157", series: "NU Series", type: "dice", img: "/scotsman/nu-157.jpg", w: 240, h: 264, prod: 89, bin: 20, dims: "600 × 610 × 770", energy: 8.9, cube: "Dice · Half dice or Large on request", features: ["R290 EcoX", "XSafe"], specKb: 302 },
  { id: "afc-137", model: "AFC 137", series: "AFC Series", type: "cubelet", img: "/scotsman/afc-137.jpg", w: 270, h: 240, prod: 157, bin: 40, dims: "950 × 605 × 872", energy: 14.4, cube: "Cubelet", features: ["R290 EcoX", "XSafe"], specKb: 373 },
  { id: "af-107", model: "AF 107", series: "AF Series", type: "flake", img: "/scotsman/af-107.png", w: 205, h: 320, prod: 130, dims: "592 × 622 × 997", energy: 9.0, cube: "Flake", features: ["R290 EcoX", "XSafe"], specKb: 379 },
  { id: "ef-107", model: "EF 107", series: "EF Series", type: "flake", img: "/scotsman/ef-107.png", w: 205, h: 320, prod: 130, dims: "592 × 622 × 997", energy: 9.0, cube: "Flake", features: ["R290 EcoX", "XSafe", "PWD pump"], specKb: 425 },
  { id: "ef-127", model: "EF 127", series: "EF Series", type: "flake", img: "/scotsman/ef-127.jpg", w: 570, h: 570, prod: 122, bin: 40, dims: "950 × 605 × 789", energy: 11.0, cube: "Flake", features: ["R290 EcoX", "XSafe", "PWD pump"], specKb: 601 },
  { id: "ef-157", model: "EF 157", series: "EF Series", type: "flake", img: "/scotsman/ef-157.jpg", w: 242, h: 240, prod: 190, dims: "950 × 605 × 1000", energy: 13.0, cube: "Flake", features: ["R290 EcoX", "XSafe", "PWD pump"], specKb: 372 },
];

const RANGE_FILTERS: { key: "all" | IceKey; label: string }[] = [
  { key: "all", label: "All machines" },
  { key: "gourmet", label: "Gourmet" },
  { key: "dice", label: "Dice" },
  { key: "cubelet", label: "Cubelet" },
  { key: "flake", label: "Flake" },
];

interface SeriesRange {
  name: string;
  type: IceKey;
  min: number;
  max: number;
  note: string;
}

const SERIES_RANGES: SeriesRange[] = [
  { name: "EC", type: "gourmet", min: 25, max: 170, note: "Self-contained · PWD pump · XSafe" },
  { name: "AC", type: "gourmet", min: 25, max: 165, note: "Self-contained, built-in bin" },
  { name: "DXG 37", type: "gourmet", min: 30, max: 30, note: "Push-button gourmet dispenser" },
  { name: "EXS", type: "gourmet", min: 44, max: 77, note: "New square gourmet · PWD · XSafe" },
  { name: "MXG", type: "gourmet", min: 152, max: 400, note: "Modular head-only, needs a bin" },
  { name: "NU", type: "dice", min: 89, max: 139, note: "Self-contained, built-in bin" },
  { name: "NXW", type: "dice", min: 150, max: 480, note: "Modular · XWave Wi-Fi/Bluetooth" },
  { name: "NW", type: "dice", min: 315, max: 680, note: "Modular · remote condenser" },
  { name: "DXN", type: "cubelet", min: 70, max: 140, note: "Cubelet ice & water dispenser" },
  { name: "AFC / EFC", type: "cubelet", min: 74, max: 157, note: "Self-contained, built-in bin" },
  { name: "MFN", type: "nugget", min: 290, max: 1900, note: "Modular head-only · R290 & R452" },
  { name: "DXN Infinity", type: "nugget", min: 430, max: 430, note: "Built-in nugget ice & water dispenser" },
  { name: "AF", type: "flake", min: 70, max: 190, note: "Self-contained, built-in bin" },
  { name: "EF", type: "flake", min: 122, max: 190, note: "Self-contained · PWD pump" },
  { name: "MXF", type: "flake", min: 125, max: 550, note: "Superflake · XWave connectivity" },
  { name: "MF", type: "flake", min: 600, max: 2500, note: "Superflake · remote or split" },
  { name: "MAR", type: "scale", min: 510, max: 2200, note: "Split & remote · R744 CO₂ or R452" },
];

const TYPE_NAME: Record<IceKey, string> = {
  gourmet: "Gourmet",
  dice: "Dice",
  cubelet: "Cubelet",
  nugget: "Nugget",
  flake: "Flake / Superflake",
  scale: "Scale",
};

const PLAN_STEPS: { title: string; body: string; icon: ReactNode }[] = [
  {
    title: "Water in, waste out",
    body: "All but the smallest ice machines need plumbing to a water supply and a waste drain. Plan both before the machine arrives.",
    icon: (
      <path d="M12 3s6 6.6 6 11a6 6 0 1 1-12 0c0-4.4 6-11 6-11Z" />
    ),
  },
  {
    title: "Fit a water filter",
    body: "A filter protects the machine from limescale. Filters last around six months and are easy to replace.",
    icon: (
      <>
        <path d="M4 5h16l-6 8v6l-4-2v-4L4 5Z" />
      </>
    ),
  },
  {
    title: "Check the drain height",
    body: "If the machine sits lower than the drain, you need a pump. PWD models have one built in. An external pump needs a second power supply.",
    icon: (
      <>
        <path d="M12 20V8" />
        <path d="m7 13 5-5 5 5" />
        <path d="M5 4h14" />
      </>
    ),
  },
  {
    title: "Size the storage",
    body: "For Super Cube or dice ice, store about half the daily production. A 40 kg/day machine needs around 20 kg of storage.",
    icon: (
      <>
        <rect x="4" y="6" width="16" height="14" rx="2" />
        <path d="M4 12h16" />
        <path d="M9 3h6" />
      </>
    ),
  },
  {
    title: "Move ice where it’s needed",
    body: "Larger venues often make ice in one place and take it where it’s served. SIS ice shuttles and carts carry it, and storage bins at each point cover peak demand.",
    icon: (
      <>
        <rect x="3" y="7" width="12" height="9" rx="1.5" />
        <path d="M15 10h3l3 3v3h-6" />
        <circle cx="7" cy="18" r="1.6" />
        <circle cx="17" cy="18" r="1.6" />
      </>
    ),
  },
  {
    title: "Keep it clean",
    body: "Ice is classified as a food. Follow the maintenance routine and have the machine serviced regularly. XSafe models sanitise naturally, 24/7.",
    icon: (
      <>
        <path d="M12 3 4 6v6c0 4.4 3.4 8 8 9 4.6-1 8-4.6 8-9V6l-8-3Z" />
        <path d="m8.5 12 2.5 2.5 4.5-5" />
      </>
    ),
  },
];

const FAQS: { q: string; a: string }[] = [
  {
    q: "Which type of ice is best for a bar?",
    a: "For spirits and premium drinks, the gourmet Super Cube: it is hard, crystal clear and melts slowly, so it dilutes drinks less. For high-volume and blended drinks, dice ice freezes fast and is gentler on blender blades. Superdice falls between the two.",
  },
  {
    q: "How much ice storage do I need?",
    a: "For Super Cube or dice ice, plan storage of about half the machine’s daily production. A machine making 40 kg a day should have around 20 kg of storage. Self-contained models have the bin built in; head-only models (MXG, NXW, MXF, MFN) sit on a separate SB, UBH or SIS bin.",
  },
  {
    q: "Does an ice machine need plumbing?",
    a: "Yes. All but the smallest machines need a water supply, a waste connection and a water filter. If the machine sits below the drain, choose a PWD model with a built-in pump, or add an external pump with its own power supply.",
  },
  {
    q: "What do XSafe, EcoX and PWD mean?",
    a: "XSafe is Scotsman’s 24/7 natural sanitation system. EcoX models run on R290, a natural refrigerant. PWD (progressive water discharge) models include a waste water pump, which makes installation simpler.",
  },
  {
    q: "Can I get a model that isn’t shown here?",
    a: "Yes. The machines on this page are a selection. We can supply the whole Scotsman range, including head-only, remote-condenser, split and marine systems, storage bins, dispensers and the Crushman. Download the 2026 product list or send us an enquiry.",
  },
];

/* ═════════════════════════════════════════════
   HELPERS
═════════════════════════════════════════════ */
/** Deterministic PRNG so SSR and client render identical shapes. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Log-scale position (0–100%) for the production chart. */
const LOG_MIN = Math.log(20);
const LOG_MAX = Math.log(3000);
const logPos = (v: number) =>
  Math.round(((Math.log(v) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 10000) / 100;
const TICKS = [25, 50, 100, 250, 500, 1000, 2500];
const fmt = (n: number) => n.toLocaleString("en-GB");

/* ═════════════════════════════════════════════
   ICE ILLUSTRATIONS (SVG)
═════════════════════════════════════════════ */
function IceDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-top`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.98" />
        <stop offset="1" stopColor="#d7eefa" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id={`${id}-left`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#c4e6f7" stopOpacity="0.95" />
        <stop offset="1" stopColor="#8ccbea" stopOpacity="0.85" />
      </linearGradient>
      <linearGradient id={`${id}-right`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a9daf2" stopOpacity="0.95" />
        <stop offset="1" stopColor="#5fb0dc" stopOpacity="0.85" />
      </linearGradient>
      <radialGradient id={`${id}-glow`} cx="0.5" cy="0.55" r="0.55">
        <stop offset="0" stopColor="#bfe7fb" stopOpacity="0.55" />
        <stop offset="1" stopColor="#bfe7fb" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function IsoBox({ id, cx, cy, s, h, k = 0.58 }: { id: string; cx: number; cy: number; s: number; h: number; k?: number }) {
  const d = s * k;
  const top = `${cx},${cy - d} ${cx + s},${cy} ${cx},${cy + d} ${cx - s},${cy}`;
  const left = `${cx - s},${cy} ${cx},${cy + d} ${cx},${cy + d + h} ${cx - s},${cy + h}`;
  const right = `${cx + s},${cy} ${cx},${cy + d} ${cx},${cy + d + h} ${cx + s},${cy + h}`;
  return (
    <g stroke="#ffffff" strokeOpacity="0.9" strokeWidth="1.2" strokeLinejoin="round">
      <polygon points={left} fill={`url(#${id}-left)`} />
      <polygon points={right} fill={`url(#${id}-right)`} />
      <polygon points={top} fill={`url(#${id}-top)`} />
      <path d={`M${cx - s * 0.7},${cy + h * 0.25} L${cx - s * 0.7},${cy + h * 0.8}`} stroke="#fff" strokeOpacity="0.7" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

function Thimble({ id, cx, by, r, h }: { id: string; cx: number; by: number; r: number; h: number }) {
  const tr = r * 0.84;
  const ry = r * 0.3;
  const ty = by - h;
  return (
    <g stroke="#ffffff" strokeOpacity="0.9" strokeWidth="1.2">
      <path
        d={`M${cx - tr},${ty} L${cx - r},${by} A${r},${ry} 0 0 0 ${cx + r},${by} L${cx + tr},${ty} Z`}
        fill={`url(#${id}-right)`}
      />
      <path
        d={`M${cx - tr},${ty} L${cx - r},${by} A${r},${ry} 0 0 0 ${cx},${by + ry} L${cx},${ty + tr * 0.3} Z`}
        fill={`url(#${id}-left)`}
        stroke="none"
      />
      <ellipse cx={cx} cy={ty} rx={tr} ry={tr * 0.3} fill={`url(#${id}-top)`} />
      <path d={`M${cx - r * 0.62},${ty + h * 0.2} L${cx - r * 0.7},${by - h * 0.12}`} stroke="#fff" strokeOpacity="0.75" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

function Cylinder({ id, cx, cy, r, h, rot }: { id: string; cx: number; cy: number; r: number; h: number; rot: number }) {
  const ry = r * 0.42;
  return (
    <g transform={`rotate(${rot} ${cx} ${cy})`} stroke="#ffffff" strokeOpacity="0.9" strokeWidth="1.1">
      <path
        d={`M${cx - r},${cy - h / 2} L${cx - r},${cy + h / 2} A${r},${ry} 0 0 0 ${cx + r},${cy + h / 2} L${cx + r},${cy - h / 2} Z`}
        fill={`url(#${id}-right)`}
      />
      <ellipse cx={cx} cy={cy - h / 2} rx={r} ry={ry} fill={`url(#${id}-top)`} />
    </g>
  );
}

function IceArt({ type }: { type: IceKey }) {
  const id = `ice-${type}`;
  let shapes: ReactNode = null;

  if (type === "gourmet") {
    shapes = (
      <>
        <Thimble id={id} cx={110} by={200} r={42} h={64} />
        <Thimble id={id} cx={205} by={186} r={50} h={74} />
        <Thimble id={id} cx={160} by={226} r={34} h={50} />
      </>
    );
  } else if (type === "dice") {
    shapes = (
      <>
        <IsoBox id={id} cx={120} cy={150} s={46} h={54} />
        <IsoBox id={id} cx={204} cy={150} s={46} h={54} />
        <IsoBox id={id} cx={162} cy={98} s={46} h={54} />
      </>
    );
  } else if (type === "cubelet") {
    const rnd = mulberry32(7);
    const items = Array.from({ length: 9 }, (_, i) => ({
      cx: 92 + (i % 3) * 66 + (rnd() - 0.5) * 18,
      cy: 92 + Math.floor(i / 3) * 44 + (rnd() - 0.5) * 10,
    }));
    shapes = items.map((p, i) => <IsoBox key={i} id={id} cx={r1(p.cx)} cy={r1(p.cy)} s={26} h={14} k={0.62} />);
  } else if (type === "nugget") {
    const rnd = mulberry32(21);
    const items = Array.from({ length: 11 }, () => ({
      cx: 80 + rnd() * 170,
      cy: 90 + rnd() * 110,
      r: 13 + rnd() * 7,
      h: 18 + rnd() * 18,
      rot: (rnd() - 0.5) * 160,
    }));
    items.sort((a, b) => a.cy - b.cy);
    shapes = items.map((p, i) => (
      <Cylinder key={i} id={id} cx={r1(p.cx)} cy={r1(p.cy)} r={r1(p.r)} h={r1(p.h)} rot={r1(p.rot)} />
    ));
  } else if (type === "flake") {
    const rnd = mulberry32(99);
    const items = Array.from({ length: 34 }, () => {
      const cx = 70 + rnd() * 190;
      const cy = 110 + rnd() * 100 - Math.max(0, 60 - Math.abs(cx - 165) * 0.6);
      const n = 4 + Math.floor(rnd() * 3);
      const pts = Array.from({ length: n }, (_, j) => {
        const a = (j / n) * Math.PI * 2 + rnd() * 0.6;
        const rr = 7 + rnd() * 9;
        return `${r1(cx + Math.cos(a) * rr)},${r1(cy + Math.sin(a) * rr * 0.7)}`;
      }).join(" ");
      return { pts, shade: rnd() };
    });
    shapes = items.map((p, i) => (
      <polygon
        key={i}
        points={p.pts}
        fill={p.shade > 0.66 ? `url(#${id}-top)` : p.shade > 0.33 ? `url(#${id}-left)` : `url(#${id}-right)`}
        stroke="#fff"
        strokeOpacity="0.9"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    ));
  } else {
    const rnd = mulberry32(5);
    const items = Array.from({ length: 13 }, () => ({
      x: 70 + rnd() * 170,
      y: 80 + rnd() * 120,
      w: 34 + rnd() * 30,
      rot: (rnd() - 0.5) * 70,
      shade: rnd(),
    }));
    shapes = items.map((p, i) => (
      <g key={i} transform={`rotate(${r1(p.rot)} ${r1(p.x)} ${r1(p.y)})`}>
        <path
          d={`M${r1(p.x)},${r1(p.y)} q${r1(p.w / 2)},-9 ${r1(p.w)},-2 l-3,7 q${r1(-p.w / 2)},-7 ${r1(-p.w + 3)},1 Z`}
          fill={p.shade > 0.5 ? `url(#${id}-top)` : `url(#${id}-right)`}
          stroke="#fff"
          strokeOpacity="0.9"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </g>
    ));
  }

  return (
    <svg viewBox="0 0 320 260" className="sc-ice-art" role="img" aria-label={`${type} ice illustration`}>
      <IceDefs id={id} />
      <ellipse cx="160" cy="140" rx="150" ry="110" fill={`url(#${id}-glow)`} />
      <ellipse cx="160" cy="236" rx="110" ry="10" fill="#0B1B36" opacity="0.08" />
      {shapes}
    </svg>
  );
}

/* ═════════════════════════════════════════════
   THE GLASS: every ice type in one drink
   viewBox 800 × 620; the glass sits in the middle (x 240–560),
   with label gutters either side for the callouts.
═════════════════════════════════════════════ */
const GLASS_X = 140; // glass group offset inside the viewBox
const VB = { x: 92, y: 34, w: 616, h: 566 }; // cropped viewBox around the glass
const LABEL_W = 128; // label gutter width (viewBox units) on each side
const vbPct = (v: number, start: number, size: number) => r1(((v - start) / size) * 100);

const GLASS_BOKEH = (() => {
  const rnd = mulberry32(51);
  return Array.from({ length: 16 }, () => ({
    x: r1(VB.x + rnd() * VB.w),
    y: r1(VB.y + rnd() * 330),
    r: r1(10 + rnd() * 34),
    o: r1(0.12 + rnd() * 0.3),
  }));
})();

/** Top of the flake mound at a given x (glass coordinates). */
const moundTop = (x: number) => 252 - 58 * Math.max(0, 1 - ((x - 260) / 150) ** 2);

const GLASS_FLAKES = (() => {
  const rnd = mulberry32(314);
  return Array.from({ length: 58 }, () => {
    const cx = 122 + rnd() * 276;
    const top = moundTop(cx);
    const cy = top + 6 + rnd() * (262 - top);
    const n = 4 + Math.floor(rnd() * 3);
    const pts = Array.from({ length: n }, (_, j) => {
      const a = (j / n) * Math.PI * 2 + rnd() * 0.6;
      const rr = 7 + rnd() * 8;
      return `${r1(cx + Math.cos(a) * rr)},${r1(cy + Math.sin(a) * rr * 0.7)}`;
    }).join(" ");
    return { pts, cy, shade: rnd() };
  }).sort((a, b) => a.cy - b.cy);
})();

const GLASS_SCALE = (() => {
  const rnd = mulberry32(77);
  return Array.from({ length: 9 }, () => {
    const x = 175 + rnd() * 170;
    return { x: r1(x), y: r1(moundTop(x + 15) - 2 + rnd() * 8), w: r1(26 + rnd() * 16), rot: r1((rnd() - 0.5) * 70), shade: rnd() };
  });
})();

const GLASS_NUGGETS = (() => {
  const rnd = mulberry32(12);
  return Array.from({ length: 8 }, () => ({
    cx: r1(300 + (rnd() - 0.5) * 70),
    cy: r1(388 + (rnd() - 0.5) * 50),
    r: r1(8.5 + rnd() * 3.5),
    h: r1(12 + rnd() * 9),
    rot: r1((rnd() - 0.5) * 160),
  })).sort((a, b) => a.cy - b.cy);
})();

const GLASS_CUBELETS = (() => {
  const rnd = mulberry32(8);
  return Array.from({ length: 7 }, () => ({
    cx: r1(358 + (rnd() - 0.5) * 50),
    cy: r1(328 + (rnd() - 0.5) * 40),
    s: r1(11 + rnd() * 3),
  })).sort((a, b) => a.cy - b.cy);
})();

const GLASS_BUBBLES = (() => {
  const rnd = mulberry32(3);
  return Array.from({ length: 14 }, () => ({
    x: r1(130 + rnd() * 260),
    y: r1(440 + rnd() * 70),
    r: r1(1.4 + rnd() * 2.2),
    delay: r1(rnd() * 6),
    dur: r1(4 + rnd() * 3),
  }));
})();

/** Callouts: point on the ice (viewBox coords) and which side the label sits. */
const GLASS_LABELS: { key: IceKey; label: string; x: number; y: number; side: "l" | "r" }[] = [
  { key: "flake", label: "Flake", x: GLASS_X + 150, y: 222, side: "l" },
  { key: "dice", label: "Dice", x: GLASS_X + 182, y: 352, side: "l" },
  { key: "gourmet", label: "Super Cube", x: GLASS_X + 182, y: 468, side: "l" },
  { key: "scale", label: "Scale", x: GLASS_X + 318, y: 200, side: "r" },
  { key: "cubelet", label: "Cubelet", x: GLASS_X + 362, y: 330, side: "r" },
  { key: "nugget", label: "Nugget", x: GLASS_X + 318, y: 392, side: "r" },
  { key: "gourmet", label: "Square Gourmet", x: GLASS_X + 352, y: 450, side: "r" },
];

function IceGlass({ onPick }: { onPick: (k: IceKey) => void }) {
  const [focus, setFocus] = useState<IceKey | null>(null);
  const id = "gl";

  return (
    <figure className="sc-glass" data-focus={focus ?? undefined}>
      <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} role="img" aria-label="A glass holding all six Scotsman ice types: Super Cube and square gourmet, dice, cubelet, nugget, flake and scale ice">
        <IceDefs id={id} />
        <defs>
          <clipPath id="gl-inside">
            <path d="M104,72 L128,520 A132,15 0 0 0 392,520 L416,72 Z" />
          </clipPath>
          <clipPath id="gl-liquid">
            <rect x="0" y="252" width="520" height="300" />
          </clipPath>
          <linearGradient id="gl-amber" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFC25A" stopOpacity="0.78" />
            <stop offset="0.5" stopColor="#E3841F" stopOpacity="0.86" />
            <stop offset="1" stopColor="#9E4A0C" stopOpacity="0.94" />
          </linearGradient>
          <linearGradient id="gl-wall" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="0.12" stopColor="#ffffff" stopOpacity="0.08" />
            <stop offset="0.85" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.45" />
          </linearGradient>
          <linearGradient id="gl-base" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#cfe8f6" stopOpacity="0.55" />
          </linearGradient>
          <radialGradient id="gl-bokeh" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFC56E" stopOpacity="1" />
            <stop offset="0.6" stopColor="#F0A040" stopOpacity="0.5" />
            <stop offset="1" stopColor="#F0A040" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="gl-warm" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#F6B04A" stopOpacity="0.55" />
            <stop offset="1" stopColor="#F6B04A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* warm bar lights behind the glass */}
        {GLASS_BOKEH.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="url(#gl-bokeh)" opacity={b.o} />
        ))}
        {/* bar top + warm glow + shadow below the glass */}
        <line x1={VB.x} y1="548" x2={VB.x + VB.w} y2="548" stroke="#F0A040" strokeOpacity="0.18" />
        <ellipse cx="400" cy="562" rx="260" ry="34" fill="url(#gl-warm)" />
        <ellipse cx="400" cy="560" rx="150" ry="10" fill="#000" opacity="0.35" />

        <g transform={`translate(${GLASS_X} 0)`}>
          {/* back wall tint */}
          <path d="M104,72 L128,520 A132,15 0 0 0 392,520 L416,72 Z" fill="#cfe6f5" opacity="0.10" />

          <g clipPath="url(#gl-inside)">
            {/* liquid body */}
            <rect x="0" y="252" width="520" height="300" fill="url(#gl-amber)" />

            {/* submerged ice: back to front */}
            <g className="gl-g gl-gourmet">
              <Thimble id={id} cx={185} by={505} r={50} h={72} />
              <g transform="rotate(-12 300 470)">
                <Thimble id={id} cx={300} by={500} r={40} h={58} />
              </g>
              <g transform="rotate(-8 352 440)">
                <IsoBox id={id} cx={352} cy={422} s={30} h={36} />
              </g>
            </g>
            <g className="gl-g gl-nugget">
              {GLASS_NUGGETS.map((n, i) => (
                <Cylinder key={i} id={id} cx={n.cx} cy={n.cy} r={n.r} h={n.h} rot={n.rot} />
              ))}
            </g>
            <g className="gl-g gl-dice">
              <IsoBox id={id} cx={165} cy={345} s={30} h={34} />
              <IsoBox id={id} cx={228} cy={360} s={30} h={34} />
              <IsoBox id={id} cx={196} cy={308} s={30} h={34} />
            </g>
            <g className="gl-g gl-cubelet">
              {GLASS_CUBELETS.map((c, i) => (
                <IsoBox key={i} id={id} cx={c.cx} cy={c.cy} s={c.s} h={7} k={0.62} />
              ))}
            </g>

            {/* liquid wash over the submerged ice */}
            <rect x="0" y="252" width="520" height="300" fill="#E3841F" opacity="0.10" />

            {/* rising bubbles */}
            <g clipPath="url(#gl-liquid)">
              {GLASS_BUBBLES.map((b, i) => (
                <circle
                  key={i}
                  className="gl-bubble"
                  cx={b.x}
                  cy={b.y}
                  r={b.r}
                  style={{ animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }}
                />
              ))}
            </g>

            {/* surface */}
            <ellipse cx="260" cy="252" rx="147" ry="15" fill="#FFD48A" opacity="0.75" />

            {/* floating flake mound + scale ice on top */}
            <g className="gl-float">
              <g className="gl-g gl-flake">
                {GLASS_FLAKES.map((f, i) => (
                  <polygon
                    key={i}
                    points={f.pts}
                    fill={f.shade > 0.35 ? `url(#${id}-top)` : `url(#${id}-left)`}
                    stroke="#fff"
                    strokeOpacity="0.9"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                ))}
              </g>
              <g className="gl-g gl-scale">
                {GLASS_SCALE.map((p, i) => (
                  <g key={i} transform={`rotate(${p.rot} ${p.x} ${p.y})`}>
                    <path
                      d={`M${p.x},${p.y} q${r1(p.w / 2)},-9 ${p.w},-2 l-3,7 q${r1(-p.w / 2)},-7 ${r1(-p.w + 3)},1 Z`}
                      fill={p.shade > 0.5 ? `url(#${id}-top)` : `url(#${id}-right)`}
                      stroke="#fff"
                      strokeOpacity="0.95"
                      strokeWidth="1"
                      strokeLinejoin="round"
                    />
                  </g>
                ))}
              </g>
            </g>
          </g>

          {/* glass: walls, cut-crystal base, rim, highlights */}
          <path d="M100,70 L125,555 A135,16 0 0 0 395,555 L420,70" fill="url(#gl-wall)" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="2" />
          <path d="M128,520 A132,15 0 0 0 392,520 L395,555 A135,16 0 0 1 125,555 Z" fill="url(#gl-base)" />
          <path
            d="M140,528 L170,552 L200,530 L230,554 L260,532 L290,554 L320,530 L350,552 L380,528"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.9"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <ellipse cx="260" cy="70" rx="160" ry="20" fill="none" stroke="#ffffff" strokeOpacity="0.95" strokeWidth="2.4" />
          <path d="M100,70 A160,20 0 0 1 420,70" fill="none" stroke="#9fb9cc" strokeOpacity="0.35" strokeWidth="1.2" />
          <path d="M118,104 L140,500" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="7" strokeLinecap="round" />
          <path d="M133,120 L148,330" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M398,110 L382,480" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
          <circle cx="402" cy="78" r="3" fill="#fff" className="gl-sparkle" />
        </g>

        {/* leader lines */}
        <g className="gl-leaders">
          {GLASS_LABELS.map((l, i) => (
            <g key={i} className={`gl-lead gl-lead-${l.key}`}>
              <line
                x1={l.side === "l" ? VB.x + LABEL_W + 4 : l.x}
                y1={l.y}
                x2={l.side === "l" ? l.x : VB.x + VB.w - LABEL_W - 4}
                y2={l.y}
                stroke="#ffffff"
                strokeOpacity="0.4"
                strokeWidth="1.2"
                strokeDasharray="3 4"
              />
              <circle cx={l.x} cy={l.y} r="5" fill={TYPE_COLOR[l.key]} stroke="#fff" strokeWidth="2" />
            </g>
          ))}
        </g>
      </svg>

      {GLASS_LABELS.map((l, i) => (
        <button
          key={i}
          type="button"
          className={`sc-glass-label sc-glass-label-${l.side}`}
          style={{ top: `${vbPct(l.y, VB.y, VB.h)}%`, width: `${vbPct(VB.x + LABEL_W, VB.x, VB.w)}%` }}
          onMouseEnter={() => setFocus(l.key)}
          onMouseLeave={() => setFocus(null)}
          onFocus={() => setFocus(l.key)}
          onBlur={() => setFocus(null)}
          onClick={() => onPick(l.key)}
        >
          <i style={{ background: TYPE_COLOR[l.key] }} />
          {l.label}
        </button>
      ))}

      <figcaption className="sc-glass-chips">
        {ICE_TYPES.map((t) => (
          <button key={t.key} type="button" onClick={() => onPick(t.key)}>
            <i style={{ background: TYPE_COLOR[t.key] }} />
            {t.name}
          </button>
        ))}
      </figcaption>
    </figure>
  );
}

/* Gourmet cube sizes, drawn to true relative scale (2.8 px per mm). */
const SECTORS = [
  { name: "Cafés & Coffee Shops", img: "cafes-coffee-shops" },
  { name: "Catering, Restaurants & Hotels", img: "catering-restaurants-hotels" },
  { name: "Pubs, Bars & Nightclubs", img: "pubs-bars-nightclubs" },
  { name: "QSR & Fast Food Outlets", img: "qsr-fast-food" },
  { name: "Fisheries & Food Producers", img: "fisheries-food-producers" },
  { name: "Hospitals, Hospices & Care Homes", img: "hospitals-care-homes" },
  { name: "Supermarkets & Farmers Markets", img: "supermarkets-farmers-markets" },
  { name: "Schools, Colleges & Universities", img: "schools-colleges-universities" },
  { name: "Medical & Laboratory", img: "medical-laboratory" },
];

const GOURMET_SIZES = [
  { name: "Small", g: 8, d: 21, h: 25 },
  { name: "Medium", g: 20, d: 30, h: 34 },
  { name: "Large", g: 39, d: 38, h: 41 },
  { name: "Extra Large", g: 60, d: 44, h: 46 },
];
const MM = 2.8;

function SizeThimble({ d, h }: { d: number; h: number }) {
  const r = (d * MM) / 2;
  const hh = h * MM;
  return (
    <svg viewBox="0 0 140 190" className="sc-size-svg" aria-hidden>
      <IceDefs id="size" />
      <Thimble id="size" cx={70} by={176 - r * 0.3} r={r} h={hh} />
    </svg>
  );
}

function SizeSquare() {
  const s = 30 * MM;
  const x = 70 - s / 2 - 6;
  const by = 176;
  return (
    <svg viewBox="0 0 140 190" className="sc-size-svg" aria-hidden>
      <IceDefs id="sq" />
      <g stroke="#fff" strokeOpacity="0.9" strokeWidth="1.2" strokeLinejoin="round">
        <path d={`M${x + s},${by - s} l12,-10 v${s} l-12,10 Z`} fill="url(#sq-right)" />
        <path d={`M${x},${by - s} l12,-10 h${s} l-12,10 Z`} fill="url(#sq-top)" />
        <rect x={x} y={by - s} width={s} height={s} rx="7" fill="url(#sq-left)" />
        <path d={`M${x + 12},${by - s + 14} v${s - 30}`} stroke="#fff" strokeOpacity="0.75" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/* ═════════════════════════════════════════════
   HERO: frost particles + 3D glass cubes
═════════════════════════════════════════════ */
function FrostCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rnd = mulberry32(42);
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;

    const N = 90;
    const parts = Array.from({ length: N }, () => ({
      x: rnd(),
      y: rnd(),
      r: 0.5 + rnd() * 1.9,
      v: 0.00008 + rnd() * 0.00022,
      sway: rnd() * Math.PI * 2,
      a: 0.15 + rnd() * 0.6,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        if (!reduce) {
          p.y -= p.v * 16;
          if (p.y < -0.02) {
            p.y = 1.02;
            p.x = rnd();
          }
        }
        const x = (p.x + Math.sin(t * 0.0004 + p.sway) * 0.008) * w;
        const y = p.y * h;
        ctx.beginPath();
        ctx.fillStyle = `rgba(214,240,255,${p.a})`;
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (t: number) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(canvas);

    if (reduce) draw(0);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="sc-frost" aria-hidden />;
}

function GlassCube({ size, x, y, delay, dur }: { size: number; x: string; y: string; delay: number; dur: number }) {
  return (
    <div
      className="sc-cube"
      style={{ ["--s" as string]: `${size}px`, left: x, top: y, animationDelay: `${delay}s` }}
      aria-hidden
    >
      <div className="sc-cube-in" style={{ animationDuration: `${dur}s`, animationDelay: `${-delay * 3}s` }}>
        <i className="f1" />
        <i className="f2" />
        <i className="f3" />
        <i className="f4" />
        <i className="f5" />
        <i className="f6" />
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════
   ENQUIRY MODAL
═════════════════════════════════════════════ */
interface EnquiryTarget {
  name: string;
  code: string;
}

function EnquiryModal({ target, onClose }: { target: EnquiryTarget; onClose: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", company: "", phone: "", message: "" });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch(ENQUIRY_API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, product: target.code }),
      });
      if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
      setSubmitted(true);
    } catch (err) {
      console.error("Enquiry send failed:", err);
      setError("Your enquiry didn’t send. Please try again, or contact us directly.");
    } finally {
      setSending(false);
    }
  };

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="sc-modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Scotsman enquiry">
      <div className="sc-modal" onClick={(e) => e.stopPropagation()}>
        <button className="sc-modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        {submitted ? (
          <div className="sc-modal-success">
            <div className="sc-modal-tick">✓</div>
            <h3>Enquiry received</h3>
            <p>
              Thanks. We’ll reply within one business day with pricing and availability for{" "}
              <strong>{target.name}</strong>.
            </p>
            <button className="sc-btn sc-btn-solid" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          <>
            <span className="sc-eyebrow sc-eyebrow-dark">Scotsman enquiry</span>
            <h3 className="sc-modal-title">{target.name}</h3>
            <form onSubmit={submit} className="sc-form">
              <div className="sc-form-row">
                <label>
                  Full name *
                  <input required placeholder="Your name" value={form.name} onChange={set("name")} />
                </label>
                <label>
                  Email *
                  <input type="email" required placeholder="you@company.com" value={form.email} onChange={set("email")} />
                </label>
              </div>
              <div className="sc-form-row">
                <label>
                  Company
                  <input placeholder="Venue or company" value={form.company} onChange={set("company")} />
                </label>
                <label>
                  Phone
                  <input placeholder="+44…" value={form.phone} onChange={set("phone")} />
                </label>
              </div>
              <label>
                Your requirements
                <textarea
                  rows={4}
                  placeholder="Venue type, ice needed per day, space available, water and drain access…"
                  value={form.message}
                  onChange={set("message")}
                />
              </label>
              {error && <p className="sc-form-error">{error}</p>}
              <button type="submit" className="sc-btn sc-btn-solid sc-btn-full" disabled={sending}>
                {sending ? "Sending…" : "Send enquiry →"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════
   PAGE
═════════════════════════════════════════════ */
export default function ScotsmanIceContent() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<IceKey>("gourmet");
  const [filter, setFilter] = useState<"all" | IceKey>("all");
  const [need, setNeed] = useState(0);
  const [hoverType, setHoverType] = useState<IceKey | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [enquiry, setEnquiry] = useState<EnquiryTarget | null>(null);

  const ice = ICE_TYPES.find((t) => t.key === active) ?? ICE_TYPES[0];
  const machines = useMemo(
    () => MACHINES.filter((m) => filter === "all" || m.type === filter),
    [filter]
  );
  const matchCount = machines.filter((m) => m.prod >= need).length;

  /* Reveal-on-scroll */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = root.querySelectorAll<HTMLElement>(".sc-reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const pickIceType = (k: IceKey) => {
    setActive(k);
    document.getElementById("ice-types")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const showMachinesFor = (k: IceKey) => {
    if (RANGE_FILTERS.some((f) => f.key === k)) {
      setFilter(k);
      document.getElementById("range")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      setEnquiry({ name: `${ice.name} machines (${ice.series.join(", ")})`, code: `Scotsman — ${ice.name} (${ice.series.join(", ")})` });
    }
  };

  const onTabKey = (e: ReactKeyboardEvent, idx: number) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1;
    const next = ICE_TYPES[(idx + dir + ICE_TYPES.length) % ICE_TYPES.length];
    setActive(next.key);
    document.getElementById(`sc-tab-${next.key}`)?.focus();
  };

  return (
    <div ref={rootRef} className="sc-root">
      {/* ─────────────── HERO ─────────────── */}
      <section className="sc-hero" id="top">
        <div className="sc-hero-bg" aria-hidden />
        <FrostCanvas />
        <div className="sc-hero-grid sc-wrap">
          <div className="sc-hero-copy">
            <div className="sc-lockup">
              <Image
                src="/scotsman/scotsman-logo.jpg"
                alt="Scotsman"
                width={320}
                height={213}
                className="sc-lockup-logo"
                loading="eager"
              />
              <span className="sc-lockup-div" />
              <span className="sc-lockup-text">
                Distribution partner
                <strong>ILK Technology</strong>
              </span>
            </div>
            <h1 className="sc-hero-title">
              The <span className="sc-ice-text">perfect ice</span> for every pour.
            </h1>
            <p className="sc-hero-body">
              Scotsman makes the ice behind the UK’s best bars, kitchens, fish counters and laboratories.
              Gourmet, dice, cubelet, nugget, flake and scale ice, from compact undercounter cubers to
              machines making 2.5 tonnes a day. Supplied, specified and supported by ILK Technology.
            </p>
            <div className="sc-hero-cta">
              <a href="#ice-types" className="sc-btn sc-btn-ice">
                Find your ice type
                <span aria-hidden>↓</span>
              </a>
              <a href="#range" className="sc-btn sc-btn-ghost">
                Explore the range
              </a>
            </div>
          </div>

          <div className="sc-hero-visual" aria-hidden>
            <div className="sc-portal">
              <div className="sc-portal-ring" />
              <div className="sc-portal-ring sc-portal-ring-2" />
              <div className="sc-portal-disc">
                <Image
                  src="/scotsman/ec-127.jpg"
                  alt=""
                  width={240}
                  height={312}
                  className="sc-portal-img"
                  loading="eager"
                />
              </div>
              <div className="sc-hero-chip sc-hero-chip-a">
                <span>EC 127</span>
                <strong>70 kg</strong>
                <em>ice per day</em>
              </div>
              <div className="sc-hero-chip sc-hero-chip-b">
                <span>XSafe</span>
                <strong>24/7</strong>
                <em>natural sanitation</em>
              </div>
            </div>
            <GlassCube size={86} x="2%" y="8%" delay={0} dur={18} />
            <GlassCube size={58} x="80%" y="2%" delay={1.2} dur={22} />
            <GlassCube size={70} x="86%" y="62%" delay={0.6} dur={20} />
            <GlassCube size={44} x="24%" y="88%" delay={1.8} dur={16} />
            <GlassCube size={34} x="58%" y="88%" delay={2.4} dur={14} />
          </div>
        </div>

        <div className="sc-wrap">
          <dl className="sc-stats">
            <div>
              <dt>Ice types</dt>
              <dd>6</dd>
            </div>
            <div>
              <dt>Kg of ice per day</dt>
              <dd>
                25<span>–</span>2,500
              </dd>
            </div>
            <div>
              <dt>EcoX natural refrigerant</dt>
              <dd>R290</dd>
            </div>
            <div>
              <dt>XSafe sanitation</dt>
              <dd>24/7</dd>
            </div>
          </dl>
        </div>

        <svg className="sc-hero-edge" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden>
          <path d="M0,48 C180,78 360,18 540,34 C720,50 900,78 1080,58 C1260,38 1350,22 1440,30 L1440,80 L0,80 Z" fill={FROST} />
        </svg>
      </section>

      {/* ─────────────── TICKER ─────────────── */}
      <div className="sc-ticker" aria-hidden>
        <div className="sc-ticker-track">
          {[0, 1].map((k) => (
            <div key={k} className="sc-ticker-set">
              {["Super Cube", "Square Gourmet — New 2026", "Dice", "Superdice", "Cubelet", "Nugget", "Flake", "Superflake", "Scale", "XSafe 24/7", "R290 EcoX", "XWave connectivity"].map((t) => (
                <span key={t}>
                  {t}
                  <i>✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ─────────────── ABOUT SCOTSMAN ─────────────── */}
      <section className="sc-about sc-wrap" id="about">
        <div className="sc-about-copy sc-reveal">
          <p className="sc-eyebrow">About Scotsman</p>
          <h2 className="sc-h2">Scotsman Ice Systems</h2>
          <p className="sc-about-lead">
            Scotsman is the world’s leading ice machine manufacturer for one reason: no other company understands
            the vital role ice plays in so many businesses as they do.
          </p>
          <p>
            From hotels, restaurants, bars, supermarkets and fast-food outlets to hospitals, laboratories, fisheries
            and food processing facilities, Scotsman machines help keep operations running smoothly.
          </p>
          <p>
            Scotsman provides a dependable supply of cubes, flake, superflake, scale, nugget and gourmet ice, from a
            single cube to 10 tons a day. That’s why Scotsman is clearly the Ice the World Demands.
          </p>
        </div>
        <aside className="sc-history sc-reveal" aria-label="Scotsman history">
          <div className="sc-history-logo">
            <Image src="/scotsman/scotsman-logo.jpg" alt="Scotsman" width={320} height={213} />
          </div>
          <p className="sc-history-kicker">Since the</p>
          <p className="sc-history-year">1950s</p>
          <p className="sc-history-text">
            In the 1950s, Scotsman Ice Systems pioneered affordable, reliable ice-making machines. More than half a
            century of research, innovation and outstanding customer service has kept them at the forefront.
          </p>
          <p className="sc-history-today">Today, Scotsman remains the UK’s largest ice machine distributor.</p>
        </aside>
      </section>

      {/* ─────────────── SECTORS ─────────────── */}
      <section className="sc-sectors sc-wrap" id="sectors">
        <div className="sc-head sc-reveal">
          <p className="sc-eyebrow">Who relies on Scotsman</p>
          <h2 className="sc-h2">The sectors that rely on ice</h2>
        </div>
        <div className="sc-sectors-grid">
          {SECTORS.map((sec, i) => (
            <figure key={sec.img} className="sc-sector sc-reveal" style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
              <div className="sc-sector-img">
                <Image src={`/scotsman/sectors/${sec.img}.jpg`} alt="" width={560} height={560} sizes="(max-width: 680px) 50vw, 400px" />
              </div>
              <figcaption>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {sec.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ─────────────── INTRO ─────────────── */}
      <section className="sc-intro sc-wrap">
        <div className="sc-intro-text">
          <div className="sc-intro-q sc-reveal">
            <p className="sc-eyebrow">What’s your ice type?</p>
            <h2>
              Ice is just frozen water, right?
              <span> Wrong.</span>
            </h2>
          </div>
          <div className="sc-intro-a sc-reveal">
            <p>
              You can pour any ice into a drink and chill it. But will it present the drink at its best and
              protect its quality? Every ice type has a different shape, hardness and melt rate, and each one
              has its own range of Scotsman machines.
            </p>
            <p>
              The right ice type for your business gets the most from your ice maker. You work more efficiently
              and run a more profitable service. As Scotsman’s distribution partner, ILK Technology helps you
              choose it, size it and install it.
            </p>
          </div>
        </div>
        <div className="sc-intro-glass sc-reveal">
          <IceGlass onPick={pickIceType} />
        </div>
      </section>

      {/* ─────────────── ICE TYPE EXPLORER ─────────────── */}
      <section className="sc-explorer" id="ice-types">
        <div className="sc-wrap">
          <div className="sc-head sc-reveal">
            <p className="sc-eyebrow">Ice type explorer</p>
            <h2 className="sc-h2">Six ice types. One for every job.</h2>
            <p className="sc-lede">Pick an ice type to see what it’s best at, how fast it melts, and which Scotsman machines make it.</p>
          </div>

          <div className="sc-ex sc-reveal">
            <div className="sc-ex-tabs" role="tablist" aria-label="Ice types" aria-orientation="vertical">
              {ICE_TYPES.map((t, i) => (
                <button
                  key={t.key}
                  id={`sc-tab-${t.key}`}
                  role="tab"
                  aria-selected={active === t.key}
                  aria-controls="sc-ex-panel"
                  tabIndex={active === t.key ? 0 : -1}
                  className={`sc-ex-tab ${active === t.key ? "is-active" : ""}`}
                  onClick={() => setActive(t.key)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  style={{ ["--c" as string]: TYPE_COLOR[t.key] }}
                >
                  <span className="sc-ex-num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="sc-ex-name">
                    {t.name}
                    <small>{t.sub}</small>
                  </span>
                  <span className="sc-ex-dot" />
                </button>
              ))}
            </div>

            <div className="sc-ex-panel" id="sc-ex-panel" role="tabpanel" aria-labelledby={`sc-tab-${ice.key}`} key={ice.key}>
              <div className="sc-ex-art">
                <IceArt type={ice.key} />
                {ice.badge && <span className="sc-new">{ice.badge}</span>}
              </div>
              <div className="sc-ex-info">
                <div className="sc-ex-title">
                  <span className="sc-type-dot" style={{ background: TYPE_COLOR[ice.key] }} />
                  <h3>{ice.name}</h3>
                </div>
                <p className="sc-ex-body">{ice.body}</p>

                <div className="sc-ex-meters">
                  <div className="sc-meter">
                    <div className="sc-meter-hd">
                      <span>Melt rate</span>
                      <strong>{ice.meltLabel}</strong>
                    </div>
                    <div className="sc-meter-bar" aria-label={`Melt resistance ${ice.melt} of 5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <i key={n} className={n <= ice.melt ? "on" : ""} />
                      ))}
                    </div>
                    <div className="sc-meter-ends">
                      <span>Melts fast</span>
                      <span>Lasts longest</span>
                    </div>
                  </div>
                  <div className="sc-ex-output">
                    <span>Machine output</span>
                    <strong>{ice.output}</strong>
                  </div>
                </div>

                <dl className="sc-ex-facts">
                  {ice.facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="sc-ex-best">
                  <span>Best for</span>
                  <ul>
                    {ice.bestFor.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>

                <div className="sc-ex-foot">
                  <div className="sc-ex-series">
                    <span>Scotsman series</span>
                    <div>
                      {ice.series.map((s) => (
                        <code key={s}>{s}</code>
                      ))}
                    </div>
                  </div>
                  <button className="sc-btn sc-btn-solid" onClick={() => showMachinesFor(ice.key)}>
                    {RANGE_FILTERS.some((f) => f.key === ice.key) ? "See matching machines →" : "Enquire about this ice →"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── SIZES TO SCALE ─────────────── */}
      <section className="sc-sizes sc-wrap">
        <div className="sc-sizes-head sc-reveal">
          <div>
            <p className="sc-eyebrow">Drawn to scale</p>
            <h2 className="sc-h2">The gourmet family</h2>
          </div>
          <p className="sc-lede">
            Scotsman’s thimble-shaped Super Cube comes in four sizes, from an 8 g small to a 60 g extra large.
            The new square gourmet cube arrives with the EXS series for 2026.
          </p>
        </div>
        <div className="sc-sizes-row sc-reveal">
          {GOURMET_SIZES.map((s) => (
            <figure key={s.name} className="sc-size">
              <SizeThimble d={s.d} h={s.h} />
              <figcaption>
                <strong>{s.name}</strong>
                <span>{s.g} g</span>
                <em>
                  Ø {s.d} × H {s.h} mm
                </em>
              </figcaption>
            </figure>
          ))}
          <figure className="sc-size sc-size-new">
            <span className="sc-size-flag">New 2026</span>
            <SizeSquare />
            <figcaption>
              <strong>Square Gourmet</strong>
              <span>24 g</span>
              <em>30 × 30 mm · EXS series</em>
            </figcaption>
          </figure>
          <div className="sc-ruler" aria-hidden>
            {Array.from({ length: 41 }, (_, i) => (
              <i key={i} className={i % 10 === 0 ? "major" : i % 5 === 0 ? "mid" : ""} />
            ))}
          </div>
        </div>
        <div className="sc-exs sc-reveal">
          <div className="sc-exs-copy">
            <span className="sc-new sc-new-inline">New for 2026</span>
            <h3>EXS Square Gourmet</h3>
            <p>
              Self-contained square-cube makers with built-in storage, a waste water pump and XSafe sanitation,
              running on R290 refrigerant.
            </p>
          </div>
          <div className="sc-exs-models">
            {(
              [
                ["EXS 87", "44 kg/day", "17 kg bin", "/scotsman/specs/exs-87-spec-sheet.pdf"],
                ["EXS 107", "50 kg/day", "18 kg bin", "/scotsman/specs/exs-107-spec-sheet.pdf"],
                ["EXS 167", "77 kg/day", "33 kg bin", "/scotsman/specs/exs-167-spec-sheet.pdf"],
              ] as const
            ).map(([m, p, b, spec]) => (
              <div key={m} className="sc-exs-model">
                <strong>{m}</strong>
                <span>{p}</span>
                <em>{b}</em>
                <div className="sc-exs-actions">
                  <button type="button" onClick={() => setEnquiry({ name: `Scotsman ${m} Square Gourmet`, code: `Scotsman ${m}` })}>
                    Enquire →
                  </button>
                  {spec && (
                    <a href={spec} download aria-label={`Download the Scotsman ${m} spec sheet (PDF)`}>
                      Spec sheet ↓
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── THE RANGE ─────────────── */}
      <section className="sc-range" id="range">
        <div className="sc-wrap">
          <div className="sc-head sc-reveal">
            <p className="sc-eyebrow">Self-contained ice makers</p>
            <h2 className="sc-h2">Find the machine for your service</h2>
            <p className="sc-lede">
              Undercounter and freestanding machines with the storage bin built in. Plug in, plumb in, and make ice.
            </p>
          </div>

          <div className="sc-range-tools sc-reveal">
            <div className="sc-filters" role="group" aria-label="Filter by ice type">
              {RANGE_FILTERS.map((f) => (
                <button
                  key={f.key}
                  className={`sc-filter ${filter === f.key ? "is-active" : ""}`}
                  aria-pressed={filter === f.key}
                  onClick={() => setFilter(f.key)}
                >
                  {f.key !== "all" && <span className="sc-type-dot" style={{ background: TYPE_COLOR[f.key] }} />}
                  {f.label}
                </button>
              ))}
            </div>

            <div className="sc-need">
              <label htmlFor="sc-need">
                Ice needed per day
                <strong>{need === 0 ? "Any" : `${need} kg+`}</strong>
              </label>
              <input
                id="sc-need"
                type="range"
                min={0}
                max={200}
                step={5}
                value={need}
                onChange={(e) => setNeed(Number(e.target.value))}
                style={{ ["--p" as string]: `${(need / 200) * 100}%` }}
              />
              <p className="sc-need-out" aria-live="polite">
                {need === 0 ? (
                  <>Drag to set your daily ice need.</>
                ) : matchCount > 0 ? (
                  <>
                    <b>{matchCount}</b> {matchCount === 1 ? "machine makes" : "machines make"} enough. Plan about{" "}
                    <b>{Math.round(need / 2)} kg</b> of storage.
                  </>
                ) : (
                  <>None here. See the modular range below, up to 2,500 kg a day.</>
                )}
              </p>
            </div>
          </div>

          <div className="sc-cards">
            {machines.map((m, i) => {
              const ok = m.prod >= need;
              return (
                <article
                  key={`${filter}-${m.id}`}
                  className={`sc-card ${ok ? "" : "is-dim"}`}
                  style={{ animationDelay: `${i * 50}ms`, ["--c" as string]: TYPE_COLOR[m.type] }}
                >
                  <div className="sc-card-stage">
                    <span className="sc-card-type">
                      <span className="sc-type-dot" style={{ background: TYPE_COLOR[m.type] }} />
                      {m.type === "flake" ? "Flake" : TYPE_NAME[m.type]}
                    </span>
                    {m.features.includes("PWD pump") && <span className="sc-card-pwd">Drain pump</span>}
                    <div className="sc-card-img">
                      <Image src={m.img} alt={`Scotsman ${m.model} ice machine`} width={m.w} height={m.h} sizes="240px" />
                    </div>
                  </div>
                  <div className="sc-card-body">
                    <p className="sc-card-series">{m.series}</p>
                    <h3 className="sc-card-model">{m.model}</h3>
                    <p className="sc-card-cube">{m.cube}</p>

                    <div className="sc-card-prod">
                      <strong>{m.prod}</strong>
                      <span>
                        kg / 24h
                        {m.prodNote && <em>{m.prodNote}</em>}
                      </span>
                    </div>

                    <dl className="sc-card-specs">
                      <div>
                        <dt>Storage</dt>
                        <dd>{m.bin ? `${m.bin} kg` : "Built-in"}</dd>
                      </div>
                      <div>
                        <dt>Energy</dt>
                        <dd>{m.energy.toFixed(1)} kWh/24h</dd>
                      </div>
                      <div className="sc-span">
                        <dt>W × D × H</dt>
                        <dd>{m.dims} mm</dd>
                      </div>
                    </dl>

                    <div className="sc-card-feats">
                      {m.features
                        .filter((f) => f !== "PWD pump")
                        .map((f) => (
                          <span key={f}>{f}</span>
                        ))}
                    </div>

                    <a
                      className="sc-card-spec"
                      href={`/scotsman/specs/${m.id}-spec-sheet.pdf`}
                      download
                      aria-label={`Download the Scotsman ${m.model} spec sheet (PDF, ${m.specKb} KB)`}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
                        <path d="M14 3v5h5" />
                        <path d="M12 11v6" />
                        <path d="m9.5 14.5 2.5 2.5 2.5-2.5" />
                      </svg>
                      <span>
                        Download spec sheet
                        <em>PDF · {m.specKb} KB</em>
                      </span>
                    </a>
                    <button
                      className="sc-card-cta"
                      onClick={() => setEnquiry({ name: `Scotsman ${m.model}`, code: `Scotsman ${m.model}` })}
                    >
                      Enquire about {m.model}
                      <span aria-hidden>→</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="sc-footnote">
            Figures are maximum daily production for air-cooled models, from the Scotsman Product List 2026.
            Actual output depends on air and water temperature. All models 230 V / 50 Hz.
          </p>
        </div>
      </section>

      {/* ─────────────── FULL RANGE CHART ─────────────── */}
      <section className="sc-scale sc-wrap" id="full-range">
        <div className="sc-head sc-reveal">
          <p className="sc-eyebrow">The complete Scotsman range</p>
          <h2 className="sc-h2">From 25 kg to 2.5 tonnes a day</h2>
          <p className="sc-lede">
            Daily production of every Scotsman series, from a 25 kg undercounter cuber to a 2,500 kg superflake
            system. Hover over a series for details.
          </p>
        </div>

        <div className="sc-chart sc-reveal">
          <div className="sc-legend" role="list" aria-label="Ice type legend">
            {(Object.keys(TYPE_COLOR) as IceKey[]).map((k) => (
              <span
                key={k}
                role="listitem"
                className={`sc-legend-item ${hoverType && hoverType !== k ? "is-faded" : ""}`}
                onMouseEnter={() => setHoverType(k)}
                onMouseLeave={() => setHoverType(null)}
              >
                <i style={{ background: TYPE_COLOR[k] }} />
                {TYPE_NAME[k]}
              </span>
            ))}
          </div>

          <div className="sc-chart-plot">
            <div className="sc-chart-axis" aria-hidden>
              {TICKS.map((t) => (
                <span key={t} style={{ left: `${logPos(t)}%` }}>
                  {fmt(t)}
                </span>
              ))}
            </div>
            {SERIES_RANGES.map((s) => {
              const left = logPos(s.min);
              const right = logPos(s.max);
              const single = s.min === s.max;
              const faded = hoverType !== null && hoverType !== s.type;
              return (
                <div
                  key={s.name}
                  className={`sc-chart-row ${faded ? "is-faded" : ""}`}
                  tabIndex={0}
                  aria-label={`${s.name}, ${TYPE_NAME[s.type]} ice, ${single ? fmt(s.min) : `${fmt(s.min)} to ${fmt(s.max)}`} kg per day. ${s.note}`}
                >
                  <div className="sc-chart-label">
                    <strong>{s.name}</strong>
                    <span>{TYPE_NAME[s.type]}</span>
                  </div>
                  <div className="sc-chart-track">
                    {TICKS.map((t) => (
                      <i key={t} className="sc-grid" style={{ left: `${logPos(t)}%` }} />
                    ))}
                    {single ? (
                      <span className="sc-dot" style={{ left: `${left}%`, backgroundColor: TYPE_COLOR[s.type] }} />
                    ) : (
                      <span
                        className="sc-bar"
                        style={{ left: `${left}%`, width: `${r1(right - left)}%`, backgroundColor: TYPE_COLOR[s.type] }}
                      />
                    )}
                    <span className="sc-bar-val" style={{ left: `calc(${right}% + 10px)` }}>
                      {single ? fmt(s.min) : `${fmt(s.min)}–${fmt(s.max)}`}
                    </span>
                    <span className="sc-tip" style={{ left: `${r1(Math.min((left + right) / 2, 70))}%` }}>
                      <b>
                        <i style={{ background: TYPE_COLOR[s.type] }} />
                        {s.name} · {TYPE_NAME[s.type]}
                      </b>
                      <span>{single ? `${fmt(s.min)} kg/day` : `${fmt(s.min)} – ${fmt(s.max)} kg/day`}</span>
                      <em>{s.note}</em>
                    </span>
                  </div>
                </div>
              );
            })}
            <p className="sc-chart-unit">kg of ice per 24 hours (log scale)</p>
          </div>
        </div>
      </section>

      {/* ─────────────── PLANNING ─────────────── */}
      <section className="sc-plan">
        <div className="sc-plan-bg" aria-hidden />
        <div className="sc-wrap">
          <div className="sc-head sc-head-light sc-reveal">
            <p className="sc-eyebrow sc-eyebrow-ice">Once you know your ice</p>
            <h2 className="sc-h2">Plan where it goes and what it needs</h2>
            <p className="sc-lede">
              A good ice machine also needs a good installation. Plan these six things before it arrives, and our
              team will help with each one.
            </p>
          </div>
          <ol className="sc-steps">
            {PLAN_STEPS.map((s, i) => (
              <li key={s.title} className="sc-step sc-reveal" style={{ transitionDelay: `${i * 70}ms` }}>
                <div className="sc-step-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    {s.icon}
                  </svg>
                </div>
                <span className="sc-step-n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ─────────────── CATALOGUES ─────────────── */}
      <section className="sc-cats sc-wrap" id="catalogues">
        <div className="sc-head sc-reveal">
          <p className="sc-eyebrow">Downloads</p>
          <h2 className="sc-h2">Take the catalogues with you</h2>
        </div>
        <div className="sc-cat-grid">
          <a href="/scotsman/scotsman-ice-guide.pdf" download className="sc-cat sc-reveal">
            <div className="sc-book sc-book-guide">
              <span className="sc-book-brand">Scotsman</span>
              <div className="sc-book-art">
                <IceArt type="gourmet" />
              </div>
              <strong>Ice Guide</strong>
              <em>Your perfect ice partner</em>
            </div>
            <div className="sc-cat-info">
              <h3>Scotsman Ice Guide</h3>
              <p>Ice types, their uses and the ideal machines for each, plus advice on installation and storage.</p>
              <span className="sc-cat-meta">PDF · 20 pages · 1.9 MB</span>
              <span className="sc-cat-dl">Download ↓</span>
            </div>
          </a>
          <a href="/scotsman/scotsman-product-list-2026.pdf" download className="sc-cat sc-reveal">
            <div className="sc-book sc-book-list">
              <span className="sc-book-brand">Scotsman</span>
              <strong>Product List</strong>
              <b>2026</b>
              <div className="sc-book-lines">
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="sc-cat-info">
              <h3>Scotsman Product List 2026</h3>
              <p>Full specifications for every series: gourmet, dice, nugget, flake and scale ice makers, storage bins, dispensers and accessories.</p>
              <span className="sc-cat-meta">PDF · 2026 edition · 10.4 MB</span>
              <span className="sc-cat-dl">Download ↓</span>
            </div>
          </a>
        </div>
      </section>

      {/* ─────────────── FAQ ─────────────── */}
      <section className="sc-faq sc-wrap">
        <div className="sc-faq-head sc-reveal">
          <p className="sc-eyebrow">Questions</p>
          <h2 className="sc-h2">Ice machine FAQs</h2>
          <p className="sc-lede">
            Can’t find your answer? <Link href="/contact">Get in touch</Link> and a specialist will help.
          </p>
        </div>
        <div className="sc-faq-list sc-reveal">
          {FAQS.map((f, i) => {
            const open = openFaq === i;
            return (
              <div key={f.q} className={`sc-faq-item ${open ? "is-open" : ""}`}>
                <button aria-expanded={open} onClick={() => setOpenFaq(open ? null : i)}>
                  <span>{f.q}</span>
                  <i aria-hidden />
                </button>
                <div className="sc-faq-a" hidden={!open}>
                  <p>{f.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─────────────── CTA ─────────────── */}
      <section className="sc-cta-wrap sc-wrap">
        <div className="sc-cta sc-reveal">
          <div className="sc-cta-cubes" aria-hidden>
            <GlassCube size={64} x="64%" y="-12%" delay={0.4} dur={20} />
            <GlassCube size={40} x="95%" y="82%" delay={1.4} dur={16} />
          </div>
          <div className="sc-cta-copy">
            <p className="sc-eyebrow sc-eyebrow-ice">Not sure which machine?</p>
            <h2>Tell us about your venue and we’ll specify the right ice for it.</h2>
            <p>
              Send us your covers, peak service, space and water access. We’ll recommend the right Scotsman
              machine, storage and installation, with pricing within one business day.
            </p>
          </div>
          <div className="sc-cta-actions">
            <button className="sc-btn sc-btn-ice" onClick={() => setEnquiry({ name: "Scotsman ice machine enquiry", code: "Scotsman — general enquiry" })}>
              Send an enquiry →
            </button>
            <Link href="/contact" className="sc-btn sc-btn-ghost">
              Contact ILK Technology
            </Link>
          </div>
        </div>
      </section>

      {enquiry && <EnquiryModal target={enquiry} onClose={() => setEnquiry(null)} />}

      <style>{CSS}</style>
    </div>
  );
}

/* ═════════════════════════════════════════════
   STYLES
═════════════════════════════════════════════ */
const CSS = `
.sc-root {
  --night: ${NIGHT}; --blue: ${BLUE}; --ink: ${INK}; --muted: ${MUTED};
  --frost: ${FROST}; --ice: ${ICE}; --line: ${LINE};
  font-family: var(--font-inter), system-ui, sans-serif;
  color: var(--ink);
  background: var(--frost);
  overflow-x: clip;
}
.sc-root h1, .sc-root h2, .sc-root h3 { font-family: var(--font-heading), var(--font-inter), sans-serif; }
.sc-wrap { max-width: 1240px; margin: 0 auto; padding: 0 24px; }
@media (min-width: 1024px) { .sc-wrap { padding: 0 56px; } }

/* reveal */
.sc-reveal { opacity: 0; transform: translateY(26px); transition: opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1); }
.sc-reveal.is-in { opacity: 1; transform: none; }

/* type */
.sc-eyebrow { font-size: 11px; font-weight: 800; letter-spacing: .28em; text-transform: uppercase; color: var(--blue); display: inline-flex; align-items: center; gap: 10px; margin: 0 0 14px; }
.sc-eyebrow::before { content: ""; width: 22px; height: 2px; background: currentColor; border-radius: 2px; }
.sc-eyebrow-ice { color: var(--ice); }
.sc-eyebrow-dark { color: var(--blue); }
.sc-h2 { font-size: clamp(1.9rem, 3.4vw, 3rem); font-weight: 800; letter-spacing: -0.035em; line-height: 1.05; margin: 0 0 14px; color: var(--ink); }
.sc-lede { font-size: 16px; line-height: 1.75; color: var(--muted); max-width: 620px; margin: 0; }
.sc-lede a { color: var(--blue); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.sc-head { margin-bottom: 44px; }
.sc-head-light .sc-h2 { color: #fff; }
.sc-head-light .sc-lede { color: rgba(220,236,250,.7); }
.sc-type-dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; flex-shrink: 0; }

/* buttons */
.sc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; padding: 15px 26px; border-radius: 999px; font-size: 13px; font-weight: 800; letter-spacing: .06em; border: 1.5px solid transparent; cursor: pointer; transition: transform .25s, background .25s, color .25s, box-shadow .25s, border-color .25s; text-decoration: none; white-space: nowrap; }
.sc-btn:hover { transform: translateY(-2px); }
.sc-btn:focus-visible, .sc-root button:focus-visible, .sc-root a:focus-visible, .sc-chart-row:focus-visible { outline: 2px solid #257de0; outline-offset: 3px; }
.sc-btn-ice { background: linear-gradient(135deg, #e6f6ff, #9ed8f0); color: var(--night); box-shadow: 0 10px 30px rgba(158,216,240,.35); }
.sc-btn-ice:hover { box-shadow: 0 14px 40px rgba(158,216,240,.55); }
.sc-btn-ghost { border-color: rgba(255,255,255,.28); color: #fff; background: rgba(255,255,255,.04); }
.sc-btn-ghost:hover { background: rgba(255,255,255,.12); border-color: rgba(255,255,255,.5); }
.sc-btn-solid { background: var(--blue); color: #fff; }
.sc-btn-solid:hover { background: var(--night); box-shadow: 0 12px 28px rgba(28,63,148,.3); }
.sc-btn-solid:disabled { opacity: .6; cursor: not-allowed; transform: none; }
.sc-btn-full { width: 100%; }

/* ── HERO ── */
.sc-hero { position: relative; background: var(--night); color: #fff; padding: 72px 0 120px; overflow: hidden; isolation: isolate; }
.sc-hero-bg { position: absolute; inset: 0; z-index: -2;
  background:
    radial-gradient(60% 70% at 78% 40%, rgba(37,125,224,.38), transparent 60%),
    radial-gradient(45% 55% at 12% 10%, rgba(158,216,240,.16), transparent 60%),
    radial-gradient(70% 60% at 50% 120%, rgba(28,63,148,.7), transparent 70%),
    linear-gradient(180deg, #04132E 0%, #061C42 100%);
}
.sc-hero-bg::after { content: ""; position: absolute; inset: 0; opacity: .5;
  background-image:
    linear-gradient(rgba(158,216,240,.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(158,216,240,.06) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(70% 70% at 60% 40%, #000 30%, transparent 75%);
  -webkit-mask-image: radial-gradient(70% 70% at 60% 40%, #000 30%, transparent 75%);
}
.sc-frost { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none; }
.sc-hero-grid { display: grid; grid-template-columns: 1fr; gap: 56px; align-items: center; }
@media (min-width: 1024px) { .sc-hero-grid { grid-template-columns: 1.08fr .92fr; gap: 40px; } }
.sc-lockup { display: inline-flex; align-items: center; gap: 16px; background: #fff; border-radius: 16px; padding: 10px 20px 10px 14px; box-shadow: 0 18px 50px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,255,255,.6); margin-bottom: 34px; animation: sc-rise .9s .05s both cubic-bezier(.2,.7,.2,1); }
.sc-lockup-logo { width: 132px; height: 46px; object-fit: cover; display: block; }
.sc-lockup-div { width: 1px; height: 34px; background: rgba(11,27,54,.14); }
.sc-lockup-text { display: flex; flex-direction: column; font-size: 9.5px; font-weight: 700; letter-spacing: .22em; text-transform: uppercase; color: var(--muted); line-height: 1.5; }
.sc-lockup-text strong { font-size: 13px; letter-spacing: .02em; text-transform: none; color: var(--ink); font-weight: 800; }
.sc-hero-title { font-size: clamp(2.6rem, 6.2vw, 5.4rem); line-height: .98; font-weight: 800; letter-spacing: -0.045em; margin: 0 0 26px; animation: sc-rise .9s .15s both cubic-bezier(.2,.7,.2,1); }
.sc-ice-text { background: linear-gradient(100deg, #ffffff 0%, #bfe7fb 35%, #7cc6ec 55%, #e9f8ff 75%, #9ed8f0 100%); background-size: 220% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: sc-shimmer 7s ease-in-out infinite; }
.sc-hero-body { font-size: 17px; line-height: 1.75; color: rgba(220,236,250,.74); max-width: 560px; margin: 0 0 36px; animation: sc-rise .9s .25s both cubic-bezier(.2,.7,.2,1); }
.sc-hero-cta { display: flex; flex-wrap: wrap; gap: 14px; animation: sc-rise .9s .35s both cubic-bezier(.2,.7,.2,1); }

.sc-hero-visual { position: relative; height: 480px; perspective: 1000px; animation: sc-fade 1.2s .2s both; }
@media (max-width: 640px) { .sc-hero-visual { height: 380px; } }
.sc-portal { position: absolute; left: 50%; top: 50%; width: 340px; height: 340px; transform: translate(-50%, -50%); }
@media (max-width: 640px) { .sc-portal { width: 270px; height: 270px; } }
.sc-portal-disc { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 50% 38%, #ffffff 0%, #f3f9fd 55%, #d9ecf8 100%); box-shadow: 0 0 0 10px rgba(158,216,240,.08), 0 0 80px rgba(124,198,236,.45), 0 40px 80px rgba(0,0,0,.45); display: grid; place-items: center; overflow: hidden; }
.sc-portal-img { width: 58%; height: auto; mix-blend-mode: multiply; transform: translateY(6%); }
.sc-portal-ring { position: absolute; inset: -26px; border-radius: 50%; border: 1px dashed rgba(158,216,240,.35); animation: sc-spin2d 60s linear infinite; }
.sc-portal-ring-2 { inset: -58px; border: 1px solid rgba(158,216,240,.12); animation-duration: 90s; animation-direction: reverse; }
.sc-portal-ring::before { content: ""; position: absolute; top: -4px; left: 50%; width: 8px; height: 8px; border-radius: 50%; background: var(--ice); box-shadow: 0 0 16px var(--ice); }
.sc-hero-chip { position: absolute; z-index: 2; display: grid; gap: 2px; padding: 14px 18px; border-radius: 16px; background: rgba(8,30,66,.55); border: 1px solid rgba(158,216,240,.25); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 18px 40px rgba(0,0,0,.3); animation: sc-float 6s ease-in-out infinite; }
.sc-hero-chip span { font-size: 9.5px; font-weight: 800; letter-spacing: .22em; text-transform: uppercase; color: var(--ice); }
.sc-hero-chip strong { font-size: 26px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; font-family: var(--font-heading), sans-serif; }
.sc-hero-chip em { font-style: normal; font-size: 11.5px; color: rgba(220,236,250,.65); }
.sc-hero-chip-a { left: -54px; bottom: 26px; }
.sc-hero-chip-b { right: -48px; top: 20px; animation-delay: -3s; }
@media (max-width: 640px) { .sc-hero-chip-a { left: -14px; bottom: -6px; } .sc-hero-chip-b { right: -10px; top: -6px; } .sc-hero-chip strong { font-size: 20px; } }

/* 3D glass cubes */
.sc-cube { position: absolute; width: var(--s); height: var(--s); transform-style: preserve-3d; animation: sc-float 7s ease-in-out infinite; pointer-events: none; }
.sc-cube-in { position: absolute; inset: 0; transform-style: preserve-3d; animation: sc-spin3d 18s linear infinite; }
.sc-cube i { position: absolute; inset: 0; border-radius: 18%;
  background: linear-gradient(135deg, rgba(255,255,255,.55) 0%, rgba(190,231,251,.22) 38%, rgba(124,198,236,.10) 70%, rgba(255,255,255,.28) 100%);
  border: 1px solid rgba(255,255,255,.55);
  box-shadow: inset 0 0 calc(var(--s) * .25) rgba(214,240,255,.35);
}
.sc-cube .f1 { transform: translateZ(calc(var(--s) / 2)); }
.sc-cube .f2 { transform: rotateY(180deg) translateZ(calc(var(--s) / 2)); }
.sc-cube .f3 { transform: rotateY(90deg) translateZ(calc(var(--s) / 2)); }
.sc-cube .f4 { transform: rotateY(-90deg) translateZ(calc(var(--s) / 2)); }
.sc-cube .f5 { transform: rotateX(90deg) translateZ(calc(var(--s) / 2)); }
.sc-cube .f6 { transform: rotateX(-90deg) translateZ(calc(var(--s) / 2)); }

/* stats */
.sc-stats { margin: 64px 0 0; display: grid; grid-template-columns: repeat(2, 1fr); border-top: 1px solid rgba(158,216,240,.18); }
@media (min-width: 900px) { .sc-stats { grid-template-columns: repeat(4, 1fr); } }
.sc-stats > div { padding: 26px 24px 0 0; animation: sc-rise .9s both cubic-bezier(.2,.7,.2,1); }
.sc-stats > div:nth-child(1) { animation-delay: .45s; } .sc-stats > div:nth-child(2) { animation-delay: .55s; }
.sc-stats > div:nth-child(3) { animation-delay: .65s; } .sc-stats > div:nth-child(4) { animation-delay: .75s; }
.sc-stats dt { font-size: 10.5px; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; color: rgba(220,236,250,.55); order: 2; }
.sc-stats > div { display: flex; flex-direction: column-reverse; gap: 6px; }
.sc-stats dd { margin: 0; font-family: var(--font-heading), sans-serif; font-size: clamp(2rem, 3.6vw, 3rem); font-weight: 800; letter-spacing: -0.04em; line-height: 1; }
.sc-stats dd span { color: var(--ice); padding: 0 2px; }
.sc-hero-edge { position: absolute; left: 0; right: 0; bottom: -1px; width: 100%; height: 70px; }

/* ticker */
.sc-ticker { overflow: hidden; padding: 18px 0; border-bottom: 1px solid var(--line); background: var(--frost); }
.sc-ticker-track { display: flex; width: max-content; animation: sc-marquee 46s linear infinite; }
.sc-ticker-set { display: flex; }
.sc-ticker span { display: inline-flex; align-items: center; gap: 26px; padding-right: 26px; font-family: var(--font-heading), sans-serif; font-size: 15px; font-weight: 700; color: rgba(11,27,54,.55); white-space: nowrap; letter-spacing: -0.01em; }
.sc-ticker i { font-style: normal; color: #7cc6ec; font-size: 11px; }

/* intro */
.sc-intro { display: grid; gap: 48px; padding-top: 96px; padding-bottom: 110px; align-items: center; }
@media (min-width: 1024px) { .sc-intro { grid-template-columns: .9fr 1.1fr; gap: 40px; } }
.sc-intro-a { margin-top: 30px; }

/* about */
.sc-about { display: grid; gap: 40px; padding-top: 110px; align-items: center; }
@media (min-width: 1024px) { .sc-about { grid-template-columns: 1.15fr .85fr; gap: 64px; } }
.sc-about-copy p { font-size: 16.5px; line-height: 1.8; color: var(--muted); margin: 0 0 18px; max-width: 640px; }
.sc-about-copy p.sc-about-lead { font-size: 19px; line-height: 1.65; color: var(--ink); font-weight: 500; }
.sc-history { position: relative; overflow: hidden; border-radius: 28px; padding: 32px 32px 34px; color: #fff; background: radial-gradient(80% 60% at 100% 0%, rgba(158,216,240,.22), transparent 60%), linear-gradient(160deg, #0A2558 0%, #04132E 100%); box-shadow: 0 30px 70px rgba(4,19,46,.25); }
.sc-history::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5; background-image: linear-gradient(rgba(158,216,240,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(158,216,240,.06) 1px, transparent 1px); background-size: 32px 32px; }
.sc-history > * { position: relative; z-index: 1; }
.sc-history-logo { display: inline-flex; background: #fff; border-radius: 14px; padding: 8px 14px; margin-bottom: 26px; }
.sc-history-logo img { height: 52px; width: auto; display: block; }
.sc-history-kicker { margin: 0; font-size: 11px; font-weight: 800; letter-spacing: .26em; text-transform: uppercase; color: var(--ice); }
.sc-history-year { margin: 0 0 14px; font-family: var(--font-heading), sans-serif; font-size: clamp(4rem, 9vw, 6.2rem); font-weight: 800; line-height: .95; letter-spacing: -0.05em; background: linear-gradient(100deg, #ffffff 0%, #bfe7fb 45%, #7cc6ec 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.sc-history-text { margin: 0 0 18px; font-size: 16px; line-height: 1.75; color: rgba(220,236,250,.82); }
.sc-history-today { margin: 0; padding-top: 18px; border-top: 1px solid rgba(158,216,240,.2); font-size: 16px; font-weight: 700; line-height: 1.5; }

/* sectors: one framed 3×3 box, as on the Arneg page, each image with a title bar */
.sc-sectors { padding-top: 96px; }
.sc-sectors-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px; background: rgba(11,27,54,.14); border: 1px solid rgba(11,27,54,.14); border-radius: 8px; overflow: hidden; box-shadow: 0 24px 60px rgba(4,19,46,.10); }
@media (max-width: 680px) { .sc-sectors-grid { grid-template-columns: repeat(2, 1fr); } }
.sc-sector { position: relative; margin: 0; display: flex; flex-direction: column; background: #fff; overflow: hidden; }
.sc-sector-img { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: var(--night); }
.sc-sector-img img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s cubic-bezier(.2,.7,.2,1); }
.sc-sector-img::after { content: ""; position: absolute; inset: 0; background: rgba(28,63,148,0); transition: background .3s; }
.sc-sector:hover .sc-sector-img img { transform: scale(1.06); }
.sc-sector:hover .sc-sector-img::after { background: rgba(28,63,148,.18); }
.sc-sector figcaption { flex: 1; display: flex; align-items: center; gap: 12px; min-height: 58px; padding: 12px 18px; background: var(--night); color: #fff; font-family: var(--font-heading), sans-serif; font-size: clamp(13px, 1.35vw, 16px); font-weight: 700; letter-spacing: -0.01em; line-height: 1.25; border-top: 3px solid var(--blue); transition: background .3s; }
.sc-sector:hover figcaption { background: var(--blue); }
.sc-sector figcaption span { flex-shrink: 0; font-family: var(--font-inter), sans-serif; font-size: 11px; font-weight: 800; letter-spacing: .14em; color: var(--ice); }
@media (max-width: 680px) { .sc-sector figcaption { min-height: 52px; padding: 10px 12px; gap: 8px; font-size: 13px; } .sc-sector figcaption span { font-size: 10px; } .sc-sector:last-child { grid-column: 1 / -1; } .sc-sector:last-child .sc-sector-img { aspect-ratio: 16 / 9; } }

/* glass illustration */
.sc-intro-glass { border-radius: 28px; padding: 18px 10px 0; overflow: hidden;
  background: radial-gradient(70% 60% at 50% 30%, rgba(240,160,64,.16), transparent 70%), linear-gradient(180deg, #10172a 0%, #04132E 70%, #020a1a 100%);
  box-shadow: 0 40px 90px rgba(4,19,46,.28); }
.sc-glass { position: relative; margin: 0; }
.sc-glass svg { display: block; width: 100%; height: auto; }
.sc-glass .gl-g, .sc-glass .gl-lead { transition: opacity .3s; }
.sc-glass[data-focus] .gl-g, .sc-glass[data-focus] .gl-lead { opacity: .22; }
.sc-glass[data-focus="gourmet"] .gl-gourmet, .sc-glass[data-focus="gourmet"] .gl-lead-gourmet { opacity: 1; }
.sc-glass[data-focus="dice"] .gl-dice, .sc-glass[data-focus="dice"] .gl-lead-dice { opacity: 1; }
.sc-glass[data-focus="cubelet"] .gl-cubelet, .sc-glass[data-focus="cubelet"] .gl-lead-cubelet { opacity: 1; }
.sc-glass[data-focus="nugget"] .gl-nugget, .sc-glass[data-focus="nugget"] .gl-lead-nugget { opacity: 1; }
.sc-glass[data-focus="flake"] .gl-flake, .sc-glass[data-focus="flake"] .gl-lead-flake { opacity: 1; }
.sc-glass[data-focus="scale"] .gl-scale, .sc-glass[data-focus="scale"] .gl-lead-scale { opacity: 1; }
.gl-bubble { fill: #fff; opacity: 0; animation: sc-bubble 5s ease-in infinite; }
.gl-float { animation: sc-bob 6s ease-in-out infinite; }
.gl-sparkle { animation: sc-sparkle 3.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.sc-glass-label { position: absolute; transform: translateY(-50%); display: flex; align-items: center; gap: 7px; padding: 6px 4px; background: none; border: 0; font: inherit; font-size: 12px; font-weight: 800; color: #fff; cursor: pointer; white-space: nowrap; transition: color .2s, transform .2s; }
.sc-glass-label i { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
.sc-glass-label-l { left: 0; justify-content: flex-start; flex-direction: row-reverse; text-align: right; }
.sc-glass-label-r { right: 0; justify-content: flex-start; }
.sc-glass-label:hover { color: var(--ice); }
.sc-glass-label-l:hover { transform: translate(-3px, -50%); }
.sc-glass-label-r:hover { transform: translate(3px, -50%); }
.sc-glass-chips { display: none; }
@media (max-width: 640px) {
  .sc-glass { overflow: hidden; }
  .sc-glass svg { width: 130%; margin-left: -15%; }
  .sc-glass-label, .sc-glass .gl-leaders { display: none; }
  .sc-glass-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 6px 0 18px; padding: 0 8px; }
  .sc-glass-chips button { display: inline-flex; align-items: center; gap: 7px; padding: 7px 12px; border-radius: 999px; border: 1px solid rgba(255,255,255,.18); background: rgba(255,255,255,.06); font: inherit; font-size: 12.5px; font-weight: 700; color: #fff; cursor: pointer; }
  .sc-glass-chips i { width: 8px; height: 8px; border-radius: 50%; }
}
.sc-intro h2 { font-size: clamp(2.2rem, 4.6vw, 4rem); font-weight: 800; letter-spacing: -0.045em; line-height: 1.02; margin: 0; }
.sc-intro h2 span { display: block; background: linear-gradient(90deg, #1C3F94, #257de0 60%, #7cc6ec); -webkit-background-clip: text; background-clip: text; color: transparent; }
.sc-intro-a p { font-size: 16.5px; line-height: 1.8; color: var(--muted); margin: 0 0 18px; }
.sc-intro-a p:first-child { font-size: 19px; color: var(--ink); font-weight: 500; line-height: 1.65; }

/* ── EXPLORER ── */
.sc-explorer { padding: 0 0 110px; }
.sc-ex { display: grid; gap: 22px; }
@media (min-width: 1024px) { .sc-ex { grid-template-columns: 300px 1fr; gap: 28px; } }
.sc-ex-tabs { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding-bottom: 4px; }
.sc-ex-tabs::-webkit-scrollbar { display: none; }
@media (min-width: 1024px) { .sc-ex-tabs { flex-direction: column; overflow: visible; } }
.sc-ex-tab { position: relative; display: flex; align-items: center; gap: 14px; text-align: left; padding: 16px 18px; border-radius: 18px; border: 1px solid var(--line); background: rgba(255,255,255,.6); cursor: pointer; transition: background .25s, border-color .25s, box-shadow .25s, transform .25s; flex-shrink: 0; font: inherit; color: inherit; }
.sc-ex-tab:hover { background: #fff; transform: translateX(3px); }
.sc-ex-tab.is-active { background: #fff; border-color: transparent; box-shadow: 0 18px 40px rgba(11,27,54,.10), inset 0 0 0 1.5px var(--c); }
.sc-ex-num { font-size: 11px; font-weight: 800; color: rgba(11,27,54,.3); font-variant-numeric: tabular-nums; }
.sc-ex-tab.is-active .sc-ex-num { color: var(--ink); }
.sc-ex-name { display: flex; flex-direction: column; font-family: var(--font-heading), sans-serif; font-weight: 800; font-size: 16px; letter-spacing: -0.01em; color: var(--ink); white-space: nowrap; }
.sc-ex-name small { font-family: var(--font-inter), sans-serif; font-weight: 500; font-size: 12px; color: var(--muted); letter-spacing: 0; }
.sc-ex-dot { margin-left: auto; width: 10px; height: 10px; border-radius: 50%; background: var(--c); box-shadow: 0 0 0 4px color-mix(in srgb, var(--c) 18%, transparent); opacity: .35; transition: opacity .25s; }
.sc-ex-tab.is-active .sc-ex-dot { opacity: 1; }

.sc-ex-panel { display: grid; border-radius: 28px; background: #fff; box-shadow: 0 30px 80px rgba(11,27,54,.10); overflow: hidden; animation: sc-panel .55s both cubic-bezier(.2,.7,.2,1); }
@media (min-width: 860px) { .sc-ex-panel { grid-template-columns: .9fr 1.1fr; } }
.sc-ex-art { position: relative; display: grid; place-items: center; padding: 32px; min-height: 300px;
  background: radial-gradient(80% 70% at 50% 40%, #ffffff, #e7f4fb 60%, #d3eaf7); }
.sc-ex-art::after { content: ""; position: absolute; inset: 0; background-image: radial-gradient(rgba(28,63,148,.09) 1px, transparent 1px); background-size: 16px 16px; mask-image: linear-gradient(transparent, #000 40%, #000 60%, transparent); -webkit-mask-image: linear-gradient(transparent, #000 40%, #000 60%, transparent); pointer-events: none; }
.sc-ice-art { width: 100%; max-width: 420px; height: auto; position: relative; z-index: 1; filter: drop-shadow(0 18px 24px rgba(28,63,148,.18)); animation: sc-float 6s ease-in-out infinite; }
.sc-new { position: absolute; z-index: 2; left: 20px; top: 20px; background: var(--night); color: #fff; font-size: 10.5px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; padding: 8px 14px; border-radius: 999px; box-shadow: 0 8px 20px rgba(4,19,46,.25); }
.sc-new::before { content: "✦ "; color: var(--ice); }
.sc-new-inline { position: static; display: inline-block; margin-bottom: 12px; }
.sc-ex-info { padding: 36px 34px; display: flex; flex-direction: column; gap: 22px; }
.sc-ex-title { display: flex; align-items: center; gap: 12px; }
.sc-ex-title .sc-type-dot { width: 12px; height: 12px; }
.sc-ex-title h3 { font-size: 2rem; font-weight: 800; letter-spacing: -0.035em; margin: 0; }
.sc-ex-body { font-size: 15px; line-height: 1.8; color: var(--muted); margin: -6px 0 0; }
.sc-ex-meters { display: grid; grid-template-columns: 1fr auto; gap: 18px; align-items: end; padding: 18px 20px; border-radius: 18px; background: var(--frost); }
.sc-meter-hd { display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); margin-bottom: 10px; }
.sc-meter-hd strong { color: var(--ink); letter-spacing: .04em; }
.sc-meter-bar { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
.sc-meter-bar i { height: 8px; border-radius: 4px; background: rgba(11,27,54,.08); transition: background .4s; }
.sc-meter-bar i.on { background: linear-gradient(90deg, #7cc6ec, #1C3F94); }
.sc-meter-ends { display: flex; justify-content: space-between; font-size: 10.5px; color: rgba(91,107,130,.8); margin-top: 7px; }
.sc-ex-output { text-align: right; border-left: 1px solid var(--line); padding-left: 18px; }
@media (max-width: 560px) { .sc-ex-meters { grid-template-columns: 1fr; } .sc-ex-output { text-align: left; border-left: 0; border-top: 1px solid var(--line); padding: 14px 0 0; } .sc-ex-info { padding: 28px 22px; } }
.sc-ex-output span { display: block; font-size: 10.5px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); margin-bottom: 4px; }
.sc-ex-output strong { font-family: var(--font-heading), sans-serif; font-size: 20px; font-weight: 800; letter-spacing: -0.02em; white-space: nowrap; }
.sc-ex-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0; margin: 0; border-top: 1px solid var(--line); }
.sc-ex-facts > div { padding: 14px 14px 0 0; }
.sc-ex-facts dt { font-size: 10.5px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); }
.sc-ex-facts dd { margin: 4px 0 0; font-size: 14px; font-weight: 700; color: var(--ink); }
.sc-ex-best > span, .sc-ex-series > span { display: block; font-size: 10.5px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); margin-bottom: 10px; }
.sc-ex-best ul { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; }
.sc-ex-best li { font-size: 13px; font-weight: 600; padding: 7px 13px; border-radius: 999px; background: #fff; border: 1px solid var(--line); }
.sc-ex-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 18px; padding-top: 6px; margin-top: auto; }
.sc-ex-series div { display: flex; flex-wrap: wrap; gap: 6px; }
.sc-ex-series code { font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 8px; background: var(--night); color: var(--ice); }

/* ── SIZES ── */
.sc-sizes { padding-bottom: 110px; }
.sc-sizes-head { display: grid; gap: 18px; margin-bottom: 40px; }
@media (min-width: 900px) { .sc-sizes-head { grid-template-columns: 1fr 1fr; align-items: end; } }
.sc-sizes-row { position: relative; display: grid; grid-template-columns: repeat(5, minmax(120px, 1fr)); gap: 8px; padding: 36px 28px 46px; border-radius: 28px; background: #fff; box-shadow: 0 30px 80px rgba(11,27,54,.08); overflow-x: auto; }
.sc-size { margin: 0; text-align: center; position: relative; }
.sc-size-svg { width: 100%; max-width: 150px; height: auto; display: block; margin: 0 auto; filter: drop-shadow(0 10px 14px rgba(28,63,148,.16)); transition: transform .4s; }
.sc-size:hover .sc-size-svg { transform: translateY(-6px); }
.sc-size figcaption { display: grid; gap: 2px; margin-top: 14px; }
.sc-size figcaption strong { font-family: var(--font-heading), sans-serif; font-size: 15px; font-weight: 800; }
.sc-size figcaption span { font-family: var(--font-heading), sans-serif; font-size: 26px; font-weight: 800; letter-spacing: -0.03em; color: var(--blue); }
.sc-size figcaption em { font-style: normal; font-size: 12px; color: var(--muted); }
.sc-size-new { border-left: 1px dashed var(--line); }
.sc-size-flag { position: absolute; top: -18px; left: 50%; transform: translateX(-50%); font-size: 9.5px; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; color: #fff; background: var(--blue); padding: 5px 10px; border-radius: 999px; white-space: nowrap; }
.sc-ruler { position: absolute; left: 28px; right: 28px; bottom: 18px; height: 12px; display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid rgba(11,27,54,.12); }
.sc-ruler i { width: 1px; height: 4px; background: rgba(11,27,54,.18); align-self: flex-start; }
.sc-ruler i.mid { height: 7px; } .sc-ruler i.major { height: 11px; background: rgba(11,27,54,.35); }
.sc-exs { margin-top: 22px; display: grid; gap: 24px; padding: 30px; border-radius: 28px; background: linear-gradient(120deg, #04132E, #0b2a63 60%, #1C3F94); color: #fff; }
@media (min-width: 900px) { .sc-exs { grid-template-columns: 1fr 1.2fr; align-items: center; padding: 34px 40px; } }
.sc-exs h3 { font-size: 1.7rem; font-weight: 800; letter-spacing: -0.03em; margin: 0 0 8px; }
.sc-exs p { font-size: 14.5px; line-height: 1.7; color: rgba(220,236,250,.72); margin: 0; }
.sc-exs .sc-new { background: rgba(158,216,240,.15); border: 1px solid rgba(158,216,240,.35); box-shadow: none; }
.sc-exs-models { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.sc-exs-model { display: grid; align-content: start; gap: 4px; text-align: left; padding: 18px; border-radius: 18px; background: rgba(255,255,255,.06); border: 1px solid rgba(158,216,240,.22); color: #fff; font: inherit; transition: background .25s, transform .25s, border-color .25s; }
.sc-exs-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
.sc-exs-actions button, .sc-exs-actions a { font: inherit; font-size: 11.5px; font-weight: 800; padding: 6px 10px; border-radius: 999px; cursor: pointer; text-decoration: none; transition: background .2s, color .2s; }
.sc-exs-actions button { background: #fff; color: var(--night); border: 0; }
.sc-exs-actions button:hover { background: var(--ice); }
.sc-exs-actions a { color: var(--ice); border: 1px solid rgba(158,216,240,.4); }
.sc-exs-actions a:hover { background: rgba(158,216,240,.15); }
.sc-exs-model:hover { background: rgba(255,255,255,.12); transform: translateY(-3px); border-color: rgba(158,216,240,.5); }
.sc-exs-model strong { font-family: var(--font-heading), sans-serif; font-size: 17px; font-weight: 800; }
.sc-exs-model span { font-size: 13.5px; font-weight: 700; color: var(--ice); }
.sc-exs-model em { font-style: normal; font-size: 12px; color: rgba(220,236,250,.6); }
@media (max-width: 520px) { .sc-exs-models { grid-template-columns: 1fr; } }

/* ── RANGE ── */
.sc-range { padding: 110px 0; background: #fff; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.sc-range-tools { display: grid; gap: 22px; margin-bottom: 34px; }
@media (min-width: 1024px) { .sc-range-tools { grid-template-columns: 1fr 420px; align-items: center; } }
.sc-filters { display: flex; flex-wrap: wrap; gap: 8px; }
.sc-filter { display: inline-flex; align-items: center; gap: 8px; padding: 11px 18px; border-radius: 999px; border: 1px solid var(--line); background: var(--frost); font: inherit; font-size: 13px; font-weight: 700; color: var(--ink); cursor: pointer; transition: all .2s; }
.sc-filter:hover { border-color: rgba(11,27,54,.3); }
.sc-filter.is-active { background: var(--night); color: #fff; border-color: var(--night); }
.sc-need { padding: 18px 20px; border-radius: 18px; background: var(--frost); border: 1px solid var(--line); }
.sc-need label { display: flex; justify-content: space-between; align-items: baseline; font-size: 11px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); margin-bottom: 12px; }
.sc-need label strong { font-family: var(--font-heading), sans-serif; font-size: 20px; letter-spacing: -0.02em; text-transform: none; color: var(--ink); }
.sc-need input[type=range] { -webkit-appearance: none; appearance: none; width: 100%; height: 6px; border-radius: 6px; outline: none; cursor: pointer;
  background: linear-gradient(90deg, #7cc6ec 0, #1C3F94 var(--p), rgba(11,27,54,.1) var(--p)); }
.sc-need input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%; background: #fff; border: 2px solid var(--blue); box-shadow: 0 4px 12px rgba(28,63,148,.3); }
.sc-need input[type=range]::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; background: #fff; border: 2px solid var(--blue); box-shadow: 0 4px 12px rgba(28,63,148,.3); }
.sc-need-out { margin: 12px 0 0; font-size: 13px; color: var(--muted); min-height: 20px; }
.sc-need-out b { color: var(--ink); }

.sc-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; }
.sc-card { position: relative; display: flex; flex-direction: column; border-radius: 24px; background: #fff; border: 1px solid var(--line); overflow: hidden; transition: transform .35s cubic-bezier(.2,.7,.2,1), box-shadow .35s, opacity .35s, filter .35s; animation: sc-card-in .6s both cubic-bezier(.2,.7,.2,1); }
.sc-card:hover { transform: translateY(-6px); box-shadow: 0 30px 60px rgba(11,27,54,.12); }
.sc-card.is-dim { opacity: .38; filter: grayscale(.8); }
.sc-card.is-dim:hover { opacity: .7; }
.sc-card-stage { position: relative; height: 260px; display: grid; place-items: end center; padding-bottom: 18px; background: radial-gradient(80% 70% at 50% 35%, #ffffff, #eef6fb 70%, #e1eff8); overflow: hidden; }
.sc-card-stage::before { content: ""; position: absolute; left: 50%; bottom: 14px; width: 62%; height: 16px; transform: translateX(-50%); border-radius: 50%; background: radial-gradient(closest-side, rgba(11,27,54,.18), transparent); }
.sc-card-img { position: relative; height: 210px; display: flex; align-items: flex-end; justify-content: center; transition: transform .5s cubic-bezier(.2,.7,.2,1); }
.sc-card-img img { height: 100%; width: auto; max-width: 220px; object-fit: contain; mix-blend-mode: multiply; }
.sc-card:hover .sc-card-img { transform: translateY(-6px) scale(1.03); }
.sc-card-type { position: absolute; z-index: 1; left: 14px; top: 14px; display: inline-flex; align-items: center; gap: 7px; font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; background: #fff; padding: 6px 11px; border-radius: 999px; box-shadow: 0 4px 12px rgba(11,27,54,.08); }
.sc-card-pwd { position: absolute; z-index: 1; right: 14px; top: 14px; font-size: 10.5px; font-weight: 700; color: var(--blue); background: rgba(28,63,148,.08); padding: 6px 10px; border-radius: 999px; }
.sc-card-body { padding: 20px 22px 22px; display: flex; flex-direction: column; flex: 1; }
.sc-card-series { font-size: 10.5px; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; color: var(--muted); margin: 0; }
.sc-card-model { font-size: 1.65rem; font-weight: 800; letter-spacing: -0.035em; margin: 2px 0 2px; }
.sc-card-cube { font-size: 12.5px; color: var(--muted); margin: 0 0 16px; }
.sc-card-prod { display: flex; align-items: flex-end; gap: 10px; padding: 14px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.sc-card-prod strong { font-family: var(--font-heading), sans-serif; font-size: 2.6rem; font-weight: 800; letter-spacing: -0.05em; line-height: .9; background: linear-gradient(180deg, #1C3F94, #257de0); -webkit-background-clip: text; background-clip: text; color: transparent; }
.sc-card-prod span { display: flex; flex-direction: column; font-size: 12px; font-weight: 700; color: var(--ink); line-height: 1.3; }
.sc-card-prod em { font-style: normal; font-weight: 500; color: var(--muted); font-size: 11.5px; }
.sc-card-specs { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 10px; margin: 14px 0 14px; }
.sc-card-specs .sc-span { grid-column: span 2; }
.sc-card-specs dt { font-size: 10px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); }
.sc-card-specs dd { margin: 2px 0 0; font-size: 13.5px; font-weight: 700; font-variant-numeric: tabular-nums; }
.sc-card-feats { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 18px; }
.sc-card-feats span { font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 6px; background: var(--frost); color: var(--blue); border: 1px solid rgba(28,63,148,.12); }
.sc-card-spec { margin-top: auto; margin-bottom: 10px; display: flex; align-items: center; gap: 12px; padding: 11px 14px; border-radius: 14px; background: var(--frost); border: 1px dashed rgba(28,63,148,.25); color: var(--blue); text-decoration: none; transition: background .25s, border-color .25s; }
.sc-card-spec:hover { background: #e6f1fa; border-color: var(--blue); border-style: solid; }
.sc-card-spec svg { width: 22px; height: 22px; flex-shrink: 0; }
.sc-card-spec span { display: flex; flex-direction: column; font-size: 13px; font-weight: 800; line-height: 1.25; }
.sc-card-spec em { font-style: normal; font-size: 11px; font-weight: 600; color: var(--muted); }
.sc-card-cta { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 13px 16px; border-radius: 14px; border: 1.5px solid var(--night); background: transparent; color: var(--night); font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; transition: all .25s; }
.sc-card-cta:hover { background: var(--night); color: #fff; }
.sc-card-cta span { transition: transform .25s; }
.sc-card-cta:hover span { transform: translateX(4px); }
.sc-footnote { margin: 26px 0 0; font-size: 12px; color: var(--muted); max-width: 720px; line-height: 1.6; }

/* ── CHART ── */
.sc-scale { padding-top: 110px; padding-bottom: 110px; }
.sc-chart { background: #fff; border-radius: 28px; padding: 28px; box-shadow: 0 30px 80px rgba(11,27,54,.08); }
@media (min-width: 768px) { .sc-chart { padding: 36px 40px; } }
.sc-legend { display: flex; flex-wrap: wrap; gap: 8px 18px; margin-bottom: 26px; }
.sc-legend-item { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--ink); cursor: default; transition: opacity .2s; }
.sc-legend-item i { width: 12px; height: 12px; border-radius: 4px; }
.sc-legend-item.is-faded { opacity: .35; }
.sc-chart-plot { position: relative; }
.sc-chart-axis { position: relative; height: 22px; margin-left: 150px; margin-right: 90px; }
.sc-chart-axis span { position: absolute; transform: translateX(-50%); font-size: 11px; font-weight: 600; color: var(--muted); font-variant-numeric: tabular-nums; }
.sc-chart-row { display: grid; grid-template-columns: 150px 1fr; align-items: center; min-height: 40px; border-radius: 10px; outline: none; transition: opacity .2s, background .2s; position: relative; }
.sc-chart-row:hover, .sc-chart-row:focus-visible { background: var(--frost); z-index: 5; }
.sc-chart-row.is-faded { opacity: .25; }
.sc-chart-label { display: flex; flex-direction: column; padding-left: 10px; line-height: 1.2; }
.sc-chart-label strong { font-size: 13.5px; font-weight: 800; }
.sc-chart-label span { font-size: 11px; color: var(--muted); }
.sc-chart-track { position: relative; height: 40px; margin-right: 90px; }
.sc-grid { position: absolute; top: 0; bottom: 0; width: 1px; background: rgba(11,27,54,.06); }
.sc-bar { position: absolute; top: 50%; height: 10px; transform: translateY(-50%); border-radius: 4px; min-width: 10px; transition: height .2s; }
.sc-chart-row:hover .sc-bar { height: 14px; }
.sc-dot { position: absolute; top: 50%; width: 12px; height: 12px; border-radius: 50%; transform: translate(-50%, -50%); box-shadow: 0 0 0 2px #fff; }
.sc-bar-val { position: absolute; top: 50%; transform: translateY(-50%); font-size: 12px; font-weight: 700; color: var(--ink); white-space: nowrap; font-variant-numeric: tabular-nums; }
.sc-tip { position: absolute; bottom: calc(100% - 2px); transform: translateX(-50%) translateY(6px); display: grid; gap: 3px; min-width: 210px; padding: 12px 14px; border-radius: 12px; background: var(--night); color: #fff; box-shadow: 0 16px 40px rgba(4,19,46,.3); opacity: 0; pointer-events: none; transition: opacity .2s, transform .2s; z-index: 10; }
.sc-tip b { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.sc-tip b i { width: 10px; height: 10px; border-radius: 3px; }
.sc-tip span { font-size: 15px; font-weight: 800; font-family: var(--font-heading), sans-serif; }
.sc-tip em { font-style: normal; font-size: 12px; color: rgba(220,236,250,.7); }
.sc-chart-row:hover .sc-tip, .sc-chart-row:focus-visible .sc-tip { opacity: 1; transform: translateX(-50%) translateY(0); }
.sc-chart-unit { margin: 14px 0 0 150px; font-size: 11.5px; color: var(--muted); }
@media (max-width: 640px) {
  .sc-chart { padding: 20px 14px; }
  .sc-chart-axis { margin-left: 0; margin-right: 64px; }
  .sc-chart-row { grid-template-columns: 1fr; padding: 6px 0; }
  .sc-chart-label { flex-direction: row; gap: 8px; align-items: baseline; padding-left: 4px; }
  .sc-chart-track { height: 26px; margin-right: 64px; }
  .sc-chart-unit { margin-left: 0; }
  .sc-tip { display: none; }
}

/* ── PLAN ── */
.sc-plan { position: relative; padding: 120px 0; background: var(--night); color: #fff; overflow: hidden; isolation: isolate; }
.sc-plan-bg { position: absolute; inset: 0; z-index: -1; background: radial-gradient(50% 60% at 85% 10%, rgba(37,125,224,.28), transparent 60%), radial-gradient(50% 60% at 0% 100%, rgba(158,216,240,.12), transparent 60%); }
.sc-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
.sc-step { position: relative; padding: 28px 26px 30px; border-radius: 22px; background: rgba(255,255,255,.04); border: 1px solid rgba(158,216,240,.14); transition: background .3s, border-color .3s, transform .3s, opacity .8s cubic-bezier(.2,.7,.2,1); }
.sc-step:hover { background: rgba(255,255,255,.07); border-color: rgba(158,216,240,.35); transform: translateY(-4px); }
.sc-step-icon { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 14px; background: linear-gradient(135deg, rgba(158,216,240,.22), rgba(37,125,224,.18)); color: var(--ice); margin-bottom: 22px; }
.sc-step-icon svg { width: 22px; height: 22px; }
.sc-step-n { position: absolute; top: 26px; right: 26px; font-family: var(--font-heading), sans-serif; font-size: 34px; font-weight: 800; color: rgba(158,216,240,.12); letter-spacing: -0.04em; }
.sc-step h3 { font-size: 18px; font-weight: 800; letter-spacing: -0.02em; margin: 0 0 10px; }
.sc-step p { font-size: 14px; line-height: 1.7; color: rgba(220,236,250,.66); margin: 0; }

/* ── CATALOGUES ── */
.sc-cats { padding-top: 110px; padding-bottom: 90px; }
.sc-cat-grid { display: grid; gap: 20px; }
@media (min-width: 900px) { .sc-cat-grid { grid-template-columns: 1fr 1fr; } }
.sc-cat { display: grid; grid-template-columns: 150px 1fr; gap: 26px; align-items: center; padding: 26px; border-radius: 26px; background: #fff; border: 1px solid var(--line); text-decoration: none; color: inherit; transition: transform .35s, box-shadow .35s; }
@media (max-width: 520px) { .sc-cat { grid-template-columns: 110px 1fr; gap: 18px; padding: 18px; } }
.sc-cat:hover { transform: translateY(-5px); box-shadow: 0 30px 60px rgba(11,27,54,.12); }
.sc-book { position: relative; aspect-ratio: 3 / 4.2; border-radius: 6px 12px 12px 6px; padding: 14px 12px; display: flex; flex-direction: column; overflow: hidden; box-shadow: -6px 0 0 -2px rgba(0,0,0,.18) inset, 0 18px 30px rgba(11,27,54,.22); transform: perspective(600px) rotateY(-14deg); transition: transform .5s cubic-bezier(.2,.7,.2,1); }
.sc-cat:hover .sc-book { transform: perspective(600px) rotateY(0deg) translateY(-4px); }
.sc-book-brand { font-family: var(--font-heading), sans-serif; font-style: italic; font-weight: 800; font-size: 13px; }
.sc-book strong { font-family: var(--font-heading), sans-serif; font-size: 17px; font-weight: 800; letter-spacing: -0.02em; line-height: 1; margin-top: auto; }
.sc-book em { font-style: normal; font-size: 8.5px; opacity: .75; margin-top: 4px; }
.sc-book-guide { background: linear-gradient(160deg, #0b2a63, #04132E); color: #fff; }
.sc-book-guide .sc-book-brand { color: var(--ice); }
.sc-book-art { position: absolute; left: 6%; right: 6%; top: 15%; }
.sc-book strong, .sc-book em { position: relative; z-index: 1; }
.sc-book-art .sc-ice-art { animation: none; filter: none; }
.sc-book-list { background: linear-gradient(160deg, #ffffff, #e8f3fa); color: var(--blue); border: 1px solid var(--line); }
.sc-book-list strong { margin-top: 18px; color: var(--ink); }
.sc-book-list b { font-family: var(--font-heading), sans-serif; font-size: 34px; font-weight: 800; letter-spacing: -0.05em; color: var(--blue); line-height: 1; }
.sc-book-lines { margin-top: auto; display: grid; gap: 5px; }
.sc-book-lines i { height: 4px; border-radius: 2px; background: rgba(28,63,148,.14); }
.sc-book-lines i:nth-child(2) { width: 70%; } .sc-book-lines i:nth-child(3) { width: 85%; } .sc-book-lines i:nth-child(4) { width: 50%; }
.sc-cat-info h3 { font-size: 1.3rem; font-weight: 800; letter-spacing: -0.02em; margin: 0 0 8px; }
.sc-cat-info p { font-size: 14px; line-height: 1.65; color: var(--muted); margin: 0 0 14px; }
.sc-cat-meta { display: block; font-size: 11.5px; font-weight: 700; color: var(--muted); letter-spacing: .04em; margin-bottom: 14px; }
.sc-cat-dl { display: inline-flex; font-size: 13px; font-weight: 800; color: var(--blue); padding: 9px 16px; border-radius: 999px; background: rgba(28,63,148,.08); transition: background .25s, color .25s; }
.sc-cat:hover .sc-cat-dl { background: var(--blue); color: #fff; }

/* ── FAQ ── */
.sc-faq { display: grid; gap: 40px; padding-bottom: 100px; }
@media (min-width: 960px) { .sc-faq { grid-template-columns: .8fr 1.2fr; gap: 70px; } }
.sc-faq-list { border-top: 1px solid var(--line); }
.sc-faq-item { border-bottom: 1px solid var(--line); }
.sc-faq-item button { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 22px 0; background: none; border: 0; text-align: left; font: inherit; font-family: var(--font-heading), sans-serif; font-size: 17px; font-weight: 800; letter-spacing: -0.01em; color: var(--ink); cursor: pointer; }
.sc-faq-item button i { position: relative; width: 30px; height: 30px; flex-shrink: 0; border-radius: 50%; border: 1px solid var(--line); transition: background .25s, border-color .25s; }
.sc-faq-item button i::before, .sc-faq-item button i::after { content: ""; position: absolute; left: 50%; top: 50%; width: 11px; height: 1.6px; background: var(--ink); transform: translate(-50%, -50%); transition: transform .3s, background .25s; }
.sc-faq-item button i::after { transform: translate(-50%, -50%) rotate(90deg); }
.sc-faq-item.is-open button i { background: var(--night); border-color: var(--night); }
.sc-faq-item.is-open button i::before, .sc-faq-item.is-open button i::after { background: #fff; }
.sc-faq-item.is-open button i::after { transform: translate(-50%, -50%) rotate(0deg); }
.sc-faq-a p { margin: 0; padding: 0 50px 24px 0; font-size: 15px; line-height: 1.8; color: var(--muted); animation: sc-fade .4s both; }

/* ── CTA ── */
.sc-cta-wrap { padding-bottom: 110px; }
.sc-cta { position: relative; overflow: hidden; display: grid; gap: 30px; padding: 48px 36px; border-radius: 32px; color: #fff; background: radial-gradient(60% 90% at 90% 10%, rgba(37,125,224,.55), transparent 60%), linear-gradient(130deg, #04132E, #0b2a63); isolation: isolate; }
@media (min-width: 960px) { .sc-cta { grid-template-columns: 1.4fr auto; align-items: center; padding: 64px 64px; } }
.sc-cta-cubes { position: absolute; inset: 0; z-index: -1; perspective: 900px; }
.sc-cta h2 { font-size: clamp(1.7rem, 3vw, 2.5rem); font-weight: 800; letter-spacing: -0.035em; line-height: 1.1; margin: 0 0 14px; max-width: 640px; }
.sc-cta-copy p:last-child { font-size: 15px; line-height: 1.75; color: rgba(220,236,250,.7); margin: 0; max-width: 560px; }
.sc-cta-actions { display: flex; flex-direction: column; gap: 12px; }

/* ── MODAL ── */
.sc-modal-overlay { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; padding: 20px; background: rgba(4,19,46,.6); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); animation: sc-fade .25s both; }
.sc-modal { position: relative; width: 100%; max-width: 560px; max-height: calc(100svh - 40px); overflow-y: auto; background: #fff; border-radius: 26px; padding: 36px 32px 32px; box-shadow: 0 40px 100px rgba(4,19,46,.45); animation: sc-panel .4s both cubic-bezier(.2,.7,.2,1); }
.sc-modal-close { position: absolute; top: 16px; right: 16px; width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--line); background: #fff; cursor: pointer; font-size: 14px; color: var(--ink); }
.sc-modal-close:hover { background: var(--frost); }
.sc-modal-title { font-size: 1.6rem; font-weight: 800; letter-spacing: -0.03em; margin: 0 0 22px; padding-right: 40px; }
.sc-form { display: grid; gap: 14px; }
.sc-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
@media (max-width: 520px) { .sc-form-row { grid-template-columns: 1fr; } }
.sc-form label { display: grid; gap: 6px; font-size: 10.5px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); }
.sc-form input, .sc-form textarea { font: inherit; font-size: 14.5px; letter-spacing: 0; text-transform: none; color: var(--ink); padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(11,27,54,.16); background: var(--frost); outline: none; transition: border-color .2s, background .2s, box-shadow .2s; resize: vertical; }
.sc-form input:focus, .sc-form textarea:focus { border-color: var(--blue); background: #fff; box-shadow: 0 0 0 4px rgba(28,63,148,.1); }
.sc-form-error { margin: 0; font-size: 13px; color: #C8102E; }
.sc-modal-success { text-align: center; padding: 18px 0 4px; }
.sc-modal-tick { width: 64px; height: 64px; margin: 0 auto 18px; display: grid; place-items: center; border-radius: 50%; background: linear-gradient(135deg, #e6f6ff, #9ed8f0); color: var(--night); font-size: 26px; font-weight: 800; }
.sc-modal-success h3 { font-size: 1.5rem; font-weight: 800; margin: 0 0 10px; }
.sc-modal-success p { font-size: 14.5px; line-height: 1.7; color: var(--muted); margin: 0 0 24px; }

/* ── KEYFRAMES ── */
@keyframes sc-rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
@keyframes sc-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes sc-panel { from { opacity: 0; transform: translateY(14px) scale(.985); } to { opacity: 1; transform: none; } }
@keyframes sc-card-in { from { opacity: 0; transform: translateY(18px); } }
@keyframes sc-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -12px; } }
@keyframes sc-spin3d { from { transform: rotateX(-24deg) rotateY(0deg) rotateZ(8deg); } to { transform: rotateX(-24deg) rotateY(360deg) rotateZ(8deg); } }
@keyframes sc-spin2d { to { transform: rotate(360deg); } }
@keyframes sc-shimmer { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
@keyframes sc-marquee { to { transform: translateX(-50%); } }
@keyframes sc-bubble { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .75; } 85% { opacity: .5; } 100% { transform: translateY(-190px); opacity: 0; } }
@keyframes sc-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
@keyframes sc-sparkle { 0%, 100% { opacity: .2; transform: scale(.6); } 50% { opacity: 1; transform: scale(1.4); } }

@media (prefers-reduced-motion: reduce) {
  .sc-root *, .sc-root *::before, .sc-root *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
  .sc-reveal { opacity: 1; transform: none; }
}
`;
