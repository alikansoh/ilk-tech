/* ─────────────────────────────────────────────
   SKOPE ReFlex range: every figure below is taken from the
   SKOPE product spec sheets in /public/skope/specs (Rev. March/April 2026).
───────────────────────────────────────────── */

export type Kind = "upright" | "under" | "pizza";
export type Temp = "fridge" | "freezer";
export type EnergyClass = "A" | "B" | "C" | "D" | "E" | "F" | "G";

export interface Model {
  id: string; // also the file stem for /skope/<id>.jpg and /skope/specs/<id>-spec-sheet.pdf
  code: string;
  name: string;
  kind: Kind;
  temp: Temp;
  doors: number;
  /** external dimensions in mm (height on standard castors) */
  w: number;
  d: number;
  h: number;
  heightNote: string;
  range: string;
  appRange: string;
  gross: number;
  net?: number;
  energyClass: EnergyClass | null; // null = exempt from the energy labelling scheme
  kwhYear: number;
  kwhDay?: number;
  climate?: string;
  db: number;
  hush?: number;
  shelves: string;
  lighting: string;
  weight: number;
  refrigerant: string;
  heat: number; // average heat rejection, W
  amps: number;
  cartridge: "Top-mounted" | "Side-mounted";
  ventTop: number; // mm clearance needed above the cabinet
  extras: string[];
  img: { w: number; h: number };
  specKb: number;
}

const FRIDGE_RANGE = "1 to 4 °C";
const FRIDGE_APP = "−2 to 15 °C";
const FREEZER_RANGE = "−21 to −18 °C";
const FREEZER_APP = "−26 to −12 °C";
const UNDER_HEIGHT = "850 mm on castors, 865–905 mm on adjustable legs";
const PIZZA_HEIGHT = "1090 mm on castors, 1150–1200 mm on adjustable legs";
const UPRIGHT_HEIGHT = "1985 mm including castors";

export const MODELS: Model[] = [
  {
    id: "rf7-upr-1-sd", code: "RF7.UPR.1.SD", name: "1 Solid Door Upright Fridge",
    kind: "upright", temp: "fridge", doors: 1, w: 680, d: 760, h: 1985, heightNote: UPRIGHT_HEIGHT,
    range: FRIDGE_RANGE, appRange: FRIDGE_APP, gross: 469, net: 363,
    energyClass: "D", kwhYear: 730, kwhDay: 2, climate: "5M1", db: 61.1, hush: 59.1,
    shelves: "5 height-adjustable wire shelves (540 × 530 mm)", lighting: "1 × 12 W LED, door-activated",
    weight: 115, refrigerant: "R290 · 70 g", heat: 80, amps: 2, cartridge: "Top-mounted", ventTop: 300,
    extras: ["Holds up to 320 × 330 ml cans", "Self-closing door with key lock"],
    img: { w: 410, h: 1064 }, specKb: 889,
  },
  {
    id: "rf7-upf-1-sd", code: "RF7.UPF.1.SD", name: "1 Solid Door Upright Freezer",
    kind: "upright", temp: "freezer", doors: 1, w: 680, d: 760, h: 1985, heightNote: UPRIGHT_HEIGHT,
    range: FREEZER_RANGE, appRange: FREEZER_APP, gross: 469, net: 363,
    energyClass: "E", kwhYear: 2701, kwhDay: 7.4, climate: "5L1", db: 65, hush: 62,
    shelves: "5 height-adjustable wire shelves (540 × 530 mm)", lighting: "1 × 12 W LED, door-activated",
    weight: 122, refrigerant: "R290 · 94 g", heat: 310, amps: 4, cartridge: "Top-mounted", ventTop: 300,
    extras: ["Self-closing door with key lock", "Automatic electric defrost"],
    img: { w: 410, h: 1064 }, specKb: 891,
  },
  {
    id: "rf7-upr-2-sd", code: "RF7.UPR.2.SD", name: "2 Solid Door Upright Fridge",
    kind: "upright", temp: "fridge", doors: 2, w: 1220, d: 760, h: 1985, heightNote: UPRIGHT_HEIGHT,
    range: FRIDGE_RANGE, appRange: FRIDGE_APP, gross: 921, net: 712,
    energyClass: "E", kwhYear: 1427, kwhDay: 3.91, climate: "5M1", db: 64.3, hush: 62.1,
    shelves: "10 height-adjustable wire shelves, 5 per door (530 × 530 mm)", lighting: "2 × 12 W LED, door-activated",
    weight: 159, refrigerant: "R290 · 90 g", heat: 165, amps: 2, cartridge: "Top-mounted", ventTop: 300,
    extras: ["Holds up to 640 × 330 ml cans", "Self-closing doors with key locks"],
    img: { w: 776, h: 1072 }, specKb: 894,
  },
  {
    id: "rf7-upf-2-sd", code: "RF7.UPF.2.SD", name: "2 Solid Door Upright Freezer",
    kind: "upright", temp: "freezer", doors: 2, w: 1220, d: 760, h: 1985, heightNote: UPRIGHT_HEIGHT,
    range: FREEZER_RANGE, appRange: FREEZER_APP, gross: 921, net: 712,
    energyClass: "E", kwhYear: 3884, kwhDay: 10.64, climate: "5L1", db: 67.3, hush: 64.1,
    shelves: "10 height-adjustable wire shelves, 5 per door (530 × 530 mm)", lighting: "2 × 12 W LED, door-activated",
    weight: 171, refrigerant: "R290 · 105 g", heat: 450, amps: 5, cartridge: "Top-mounted", ventTop: 300,
    extras: ["Self-closing doors with key locks", "Automatic electric defrost"],
    img: { w: 777, h: 1072 }, specKb: 926,
  },
  {
    id: "rf7-ubr-2-sd", code: "RF7.UBR.2.SD", name: "2 Solid Door Undercounter Fridge",
    kind: "under", temp: "fridge", doors: 2, w: 1290, d: 700, h: 850, heightNote: UNDER_HEIGHT,
    range: FRIDGE_RANGE, appRange: FRIDGE_APP, gross: 248, net: 202,
    energyClass: "B", kwhYear: 679, kwhDay: 1.86, climate: "5M1", db: 61.1, hush: 58.7,
    shelves: "4 wire shelves, 2 per door (1 adjustable, 1 floor-mounted)", lighting: "1 × 4 W LED, door-activated",
    weight: 106, refrigerant: "R290 · 80 g", heat: 85, amps: 2, cartridge: "Side-mounted", ventTop: 0,
    extras: ["GN 1/1 compatible", "Front-breathing: 0 mm clearance needed"],
    img: { w: 1200, h: 730 }, specKb: 953,
  },
  {
    id: "rf7-ubr-3-sd", code: "RF7.UBR.3.SD", name: "3 Solid Door Undercounter Fridge",
    kind: "under", temp: "fridge", doors: 3, w: 1750, d: 700, h: 850, heightNote: UNDER_HEIGHT,
    range: FRIDGE_RANGE, appRange: FRIDGE_APP, gross: 387, net: 319,
    energyClass: "C", kwhYear: 1026, kwhDay: 2.81, climate: "5M1", db: 65.7, hush: 63.6,
    shelves: "6 wire shelves, 2 per door (1 adjustable, 1 floor-mounted)", lighting: "2 × 4 W LED, door-activated",
    weight: 130, refrigerant: "R290 · 95 g", heat: 120, amps: 2, cartridge: "Side-mounted", ventTop: 0,
    extras: ["GN 1/1 compatible", "Front-breathing: 0 mm clearance needed"],
    img: { w: 1200, h: 622 }, specKb: 1790,
  },
  {
    id: "rf7-ubf-3-sd", code: "RF7.UBF.3.SD", name: "3 Solid Door Undercounter Freezer",
    kind: "under", temp: "freezer", doors: 3, w: 1750, d: 700, h: 850, heightNote: UNDER_HEIGHT,
    range: FREEZER_RANGE, appRange: FREEZER_APP, gross: 387, net: 319,
    energyClass: "E", kwhYear: 3449, kwhDay: 9.45, climate: "4L1", db: 66.6, hush: 61.6,
    shelves: "6 wire shelves, 2 per door (1 adjustable, 1 floor-mounted)", lighting: "2 × 4 W LED, door-activated",
    weight: 136, refrigerant: "R290 · 90 g", heat: 395, amps: 4, cartridge: "Side-mounted", ventTop: 0,
    extras: ["GN 1/1 compatible", "Front-breathing: 0 mm clearance needed"],
    img: { w: 1200, h: 622 }, specKb: 1792,
  },
  {
    id: "rf8-ppz-3-sd", code: "RF8.PPZ.3.SD", name: "3 Door Pizza Preparation Fridge",
    kind: "pizza", temp: "fridge", doors: 3, w: 1800, d: 800, h: 1090, heightNote: PIZZA_HEIGHT,
    range: "1 to 5 °C", appRange: "0 to 15 °C", gross: 523,
    energyClass: null, kwhYear: 1989, db: 68,
    shelves: "6 adjustable wire shelves, 2 per door", lighting: "2 × 4 W LED, door-activated",
    weight: 212, refrigerant: "R290 · 90 g", heat: 230, amps: 3.5, cartridge: "Side-mounted", ventTop: 0,
    extras: [
      "Takes 9 × GN 1/3 or 18 × GN 1/6 pans (100 mm GN 1/3 pans supplied)",
      "Removable 13 mm food-grade cutting board, 310 mm deep",
      "Sliding lid and sliding hood pan cover",
      "Rated to 40 °C with lids closed, 30 °C with lids open",
    ],
    img: { w: 1200, h: 726 }, specKb: 1099,
  },
  {
    id: "rf8-ppz-4-sd", code: "RF8.PPZ.4.SD", name: "4 Door Pizza Preparation Fridge",
    kind: "pizza", temp: "fridge", doors: 4, w: 2285, d: 800, h: 1090, heightNote: PIZZA_HEIGHT,
    range: "1 to 5 °C", appRange: "0 to 15 °C", gross: 710,
    energyClass: null, kwhYear: 2132, db: 68,
    shelves: "8 adjustable wire shelves, 2 per door", lighting: "3 × 4 W LED, door-activated",
    weight: 233, refrigerant: "R290 · 90 g", heat: 250, amps: 3.5, cartridge: "Side-mounted", ventTop: 0,
    extras: [
      "Takes 12 × GN 1/3 or 24 × GN 1/6 pans (100 mm GN 1/3 pans supplied)",
      "Removable 13 mm food-grade cutting board, 310 mm deep",
      "Sliding lid and sliding hood pan cover",
      "Rated to 40 °C with lids closed, 30 °C with lids open",
    ],
    img: { w: 1200, h: 571 }, specKb: 1078,
  },
];

export const KIND_LABEL: Record<Kind, string> = {
  upright: "Upright cabinet",
  under: "Undercounter",
  pizza: "Pizza prep counter",
};

export const FAQS: { q: string; a: string }[] = [
  {
    q: "What is SKOPE-connect?",
    a: "Every ReFlex cabinet on this page has a controller that connects to the free SKOPE-connect smartphone app. You can use it to set temperatures and alerts, monitor temperatures and energy use, and change settings such as Hush mode and lighting.",
  },
  {
    q: "What do 5M1 and 5L1 mean on the spec sheets?",
    a: "The number is the climate class the cabinet was energy-tested in: class 5 means a 40 °C room, class 4 means 30 °C. M1 is the chilled temperature class and L1 the frozen one. SKOPE certifies its M1 ReFlex fridges to hold food between 1 °C and 4 °C.",
  },
  {
    q: "How much space do I need to leave around the cabinet?",
    a: "Upright ReFlex fridges and freezers need 300 mm clear above the cabinet and nothing at the sides or rear. Undercounter fridges, freezers and pizza prep counters are front-breathing, so they need no clearance at the top, sides or rear.",
  },
  {
    q: "Do ReFlex cabinets need plumbing or a drain?",
    a: "No. They use automatic electric defrost and need no plumbing. Each one plugs into a standard UK 3-pin socket on a 220–240 V single-phase supply, with a 2 m power cord supplied.",
  },
  {
    q: "What is the removable refrigeration cartridge?",
    a: "All the refrigeration components sit in one cartridge: on top of the upright cabinets and at the side of the undercounters and prep counters. It uses R290 natural refrigerant and lifts out completely, in line with best practice for safely servicing flammable refrigerants.",
  },
  {
    q: "Are the undercounter fridges and freezers GN compatible?",
    a: "Yes. The RF7 undercounter fridges and freezer are GN 1/1 compatible, and the pizza prep counters take GN 1/3 or GN 1/6 pans in the top well, with 100 mm deep GN 1/3 pans supplied.",
  },
  {
    q: "What warranty comes with SKOPE refrigeration?",
    a: "Every SKOPE cabinet comes with a 3 year warranty covering both parts and labour.",
  },
  {
    q: "How do I get a price or help choosing a model?",
    a: "Call 0203 051 0367 or send an enquiry from this page. Tell us about your venue, what you need to store and the space you have, and we'll recommend the right SKOPE model.",
  },
];
