/* ─────────────────────────────────────────────
   SOFT SERVE MACHINES — data
   Every figure comes from the Taylor UK spec sheets
   (Taylor C152 May 2024, Taylor C708 May 2024,
   Icetro ISI-301THP June 2025).
───────────────────────────────────────────── */

export type BrandName = "Taylor" | "Icetro";
export type Feed = "gravity" | "pump";

export interface Feature {
  title: string;
  text: string;
}

export interface PowerOption {
  label: string;
  draw: string;
  breaker: string;
  socket: string;
}

export interface Machine {
  id: string;
  brand: BrandName;
  code: string;
  name: string;
  type: string;
  feed: Feed;
  heat: boolean;
  tagline: string;
  menu: string;
  cylinder: number;
  hopper: number;
  output: { value: number; unit: "L" | "kg" };
  w: number;
  d: number;
  h: number;
  cart?: { name: string; h: number; weight?: number };
  net: number;
  crated: number;
  clearance: { side: number; back: number };
  /** the smallest supply it runs on: 13, 16 or 32 amps */
  supply: 13 | 16 | 32;
  power: PowerOption[];
  refrigeration: string[];
  beater: string;
  noise?: string;
  cooling: string;
  water?: string;
  options: string[];
  features: Feature[];
  standard: string[];
  extras: string[];
  cleanDays?: number;
  cleanDaysKey?: number;
  specKb: number;
  specDate: string;
}

export const MACHINES: Machine[] = [
  {
    id: "taylor-c152",
    brand: "Taylor",
    code: "C152",
    name: "Taylor C152",
    type: "Soft serve freezer · single flavour · gravity",
    feed: "gravity",
    heat: false,
    tagline: "The compact all-rounder that runs from a standard 13 amp socket.",
    menu: "Whippy-style low or non-fat ice creams, custards, yogurt, sorbet and vegan desserts.",
    cylinder: 1.4,
    hopper: 7.6,
    output: { value: 12.24, unit: "L" },
    w: 442,
    d: 746,
    h: 673,
    cart: { name: "C208", h: 1354 },
    net: 94,
    crated: 108,
    clearance: { side: 150, back: 0 },
    supply: 13,
    power: [{ label: "230 V · 50 Hz · single phase", draw: "7.8 A total draw", breaker: "13 A circuit breaker / fuse", socket: "13 A isolator socket (1P+N+E)" }],
    refrigeration: ["Main: 2,600 BTU/hr · R449A", "Hopper: 400 BTU/hr · R134A"],
    beater: "1 × 0.5 HP",
    noise: "≤ 78 dB(A)",
    cooling: "Air cooled only",
    options: ["C152/1A Soft serve freezer", "C152/1A + C208 Soft serve freezer with optional cart"],
    features: [
      { title: "1.4 litre freezing cylinder", text: "One freezing cylinder producing about 12.24 litres an hour." },
      { title: "7.6 litre mix hopper", text: "Separate hopper refrigeration keeps the mix below 5 °C in Auto and Standby modes." },
      { title: "Softech™ controls", text: "Taylor’s microprocessor control regulates refrigeration by measuring product viscosity, for consistent quality." },
      { title: "Mix Low and Mix Out lights", text: "Tell staff when to add mix. An audible alarm can be enabled as well." },
      { title: "Standby mode", text: "Keeps the mix hopper and freezing cylinder at safe temperatures during quiet periods." },
      { title: "Door interlock", text: "The beater won’t run unless the dispensing door is in place." },
    ],
    standard: [
      "Starter kit of sanitiser sachets",
      "White cleaning bucket",
      "Tube of Taylor food-safe lubricant",
      "Taylor cleaning brushes",
      "Replacement tune-up kit",
      "12 months parts & labour warranty",
    ],
    extras: ["C208 cart", "4\" legs", "Frozen yogurt spec mix feed tube", "Extended service contract"],
    specKb: 428,
    specDate: "May 2024",
  },
  {
    id: "icetro-isi-301thp",
    brand: "Icetro",
    code: "ISI-301THP",
    name: "Icetro ISI-301THP",
    type: "Soft serve freezer · single flavour · pump · heat treatment",
    feed: "pump",
    heat: true,
    tagline: "Counter-top pump machine with heat treatment, for dairy or plant-based mixes.",
    menu: "Dairy soft ice cream or plant-based products. Ideal for adding soft serve to your menu.",
    cylinder: 3.2,
    hopper: 17.5,
    output: { value: 30, unit: "kg" },
    w: 460,
    d: 935,
    h: 920,
    net: 143.5,
    crated: 173.5,
    clearance: { side: 100, back: 25 },
    supply: 16,
    power: [{ label: "230 V · 50 Hz · single phase", draw: "13.5 A total draw · 3,100 W", breaker: "16 A circuit breaker / fuse", socket: "16 A isolator socket (1P+N+E), within 1 m" }],
    refrigeration: ["R452a"],
    beater: "0.75 kW",
    cooling: "Air cooled only",
    water: "3/4\" BSP potable supply for the rinse shower",
    options: ["ISI-301THP/1A Soft serve freezer, pump"],
    features: [
      { title: "Heat treatment", text: "Pasteurises the mix to kill bacteria, keeping dairy products for up to two weeks. Run it automatically or by hand." },
      { title: "17.5 litre hopper with agitator", text: "Holds the mix under 5 °C in Auto and Standby. The agitator circulates it to prevent separation and keep the temperature even." },
      { title: "Automatic air pump", text: "Increases overrun, making the soft serve smoother and softer." },
      { title: "Direct motor drive", text: "Less noise and less vibration." },
      { title: "A.I. control system", text: "Artificial intelligence control for high-quality soft serve." },
      { title: "Mix Low and Mix Out warnings", text: "Operate automatically, preventing damage to the machine." },
      { title: "Defrost, regeneration and water heating", text: "Extra functions that make cleaning easier." },
      { title: "Built-in rinse shower", text: "A flexible rinse shower that makes cleaning easy." },
      { title: "RGB illuminated front panel", text: "The colour of the soft ice cream logo can be set to suit your venue on installation." },
    ],
    standard: [
      "Starter kit of sanitiser sachets",
      "Cleaning kit",
      "Tube of food-safe lubricant",
      "Replacement tune-up kit",
      "12 months parts & labour warranty",
    ],
    extras: ["Extended service contract"],
    cleanDays: 14,
    specKb: 624,
    specDate: "June 2025",
  },
  {
    id: "taylor-c708",
    brand: "Taylor",
    code: "C708",
    name: "Taylor C708",
    type: "Soft serve freezer · single flavour · pump · heat treatment",
    feed: "pump",
    heat: true,
    tagline: "High-volume heat treatment machine: up to 28 days between full cleans.",
    menu: "Whippy-style low or non-fat ice creams and custards.",
    cylinder: 3.2,
    hopper: 18.9,
    output: { value: 51.12, unit: "L" },
    w: 561,
    d: 856,
    h: 903,
    cart: { name: "C201", h: 1554, weight: 68 },
    net: 192.8,
    crated: 213.6,
    clearance: { side: 150, back: 0 },
    supply: 32,
    power: [
      { label: "230 V · 50 Hz · single phase", draw: "19 A minimum circuit ampacity", breaker: "25 A C-type circuit breaker", socket: "32 A isolator socket (1P+N+E)" },
      { label: "400 V · 50 Hz · three phase", draw: "8 A per phase", breaker: "16 A C-type circuit breaker", socket: "32 A isolator socket (3P+N+E)" },
    ],
    refrigeration: ["10,100 BTU/hr · R449A", "Single system for cooling and heating"],
    beater: "1 × 1.5 HP",
    noise: "≤ 78 dB(A)",
    cooling: "Air cooled as standard, water cooled on request",
    options: ["C708/1A Soft serve freezer (single phase)", "C708/3A Soft serve freezer (three phase)"],
    features: [
      { title: "Heat treatment", text: "A daily heating and cooling cycle keeps dairy products safe for up to 14 days before a full strip-down and clean. Up to 28 days with the KEY option." },
      { title: "Air/mix pump", text: "Delivers the precise amount of mix and air to the freezing cylinder for consistent overrun." },
      { title: "18.9 litre mix hopper", text: "Separate hopper refrigeration keeps the mix below 5 °C in Auto and Standby. A hopper agitator comes as standard." },
      { title: "Touch screen controls", text: "Set in tempered glass, in several languages. Viscosity is measured continually, and the history of the last 366 heat cycles can be viewed." },
      { title: "Mix Low and Mix Out", text: "Mix Low tells staff to add mix. When Mix Out flashes, the machine shuts down automatically to prevent damage." },
      { title: "Flavor Burst™ FB80 compatible", text: "Add flavour shots to the serve. Call for details." },
      { title: "Standby mode", text: "Keeps the mix hopper and freezing cylinder at safe temperatures during quiet periods." },
      { title: "Door interlock", text: "The beater won’t run unless the dispensing door is in place." },
    ],
    standard: [
      "Top air discharge chute",
      "Up to 14 day cleaning cycle",
      "Hopper agitator",
      "Starter kit of sanitiser sachets",
      "White cleaning bucket",
      "Tube of Taylor HP food-safe lubricant",
      "Taylor cleaning brushes",
      "Replacement tune-up kit",
      "12 months parts & labour warranty",
    ],
    extras: [
      "C201 cart with castors (68 kg)",
      "28 day KEY option (cleaning cycle up to 28 days)",
      "Hopper locks",
      "Ice cream cone or Flavor Burst™ decal kit",
      "Built-in syrup rail (needs special cart, factory order)",
      "Extended service contract",
    ],
    cleanDays: 14,
    cleanDaysKey: 28,
    specKb: 573,
    specDate: "May 2024",
  },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: "What’s the difference between a gravity and a pump soft serve machine?",
    a: "In a gravity machine like the Taylor C152, mix flows from the hopper into the freezing cylinder under its own weight. A pump machine like the Taylor C708 or Icetro ISI-301THP uses an air/mix pump to feed a measured amount of mix and air, which gives consistent overrun and a smoother, softer serve.",
  },
  {
    q: "What does heat treatment mean on a soft serve machine?",
    a: "A heat treatment machine heats the mix in the machine to pasteurise it, then cools it back down, usually overnight. On the Taylor C708 that daily cycle keeps dairy products safe for up to 14 days before a full strip-down and clean, or up to 28 days with the KEY option. The Icetro ISI-301THP keeps dairy products for up to two weeks.",
  },
  {
    q: "Which machine can run from a normal 13 amp plug?",
    a: "The Taylor C152 runs from a 13 amp isolator socket. The Icetro ISI-301THP needs a 16 amp supply, and the Taylor C708 needs a 32 amp isolator socket in single phase or three phase. All of them need a dedicated supply and must never be run on an extension lead, so please speak to a qualified electrician.",
  },
  {
    q: "Can I serve vegan or plant-based soft serve?",
    a: "Yes. The Icetro ISI-301THP is made for dairy or plant-based products, and Taylor lists vegan desserts, yogurt and sorbet among the products the C152 can serve.",
  },
  {
    q: "How much space do I need around the machine?",
    a: "These are air-cooled machines and need room to breathe. The Taylor C152 and C708 need 150 mm at each side and can sit back against a wall. The Icetro ISI-301THP needs 100 mm at the sides and 25 mm behind. None of them are designed to be built in.",
  },
  {
    q: "What warranty comes with the machines?",
    a: "Each machine comes with a 12 months parts and labour warranty as standard, and an extended service contract is available. Ask us for details.",
  },
  {
    q: "How do I get a price?",
    a: "Send us an enquiry from this page or call 0203 051 0367 for a free consultation. Tell us about your venue, your menu and your power supply and we’ll recommend the right machine.",
  },
];
