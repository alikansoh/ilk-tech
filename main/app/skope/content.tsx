"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { FAQS, KIND_LABEL, MODELS, type EnergyClass, type Kind, type Model, type Temp } from "./data";

/* ═════════════════════════════════════════════
   CONSTANTS
═════════════════════════════════════════════ */
const ENQUIRY_API_ENDPOINT = "/api/send-enquiry";
const PHONE_DISPLAY = "0203 051 0367";
const PHONE_HREF = "tel:02030510367";

const RED = "#EC1C24"; // SKOPE red, sampled from the logo
const RED_DEEP = "#B5121A";
const INK = "#15171C";
const GRAPHITE = "#1B1E24";
const MUTED = "#5E6570";
const STEEL = "#F1F2F4";
const LINE = "rgba(21,23,28,0.10)";
const FRIDGE = "#1C8BD2";
const FREEZER = "#5B5BD6";

const ENERGY_COLOURS: Record<EnergyClass, string> = {
  A: "#00A651", B: "#50B848", C: "#BED630", D: "#FFF200", E: "#FDB913", F: "#F37021", G: "#ED1C24",
};
const ENERGY_ORDER: EnergyClass[] = ["A", "B", "C", "D", "E", "F", "G"];

const byId = (id: string) => MODELS.find((m) => m.id === id) ?? MODELS[0];
const specHref = (m: Model) => `/skope/specs/${m.id}-spec-sheet.pdf`;
const imgHref = (m: Model) => `/skope/${m.id}.jpg`;
const fmt = (n: number) => n.toLocaleString("en-GB");
const kb = (n: number) => (n >= 1000 ? `${(n / 1024).toFixed(1)} MB` : `${n} KB`);
const tempLabel = (t: Temp) => (t === "fridge" ? "Fridge" : "Freezer");

interface EnquiryTarget {
  name: string;
  code: string;
}

/* ═════════════════════════════════════════════
   GEOMETRY
   Product photos were cropped with a 3% margin around the cabinet,
   so this maps a photo onto the cabinet's real size in millimetres.
═════════════════════════════════════════════ */
function photoBox(m: Model) {
  const { w: iw, h: ih } = m.img;
  const pad = (Math.max(iw, ih) / 1.06) * 0.03;
  const sx = m.w / (iw - 2 * pad);
  const sy = m.h / (ih - 2 * pad);
  return { x: -pad * sx, y: -pad * sy, w: iw * sx, h: ih * sy };
}

function fitCheck(m: Model, W: number, D: number, H: number) {
  const issues: string[] = [];
  if (m.w > W) issues.push(`${fmt(m.w - W)} mm too wide`);
  if (m.d > D) issues.push(`${fmt(m.d - D)} mm too deep`);
  const needH = m.h + m.ventTop;
  if (needH > H) issues.push(m.ventTop ? `needs ${fmt(needH)} mm high with vent space` : `${fmt(m.h - H)} mm too tall`);
  return { ok: issues.length === 0, issues };
}

/* ═════════════════════════════════════════════
   SMALL PIECES
═════════════════════════════════════════════ */
function FormatIcon({ kind }: { kind: Kind }) {
  if (kind === "upright")
    return (
      <svg viewBox="0 0 40 40" aria-hidden>
        <rect x="11" y="3" width="18" height="33" rx="1.5" />
        <line x1="11" y1="9" x2="29" y2="9" />
        <line x1="14" y1="17" x2="14" y2="23" />
      </svg>
    );
  if (kind === "under")
    return (
      <svg viewBox="0 0 40 40" aria-hidden>
        <rect x="3" y="17" width="34" height="17" rx="1.5" />
        <line x1="10" y1="17" x2="10" y2="34" />
        <line x1="23.5" y1="17" x2="23.5" y2="34" />
        <line x1="14" y1="21" x2="19" y2="21" />
        <line x1="27" y1="21" x2="32" y2="21" />
      </svg>
    );
  return (
    <svg viewBox="0 0 40 40" aria-hidden>
      <rect x="3" y="17" width="34" height="17" rx="1.5" />
      <path d="M4 17 L6 11 H34 L36 17" />
      <line x1="12" y1="13.5" x2="17" y2="13.5" />
      <line x1="20" y1="13.5" x2="25" y2="13.5" />
      <line x1="28" y1="13.5" x2="32" y2="13.5" />
      <line x1="10" y1="17" x2="10" y2="34" />
    </svg>
  );
}

function EnergyLadder({ cls }: { cls: EnergyClass | null }) {
  if (!cls)
    return (
      <div className="sk-energy-exempt">
        <span>Exempt</span>
        <small>Prep counters are outside the energy labelling scheme</small>
      </div>
    );
  return (
    <div className="sk-energy" role="img" aria-label={`Energy efficiency class ${cls}, on a scale from A to G`}>
      {ENERGY_ORDER.map((c) => (
        <span
          key={c}
          className={`sk-energy-step${c === cls ? " is-on" : ""}`}
          style={{ backgroundColor: ENERGY_COLOURS[c] }}
        >
          {c}
        </span>
      ))}
    </div>
  );
}

/** Round "3 year warranty" seal with a slowly turning text ring. */
function WarrantySeal({ id, className }: { id: string; className?: string }) {
  const ring = "3 YEAR WARRANTY • PARTS & LABOUR • 3 YEAR WARRANTY • PARTS & LABOUR • ";
  return (
    <div className={`sk-seal${className ? ` ${className}` : ""}`} role="img" aria-label="3 year warranty on parts and labour">
      <svg viewBox="0 0 200 200" className="sk-seal-ring" aria-hidden>
        <defs>
          <path id={id} d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
        </defs>
        <circle cx="100" cy="100" r="98" className="sk-seal-outer" />
        <text className="sk-seal-text">
          <textPath href={`#${id}`} textLength="496" lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
      </svg>
      <div className="sk-seal-core" aria-hidden>
        <strong>3</strong>
        <span>Year</span>
        <small>Warranty</small>
      </div>
    </div>
  );
}

/** Scaled elevation drawing used in the configurator. Units are millimetres. */
function Elevation({ m }: { m: Model }) {
  const M = Math.max(m.w, m.h + m.ventTop);
  const fs = M * 0.042;
  const L = M * 0.17;
  const B = M * 0.15;
  const T = M * 0.04 + m.ventTop;
  const R = M * 0.05;
  const pb = photoBox(m);
  const tick = M * 0.025;
  const sw = M * 0.0026;
  return (
    <svg
      viewBox={`${-L} ${-T} ${m.w + L + R} ${m.h + T + B}`}
      className="sk-elev"
      role="img"
      aria-label={`${m.name}: ${m.w} mm wide, ${m.d} mm deep and ${m.h} mm high`}
    >
      <defs>
        <pattern id="sk-hatch" width={M * 0.022} height={M * 0.022} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2={M * 0.022} stroke={RED} strokeWidth={sw * 1.4} strokeOpacity=".4" />
        </pattern>
      </defs>
      {m.ventTop > 0 && (
        <g>
          <rect x={0} y={-m.ventTop} width={m.w} height={m.ventTop} fill="url(#sk-hatch)" stroke={RED} strokeOpacity=".55" strokeWidth={sw} strokeDasharray={`${M * 0.012} ${M * 0.008}`} />
          <text x={m.w / 2} y={-m.ventTop / 2 + fs * 0.35} textAnchor="middle" fontSize={fs * 0.82} className="sk-elev-vent">
            300 mm clear above
          </text>
        </g>
      )}
      <image href={imgHref(m)} x={pb.x} y={pb.y} width={pb.w} height={pb.h} preserveAspectRatio="none" className="sk-mult" />
      <line x1={-L * 0.75} x2={m.w + R} y1={m.h} y2={m.h} className="sk-elev-floor" strokeWidth={sw} />
      {/* width */}
      <g className="sk-elev-dim" strokeWidth={sw}>
        <line x1={0} x2={m.w} y1={m.h + B * 0.42} y2={m.h + B * 0.42} />
        <line x1={0} x2={0} y1={m.h + B * 0.42 - tick} y2={m.h + B * 0.42 + tick} />
        <line x1={m.w} x2={m.w} y1={m.h + B * 0.42 - tick} y2={m.h + B * 0.42 + tick} />
      </g>
      <text x={m.w / 2} y={m.h + B * 0.42 + fs * 1.45} textAnchor="middle" fontSize={fs} className="sk-elev-text">
        {fmt(m.w)} mm
      </text>
      {/* height */}
      <g className="sk-elev-dim" strokeWidth={sw}>
        <line x1={-L * 0.42} x2={-L * 0.42} y1={0} y2={m.h} />
        <line x1={-L * 0.42 - tick} x2={-L * 0.42 + tick} y1={0} y2={0} />
        <line x1={-L * 0.42 - tick} x2={-L * 0.42 + tick} y1={m.h} y2={m.h} />
      </g>
      <text
        x={-L * 0.42 - fs * 0.55}
        y={m.h / 2}
        textAnchor="middle"
        fontSize={fs}
        className="sk-elev-text"
        transform={`rotate(-90 ${-L * 0.42 - fs * 0.55} ${m.h / 2})`}
      >
        {fmt(m.h)} mm
      </text>
    </svg>
  );
}

/** "Will it fit?" drawing: the visitor's space and the chosen cabinet, to scale. */
function FitDrawing({ m, W, H, ok }: { m: Model; W: number; H: number; ok: boolean }) {
  const needH = m.h + m.ventTop;
  const mx = (W - m.w) / 2;
  const x0 = Math.min(0, mx);
  const x1 = Math.max(W, mx + m.w);
  const top = Math.max(H, needH);
  const M = Math.max(x1 - x0, top);
  const fs = M * 0.036;
  const L = M * 0.14;
  const B = M * 0.12;
  const T = M * 0.05;
  const R = M * 0.04;
  const pb = photoBox(m);
  const sw = M * 0.0024;
  const tick = M * 0.02;
  const tone = ok ? "#14995A" : RED;
  return (
    <svg
      viewBox={`${x0 - L} ${-top - T} ${x1 - x0 + L + R} ${top + T + B}`}
      className="sk-fit-svg"
      role="img"
      aria-label={`${m.name} in a space ${W} mm wide and ${H} mm high: ${ok ? "it fits" : "it does not fit"}`}
    >
      <defs>
        <pattern id="sk-hatch-fit" width={M * 0.02} height={M * 0.02} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2={M * 0.02} stroke={tone} strokeWidth={sw * 1.3} strokeOpacity=".35" />
        </pattern>
      </defs>
      <rect x={0} y={-H} width={W} height={H} fill={tone} fillOpacity=".06" stroke={tone} strokeWidth={sw * 1.4} strokeDasharray={`${M * 0.014} ${M * 0.009}`} />
      {m.ventTop > 0 && (
        <rect x={mx} y={-needH} width={m.w} height={m.ventTop} fill="url(#sk-hatch-fit)" />
      )}
      <image href={imgHref(m)} x={mx + pb.x} y={-m.h + pb.y} width={pb.w} height={pb.h} preserveAspectRatio="none" className="sk-mult" />
      <line x1={x0 - L * 0.8} x2={x1 + R} y1={0} y2={0} className="sk-elev-floor" strokeWidth={sw * 1.2} />
      <g className="sk-elev-dim" strokeWidth={sw}>
        <line x1={0} x2={W} y1={B * 0.42} y2={B * 0.42} />
        <line x1={0} x2={0} y1={B * 0.42 - tick} y2={B * 0.42 + tick} />
        <line x1={W} x2={W} y1={B * 0.42 - tick} y2={B * 0.42 + tick} />
        <line x1={x0 - L * 0.42} x2={x0 - L * 0.42} y1={-H} y2={0} />
        <line x1={x0 - L * 0.42 - tick} x2={x0 - L * 0.42 + tick} y1={-H} y2={-H} />
        <line x1={x0 - L * 0.42 - tick} x2={x0 - L * 0.42 + tick} y1={0} y2={0} />
      </g>
      <text x={W / 2} y={B * 0.42 + fs * 1.45} textAnchor="middle" fontSize={fs} className="sk-elev-text">
        Your space: {fmt(W)} mm
      </text>
      <text
        x={x0 - L * 0.42 - fs * 0.55}
        y={-H / 2}
        textAnchor="middle"
        fontSize={fs}
        className="sk-elev-text"
        transform={`rotate(-90 ${x0 - L * 0.42 - fs * 0.55} ${-H / 2})`}
      >
        {fmt(H)} mm
      </text>
    </svg>
  );
}

/* ═════════════════════════════════════════════
   CONTENT DATA (page copy)
═════════════════════════════════════════════ */
const SECTORS = [
  "Professional kitchens",
  "Bars & pubs",
  "Cafés",
  "Restaurants",
  "Hotels",
  "Convenience retail",
  "Education",
  "Healthcare",
  "Contract caterers",
];

const ANATOMY = [
  {
    key: "cartridge", x: 30, y: 7, title: "Lift-out refrigeration cartridge",
    text: "All the refrigeration sits in one fully removable cartridge: on top of the uprights, at the side of undercounters and prep counters. It runs on R290 natural refrigerant for low energy use, low heat output and low noise, and lifts out for safe servicing.",
  },
  {
    key: "controller", x: 53, y: 14, title: "SKOPE-connect controller",
    text: "The built-in controller links to the free SKOPE-connect app, so you can set temperatures and alerts, and keep an eye on temperatures and energy use from your phone.",
  },
  {
    key: "steel", x: 74, y: 36, title: "304 stainless steel, inside and out",
    text: "The whole cabinet is 304 AISI stainless steel on the inside and outside, over an insulating cyclopentane foam core. Easy to clean, built for daily wipe-downs.",
  },
  {
    key: "door", x: 20, y: 53, title: "Self-closing doors with key locks",
    text: "Solid swing doors close themselves and have built-in key locks. On the pizza prep counters they also hold open at 90° while you load.",
  },
  {
    key: "inside", x: 54, y: 72, title: "LED lighting and wire shelving",
    text: "A door-activated LED light and plastic-coated wire shelves. Upright shelves adjust in height; undercounter shelves span the full cabinet width to maximise storage.",
  },
  {
    key: "castors", x: 22, y: 94, title: "Castors or adjustable legs",
    text: "Uprights stand 1985 mm tall on castors. Undercounters and prep counters are supplied with removable castors and can stand on adjustable legs instead.",
  },
];

const VENUES: { key: string; label: string; picks: string[]; note: string }[] = [
  {
    key: "kitchen", label: "Busy kitchen", picks: ["rf7-upr-2-sd", "rf7-upf-2-sd", "rf7-ubr-3-sd"],
    note: "Two-door uprights hold back-of-house bulk chilled and frozen stock, while a three-door GN 1/1 undercounter keeps prepped pans within reach on the line.",
  },
  {
    key: "pizza", label: "Pizzeria", picks: ["rf8-ppz-3-sd", "rf8-ppz-4-sd", "rf7-ubf-3-sd"],
    note: "A prep counter keeps toppings in GN pans at 1–5 °C right under the cutting board. Pair it with an undercounter freezer for dough balls and frozen stock.",
  },
  {
    key: "cafe", label: "Café", picks: ["rf7-ubr-2-sd", "rf7-upr-1-sd", "rf7-upf-1-sd"],
    note: "Space is usually tight. A two-door undercounter fits beneath the counter, and single-door uprights fit a narrow back-of-house wall at 680 mm wide.",
  },
  {
    key: "bar", label: "Bar or pub", picks: ["rf7-ubr-2-sd", "rf7-upr-2-sd", "rf8-ppz-3-sd"],
    note: "ReFlex cabinets are solid-door storage: ideal for back-bar stock, garnish and kitchen prep. Pubs serving pizza can add a prep counter. Need glass-door display? Ask us.",
  },
  {
    key: "hotel", label: "Hotel", picks: ["rf7-upr-2-sd", "rf7-upf-2-sd", "rf7-ubr-3-sd"],
    note: "Banqueting and breakfast service need volume: 712 L net in each two-door upright, with undercounters on the pass for service.",
  },
  {
    key: "retail", label: "Convenience store", picks: ["rf7-upr-2-sd", "rf7-upf-2-sd", "rf7-upr-1-sd"],
    note: "For back-of-house stock rooms. A two-door upright fridge holds up to 640 × 330 ml cans. For customer-facing display, ask about our display ranges.",
  },
  {
    key: "care", label: "Healthcare & education", picks: ["rf7-upr-1-sd", "rf7-upf-1-sd", "rf7-ubr-2-sd"],
    note: "Every door has a key lock, and SKOPE-connect alerts let staff know if a temperature drifts out of range.",
  },
];

const QUESTIONS = [
  "How much do you need to keep chilled and frozen on a busy day?",
  "Where will it stand, and how much width, depth and height is there?",
  "Do you work with GN pans on the line or at a prep station?",
  "Is it front-of-house, where a quieter cabinet matters?",
];

const NAV = [
  { id: "range", label: "Configure" },
  { id: "inside", label: "Inside ReFlex" },
  { id: "connect", label: "SKOPE-connect" },
  { id: "fit", label: "Will it fit?" },
  { id: "advice", label: "Advice" },
  { id: "compare", label: "Compare" },
  { id: "downloads", label: "Spec sheets" },
];

type SortKey = "net" | "kwh" | "db" | "w";

/* ═════════════════════════════════════════════
   ENQUIRY MODAL
═════════════════════════════════════════════ */
function EnquiryModal({ target, onClose }: { target: EnquiryTarget; onClose: () => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", company: "", phone: "", message: "" });
  const firstField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstField.current?.focus();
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
      setError(`Your enquiry didn’t send. Please try again, or call us on ${PHONE_DISPLAY}.`);
    } finally {
      setSending(false);
    }
  };

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="sk-modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="SKOPE enquiry">
      <div className="sk-modal" onClick={(e) => e.stopPropagation()}>
        <div className="sk-modal-bar">
          <Image src="/skope/skope-logo.png" alt="SKOPE" width={96} height={28} />
          <button className="sk-modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {submitted ? (
          <div className="sk-modal-success">
            <div className="sk-modal-tick">✓</div>
            <h3>Enquiry received</h3>
            <p>
              Thanks. We’ll reply within one business day about <strong>{target.name}</strong>.
            </p>
            <button className="sk-btn sk-btn-red" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          <>
            <p className="sk-kicker">SKOPE enquiry</p>
            <h3 className="sk-modal-title">{target.name}</h3>
            <form onSubmit={submit} className="sk-form">
              <div className="sk-form-row">
                <label>
                  Full name *
                  <input ref={firstField} required placeholder="Your name" value={form.name} onChange={set("name")} />
                </label>
                <label>
                  Email *
                  <input type="email" required placeholder="you@company.com" value={form.email} onChange={set("email")} />
                </label>
              </div>
              <div className="sk-form-row">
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
                  placeholder="Venue type, what you need to store, the space available, quantity…"
                  value={form.message}
                  onChange={set("message")}
                />
              </label>
              {error && <p className="sk-form-error">{error}</p>}
              <button type="submit" className="sk-btn sk-btn-red sk-btn-full" disabled={sending}>
                {sending ? "Sending…" : "Send enquiry →"}
              </button>
              <p className="sk-form-note">
                Prefer to talk? Call <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
              </p>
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
export default function SkopeContent() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [enquiry, setEnquiry] = useState<EnquiryTarget | null>(null);
  const [activeNav, setActiveNav] = useState<string>("");

  /* configurator */
  const [kind, setKind] = useState<Kind>("upright");
  const [temp, setTemp] = useState<Temp>("fridge");
  const [doors, setDoors] = useState(2);

  /* anatomy, connect, fit, advice, compare, faq */
  const [part, setPart] = useState(ANATOMY[0].key);
  const [phone, setPhone] = useState<Temp>("fridge");
  const [space, setSpace] = useState({ W: 1400, D: 800, H: 2400 });
  const [fitId, setFitId] = useState("rf7-upr-2-sd");
  const [venue, setVenue] = useState(VENUES[0].key);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  /* live readouts in the hero */
  const [temps, setTemps] = useState({ a: 3.1, b: 3.8 });

  const model = useMemo(
    () =>
      MODELS.find((m) => m.kind === kind && m.temp === temp && m.doors === doors) ??
      MODELS.find((m) => m.kind === kind && m.temp === temp) ??
      MODELS.find((m) => m.kind === kind) ??
      MODELS[0],
    [kind, temp, doors]
  );
  const tempsFor = (k: Kind) => Array.from(new Set(MODELS.filter((m) => m.kind === k).map((m) => m.temp)));
  const doorsFor = (k: Kind, t: Temp) => MODELS.filter((m) => m.kind === k && m.temp === t).map((m) => m.doors);

  const choose = useCallback((m: Model) => {
    setKind(m.kind);
    setTemp(m.temp);
    setDoors(m.doors);
  }, []);

  const pickKind = (k: Kind) => {
    const t = tempsFor(k).includes(temp) ? temp : tempsFor(k)[0];
    const ds = doorsFor(k, t);
    setKind(k);
    setTemp(t);
    setDoors(ds.includes(doors) ? doors : ds[0]);
  };
  const pickTemp = (t: Temp) => {
    const ds = doorsFor(kind, t);
    setTemp(t);
    setDoors(ds.includes(doors) ? doors : ds[0]);
  };

  const showInConfigurator = (m: Model) => {
    choose(m);
    document.getElementById("range")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const fitModel = byId(fitId);
  const fitResults = useMemo(
    () => MODELS.map((m) => ({ m, ...fitCheck(m, space.W, space.D, space.H) })),
    [space]
  );
  const fitCount = fitResults.filter((r) => r.ok).length;
  const fitSel = fitResults.find((r) => r.m.id === fitId)!;

  const venueData = VENUES.find((v) => v.key === venue) ?? VENUES[0];
  const partIdx = Math.max(0, ANATOMY.findIndex((a) => a.key === part));
  const anatomy = ANATOMY[partIdx];
  const swipeX = useRef<number | null>(null);
  const stepPart = (d: number) => setPart(ANATOMY[(partIdx + d + ANATOMY.length) % ANATOMY.length].key);
  const onHotKey = (e: ReactKeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + ANATOMY.length) % ANATOMY.length;
    setPart(ANATOMY[n].key);
    document.getElementById(`sk-hot-${n}`)?.focus();
  };

  const rows = useMemo(() => {
    if (!sort) return MODELS;
    const val = (m: Model) =>
      sort.key === "net" ? m.net ?? m.gross : sort.key === "kwh" ? m.kwhYear : sort.key === "db" ? m.db : m.w;
    return [...MODELS].sort((a, b) => (val(a) - val(b)) * sort.dir);
  }, [sort]);
  const maxKwh = Math.max(...MODELS.map((m) => m.kwhYear));

  const enquire = (m?: Model) =>
    setEnquiry(
      m
        ? { name: `SKOPE ${m.code} · ${m.name}`, code: `SKOPE ${m.code} — ${m.name}` }
        : { name: "SKOPE refrigeration", code: "SKOPE — general enquiry" }
    );

  /* reveal on scroll */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    root.querySelectorAll(".sk-reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* section tracking for the sticky menu */
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveNav(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* keep the sticky menu just under the site's own sticky navbar */
  useEffect(() => {
    const root = rootRef.current;
    const siteNav = document.querySelector<HTMLElement>("nav.sticky");
    if (!root || !siteNav) return;
    const update = () => root.style.setProperty("--sk-top", `${Math.round(siteNav.getBoundingClientRect().height)}px`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(siteNav);
    return () => ro.disconnect();
  }, []);

  /* gentle live temperature drift in the hero */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setTemps((t) => ({
        a: Math.min(3.6, Math.max(2.6, t.a + (Math.random() - 0.5) * 0.2)),
        b: Math.min(4.6, Math.max(3.0, t.b + (Math.random() - 0.5) * 0.2)),
      }));
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  const hero = { upright: byId("rf7-upr-2-sd"), counter: byId("rf8-ppz-3-sd") };
  const heroGap = 110;
  const heroW = hero.upright.w + heroGap + hero.counter.w;
  const heroPbA = photoBox(hero.upright);
  const heroPbB = photoBox(hero.counter);

  return (
    <div ref={rootRef} className="sk-root">
      {/* ─────────────── HERO ─────────────── */}
      <section className="sk-hero" id="top">
        <div className="sk-hero-tiles" aria-hidden />
        <div className="sk-hero-floor" aria-hidden />
        <div className="sk-wrap sk-hero-grid">
          <div className="sk-hero-copy">
            <div className="sk-lockup">
              <Image src="/skope/skope-logo.png" alt="SKOPE" width={240} height={70} loading="eager" />
              <span className="sk-lockup-div" />
              <span className="sk-lockup-text">
                Distribution Partner
                <strong>ILK Technology</strong>
              </span>
            </div>
            <p className="sk-kicker">SKOPE ReFlex · Commercial foodservice refrigeration</p>
            <h1 className="sk-hero-title">
              Cold storage that <span className="sk-red">keeps pace</span> with service.
            </h1>
            <p className="sk-hero-body">
              Reliable refrigeration is essential to every professional kitchen. From food safety and product quality
              to service speed and energy efficiency, the right fridge or freezer makes a noticeable difference to your
              operation.
            </p>
            <div className="sk-hero-cta">
              <a href="#range" className="sk-btn sk-btn-red">
                Configure your model
              </a>
              <a href={PHONE_HREF} className="sk-btn sk-btn-ghost">
                Call {PHONE_DISPLAY}
              </a>
            </div>
          </div>

          <div className="sk-hero-stage">
            <svg
              viewBox={`-30 -40 ${heroW + 60} ${hero.upright.h + 200}`}
              className="sk-hero-svg"
              role="img"
              aria-label="SKOPE ReFlex two-door upright fridge and three-door pizza preparation fridge, shown to scale"
            >
              <defs>
                <linearGradient id="sk-refl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" stopOpacity=".34" />
                  <stop offset=".5" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <mask id="sk-refl-mask">
                  <rect x="-60" y={hero.upright.h} width={heroW + 120} height="240" fill="url(#sk-refl)" />
                </mask>
              </defs>
              <g mask="url(#sk-refl-mask)">
                <g transform={`translate(0 ${2 * hero.upright.h}) scale(1 -1)`}>
                  <image href={imgHref(hero.upright)} x={heroPbA.x} y={heroPbA.y} width={heroPbA.w} height={heroPbA.h} preserveAspectRatio="none" />
                  <image
                    href={imgHref(hero.counter)}
                    x={hero.upright.w + heroGap + heroPbB.x}
                    y={hero.upright.h - hero.counter.h + heroPbB.y}
                    width={heroPbB.w}
                    height={heroPbB.h}
                    preserveAspectRatio="none"
                  />
                </g>
              </g>
              <image href={imgHref(hero.upright)} x={heroPbA.x} y={heroPbA.y} width={heroPbA.w} height={heroPbA.h} preserveAspectRatio="none" className="sk-mult" />
              <image
                href={imgHref(hero.counter)}
                x={hero.upright.w + heroGap + heroPbB.x}
                y={hero.upright.h - hero.counter.h + heroPbB.y}
                width={heroPbB.w}
                height={heroPbB.h}
                preserveAspectRatio="none"
                className="sk-mult"
              />
            </svg>

            <div className="sk-readout sk-readout-a" aria-hidden>
              <div className="sk-readout-bar">
                <span>Fridge</span>
                <span className="sk-live">Live</span>
              </div>
              <strong>{temps.a.toFixed(1)}°C</strong>
              <span className="sk-readout-ok">● Food safe · 1 to 4 °C</span>
            </div>
            <div className="sk-readout sk-readout-b" aria-hidden>
              <div className="sk-readout-bar">
                <span>Pizza prep</span>
                <span className="sk-live">Live</span>
              </div>
              <strong>{temps.b.toFixed(1)}°C</strong>
              <span className="sk-readout-ok">● In range · 1 to 5 °C</span>
            </div>
            <WarrantySeal id="sk-seal-hero" className="sk-seal-hero" />
            <p className="sk-hero-scale">Shown to scale · RF7.UPR.2.SD and RF8.PPZ.3.SD</p>
          </div>
        </div>

        <div className="sk-wrap">
          <ul className="sk-hero-facts">
            <li>
              <strong>9</strong>
              <span>ReFlex models with spec sheets</span>
            </li>
            <li>
              <strong>40 °C</strong>
              <span>Kitchen temperatures they’re built for</span>
            </li>
            <li>
              <strong>304</strong>
              <span>Stainless steel, inside and out</span>
            </li>
            <li>
              <strong>R290</strong>
              <span>Natural refrigerant, removable cartridge</span>
            </li>
          </ul>
        </div>
      </section>

      {/* ─────────────── STICKY MENU ─────────────── */}
      <nav className="sk-subnav" aria-label="On this page">
        <div className="sk-wrap sk-subnav-in">
          <Image src="/skope/skope-logo.png" alt="" width={70} height={20} className="sk-subnav-logo" />
          <div className="sk-subnav-links">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} className={activeNav === n.id ? "is-on" : undefined}>
                {n.label}
              </a>
            ))}
          </div>
          <button className="sk-subnav-cta" onClick={() => enquire()}>
            Enquire
          </button>
        </div>
      </nav>

      {/* ─────────────── INTRO BOX ─────────────── */}
      <section className="sk-intro sk-wrap" id="about">
        <div className="sk-intro-box sk-reveal">
          <div className="sk-intro-head">
            <Image src="/skope/skope-logo.png" alt="SKOPE" width={190} height={56} />
            <span className="sk-plate">Commercial foodservice refrigeration</span>
          </div>
          <h2 className="sk-h2">SKOPE Commercial Foodservice Refrigeration</h2>
          <div className="sk-intro-cols">
            <div>
              <p>
                Reliable refrigeration is essential to every professional kitchen. From food safety and product quality
                to service speed and energy efficiency, the right fridge or freezer can make a noticeable difference to
                your operation.
              </p>
              <p>
                ILK Technology supplies premium SKOPE commercial refrigeration across the UK, helping kitchens, bars,
                cafés, restaurants, hotels, convenience retailers, education providers, healthcare facilities and
                contract caterers keep their operations running reliably.
              </p>
              <p>
                Explore the SKOPE range of undercounter fridges and freezers, upright storage cabinets and prep counters
                to find a solution that suits your needs.
              </p>
            </div>
            <div className="sk-intro-side">
              <p className="sk-intro-label">Trusted across</p>
              <ol className="sk-sectors">
                {SECTORS.map((s, i) => (
                  <li key={s}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="sk-intro-foot">
            <p>
              <strong>Need help choosing the right model?</strong> Call{" "}
              <a href={PHONE_HREF}>{PHONE_DISPLAY}</a> or complete an enquiry form, and we’ll help you find the right
              refrigeration for your operation.
            </p>
            <button className="sk-btn sk-btn-red" onClick={() => enquire()}>
              Send an enquiry
            </button>
          </div>
        </div>
      </section>

      {/* ─────────────── WARRANTY ─────────────── */}
      <section className="sk-wrap sk-warranty-wrap" id="warranty">
        <div className="sk-warranty sk-reveal">
          <WarrantySeal id="sk-seal-band" className="sk-seal-band" />
          <div className="sk-warranty-copy">
            <p className="sk-kicker sk-kicker-light">Peace of mind, as standard</p>
            <h2>
              3 year warranty.
              <span> Parts and labour.</span>
            </h2>
            <p>
              Every SKOPE cabinet comes with a full three-year warranty covering both parts and labour, so your kitchen
              stays cold and your costs stay predictable.
            </p>
          </div>
          <ul className="sk-warranty-points">
            <li>
              <strong>3</strong>
              <span>Years of cover</span>
            </li>
            <li>
              <strong>✓</strong>
              <span>Parts included</span>
            </li>
            <li>
              <strong>✓</strong>
              <span>Labour included</span>
            </li>
          </ul>
        </div>
      </section>

      {/* ─────────────── CONFIGURATOR ─────────────── */}
      <section className="sk-config" id="range">
        <div className="sk-wrap">
          <div className="sk-head sk-reveal">
            <p className="sk-kicker">The ReFlex range</p>
            <h2 className="sk-h2">Configure your ReFlex</h2>
            <p className="sk-lede">
              Choose a format, a temperature and the number of doors. Every model is drawn to scale with its real
              dimensions, and every spec sheet is one click away.
            </p>
          </div>

          <div className="sk-config-controls sk-reveal">
            <div className="sk-step">
              <span className="sk-step-n">1</span>
              <span className="sk-step-label">Format</span>
              <div className="sk-formats" role="radiogroup" aria-label="Format">
                {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
                  <button
                    key={k}
                    role="radio"
                    aria-checked={kind === k}
                    className={`sk-format${kind === k ? " is-on" : ""}`}
                    onClick={() => pickKind(k)}
                  >
                    <FormatIcon kind={k} />
                    <span>{KIND_LABEL[k]}</span>
                    <small>{MODELS.filter((m) => m.kind === k).length} models</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="sk-step">
              <span className="sk-step-n">2</span>
              <span className="sk-step-label">Temperature</span>
              <div className="sk-seg" role="radiogroup" aria-label="Temperature">
                {(["fridge", "freezer"] as Temp[]).map((t) => {
                  const ok = tempsFor(kind).includes(t);
                  return (
                    <button
                      key={t}
                      role="radio"
                      aria-checked={temp === t}
                      disabled={!ok}
                      className={temp === t ? "is-on" : undefined}
                      onClick={() => pickTemp(t)}
                      title={ok ? undefined : "Not available in this format"}
                    >
                      <i style={{ backgroundColor: t === "fridge" ? FRIDGE : FREEZER }} />
                      {tempLabel(t)}
                      <small>{t === "fridge" ? (kind === "pizza" ? "1 to 5 °C" : "1 to 4 °C") : "−21 to −18 °C"}</small>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="sk-step">
              <span className="sk-step-n">3</span>
              <span className="sk-step-label">Doors</span>
              <div className="sk-seg sk-seg-doors" role="radiogroup" aria-label="Doors">
                {[1, 2, 3, 4].map((n) => {
                  const ok = doorsFor(kind, temp).includes(n);
                  return (
                    <button
                      key={n}
                      role="radio"
                      aria-checked={model.doors === n}
                      disabled={!ok}
                      className={model.doors === n ? "is-on" : undefined}
                      onClick={() => setDoors(n)}
                    >
                      {n}
                      <small>{n === 1 ? "door" : "doors"}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <a href="#sk-stage" className="sk-config-result" key={`r-${model.id}`}>
            <span className="sk-config-result-img">
              <Image src={imgHref(model)} alt="" width={model.img.w} height={model.img.h} sizes="64px" className="sk-mult" />
            </span>
            <span className="sk-config-result-txt">
              <span className="sk-code">{model.code}</span>
              <strong>{model.name}</strong>
            </span>
            <span className="sk-config-result-go" aria-hidden>
              ↓
            </span>
          </a>

          <div className="sk-stage sk-reveal" id="sk-stage">
            <div className="sk-stage-drawing" key={model.id}>
              <Elevation m={model} />
              <span className="sk-stage-depth">Depth {fmt(model.d)} mm</span>
            </div>
            <div className="sk-stage-info">
              <p className="sk-code">{model.code}</p>
              <h3 className="sk-stage-title">{model.name}</h3>
              <div className="sk-chips">
                <span className="sk-chip">
                  <i style={{ backgroundColor: model.temp === "fridge" ? FRIDGE : FREEZER }} />
                  {model.range}
                </span>
                <span className="sk-chip">App: {model.appRange}</span>
                <span className="sk-chip">{KIND_LABEL[model.kind]}</span>
              </div>

              <dl className="sk-kpis">
                <div>
                  <dt>{model.net ? "Net volume" : "Gross volume"}</dt>
                  <dd>
                    {fmt(model.net ?? model.gross)}
                    <small> L</small>
                  </dd>
                  {model.net && <span>{fmt(model.gross)} L gross</span>}
                </div>
                <div>
                  <dt>Energy</dt>
                  <dd>{model.kwhDay ? <>{model.kwhDay}<small> kWh/24h</small></> : <>{fmt(model.kwhYear)}<small> kWh/yr</small></>}</dd>
                  <span>{model.kwhDay ? `${fmt(model.kwhYear)} kWh a year` : "Annual consumption"}</span>
                </div>
                <div>
                  <dt>Noise</dt>
                  <dd>
                    {model.db}
                    <small> dB(A)</small>
                  </dd>
                  <span>{model.hush ? `${model.hush} dB(A) in Hush mode` : "Sound level"}</span>
                </div>
                <div className="sk-kpi-energy">
                  <dt>Energy class</dt>
                  <EnergyLadder cls={model.energyClass} />
                </div>
              </dl>

              <ul className="sk-ticks">
                {model.extras.map((x) => (
                  <li key={x}>{x}</li>
                ))}
                <li>{model.shelves}</li>
                <li className="sk-tick-warranty">3 year warranty, parts and labour</li>
              </ul>

              <div className="sk-stage-cta">
                <a href={specHref(model)} download className="sk-btn sk-btn-red">
                  ↓ Spec sheet <small>PDF · {kb(model.specKb)}</small>
                </a>
                <button className="sk-btn sk-btn-line" onClick={() => enquire(model)}>
                  Enquire about this model
                </button>
              </div>

              <details className="sk-specs">
                <summary>Full specification</summary>
                <table>
                  <tbody>
                    <tr><th>External size (W × D × H)</th><td>{fmt(model.w)} × {fmt(model.d)} × {fmt(model.h)} mm</td></tr>
                    <tr><th>Height</th><td>{model.heightNote}</td></tr>
                    <tr><th>Volume</th><td>{fmt(model.gross)} L gross{model.net ? ` · ${fmt(model.net)} L net` : ""}</td></tr>
                    <tr><th>Temperature</th><td>{model.range} (adjustable in app {model.appRange})</td></tr>
                    {model.climate && <tr><th>Climate & temperature class</th><td>{model.climate}</td></tr>}
                    <tr><th>Energy</th><td>{model.energyClass ? `Class ${model.energyClass} · ` : "Exempt from labelling · "}{fmt(model.kwhYear)} kWh a year</td></tr>
                    <tr><th>Shelving</th><td>{model.shelves}</td></tr>
                    <tr><th>Lighting</th><td>{model.lighting}</td></tr>
                    <tr><th>Refrigeration</th><td>{model.cartridge} removable cartridge · {model.refrigerant}</td></tr>
                    <tr><th>Heat rejection</th><td>{model.heat} W average</td></tr>
                    <tr><th>Power</th><td>220–240 V single phase · {model.amps} A · UK 3-pin plug, 2 m cord</td></tr>
                    <tr><th>Ventilation</th><td>{model.ventTop ? "300 mm above · 0 mm sides and rear" : "Front-breathing · 0 mm all round"}</td></tr>
                    <tr><th>Defrost & drainage</th><td>Automatic electric defrost · no plumbing required</td></tr>
                    <tr><th>Net weight</th><td>{model.weight} kg</td></tr>
                  </tbody>
                </table>
              </details>
            </div>
          </div>

          <div className="sk-rail sk-reveal" role="list" aria-label="All ReFlex models">
            {MODELS.map((m) => (
              <button
                key={m.id}
                role="listitem"
                className={`sk-rail-item${m.id === model.id ? " is-on" : ""}`}
                onClick={() => choose(m)}
                aria-label={`Show ${m.code} ${m.name}`}
              >
                <span className="sk-rail-img">
                  <Image src={imgHref(m)} alt="" width={m.img.w} height={m.img.h} sizes="120px" className="sk-mult" />
                </span>
                <span className="sk-rail-code">{m.code}</span>
                <span className="sk-rail-name">
                  <i style={{ backgroundColor: m.temp === "fridge" ? FRIDGE : FREEZER }} />
                  {m.doors}-door {m.kind === "pizza" ? "pizza prep" : `${m.kind === "under" ? "under" : "upright"} ${m.temp}`}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── ANATOMY ─────────────── */}
      <section className="sk-anat sk-wrap" id="inside">
        <div className="sk-head sk-reveal">
          <p className="sk-kicker">Inside every ReFlex</p>
          <h2 className="sk-h2">Engineered for the back of house</h2>
          <p className="sk-lede">Tap a numbered point on the cabinet to see what’s built into every model in the range.</p>
        </div>
        <div className="sk-anat-grid sk-reveal">
          <div className="sk-anat-figure">
            <div className="sk-anat-img">
              <Image src="/skope/rf7-upr-1-sd.jpg" alt="SKOPE RF7.UPR.1.SD upright fridge" width={410} height={1064} sizes="(max-width: 900px) 140px, 220px" className="sk-mult" />
              {ANATOMY.map((a, i) => (
                <button
                  key={a.key}
                  id={`sk-hot-${i}`}
                  className={`sk-hot${partIdx === i ? " is-on" : ""}`}
                  style={{ left: `${a.x}%`, top: `${a.y}%` }}
                  onClick={() => setPart(a.key)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setPart(a.key)}
                  onKeyDown={(e) => onHotKey(e, i)}
                  aria-label={`${i + 1}. ${a.title}`}
                  aria-pressed={partIdx === i}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          {/* phones and tablets: the explanation sits right beside the cabinet */}
          <div
            className="sk-anat-detail"
            aria-live="polite"
            onPointerDown={(e) => (swipeX.current = e.clientX)}
            onPointerUp={(e) => {
              if (swipeX.current === null) return;
              const dx = e.clientX - swipeX.current;
              swipeX.current = null;
              if (Math.abs(dx) > 40) stepPart(dx < 0 ? 1 : -1);
            }}
          >
            <p className="sk-anat-count">
              <span>{String(partIdx + 1).padStart(2, "0")}</span> / {String(ANATOMY.length).padStart(2, "0")}
            </p>
            <div className="sk-anat-detail-body" key={anatomy.key}>
              <strong>{anatomy.title}</strong>
              <p>{anatomy.text}</p>
            </div>
            <div className="sk-anat-nav">
              <button onClick={() => stepPart(-1)} aria-label="Previous feature">
                ‹
              </button>
              <div className="sk-anat-dots">
                {ANATOMY.map((a, i) => (
                  <button
                    key={a.key}
                    className={partIdx === i ? "is-on" : undefined}
                    onClick={() => setPart(a.key)}
                    aria-label={`Show ${a.title}`}
                  />
                ))}
              </div>
              <button onClick={() => stepPart(1)} aria-label="Next feature">
                ›
              </button>
            </div>
          </div>

          {/* desktop: full list; hover a point on the cabinet or click an item */}
          <div className="sk-anat-list">
            {ANATOMY.map((a, i) => (
              <button
                key={a.key}
                className={`sk-anat-item${partIdx === i ? " is-on" : ""}`}
                onClick={() => setPart(a.key)}
                aria-expanded={partIdx === i}
              >
                <span className="sk-anat-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="sk-anat-body">
                  <strong>{a.title}</strong>
                  <span className="sk-anat-text">
                    <span>{a.text}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── SKOPE-CONNECT ─────────────── */}
      <section className="sk-connect" id="connect">
        <div className="sk-wrap sk-connect-grid">
          <div className="sk-reveal">
            <p className="sk-kicker sk-kicker-light">Smart refrigeration as standard</p>
            <h2 className="sk-h2 sk-h2-light">SKOPE-connect, in your pocket</h2>
            <p className="sk-connect-lede">
              SKOPE-connect gives operators greater visibility and control over their refrigeration, helping with
              temperature monitoring, settings, energy use and day-to-day management.
            </p>
            <ul className="sk-connect-list">
              <li>
                <strong>Set temperatures</strong>
                <span>Fridges run at 1–4 °C as standard and adjust from −2 to 15 °C in the app. Freezers adjust from −26 to −12 °C.</span>
              </li>
              <li>
                <strong>Alerts</strong>
                <span>Set temperature alerts so the team knows straight away if something drifts.</span>
              </li>
              <li>
                <strong>Monitor temperature and energy</strong>
                <span>Check how each cabinet is running, and what it’s using, without opening the door.</span>
              </li>
              <li>
                <strong>Hush mode and lighting</strong>
                <span>Run quieter when it matters: the two-door undercounter drops from 61.1 to 58.7 dB(A).</span>
              </li>
            </ul>
            <p className="sk-connect-note">The SKOPE-connect app is free, and every model on this page has a controller that connects to it.</p>
          </div>
          <div className="sk-connect-visual sk-reveal">
            <div className="sk-seg sk-seg-dark" role="radiogroup" aria-label="App screen">
              {(["fridge", "freezer"] as Temp[]).map((t) => (
                <button key={t} role="radio" aria-checked={phone === t} className={phone === t ? "is-on" : undefined} onClick={() => setPhone(t)}>
                  <i style={{ backgroundColor: t === "fridge" ? FRIDGE : FREEZER }} />
                  {tempLabel(t)} view
                </button>
              ))}
            </div>
            <div className="sk-phone">
              <Image
                key={phone}
                src={phone === "fridge" ? "/skope/connect-fridge.png" : "/skope/connect-freezer.png"}
                alt={`SKOPE-connect app showing a ${phone} temperature screen`}
                width={748}
                height={744}
                sizes="(max-width: 1024px) 90vw, 480px"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── WILL IT FIT ─────────────── */}
      <section className="sk-fit" id="fit">
        <div className="sk-wrap">
          <div className="sk-head sk-reveal">
            <p className="sk-kicker">Will it fit?</p>
            <h2 className="sk-h2">Measure once, order once</h2>
            <p className="sk-lede">
              Enter the space you have. We check every model against its real size, including the 300 mm that upright
              cabinets need above them for ventilation.
            </p>
          </div>
          <div className="sk-fit-grid sk-reveal">
            <div className="sk-fit-controls">
              <div className="sk-presets">
                {[
                  { label: "Under a worktop", W: 1800, D: 720, H: 880 },
                  { label: "Back-of-house wall", W: 1400, D: 800, H: 2400 },
                  { label: "Narrow alcove", W: 750, D: 800, H: 2300 },
                  { label: "Pizza station", W: 2400, D: 850, H: 2400 },
                ].map((p) => (
                  <button
                    key={p.label}
                    className={space.W === p.W && space.D === p.D && space.H === p.H ? "is-on" : undefined}
                    onClick={() => setSpace({ W: p.W, D: p.D, H: p.H })}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              {(
                [
                  { k: "W", label: "Width", min: 600, max: 2600 },
                  { k: "D", label: "Depth", min: 600, max: 1000 },
                  { k: "H", label: "Height", min: 800, max: 2800 },
                ] as const
              ).map((s) => (
                <label key={s.k} className="sk-slider">
                  <span>
                    {s.label}
                    <output>{fmt(space[s.k])} mm</output>
                  </span>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={10}
                    value={space[s.k]}
                    onChange={(e) => setSpace((sp) => ({ ...sp, [s.k]: Number(e.target.value) }))}
                  />
                </label>
              ))}
              <p className="sk-fit-count" aria-live="polite">
                <strong>{fitCount}</strong> of {MODELS.length} models fit this space
              </p>
              <ul className="sk-fit-list">
                {fitResults.map(({ m, ok, issues }) => (
                  <li key={m.id}>
                    <button className={`${m.id === fitId ? "is-on " : ""}${ok ? "is-ok" : "is-no"}`} onClick={() => setFitId(m.id)}>
                      <span className="sk-fit-code">{m.code}</span>
                      <span className="sk-fit-dims">
                        {fmt(m.w)} × {fmt(m.d)} × {fmt(m.h)}
                      </span>
                      <span className="sk-fit-status">{ok ? "✓ Fits" : issues[0]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="sk-fit-view">
              <div className="sk-fit-view-head">
                <div>
                  <p className="sk-code">{fitModel.code}</p>
                  <strong>{fitModel.name}</strong>
                </div>
                <span className={`sk-fit-badge ${fitSel.ok ? "is-ok" : "is-no"}`}>{fitSel.ok ? "Fits your space" : "Doesn’t fit"}</span>
              </div>
              <div className="sk-fit-drawing">
                <FitDrawing m={fitModel} W={space.W} H={space.H} ok={fitSel.ok} />
              </div>
              {!fitSel.ok && <p className="sk-fit-why">{fitSel.issues.join(" · ")}</p>}
              <p className="sk-fit-note">
                {fitModel.ventTop
                  ? "Hatched area: 300 mm ventilation space above the cabinet. No gap needed at the sides or rear."
                  : `Front-breathing, so it can sit flush on all sides. ${fitModel.kind === "under" ? "Heights shown on castors; adjustable legs give 865–905 mm." : "Height shown on castors; adjustable legs give 1150–1200 mm."}`}
              </p>
              <div className="sk-fit-cta">
                <button className="sk-btn sk-btn-line" onClick={() => showInConfigurator(fitModel)}>
                  View full specs
                </button>
                <a href={specHref(fitModel)} download className="sk-link">
                  ↓ Spec sheet (PDF · {kb(fitModel.specKb)})
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── ADVICE ─────────────── */}
      <section className="sk-advice sk-wrap" id="advice">
        <div className="sk-advice-grid">
          <div className="sk-reveal">
            <p className="sk-kicker">Advice before you commit</p>
            <h2 className="sk-h2">Not every site needs the same refrigeration</h2>
            <p className="sk-lede">
              A busy kitchen, café, bar, hotel, convenience store or healthcare environment will have different
              storage, display and service requirements. Speak to our team, and we’ll help narrow down the right SKOPE
              options.
            </p>
            <div className="sk-questions">
              <p className="sk-intro-label">What we’ll ask you</p>
              <ol>
                {QUESTIONS.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ol>
            </div>
          </div>
          <div className="sk-venue sk-reveal">
            <div className="sk-venue-tabs" role="tablist" aria-label="Venue type">
              {VENUES.map((v) => (
                <button key={v.key} role="tab" aria-selected={venue === v.key} className={venue === v.key ? "is-on" : undefined} onClick={() => setVenue(v.key)}>
                  {v.label}
                </button>
              ))}
            </div>
            <div className="sk-venue-panel" role="tabpanel" key={venue}>
              <p className="sk-venue-note">{venueData.note}</p>
              <p className="sk-intro-label">Good starting points</p>
              <div className="sk-venue-picks">
                {venueData.picks.map((id) => {
                  const m = byId(id);
                  return (
                    <button key={id} className="sk-pick" onClick={() => showInConfigurator(m)}>
                      <span className="sk-pick-img">
                        <Image src={imgHref(m)} alt="" width={m.img.w} height={m.img.h} sizes="140px" className="sk-mult" />
                      </span>
                      <span className="sk-code">{m.code}</span>
                      <strong>{m.name}</strong>
                    </button>
                  );
                })}
              </div>
              <button className="sk-btn sk-btn-red" onClick={() => setEnquiry({ name: `SKOPE advice: ${venueData.label}`, code: `SKOPE — advice for ${venueData.label.toLowerCase()}` })}>
                Ask for advice for my {venueData.label.toLowerCase()}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── COMPARE ─────────────── */}
      <section className="sk-compare" id="compare">
        <div className="sk-wrap">
          <div className="sk-head sk-reveal">
            <p className="sk-kicker">Side by side</p>
            <h2 className="sk-h2">Compare the whole range</h2>
            <p className="sk-lede">Click a column heading to sort. Figures are from SKOPE’s spec sheets.</p>
          </div>
          <div className="sk-table-wrap sk-reveal">
            <table className="sk-table">
              <thead>
                <tr>
                  <th scope="col">Model</th>
                  <th scope="col">Temperature</th>
                  {(
                    [
                      { k: "net", label: "Volume" },
                      { k: "kwh", label: "Energy a year" },
                      { k: "db", label: "Noise" },
                      { k: "w", label: "W × D × H (mm)" },
                    ] as const
                  ).map((c) => (
                    <th
                      key={c.k}
                      scope="col"
                      aria-sort={sort?.key === c.k ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
                    >
                      <button
                        onClick={() =>
                          setSort((s) => (s?.key === c.k ? (s.dir === 1 ? { key: c.k, dir: -1 } : null) : { key: c.k, dir: 1 }))
                        }
                      >
                        {c.label}
                        <span aria-hidden>{sort?.key === c.k ? (sort.dir === 1 ? " ↑" : " ↓") : " ↕"}</span>
                      </button>
                    </th>
                  ))}
                  <th scope="col">Class</th>
                  <th scope="col">Spec sheet</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.id}>
                    <th scope="row">
                      <button className="sk-table-model" onClick={() => showInConfigurator(m)}>
                        <span className="sk-table-img">
                          <Image src={imgHref(m)} alt="" width={m.img.w} height={m.img.h} sizes="64px" className="sk-mult" />
                        </span>
                        <span>
                          <span className="sk-code">{m.code}</span>
                          <strong>{m.name}</strong>
                        </span>
                      </button>
                    </th>
                    <td>
                      <span className="sk-temp">
                        <i style={{ backgroundColor: m.temp === "fridge" ? FRIDGE : FREEZER }} />
                        {m.range}
                      </span>
                    </td>
                    <td className="sk-num">
                      {fmt(m.net ?? m.gross)} L<small>{m.net ? " net" : " gross"}</small>
                    </td>
                    <td className="sk-num">
                      <span className="sk-bar-cell">
                        <span className="sk-bar" style={{ width: `${Math.round((m.kwhYear / maxKwh) * 100)}%` }} />
                      </span>
                      {fmt(m.kwhYear)} kWh
                    </td>
                    <td className="sk-num">{m.db} dB(A)</td>
                    <td className="sk-num">
                      {fmt(m.w)} × {fmt(m.d)} × {fmt(m.h)}
                    </td>
                    <td>
                      {m.energyClass ? (
                        <span className="sk-class" style={{ backgroundColor: ENERGY_COLOURS[m.energyClass] }}>
                          {m.energyClass}
                        </span>
                      ) : (
                        <span className="sk-class-ex">Exempt</span>
                      )}
                    </td>
                    <td>
                      <a href={specHref(m)} download className="sk-link" aria-label={`Download ${m.code} spec sheet, PDF ${kb(m.specKb)}`}>
                        ↓ PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ─────────────── DOWNLOADS ─────────────── */}
      <section className="sk-docs sk-wrap" id="downloads">
        <div className="sk-head sk-reveal">
          <p className="sk-kicker">Spec sheet library</p>
          <h2 className="sk-h2">Every spec sheet, ready to download</h2>
          <p className="sk-lede">
            Official SKOPE product specification sheets: dimensions, performance, energy, electrical and installation
            details for each model. Two pages each, PDF.
          </p>
        </div>
        <div className="sk-docs-grid">
          {MODELS.map((m, i) => (
            <a key={m.id} href={specHref(m)} download className="sk-doc sk-reveal" style={{ transitionDelay: `${(i % 3) * 70}ms` }}>
              <span className="sk-doc-page">
                <Image src={`/skope/previews/${m.id}.jpg`} alt={`First page of the ${m.code} spec sheet`} width={368} height={520} sizes="(max-width: 640px) 40vw, 180px" />
              </span>
              <span className="sk-doc-info">
                <span className="sk-code">{m.code}</span>
                <strong>{m.name}</strong>
                <span className="sk-doc-meta">PDF · 2 pages · {kb(m.specKb)}</span>
                <span className="sk-doc-dl">↓ Download</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* ─────────────── FAQ ─────────────── */}
      <section className="sk-faq sk-wrap" id="faq">
        <div className="sk-faq-grid">
          <div className="sk-reveal">
            <p className="sk-kicker">Questions</p>
            <h2 className="sk-h2">Good to know</h2>
            <p className="sk-lede">
              Still unsure? Call <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>.
            </p>
          </div>
          <div className="sk-faq-list sk-reveal">
            {FAQS.map((f, i) => (
              <div key={f.q} className={`sk-faq-item${openFaq === i ? " is-open" : ""}`}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}>
                  {f.q}
                  <span aria-hidden>{openFaq === i ? "−" : "+"}</span>
                </button>
                {openFaq === i && <p>{f.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── CTA ─────────────── */}
      <section className="sk-cta" id="enquire">
        <div className="sk-wrap sk-cta-in">
          <div>
            <Image src="/skope/skope-logo.png" alt="SKOPE" width={120} height={35} className="sk-cta-logo" />
            <h2>Need help choosing the right model?</h2>
            <p>
              Call {PHONE_DISPLAY} or complete an enquiry form, and we’ll help you find the right refrigeration for
              your operation.
            </p>
          </div>
          <div className="sk-cta-actions">
            <button className="sk-btn sk-btn-white" onClick={() => enquire()}>
              Send an enquiry
            </button>
            <a href={PHONE_HREF} className="sk-btn sk-btn-outline-white">
              Call {PHONE_DISPLAY}
            </a>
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
const TILE = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='60'><rect width='120' height='60' fill='#F7F8F9'/><path d='M0 .5H120M0 30.5H120M.5 0V30M60.5 30V60' stroke='#E4E7EB' stroke-width='1'/></svg>"
);

const CSS = `
.sk-root {
  --red: ${RED}; --red-deep: ${RED_DEEP}; --ink: ${INK}; --graphite: ${GRAPHITE}; --muted: ${MUTED};
  --steel: ${STEEL}; --line: ${LINE}; --fridge: ${FRIDGE}; --freezer: ${FREEZER};
  --mono: ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, monospace;
  font-family: var(--font-inter), system-ui, sans-serif;
  color: var(--ink);
  background: #fff;
  overflow-x: clip;
}
.sk-root h1, .sk-root h2, .sk-root h3 { font-family: var(--font-heading), var(--font-inter), sans-serif; }
.sk-root :where(button) { font: inherit; color: inherit; cursor: pointer; }
.sk-root :focus-visible { outline: 2px solid var(--red); outline-offset: 3px; border-radius: 6px; }
.sk-wrap { max-width: 1240px; margin: 0 auto; padding: 0 24px; }
@media (min-width: 1024px) { .sk-wrap { padding: 0 56px; } }
.sk-mult { mix-blend-mode: multiply; }
.sk-red { color: var(--red); }

.sk-reveal { opacity: 0; transform: translateY(22px); transition: opacity .7s cubic-bezier(.2,.7,.2,1), transform .7s cubic-bezier(.2,.7,.2,1); }
.sk-reveal.is-in { opacity: 1; transform: none; }

.sk-kicker { font-family: var(--mono); font-size: 12px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--red); margin: 0 0 14px; display: flex; align-items: center; gap: 10px; }
.sk-kicker::before { content: ""; width: 8px; height: 8px; background: var(--red); border-radius: 2px; flex-shrink: 0; }
.sk-kicker-light { color: #ff6b70; }
.sk-kicker-light::before { background: #ff6b70; }
.sk-h2 { font-size: clamp(1.9rem, 3.5vw, 3rem); line-height: 1.06; letter-spacing: -0.035em; font-weight: 800; margin: 0 0 16px; color: var(--ink); }
.sk-h2-light { color: #fff; }
.sk-lede { font-size: 16.5px; line-height: 1.7; color: var(--muted); max-width: 640px; margin: 0; }
.sk-lede a, .sk-intro-foot a, .sk-form-note a { color: var(--red); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.sk-head { margin-bottom: 40px; }
.sk-code { font-family: var(--mono); font-size: 12px; font-weight: 600; letter-spacing: .04em; color: var(--red); margin: 0; }

/* buttons */
.sk-btn { display: inline-flex; align-items: center; justify-content: center; gap: 10px; padding: 14px 24px; border-radius: 10px; font-weight: 700; font-size: 15px; letter-spacing: -0.01em; text-decoration: none; border: 1.5px solid transparent; transition: transform .2s, background .2s, box-shadow .2s, color .2s, border-color .2s; white-space: nowrap; }
.sk-btn small { font-weight: 600; font-size: 12px; opacity: .8; }
.sk-btn:hover { transform: translateY(-1px); }
.sk-btn-red { background: var(--red); color: #fff !important; box-shadow: 0 10px 24px rgba(236,28,36,.24); }
.sk-btn-red:hover { background: var(--red-deep); }
.sk-btn-ghost { background: rgba(255,255,255,.75); color: var(--ink); border-color: rgba(21,23,28,.16); backdrop-filter: blur(6px); }
.sk-btn-ghost:hover { border-color: var(--ink); }
.sk-btn-line { background: #fff; color: var(--ink); border-color: rgba(21,23,28,.2); }
.sk-btn-line:hover { border-color: var(--ink); }
.sk-btn-white { background: #fff; color: var(--red); box-shadow: 0 10px 24px rgba(0,0,0,.18); }
.sk-btn-white:hover { background: #FFF1F1; }
.sk-btn-outline-white { color: #fff; border-color: rgba(255,255,255,.55); }
.sk-btn-outline-white:hover { border-color: #fff; background: rgba(255,255,255,.08); }
.sk-btn-full { width: 100%; }
.sk-btn:disabled { opacity: .6; cursor: wait; transform: none; }
.sk-link { color: var(--red); font-weight: 700; font-size: 14px; text-decoration: none; white-space: nowrap; }
.sk-link:hover { text-decoration: underline; text-underline-offset: 3px; }

/* ── hero ── */
.sk-hero { position: relative; overflow: hidden; isolation: isolate; padding: 64px 0 0; background: #F7F8F9; }
.sk-hero-tiles { position: absolute; inset: 0; z-index: -2; background-image: url("data:image/svg+xml,${TILE}"); background-size: 120px 60px; }
.sk-hero-tiles::after { content: ""; position: absolute; inset: 0; background: radial-gradient(60% 70% at 72% 40%, rgba(255,255,255,.95), rgba(255,255,255,0) 70%), linear-gradient(90deg, rgba(247,248,249,.96) 0%, rgba(247,248,249,.75) 40%, rgba(247,248,249,0) 70%); }
.sk-hero-floor { position: absolute; left: 0; right: 0; bottom: 0; height: 210px; z-index: -1; background: repeating-linear-gradient(0deg, rgba(255,255,255,.18) 0 1px, transparent 1px 3px), linear-gradient(180deg, #D9DDE2 0%, #C9CED5 100%); border-top: 1px solid #BFC5CC; }
.sk-hero-grid { display: grid; gap: 32px; align-items: end; }
@media (min-width: 1024px) { .sk-hero-grid { grid-template-columns: .86fr 1.14fr; gap: 16px; } }
.sk-hero-copy { padding-bottom: 24px; align-self: center; }
@media (min-width: 1024px) { .sk-hero-copy { padding-bottom: 120px; } }
.sk-lockup { display: inline-flex; align-items: center; gap: 20px; background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 16px 24px; box-shadow: 0 12px 30px rgba(21,23,28,.08); margin-bottom: 30px; }
.sk-lockup img { height: 66px; width: auto; }
@media (max-width: 480px) { .sk-lockup { gap: 12px; padding: 12px 14px; } .sk-lockup img { height: 40px; } .sk-lockup-text { font-size: 9.5px; } .sk-lockup-text strong { font-size: 16px !important; } }
.sk-lockup-text, .sk-lockup-text strong { white-space: nowrap; }
.sk-lockup-div { width: 1px; align-self: stretch; background: var(--line); }
.sk-lockup-text { display: grid; gap: 2px; font-family: var(--mono); font-size: 10.5px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--red); line-height: 1.35; }
.sk-lockup-text strong { font-family: var(--font-heading), sans-serif; text-transform: none; letter-spacing: -0.01em; font-size: 18px !important; font-size: 14px; color: var(--ink); letter-spacing: -0.01em; }
.sk-hero-title { font-size: clamp(2.5rem, 5vw, 4.3rem); line-height: 1.0; letter-spacing: -0.045em; font-weight: 800; margin: 0 0 22px; color: var(--ink); }
.sk-hero-body { font-size: 17px; line-height: 1.7; color: #3E444D; max-width: 520px; margin: 0 0 30px; }
.sk-hero-cta { display: flex; flex-wrap: wrap; gap: 12px; }
.sk-hero-stage { position: relative; }
.sk-hero-svg { display: block; width: 100%; height: auto; overflow: visible; }
.sk-hero-scale { position: absolute; right: 0; bottom: 10px; margin: 0; font-family: var(--mono); font-size: 10.5px; color: #6B727C; letter-spacing: .04em; }
.sk-readout { position: absolute; width: 170px; background: #fff; border-radius: 14px; overflow: hidden; box-shadow: 0 22px 50px rgba(21,23,28,.16), 0 0 0 1px rgba(21,23,28,.06); }
.sk-readout-bar { display: flex; justify-content: space-between; align-items: center; background: var(--red); color: #fff; padding: 7px 12px; font-size: 11.5px; font-weight: 700; }
.sk-live { font-family: var(--mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; display: inline-flex; align-items: center; gap: 5px; }
.sk-live::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #fff; animation: sk-blink 1.6s ease-in-out infinite; }
.sk-readout strong { display: block; padding: 10px 12px 2px; font-size: 30px; font-weight: 300; letter-spacing: -0.03em; color: var(--red); font-family: var(--font-inter), sans-serif; font-variant-numeric: tabular-nums; }
.sk-readout-ok { display: block; padding: 0 12px 11px; font-size: 10.5px; color: #14995A; font-weight: 600; }
.sk-readout-a { left: 44%; top: 2%; animation: sk-float 7s ease-in-out infinite; }
.sk-readout-b { right: 2%; top: 16%; animation: sk-float 7s 1.5s ease-in-out infinite; }
@media (max-width: 640px) { .sk-hero-stage { padding-top: 112px; } .sk-readout { width: calc(50% - 6px); } .sk-readout strong { font-size: 22px; padding-top: 8px; } .sk-readout-ok { font-size: 9.5px; } .sk-readout-a { left: 0; top: 0; } .sk-readout-b { right: 0; top: 0; } .sk-hero-scale { display: none; } }
.sk-hero-facts { list-style: none; margin: 0; padding: 22px 0 30px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; position: relative; }
@media (min-width: 900px) { .sk-hero-facts { grid-template-columns: repeat(4, 1fr); } }
.sk-hero-facts li { display: grid; gap: 2px; padding-left: 14px; border-left: 2px solid var(--red); }
.sk-hero-facts strong { font-size: 24px; font-weight: 800; letter-spacing: -0.03em; font-family: var(--font-heading), sans-serif; }
.sk-hero-facts span { font-size: 13px; color: #3E444D; }

/* ── warranty seal ── */
.sk-seal { position: relative; width: 150px; aspect-ratio: 1; border-radius: 50%; filter: drop-shadow(0 16px 30px rgba(181,18,26,.35)); }
.sk-seal-ring { position: absolute; inset: 0; width: 100%; height: 100%; animation: sk-spin 26s linear infinite; }
.sk-seal-outer { fill: var(--red); }
.sk-seal-text { fill: #fff; font-family: var(--mono); font-size: 13.5px; font-weight: 700; letter-spacing: .5px; }
.sk-seal-core { position: absolute; inset: 21%; border-radius: 50%; background: #fff; display: grid; place-content: center; justify-items: center; text-align: center; box-shadow: inset 0 0 0 2px rgba(236,28,36,.18), 0 0 0 3px rgba(255,255,255,.35); }
.sk-seal-core strong { font-family: var(--font-heading), sans-serif; font-size: 2.6em; line-height: .8; font-weight: 800; color: var(--red); letter-spacing: -0.04em; }
.sk-seal-core span { font-size: .78em; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: var(--ink); margin-top: .25em; }
.sk-seal-core small { font-size: .56em; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: var(--muted); }
.sk-seal-hero { position: absolute; left: 24%; top: 30%; width: 128px; font-size: 13px; transform: rotate(-8deg); animation: sk-seal-in .8s .4s both cubic-bezier(.2,.9,.3,1.3); }
@media (max-width: 640px) { .sk-seal-hero { width: 92px; font-size: 9.5px; left: 22%; top: 48%; } }
@keyframes sk-spin { to { transform: rotate(360deg); } }
@keyframes sk-seal-in { from { opacity: 0; transform: rotate(-40deg) scale(.4); } to { opacity: 1; transform: rotate(-8deg) scale(1); } }

/* ── warranty band ── */
.sk-warranty-wrap { padding-top: 24px; }
.sk-warranty { position: relative; overflow: hidden; isolation: isolate; display: grid; gap: 28px; align-items: center; justify-items: start; padding: 36px 28px; border-radius: 24px; background: var(--graphite); color: #fff; }
.sk-warranty::before { content: ""; position: absolute; inset: 0; z-index: -1; background: radial-gradient(50% 90% at 0% 50%, rgba(236,28,36,.45), transparent 70%), repeating-linear-gradient(135deg, rgba(255,255,255,.03) 0 2px, transparent 2px 16px); }
@media (min-width: 900px) { .sk-warranty { grid-template-columns: auto 1fr auto; gap: 44px; padding: 40px 48px; } }
.sk-seal-band { width: 176px; font-size: 15px; }
.sk-warranty h2 { margin: 0 0 12px; font-size: clamp(1.9rem, 3.6vw, 3rem); font-weight: 800; letter-spacing: -0.04em; line-height: 1.04; }
.sk-warranty h2 span { color: #ff6b70; }
.sk-warranty-copy p:not(.sk-kicker) { margin: 0; max-width: 520px; font-size: 16px; line-height: 1.7; color: rgba(255,255,255,.72); }
.sk-warranty-points { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 10px; }
@media (min-width: 900px) { .sk-warranty-points { flex-direction: column; } }
.sk-warranty-points li { display: flex; align-items: center; gap: 12px; padding: 12px 18px 12px 12px; border-radius: 14px; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.1); }
.sk-warranty-points strong { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: var(--red); font-family: var(--font-heading), sans-serif; font-size: 18px; font-weight: 800; }
.sk-warranty-points span { font-weight: 700; font-size: 14.5px; white-space: nowrap; }
.sk-ticks li.sk-tick-warranty { font-weight: 700; color: var(--red); }

/* ── sticky sub-nav ── */
.sk-subnav { position: sticky; top: var(--sk-top, 130px); z-index: 40; background: rgba(255,255,255,.9); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); }
.sk-subnav-in { display: flex; align-items: center; gap: 18px; height: 56px; }
.sk-subnav-logo { height: 18px; width: auto; flex-shrink: 0; }
.sk-subnav-links { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; flex: 1; }
.sk-subnav-links::-webkit-scrollbar { display: none; }
.sk-subnav-links a { padding: 8px 12px; border-radius: 8px; font-size: 13.5px; font-weight: 600; color: var(--muted); text-decoration: none; white-space: nowrap; transition: color .2s, background .2s; }
.sk-subnav-links a:hover { color: var(--ink); background: var(--steel); }
.sk-subnav-links a.is-on { color: var(--red); background: rgba(236,28,36,.07); }
.sk-subnav-cta { flex-shrink: 0; background: var(--ink); color: #fff !important; border: 0; border-radius: 8px; padding: 9px 16px; font-weight: 700; font-size: 13.5px; }
.sk-subnav-cta:hover { background: var(--red); }
@media (max-width: 640px) { .sk-subnav-logo { display: none; } }
section[id] { scroll-margin-top: calc(var(--sk-top, 130px) + 72px); }

/* ── intro box ── */
.sk-intro { padding-top: 96px; padding-bottom: 40px; }
.sk-intro-box { position: relative; background: #fff; border: 1px solid var(--line); border-radius: 22px; padding: 40px 28px 32px; box-shadow: 0 30px 70px rgba(21,23,28,.07); overflow: hidden; }
.sk-intro-box::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 6px; background: var(--red); }
@media (min-width: 900px) { .sk-intro-box { padding: 52px 56px 40px; } }
.sk-intro-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 26px; margin-bottom: 28px; border-bottom: 1px solid var(--line); }
.sk-intro-head img { height: 48px; width: auto; }
.sk-plate { font-family: var(--mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); border: 1px solid var(--line); border-radius: 6px; padding: 6px 10px; background: linear-gradient(180deg, #fafbfc, #eef0f2); }
.sk-intro-cols { display: grid; gap: 36px; }
@media (min-width: 900px) { .sk-intro-cols { grid-template-columns: 1.5fr 1fr; gap: 56px; } }
.sk-intro-cols p { font-size: 16.5px; line-height: 1.75; color: #3E444D; margin: 0 0 16px; }
.sk-intro-label { font-family: var(--mono); font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); margin: 0 0 12px; }
.sk-intro-side { background: var(--steel); border-radius: 14px; padding: 22px 22px 14px; align-self: start; }
.sk-sectors { list-style: none; margin: 0; padding: 0; columns: 2; column-gap: 18px; }
.sk-sectors li { break-inside: avoid; display: flex; gap: 10px; align-items: baseline; padding: 7px 0; font-size: 14.5px; font-weight: 600; border-bottom: 1px solid var(--line); }
.sk-sectors li span { font-family: var(--mono); font-size: 11px; color: var(--red); }
.sk-intro-foot { margin-top: 28px; padding-top: 26px; border-top: 1px solid var(--line); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px; }
.sk-intro-foot p { margin: 0; font-size: 15.5px; line-height: 1.6; color: #3E444D; max-width: 720px; }
.sk-intro-foot strong { color: var(--ink); }

/* ── configurator ── */
.sk-config { padding: 72px 0 96px; }
.sk-config-controls { display: grid; gap: 22px; margin-bottom: 28px; }
@media (min-width: 1100px) { .sk-config-controls { grid-template-columns: 1.6fr 1fr .9fr; gap: 22px; } }
.sk-step { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 4px 10px; }
.sk-step-n { width: 24px; height: 24px; border-radius: 6px; background: var(--ink); color: #fff; display: grid; place-items: center; font-family: var(--mono); font-size: 12px; font-weight: 700; }
.sk-step-label { font-weight: 700; font-size: 14px; }
.sk-step > div { grid-column: 1 / -1; margin-top: 8px; }
.sk-formats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.sk-format { display: grid; justify-items: start; gap: 4px; padding: 14px; border-radius: 12px; border: 1.5px solid var(--line); background: #fff; text-align: left; transition: border-color .2s, box-shadow .2s, background .2s; }
.sk-format svg { width: 34px; height: 34px; fill: none; stroke: var(--ink); stroke-width: 1.6; stroke-linejoin: round; stroke-linecap: round; margin-bottom: 4px; }
.sk-format span { font-weight: 700; font-size: 14px; line-height: 1.2; }
.sk-format small { font-size: 12px; color: var(--muted); }
.sk-format:hover { border-color: rgba(21,23,28,.3); }
.sk-format.is-on { border-color: var(--red); box-shadow: 0 0 0 3px rgba(236,28,36,.12); }
.sk-format.is-on svg { stroke: var(--red); }
.sk-seg { display: flex; gap: 6px; padding: 5px; border-radius: 12px; background: var(--steel); }
.sk-seg button { flex: 1; display: grid; grid-template-columns: auto 1fr; align-items: center; column-gap: 8px; text-align: left; padding: 10px 12px; border: 0; border-radius: 9px; background: transparent; font-weight: 700; font-size: 14px; transition: background .2s, box-shadow .2s; }
.sk-seg button i { width: 9px; height: 9px; border-radius: 50%; grid-row: span 2; }
.sk-seg button small { grid-column: 2; font-size: 11.5px; font-weight: 500; color: var(--muted); }
.sk-seg button.is-on { background: #fff; box-shadow: 0 2px 8px rgba(21,23,28,.10); }
.sk-seg button:disabled { opacity: .35; cursor: not-allowed; }
.sk-seg-doors button { display: grid; grid-template-columns: 1fr; justify-items: center; text-align: center; font-size: 20px; font-family: var(--font-heading), sans-serif; line-height: 1; padding: 9px 4px; }
.sk-seg-doors button small { grid-column: 1; font-size: 10.5px; margin-top: 3px; font-family: var(--font-inter), sans-serif; }

.sk-stage { display: grid; border: 1px solid var(--line); border-radius: 22px; overflow: hidden; background: #fff; box-shadow: 0 30px 70px rgba(21,23,28,.07); }
@media (min-width: 1024px) { .sk-stage { grid-template-columns: 1.05fr 1fr; } }
.sk-stage-drawing { position: relative; display: flex; align-items: center; justify-content: center; padding: 28px; min-height: 360px; background-color: #F6F7F8; background-image: linear-gradient(rgba(21,23,28,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(21,23,28,.045) 1px, transparent 1px); background-size: 24px 24px; animation: sk-fade .5s both; }
@media (min-width: 1024px) { .sk-stage-drawing { min-height: 560px; } }
.sk-elev { width: 100%; height: 100%; max-height: 500px; }
.sk-elev-floor { stroke: #9AA1AA; }
.sk-elev-dim line { stroke: var(--ink); }
.sk-elev-text { fill: var(--ink); font-family: var(--mono); font-weight: 600; }
.sk-elev-vent { fill: var(--red); font-family: var(--mono); font-weight: 600; }
.sk-stage-depth { position: absolute; right: 16px; top: 14px; font-family: var(--mono); font-size: 12px; font-weight: 600; color: var(--muted); background: #fff; border: 1px solid var(--line); padding: 5px 9px; border-radius: 6px; }
.sk-stage-info { padding: 30px 24px; border-top: 1px solid var(--line); }
@media (min-width: 1024px) { .sk-stage-info { padding: 40px 40px 36px; border-top: 0; border-left: 1px solid var(--line); } }
.sk-stage-title { font-size: clamp(1.5rem, 2.4vw, 2rem); font-weight: 800; letter-spacing: -0.03em; margin: 6px 0 14px; line-height: 1.1; }
.sk-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 22px; }
.sk-chip { display: inline-flex; align-items: center; gap: 7px; padding: 6px 11px; border-radius: 999px; background: var(--steel); font-size: 12.5px; font-weight: 600; }
.sk-chip i, .sk-temp i, .sk-rail-name i { width: 8px; height: 8px; border-radius: 50%; display: inline-block; flex-shrink: 0; }
.sk-kpis { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1px; background: var(--line); border: 1px solid var(--line); border-radius: 14px; overflow: hidden; margin: 0 0 20px; }
.sk-kpis > div { background: #fff; padding: 14px 16px; }
.sk-kpis dt { font-family: var(--mono); font-size: 10.5px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin-bottom: 4px; }
.sk-kpis dd { margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.03em; font-family: var(--font-heading), sans-serif; font-variant-numeric: tabular-nums; }
.sk-kpis dd small { font-size: 13px; font-weight: 600; color: var(--muted); letter-spacing: 0; }
.sk-kpis > div > span { font-size: 12px; color: var(--muted); }
.sk-energy { display: flex; gap: 3px; margin-top: 8px; }
.sk-energy-step { flex: 1; height: 24px; display: grid; place-items: center; font-size: 11px; font-weight: 800; color: rgba(0,0,0,.55); border-radius: 4px; opacity: .3; transition: opacity .3s, transform .3s; }
.sk-energy-step.is-on { opacity: 1; transform: scaleY(1.25); color: #000; box-shadow: 0 0 0 2px #fff, 0 0 0 3.5px var(--ink); }
.sk-energy-exempt { margin-top: 6px; }
.sk-energy-exempt span { font-size: 18px; font-weight: 800; }
.sk-energy-exempt small { display: block; font-size: 11.5px; color: var(--muted); line-height: 1.35; margin-top: 2px; }
.sk-ticks { list-style: none; padding: 0; margin: 0 0 24px; display: grid; gap: 8px; }
.sk-ticks li { position: relative; padding-left: 24px; font-size: 14.5px; line-height: 1.5; color: #3E444D; }
.sk-ticks li::before { content: ""; position: absolute; left: 2px; top: 5px; width: 12px; height: 7px; border-left: 2px solid var(--red); border-bottom: 2px solid var(--red); transform: rotate(-45deg); }
.sk-stage-cta { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
.sk-specs { border-top: 1px solid var(--line); padding-top: 14px; }
.sk-specs summary { cursor: pointer; font-weight: 700; font-size: 14.5px; list-style: none; display: flex; justify-content: space-between; }
.sk-specs summary::-webkit-details-marker { display: none; }
.sk-specs summary::after { content: "+"; font-size: 18px; color: var(--red); }
.sk-specs[open] summary::after { content: "−"; }
.sk-specs table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13.5px; }
.sk-specs th { text-align: left; font-weight: 600; color: var(--muted); padding: 8px 12px 8px 0; vertical-align: top; width: 40%; }
.sk-specs td { padding: 8px 0; color: var(--ink); }
.sk-specs tr + tr { border-top: 1px dashed var(--line); }

.sk-rail { display: flex; gap: 10px; overflow-x: auto; padding: 22px 2px 6px; scroll-snap-type: x mandatory; }
@media (min-width: 1100px) { .sk-rail { display: grid; grid-template-columns: repeat(9, 1fr); gap: 8px; overflow: visible; } .sk-rail-item { padding: 9px 8px; } }
.sk-rail-item { flex: 0 0 132px; scroll-snap-align: start; display: grid; gap: 4px; justify-items: start; text-align: left; padding: 10px; border-radius: 12px; border: 1.5px solid var(--line); background: #fff; transition: border-color .2s, transform .2s; }
.sk-rail-item:hover { transform: translateY(-2px); border-color: rgba(21,23,28,.3); }
.sk-rail-item.is-on { border-color: var(--red); }
.sk-rail-img { width: 100%; height: 72px; display: grid; place-items: center; }
.sk-rail-img img { max-height: 72px; width: auto; max-width: 100%; object-fit: contain; }
.sk-rail-code { font-family: var(--mono); font-size: 10.5px; font-weight: 600; color: var(--red); }
.sk-rail-name { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; line-height: 1.25; }

/* ── anatomy ── */
.sk-anat { padding-top: 40px; padding-bottom: 104px; }
.sk-anat-grid { display: grid; grid-template-columns: 112px minmax(0, 1fr); gap: 10px; align-items: stretch; }
@media (min-width: 400px) { .sk-anat-grid { grid-template-columns: 134px minmax(0, 1fr); gap: 12px; } }
@media (min-width: 560px) { .sk-anat-grid { grid-template-columns: 200px minmax(0, 1fr); gap: 20px; } }
@media (min-width: 900px) { .sk-anat-grid { grid-template-columns: .8fr 1.2fr; gap: 64px; align-items: center; } }
.sk-anat-figure { display: grid; place-items: center; background: radial-gradient(60% 50% at 50% 55%, #fff, var(--steel)); border-radius: 16px; padding: 18px 6px; }
@media (min-width: 900px) { .sk-anat-figure { border-radius: 22px; padding: 36px 20px; } }
.sk-anat-img { position: relative; width: 90px; }
@media (min-width: 400px) { .sk-anat-img { width: 108px; } }
@media (min-width: 560px) { .sk-anat-img { width: 150px; } }
@media (min-width: 900px) { .sk-anat-img { width: 200px; } }
.sk-anat-img img { width: 100%; height: auto; display: block; pointer-events: none; user-select: none; }
.sk-hot { position: absolute; transform: translate(-50%, -50%); width: 22px; height: 22px; padding: 0; border-radius: 50%; border: 2px solid #fff; background: var(--ink); color: #fff; font-size: 11px; font-weight: 800; display: grid; place-items: center; box-shadow: 0 6px 16px rgba(21,23,28,.3); transition: background .2s, transform .25s cubic-bezier(.2,.7,.2,1); }
.sk-hot::before { content: ""; position: absolute; inset: -9px; border-radius: 50%; }
.sk-hot::after { content: ""; position: absolute; inset: -7px; border-radius: 50%; border: 2px solid var(--red); opacity: 0; pointer-events: none; }
@media (min-width: 900px) { .sk-hot { width: 28px; height: 28px; font-size: 12px; } }
.sk-hot:hover { background: #2C3038; }
.sk-hot.is-on { background: var(--red); transform: translate(-50%, -50%) scale(1.15); z-index: 2; }
.sk-hot.is-on::after { animation: sk-ping 1.8s ease-out infinite; }
.sk-hot:active { transform: translate(-50%, -50%) scale(.9); }

.sk-anat-detail { display: flex; flex-direction: column; min-width: 0; background: #fff; border: 1px solid var(--line); border-top: 4px solid var(--red); border-radius: 16px; padding: 14px 14px 10px; box-shadow: 0 18px 40px rgba(21,23,28,.08); touch-action: pan-y; user-select: none; }
@media (min-width: 900px) { .sk-anat-detail { display: none; } }
.sk-anat-count { margin: 0 0 10px; font-family: var(--mono); font-size: 11px; font-weight: 600; color: var(--muted); }
.sk-anat-count span { color: var(--red); font-size: 14px; font-weight: 700; }
.sk-anat-detail-body { flex: 1; animation: sk-slide .35s both cubic-bezier(.2,.7,.2,1); }
.sk-anat-detail-body strong { display: block; font-size: 15.5px; line-height: 1.25; letter-spacing: -0.01em; margin-bottom: 8px; }
.sk-anat-detail-body p { margin: 0; font-size: 13.5px; line-height: 1.55; color: #3E444D; overflow-wrap: break-word; }
@media (min-width: 560px) { .sk-anat-detail { padding: 22px 22px 14px; } .sk-anat-detail-body strong { font-size: 18px; } .sk-anat-detail-body p { font-size: 15px; } }
.sk-anat-nav { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--line); }
.sk-anat-nav > button { width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; border: 1px solid var(--line); background: #fff; font-size: 22px; line-height: 1; display: grid; place-items: center; padding: 0 0 3px; transition: background .15s, border-color .15s, transform .15s; }
.sk-anat-nav > button:hover { border-color: var(--ink); }
.sk-anat-dots { display: none; gap: 2px; }
@media (min-width: 560px) { .sk-anat-dots { display: flex; } }
.sk-anat-dots button { width: 18px; height: 28px; padding: 0; border: 0; background: none; display: grid; place-items: center; }
.sk-anat-dots button::after { content: ""; width: 7px; height: 7px; border-radius: 4px; background: rgba(21,23,28,.2); transition: width .25s, background .25s; }
.sk-anat-dots button.is-on::after { width: 16px; background: var(--red); }

.sk-anat-list { display: none; }
@media (min-width: 900px) { .sk-anat-list { display: grid; gap: 8px; } }
.sk-anat-item { display: flex; gap: 16px; text-align: left; padding: 16px 18px; border-radius: 14px; border: 1px solid var(--line); background: #fff; transition: border-color .2s, box-shadow .2s, background .2s; }
.sk-anat-item:hover { border-color: rgba(21,23,28,.25); }
.sk-anat-item.is-on { border-color: var(--red); box-shadow: 0 14px 34px rgba(21,23,28,.07); }
.sk-anat-n { font-family: var(--mono); font-size: 12px; font-weight: 700; color: var(--red); padding-top: 3px; }
.sk-anat-body { display: grid; }
.sk-anat-body strong { font-size: 16px; letter-spacing: -0.01em; }
/* smooth open/close without layout jumps */
.sk-anat-text { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .35s cubic-bezier(.2,.7,.2,1); }
.sk-anat-text > span { overflow: hidden; font-size: 14.5px; line-height: 1.65; color: #3E444D; opacity: 0; transition: opacity .3s, padding .35s; }
.sk-anat-item.is-on .sk-anat-text { grid-template-rows: 1fr; }
.sk-anat-item.is-on .sk-anat-text > span { opacity: 1; padding-top: 6px; }

/* configurator: live result bar on phones and tablets */
.sk-config-result { display: flex; align-items: center; gap: 12px; margin: -8px 0 16px; padding: 10px 14px 10px 10px; border-radius: 14px; background: var(--ink); color: #fff; text-decoration: none; animation: sk-pop .35s both cubic-bezier(.2,.7,.2,1); }
@media (min-width: 1024px) { .sk-config-result { display: none; } }
.sk-config-result-img { width: 52px; height: 52px; flex-shrink: 0; display: grid; place-items: center; background: #fff; border-radius: 10px; }
.sk-config-result-img img { max-width: 44px; max-height: 44px; width: auto; height: auto; }
.sk-config-result-txt { display: grid; gap: 2px; flex: 1; min-width: 0; }
.sk-config-result-txt .sk-code { color: #ff7a7f; }
.sk-config-result-txt strong { font-size: 14.5px; line-height: 1.25; }
.sk-config-result-go { width: 32px; height: 32px; border-radius: 50%; background: var(--red); display: grid; place-items: center; font-weight: 800; flex-shrink: 0; }
#sk-stage { scroll-margin-top: calc(var(--sk-top, 130px) + 66px); }

/* press feedback everywhere */
.sk-root :where(button, a) { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.sk-btn:active, .sk-format:active, .sk-seg button:active:not(:disabled), .sk-rail-item:active, .sk-presets button:active, .sk-fit-list button:active, .sk-venue-tabs button:active, .sk-pick:active, .sk-anat-item:active, .sk-anat-nav > button:active, .sk-doc:active, .sk-subnav-cta:active, .sk-faq-item button:active, .sk-config-result:active { transform: scale(.97); transition-duration: .08s; }
.sk-anat-nav > button:active { background: var(--steel); }

/* ── connect ── */
.sk-connect { position: relative; overflow: hidden; background: var(--graphite); color: #fff; padding: 104px 0; isolation: isolate; }
.sk-connect::before { content: ""; position: absolute; inset: 0; z-index: -1; background: radial-gradient(40% 60% at 80% 50%, rgba(236,28,36,.28), transparent 70%), radial-gradient(30% 40% at 10% 10%, rgba(255,255,255,.05), transparent 70%); }
.sk-connect-grid { display: grid; gap: 48px; align-items: center; }
@media (min-width: 1024px) { .sk-connect-grid { grid-template-columns: 1.05fr .95fr; gap: 64px; } }
.sk-connect-lede { font-size: 17px; line-height: 1.7; color: rgba(255,255,255,.72); margin: 0 0 30px; max-width: 560px; }
.sk-connect-list { list-style: none; padding: 0; margin: 0 0 24px; display: grid; gap: 0; border-top: 1px solid rgba(255,255,255,.1); }
.sk-connect-list li { display: grid; gap: 4px; padding: 16px 0; border-bottom: 1px solid rgba(255,255,255,.1); }
@media (min-width: 640px) { .sk-connect-list li { grid-template-columns: 220px 1fr; gap: 20px; } }
.sk-connect-list strong { font-size: 15px; }
.sk-connect-list span { font-size: 14.5px; line-height: 1.6; color: rgba(255,255,255,.66); }
.sk-connect-note { font-size: 13px; color: rgba(255,255,255,.5); margin: 0; }
.sk-connect-visual { display: grid; justify-items: center; gap: 22px; }
.sk-seg-dark { background: rgba(255,255,255,.07); width: min(360px, 100%); }
.sk-seg-dark button { color: rgba(255,255,255,.7) !important; grid-template-columns: auto 1fr; }
.sk-seg-dark button i { grid-row: auto; }
.sk-seg-dark button.is-on { background: #fff; color: var(--ink) !important; }
.sk-phone { width: min(460px, 100%); filter: drop-shadow(0 40px 60px rgba(0,0,0,.45)); }
.sk-phone img { width: 100%; height: auto; display: block; animation: sk-fade .45s both; -webkit-mask-image: linear-gradient(180deg, #000 78%, transparent 100%); mask-image: linear-gradient(180deg, #000 78%, transparent 100%); }

/* ── fit ── */
.sk-fit { padding: 104px 0; background: var(--steel); }
.sk-fit-grid { display: grid; gap: 24px; }
@media (min-width: 1024px) { .sk-fit-grid { grid-template-columns: .9fr 1.1fr; gap: 28px; align-items: start; } }
.sk-fit-controls, .sk-fit-view { background: #fff; border: 1px solid var(--line); border-radius: 20px; padding: 24px; }
@media (min-width: 1024px) { .sk-fit-view { position: sticky; top: calc(var(--sk-top, 130px) + 76px); padding: 28px; } }
.sk-presets { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 22px; }
.sk-presets button { padding: 8px 12px; border-radius: 999px; border: 1px solid var(--line); background: #fff; font-size: 13px; font-weight: 600; transition: border-color .2s, background .2s, color .2s; }
.sk-presets button:hover { border-color: var(--ink); }
.sk-presets button.is-on { background: var(--ink); color: #fff !important; border-color: var(--ink); }
.sk-slider { display: grid; gap: 8px; margin-bottom: 18px; }
.sk-slider > span { display: flex; justify-content: space-between; font-weight: 700; font-size: 14px; }
.sk-slider output { font-family: var(--mono); font-weight: 600; color: var(--red); }
.sk-slider input[type=range] { -webkit-appearance: none; appearance: none; width: 100%; height: 6px; border-radius: 6px; background: linear-gradient(90deg, var(--ink), #9AA1AA); outline-offset: 6px; }
.sk-slider input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%; background: #fff; border: 3px solid var(--red); box-shadow: 0 2px 8px rgba(21,23,28,.25); cursor: grab; }
.sk-slider input[type=range]::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; background: #fff; border: 3px solid var(--red); cursor: grab; }
.sk-fit-count { margin: 6px 0 14px; font-size: 14px; color: var(--muted); }
.sk-fit-count strong { font-size: 22px; color: var(--ink); font-family: var(--font-heading), sans-serif; }
.sk-fit-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
.sk-fit-list button { width: 100%; display: grid; grid-template-columns: 112px 1fr auto; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--line); background: #fff; text-align: left; transition: border-color .2s, background .2s; }
.sk-fit-list button:hover { border-color: rgba(21,23,28,.3); }
.sk-fit-list button.is-on { border-color: var(--ink); box-shadow: inset 3px 0 0 var(--red); }
.sk-fit-code { font-family: var(--mono); font-size: 12px; font-weight: 700; }
.sk-fit-dims { font-family: var(--mono); font-size: 11.5px; color: var(--muted); }
.sk-fit-status { font-size: 12px; font-weight: 700; text-align: right; }
.sk-fit-list .is-ok .sk-fit-status { color: #14995A; }
.sk-fit-list .is-no { background: #FBFBFC; }
.sk-fit-list .is-no .sk-fit-code { color: var(--muted); }
.sk-fit-list .is-no .sk-fit-status { color: var(--red-deep); font-weight: 600; }
@media (max-width: 480px) { .sk-fit-list button { grid-template-columns: 1fr auto; } .sk-fit-dims { display: none; } }
.sk-fit-view-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 10px; }
.sk-fit-view-head strong { font-size: 17px; letter-spacing: -0.01em; }
.sk-fit-badge { flex-shrink: 0; padding: 6px 12px; border-radius: 999px; font-size: 12.5px; font-weight: 700; }
.sk-fit-badge.is-ok { background: rgba(20,153,90,.1); color: #0E7A47; }
.sk-fit-badge.is-no { background: rgba(236,28,36,.08); color: var(--red-deep); }
.sk-fit-drawing { height: 400px; display: grid; place-items: center; background-color: #FAFBFB; background-image: linear-gradient(rgba(21,23,28,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(21,23,28,.04) 1px, transparent 1px); background-size: 20px 20px; border-radius: 14px; padding: 16px; }
@media (max-width: 640px) { .sk-fit-drawing { height: 300px; } }
.sk-fit-svg { width: 100%; height: 100%; }
.sk-fit-why { margin: 14px 0 0; font-size: 14px; font-weight: 700; color: var(--red-deep); }
.sk-fit-note { margin: 10px 0 18px; font-size: 13.5px; line-height: 1.6; color: var(--muted); }
.sk-fit-cta { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }

/* ── advice ── */
.sk-advice { padding-top: 104px; padding-bottom: 104px; }
.sk-advice-grid { display: grid; gap: 40px; }
@media (min-width: 1024px) { .sk-advice-grid { grid-template-columns: .9fr 1.1fr; gap: 64px; align-items: start; } }
.sk-questions { margin-top: 30px; }
.sk-questions ol { margin: 0; padding: 0; list-style: none; counter-reset: q; display: grid; gap: 10px; }
.sk-questions li { counter-increment: q; display: flex; gap: 14px; font-size: 15px; line-height: 1.55; color: #3E444D; }
.sk-questions li::before { content: "Q" counter(q); font-family: var(--mono); font-size: 12px; font-weight: 700; color: var(--red); padding-top: 3px; min-width: 22px; }
.sk-venue { border: 1px solid var(--line); border-radius: 22px; overflow: hidden; background: #fff; box-shadow: 0 30px 70px rgba(21,23,28,.07); }
.sk-venue-tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: 14px; background: var(--steel); border-bottom: 1px solid var(--line); scrollbar-width: thin; }
.sk-venue-tabs button { flex-shrink: 0; padding: 9px 14px; border-radius: 999px; border: 0; background: transparent; font-weight: 600; font-size: 13.5px; color: var(--muted) !important; }
.sk-venue-tabs button:hover { color: var(--ink) !important; }
.sk-venue-tabs button.is-on { background: var(--ink); color: #fff !important; }
.sk-venue-panel { padding: 26px; animation: sk-fade .4s both; }
.sk-venue-note { font-size: 16px; line-height: 1.7; color: #3E444D; margin: 0 0 22px; }
.sk-venue-picks { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 24px; }
@media (max-width: 560px) { .sk-venue-picks { grid-template-columns: 1fr; } .sk-venue-picks .sk-pick { grid-template-columns: 84px 1fr; column-gap: 12px; align-items: center; } .sk-venue-picks .sk-pick-img { grid-row: span 2; height: 64px; margin: 0; } .sk-venue-picks .sk-pick-img img { max-height: 52px; } }
.sk-pick { display: grid; gap: 4px; align-content: start; text-align: left; padding: 12px; border-radius: 14px; border: 1px solid var(--line); background: #fff; transition: border-color .2s, transform .2s; }
.sk-pick:hover { border-color: var(--red); transform: translateY(-2px); }
.sk-pick-img { height: 110px; display: grid; place-items: center; margin-bottom: 6px; background: var(--steel); border-radius: 10px; }
.sk-pick-img img { max-height: 92px; width: auto; max-width: 90%; object-fit: contain; }
.sk-pick strong { font-size: 13.5px; line-height: 1.3; }

/* ── compare ── */
.sk-compare { padding: 96px 0; background: var(--steel); }
.sk-table-wrap { overflow-x: auto; background: #fff; border: 1px solid var(--line); border-radius: 20px; }
.sk-table { width: 100%; min-width: 980px; border-collapse: collapse; font-size: 14px; }
.sk-table thead th { text-align: left; font-family: var(--mono); font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); padding: 16px 14px; border-bottom: 1px solid var(--line); white-space: nowrap; }
.sk-table thead th button { all: unset; cursor: pointer; font: inherit; letter-spacing: inherit; color: inherit; }
.sk-table thead th button:hover { color: var(--ink); }
.sk-table thead th[aria-sort="ascending"], .sk-table thead th[aria-sort="descending"] { color: var(--red); }
.sk-table tbody tr { border-bottom: 1px solid var(--line); transition: background .2s; }
.sk-table tbody tr:last-child { border-bottom: 0; }
.sk-table tbody tr:hover { background: #FAFBFB; }
.sk-table tbody th, .sk-table td { padding: 12px 14px; vertical-align: middle; text-align: left; }
.sk-table-model { all: unset; cursor: pointer; display: flex; align-items: center; gap: 12px; }
.sk-table-model strong { display: block; font-size: 14px; font-weight: 700; }
.sk-table-model:hover strong { color: var(--red); }
.sk-table-img { width: 64px; height: 48px; display: grid; place-items: center; flex-shrink: 0; }
.sk-table-img img { max-height: 48px; width: auto; max-width: 64px; object-fit: contain; }
.sk-temp { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }
.sk-num { font-variant-numeric: tabular-nums; white-space: nowrap; }
.sk-num small { color: var(--muted); }
.sk-bar-cell { display: block; width: 110px; height: 4px; background: var(--steel); border-radius: 4px; margin-bottom: 6px; overflow: hidden; }
.sk-bar { display: block; height: 100%; background: var(--ink); border-radius: 4px; }
.sk-class { display: inline-grid; place-items: center; width: 28px; height: 22px; border-radius: 4px; font-weight: 800; font-size: 12px; color: #000; }
.sk-class-ex { font-size: 12px; color: var(--muted); font-weight: 600; }

/* ── downloads ── */
.sk-docs { padding-top: 104px; padding-bottom: 96px; }
.sk-docs-grid { display: grid; grid-template-columns: 1fr; gap: 14px; }
@media (min-width: 640px) { .sk-docs-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .sk-docs-grid { grid-template-columns: repeat(3, 1fr); } }
.sk-doc { display: flex; gap: 16px; padding: 14px; border-radius: 16px; border: 1px solid var(--line); background: #fff; text-decoration: none; color: inherit; transition: border-color .25s, box-shadow .25s, transform .25s; }
.sk-doc:hover { border-color: var(--red); box-shadow: 0 18px 40px rgba(21,23,28,.08); }
.sk-doc-page { position: relative; width: 92px; flex-shrink: 0; border-radius: 4px; overflow: hidden; box-shadow: 0 6px 16px rgba(21,23,28,.14), 0 0 0 1px rgba(21,23,28,.08); transition: transform .3s; }
.sk-doc:hover .sk-doc-page { transform: rotate(-2deg) translateY(-2px); }
.sk-doc-page img { width: 100%; height: auto; display: block; }
.sk-doc-info { display: grid; align-content: center; gap: 4px; }
.sk-doc-info strong { font-size: 15px; line-height: 1.3; letter-spacing: -0.01em; }
.sk-doc-meta { font-size: 12.5px; color: var(--muted); }
.sk-doc-dl { margin-top: 6px; font-weight: 700; font-size: 13.5px; color: var(--red); }

/* ── faq ── */
.sk-faq { padding-top: 40px; padding-bottom: 104px; }
.sk-faq-grid { display: grid; gap: 32px; }
@media (min-width: 1024px) { .sk-faq-grid { grid-template-columns: .7fr 1.3fr; gap: 64px; } }
.sk-faq-list { border-top: 1px solid var(--line); }
.sk-faq-item { border-bottom: 1px solid var(--line); }
.sk-faq-item button { width: 100%; display: flex; justify-content: space-between; gap: 16px; align-items: center; text-align: left; padding: 20px 0; border: 0; background: none; font-size: 17px; font-weight: 700; letter-spacing: -0.01em; }
.sk-faq-item button span { font-size: 22px; color: var(--red); font-weight: 400; }
.sk-faq-item p { margin: 0 0 20px; font-size: 15.5px; line-height: 1.7; color: #3E444D; max-width: 720px; animation: sk-fade .35s both; }

/* ── CTA ── */
.sk-cta { background: var(--red); color: #fff; padding: 72px 0; position: relative; overflow: hidden; isolation: isolate; }
.sk-cta::before { content: ""; position: absolute; inset: 0; z-index: -1; background: radial-gradient(50% 120% at 90% 0%, rgba(255,255,255,.18), transparent 60%), repeating-linear-gradient(135deg, rgba(255,255,255,.04) 0 2px, transparent 2px 14px); }
.sk-cta-in { display: grid; gap: 28px; align-items: center; }
@media (min-width: 900px) { .sk-cta-in { grid-template-columns: 1.3fr auto; gap: 48px; } }
.sk-cta-logo { height: 32px; width: auto; background: #fff; padding: 8px 12px; border-radius: 8px; box-sizing: content-box; margin-bottom: 20px; }
.sk-cta h2 { font-size: clamp(1.8rem, 3.4vw, 2.8rem); font-weight: 800; letter-spacing: -0.035em; line-height: 1.08; margin: 0 0 12px; color: #fff; }
.sk-cta p { margin: 0; font-size: 17px; line-height: 1.65; color: rgba(255,255,255,.85); max-width: 600px; }
.sk-cta-actions { display: flex; flex-wrap: wrap; gap: 12px; }

/* ── modal ── */
.sk-modal-overlay { position: fixed; inset: 0; z-index: 100; background: rgba(15,17,21,.6); backdrop-filter: blur(6px); display: grid; place-items: center; padding: 16px; animation: sk-fade .25s both; }
.sk-modal { position: relative; width: min(600px, 100%); max-height: calc(100vh - 32px); overflow-y: auto; background: #fff; border-radius: 20px; padding: 0 28px 28px; box-shadow: 0 40px 100px rgba(0,0,0,.35); animation: sk-pop .3s both cubic-bezier(.2,.7,.2,1); }
.sk-modal-bar { display: flex; justify-content: space-between; align-items: center; margin: 0 -28px 22px; padding: 16px 20px 16px 28px; border-bottom: 1px solid var(--line); border-top: 5px solid var(--red); }
.sk-modal-bar img { height: 22px; width: auto; }
.sk-modal-close { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--line); background: #fff; font-size: 14px; }
.sk-modal-close:hover { border-color: var(--ink); }
.sk-modal-title { font-size: 22px; font-weight: 800; letter-spacing: -0.02em; margin: 0 0 20px; }
.sk-form { display: grid; gap: 14px; }
.sk-form-row { display: grid; gap: 14px; }
@media (min-width: 560px) { .sk-form-row { grid-template-columns: 1fr 1fr; } }
.sk-form label { display: grid; gap: 6px; font-size: 13px; font-weight: 700; }
.sk-form input, .sk-form textarea { font: inherit; font-size: 15px; font-weight: 400; padding: 12px 14px; border-radius: 10px; border: 1px solid rgba(21,23,28,.18); background: #fff; color: var(--ink); resize: vertical; transition: border-color .2s, box-shadow .2s; }
.sk-form input:focus, .sk-form textarea:focus { outline: none; border-color: var(--red); box-shadow: 0 0 0 3px rgba(236,28,36,.14); }
.sk-form-error { margin: 0; color: var(--red-deep); font-size: 14px; font-weight: 600; }
.sk-form-note { margin: 0; text-align: center; font-size: 13.5px; color: var(--muted); }
.sk-modal-success { text-align: center; padding: 24px 0 8px; }
.sk-modal-success h3 { font-size: 24px; margin: 14px 0 8px; }
.sk-modal-success p { color: var(--muted); line-height: 1.6; margin: 0 0 22px; }
.sk-modal-tick { width: 60px; height: 60px; margin: 0 auto; border-radius: 50%; background: rgba(20,153,90,.12); color: #14995A; display: grid; place-items: center; font-size: 28px; font-weight: 800; }

@keyframes sk-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes sk-pop { from { opacity: 0; transform: translateY(14px) scale(.98); } to { opacity: 1; transform: none; } }
@keyframes sk-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes sk-blink { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }
@keyframes sk-slide { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: none; } }
@keyframes sk-ping { 0% { opacity: .8; transform: scale(.8); } 100% { opacity: 0; transform: scale(1.6); } }

@media (prefers-reduced-motion: reduce) {
  .sk-root *, .sk-root *::before, .sk-root *::after { animation: none !important; transition: none !important; }
  .sk-reveal { opacity: 1; transform: none; }
}
`;
