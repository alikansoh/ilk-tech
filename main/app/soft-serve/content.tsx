"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { FAQS, MACHINES, type Machine } from "./data";

/* ═════════════════════════════════════════════
   CONSTANTS
═════════════════════════════════════════════ */
const ENQUIRY_API_ENDPOINT = "/api/send-enquiry";
const PHONE_DISPLAY = "0203 051 0367";
const PHONE_HREF = "tel:02030510367";

const BERRY = "#D6336C";
const COCOA = "#2A1711";

interface Photo {
  src: string;
  w: number;
  h: number;
}

const PHOTOS: Record<string, { main: Photo; cart?: Photo; thumb: string }> = {
  "taylor-c152": {
    main: { src: "/soft-serve/taylor-c152.jpg", w: 774, h: 997 },
    cart: { src: "/soft-serve/taylor-c152-cart.jpg", w: 558, h: 1169 },
    thumb: "/soft-serve/thumbs/taylor-c152.webp",
  },
  "icetro-isi-301thp": {
    main: { src: "/soft-serve/icetro-isi-301thp.jpg", w: 894, h: 1270 },
    thumb: "/soft-serve/thumbs/icetro-isi-301thp.webp",
  },
  "taylor-c708": {
    main: { src: "/soft-serve/taylor-c708.jpg", w: 878, h: 1360 },
    cart: { src: "/soft-serve/taylor-c708-cart.jpg", w: 381, h: 880 },
    thumb: "/soft-serve/thumbs/taylor-c708.webp",
  },
};

const LOGOS = {
  Taylor: { src: "/soft-serve/logos/taylor.webp", w: 300, h: 101 },
  Icetro: { src: "/soft-serve/logos/icetro.webp", w: 432, h: 144 },
};

const NAV = [
  { id: "about", label: "About" },
  { id: "machines", label: "Machines" },
  { id: "heat", label: "Heat treatment" },
  { id: "how", label: "Gravity or pump" },
  { id: "details", label: "Up close" },
  { id: "choose", label: "Which one?" },
  { id: "install", label: "Will it fit?" },
  { id: "compare", label: "Compare" },
  { id: "downloads", label: "Spec sheets" },
  { id: "faq", label: "FAQ" },
];

const byId = (id: string) => MACHINES.find((m) => m.id === id) ?? MACHINES[0];
const specHref = (m: Machine) => `/soft-serve/specs/${m.id}-spec-sheet.pdf`;
const fmt = (n: number) => n.toLocaleString("en-GB");
const outputLabel = (m: Machine) => `${fmt(m.output.value)} ${m.output.unit === "L" ? "litres" : "kg"}`;

interface EnquiryTarget {
  name: string;
  code: string;
}

/* reduced motion, read without setState-in-effect */
const subscribeMotion = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useReducedMotion = () =>
  useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true
  );

/* deterministic sprinkles for the hero */
const SPRINKLE_COLOURS = ["#D6336C", "#F59FBC", "#12AEEA", "#FFC94A", "#1F9E85", "#8E6BE8", "#FF8A4C"];
const SPRINKLES = Array.from({ length: 34 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 97.13 + n * 13.7) * 10000;
    return x - Math.floor(x);
  };
  return {
    left: `${(r(1) * 100).toFixed(2)}%`,
    top: `${(r(2) * 100).toFixed(2)}%`,
    rot: Math.round(r(3) * 180),
    colour: SPRINKLE_COLOURS[i % SPRINKLE_COLOURS.length],
    delay: `${(r(4) * 6).toFixed(2)}s`,
  };
});

/* ═════════════════════════════════════════════
   SMALL PIECES
═════════════════════════════════════════════ */
function Cone({ className }: { className?: string }) {
  const tiers = [
    { x: 34, y: 142, w: 132, h: 34, r: -3 },
    { x: 44, y: 112, w: 112, h: 33, r: 4 },
    { x: 56, y: 84, w: 88, h: 31, r: -4 },
    { x: 70, y: 59, w: 60, h: 28, r: 5 },
  ];
  return (
    <svg className={className} viewBox="0 0 200 320" role="img" aria-label="Soft serve ice cream cone">
      <defs>
        <pattern id="ss-waffle" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="14" height="14" fill="#E3A35E" />
          <path d="M0 0H14M0 0V14" stroke="#C98543" strokeWidth="3" />
        </pattern>
        <linearGradient id="ss-cream" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFFBF2" />
          <stop offset="1" stopColor="#F6E2C2" />
        </linearGradient>
      </defs>
      <path d="M52 176 L148 176 L104 312 Q100 318 96 312 Z" fill="url(#ss-waffle)" />
      <path d="M52 176 L148 176 L104 312 Q100 318 96 312 Z" fill="none" stroke="#B87634" strokeWidth="2" />
      <rect x="44" y="166" width="112" height="18" rx="9" fill="#D79550" />
      {tiers.map((t, i) => (
        <g key={i} className="ss-tier" style={{ animationDelay: `${0.25 + i * 0.22}s` }}>
          <rect
            x={t.x}
            y={t.y}
            width={t.w}
            height={t.h}
            rx={t.h / 2}
            fill="url(#ss-cream)"
            stroke="#E8CDA4"
            strokeWidth="2"
            transform={`rotate(${t.r} 100 ${t.y + t.h / 2})`}
          />
          <path
            d={`M${t.x + 14} ${t.y + 10} Q${t.x + t.w / 2} ${t.y + 2} ${t.x + t.w - 22} ${t.y + 9}`}
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            opacity=".9"
            transform={`rotate(${t.r} 100 ${t.y + t.h / 2})`}
          />
        </g>
      ))}
      <path
        className="ss-tier"
        style={{ animationDelay: "1.15s" }}
        d="M86 62 C 88 42, 104 40, 106 28 C 107 20, 116 18, 118 26"
        stroke="#F6E2C2"
        strokeWidth="14"
        strokeLinecap="round"
        fill="none"
      />
      <path className="ss-tier" style={{ animationDelay: "1.15s" }} d="M93 52 C 96 42, 104 40, 106 32" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
      <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BrandLogo({ brand, height = 26 }: { brand: Machine["brand"]; height?: number }) {
  const l = LOGOS[brand];
  return <Image src={l.src} alt={brand} width={Math.round((l.w / l.h) * height)} height={height} className="ss-brandlogo" />;
}

/* the overnight heat treatment cycle, drawn qualitatively */
function CycleChart({ reduced }: { reduced: boolean }) {
  const d = "M20 170 H300 C330 170 340 60 372 58 H470 C505 58 520 170 552 170 H640";
  return (
    <svg className="ss-cycle" viewBox="0 0 660 230" role="img" aria-label="The daily heat treatment cycle: serving, heat, hold, cool, ready for service">
      <rect x="20" y="20" width="280" height="180" rx="12" className="ss-cycle-band" />
      <rect x="300" y="20" width="252" height="180" rx="12" className="ss-cycle-band ss-cycle-band-night" />
      <line x1="20" y1="150" x2="640" y2="150" className="ss-cycle-ref" />
      <text x="636" y="143" textAnchor="end" className="ss-cycle-reftext">5 °C</text>
      <path d={d} className="ss-cycle-line" pathLength={1} />
      {!reduced && (
        <circle r="7" className="ss-cycle-dot">
          <animateMotion dur="7s" repeatCount="indefinite" path={d} />
        </circle>
      )}
      <text x="160" y="196" textAnchor="middle" className="ss-cycle-lab">Serving · mix held below 5 °C</text>
      <text x="336" y="48" textAnchor="middle" className="ss-cycle-lab ss-cycle-lab-hot">Heat</text>
      <text x="421" y="48" textAnchor="middle" className="ss-cycle-lab ss-cycle-lab-hot">Hold</text>
      <text x="520" y="100" textAnchor="middle" className="ss-cycle-lab">Cool</text>
      <text x="596" y="196" textAnchor="middle" className="ss-cycle-lab">Ready</text>
      <text x="426" y="196" textAnchor="middle" className="ss-cycle-lab ss-cycle-lab-dim">Overnight</text>
    </svg>
  );
}

/* gravity vs pump diagrams */
function FeedDiagram({ kind }: { kind: "gravity" | "pump" }) {
  return (
    <svg className={`ss-feed ss-feed-${kind}`} viewBox="0 0 320 220" role="img" aria-label={kind === "gravity" ? "Gravity feed: mix falls from the hopper into the freezing cylinder" : "Pump feed: a pump meters mix and air into the freezing cylinder"}>
      {/* hopper */}
      <rect x="40" y="18" width="150" height="70" rx="10" className="ss-feed-hopper" />
      <rect x="48" y="44" width="134" height="36" rx="6" className="ss-feed-mix" />
      <text x="115" y="36" textAnchor="middle" className="ss-feed-lab">Mix hopper</text>
      {/* cylinder */}
      <rect x="40" y="140" width="210" height="46" rx="23" className="ss-feed-cyl" />
      <path d="M58 163 H232" className="ss-feed-beater" />
      <text x="145" y="208" textAnchor="middle" className="ss-feed-lab">Freezing cylinder</text>
      {/* spout */}
      <rect x="250" y="146" width="34" height="34" rx="6" className="ss-feed-door" />
      <path d="M267 180 v14" className="ss-feed-spout" />
      {kind === "gravity" ? (
        <>
          <path d="M115 88 V140" className="ss-feed-tube" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx="115" cy="96" r="5" className="ss-feed-drop" style={{ animationDelay: `${i * 0.5}s` }} />
          ))}
          <text x="132" y="120" className="ss-feed-note">Falls under its own weight</text>
        </>
      ) : (
        <>
          <path d="M115 88 V114" className="ss-feed-tube" />
          <rect x="94" y="110" width="42" height="24" rx="7" className="ss-feed-pump" />
          <circle cx="115" cy="122" r="7" className="ss-feed-rotor" />
          <path d="M115 134 V140" className="ss-feed-tube" />
          <path d="M210 122 H136" className="ss-feed-tube ss-feed-air" />
          <text x="216" y="126" className="ss-feed-note">Air in</text>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx="200" cy="122" r="3.5" className="ss-feed-bubble" style={{ animationDelay: `${i * 0.35}s` }} />
          ))}
          <text x="148" y="104" className="ss-feed-note">Measured mix + air</text>
        </>
      )}
    </svg>
  );
}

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

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="ss-modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Soft serve enquiry">
      <div className="ss-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ss-modal-bar">
          <div className="ss-modal-logos">
            <BrandLogo brand="Taylor" height={22} />
            <BrandLogo brand="Icetro" height={22} />
          </div>
          <button className="ss-modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {submitted ? (
          <div className="ss-modal-success">
            <div className="ss-modal-tick">
              <Tick />
            </div>
            <h3>Enquiry received</h3>
            <p>
              Thanks. We’ll reply within one business day about <strong>{target.name}</strong>.
            </p>
            <button className="ss-btn ss-btn-berry" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          <>
            <p className="ss-kicker">Free consultation</p>
            <h3 className="ss-modal-title">{target.name}</h3>
            <form onSubmit={submit} className="ss-form">
              <div className="ss-form-row">
                <label>
                  Full name *
                  <input ref={firstField} required placeholder="Your name" value={form.name} onChange={set("name")} />
                </label>
                <label>
                  Email *
                  <input type="email" required placeholder="you@company.com" value={form.email} onChange={set("email")} />
                </label>
              </div>
              <div className="ss-form-row">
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
                Tell us about your venue
                <textarea rows={4} placeholder="Venue type, what you want to serve, how busy it gets, the power supply you have…" value={form.message} onChange={set("message")} />
              </label>
              {error && <p className="ss-form-error">{error}</p>}
              <button type="submit" className="ss-btn ss-btn-berry ss-btn-full" disabled={sending}>
                {sending ? "Sending…" : "Send enquiry →"}
              </button>
              <p className="ss-form-note">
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
   CHOOSER
═════════════════════════════════════════════ */
type Menu = "dairy" | "variety" | "plant";
type Demand = "light" | "steady" | "rush";
type Cleaning = "routine" | "fewer";
type Supply = 13 | 16 | 32;

const MENU_OPTS: { v: Menu; label: string; sub: string }[] = [
  { v: "dairy", label: "Classic dairy", sub: "Whippy-style ice cream, custard" },
  { v: "variety", label: "Variety", sub: "Yogurt, sorbet, custard too" },
  { v: "plant", label: "Plant-based", sub: "Vegan soft serve" },
];
const DEMAND_OPTS: { v: Demand; label: string; sub: string }[] = [
  { v: "light", label: "Now and then", sub: "An add-on to the menu" },
  { v: "steady", label: "Steady", sub: "Busy afternoons" },
  { v: "rush", label: "Queues", sub: "Peak rushes, QSR pace" },
];
const CLEAN_OPTS: { v: Cleaning; label: string; sub: string }[] = [
  { v: "routine", label: "Regular cleans are fine", sub: "Part of our closing routine" },
  { v: "fewer", label: "Fewer strip-downs", sub: "Let heat treatment do the work" },
];
const SUPPLY_OPTS: { v: Supply; label: string; sub: string }[] = [
  { v: 13, label: "13 A socket", sub: "A standard dedicated socket" },
  { v: 16, label: "16 A supply", sub: "A 16 A isolator" },
  { v: 32, label: "32 A or 3-phase", sub: "A heavier supply" },
];

interface Scored {
  m: Machine;
  score: number;
  blocked: boolean;
  reasons: string[];
  warn?: string;
}

function scoreMachines(menu: Menu, demand: Demand, cleaning: Cleaning, supply: Supply): Scored[] {
  return MACHINES.map((m) => {
    let score = 0;
    const reasons: string[] = [];
    const is = (id: string) => m.id === id;

    if (demand === "light") {
      score += is("taylor-c152") ? 3 : is("icetro-isi-301thp") ? 1.5 : 0;
      if (is("taylor-c152")) reasons.push("Compact, and sized for an occasional menu add-on");
    } else if (demand === "steady") {
      score += is("icetro-isi-301thp") ? 3 : is("taylor-c708") ? 2 : 1;
      if (is("icetro-isi-301thp")) reasons.push(`About ${outputLabel(m)} an hour from a counter-top machine`);
    } else {
      score += is("taylor-c708") ? 3.5 : is("icetro-isi-301thp") ? 2 : 0;
      if (is("taylor-c708")) reasons.push(`The highest output here: about ${outputLabel(m)} an hour`);
      if (is("icetro-isi-301thp")) reasons.push(`About ${outputLabel(m)} an hour`);
    }

    if (cleaning === "fewer") {
      if (is("taylor-c708")) {
        score += 3;
        reasons.push("Up to 14 days between full cleans, or 28 with the KEY option");
      } else if (is("icetro-isi-301thp")) {
        score += 2.5;
        reasons.push("Heat treatment keeps dairy for up to two weeks");
      } else score -= 1;
    } else if (is("taylor-c152")) {
      score += 1;
      reasons.push("Simple gravity feed, easy to strip and clean");
    }

    if (menu === "plant") {
      score += is("icetro-isi-301thp") ? 3 : is("taylor-c152") ? 2 : 0;
      if (is("icetro-isi-301thp")) reasons.push("Made for dairy or plant-based mixes");
      if (is("taylor-c152")) reasons.push("Taylor lists vegan desserts for the C152");
    } else if (menu === "variety") {
      score += is("taylor-c152") ? 3 : is("icetro-isi-301thp") ? 1 : 0;
      if (is("taylor-c152")) reasons.push("Ice cream, custard, yogurt, sorbet and vegan desserts");
    } else {
      score += is("taylor-c708") ? 2 : 1;
      if (is("taylor-c708")) reasons.push("Built for Whippy-style ice creams and custards");
    }

    const blocked = m.supply > supply;
    const warn = blocked
      ? m.supply === 16
        ? "Needs a 16 A supply. Ask your electrician about adding one."
        : "Needs a 32 A single-phase or a three-phase supply."
      : undefined;
    if (!blocked) reasons.push(m.supply === 13 ? "Runs from a 13 A socket" : `Your ${supply === 32 ? "32 A / 3-phase" : "16 A"} supply covers it`);
    return { m, score: blocked ? score - 6 : score, blocked, reasons, warn };
  }).sort((a, b) => b.score - a.score);
}

function OptionGroup<T extends string | number>({
  label,
  opts,
  value,
  onChange,
}: {
  label: string;
  opts: { v: T; label: string; sub: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="ss-q">
      <legend>{label}</legend>
      <div className="ss-q-opts">
        {opts.map((o) => (
          <button key={String(o.v)} type="button" className={`ss-q-opt${value === o.v ? " is-on" : ""}`} aria-pressed={value === o.v} onClick={() => onChange(o.v)}>
            <strong>{o.label}</strong>
            <span>{o.sub}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/* ═════════════════════════════════════════════
   PLAN VIEW (to scale)
═════════════════════════════════════════════ */
function PlanView({ m, cw, cd }: { m: Machine; cw: number; cd: number }) {
  const needW = m.w + m.clearance.side * 2;
  const needD = m.d + m.clearance.back;
  const W = Math.max(cw, needW) + 160;
  const fs = W / 30;
  const ox = 80;
  const oy = fs * 2.6 + 26;
  const base = oy + Math.max(cd, needD);
  const D = base + fs * 4;
  const cx = ox + (Math.max(cw, needW) - cw) / 2;
  const mx = ox + (Math.max(cw, needW) - needW) / 2;
  const fitsW = needW <= cw;
  const fitsD = needD <= cd;
  return (
    <svg className="ss-plan" viewBox={`0 0 ${W} ${D}`} role="img" aria-label={`Plan view of the ${m.name} on a ${cw} by ${cd} mm counter`}>
      <defs>
        <pattern id="ss-hatch" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V24" stroke={BERRY} strokeWidth="5" opacity=".28" />
        </pattern>
      </defs>
      {/* wall */}
      <rect x="0" y={oy - 26} width={W} height="26" className="ss-plan-wall" />
      <text x={W / 2} y={oy - 26 - fs * 0.5} textAnchor="middle" className="ss-plan-lab" fontSize={fs}>
        Wall
      </text>
      {/* counter */}
      <rect x={cx} y={oy} width={cw} height={cd} className={`ss-plan-counter${fitsW && fitsD ? "" : " is-short"}`} />
      {/* clearance zone */}
      <rect x={mx} y={oy} width={needW} height={needD} fill="url(#ss-hatch)" className="ss-plan-zone" />
      {/* machine */}
      <rect x={mx + m.clearance.side} y={oy + m.clearance.back} width={m.w} height={m.d} rx="18" className="ss-plan-machine" />
      <text x={mx + m.clearance.side + m.w / 2} y={oy + m.clearance.back + m.d / 2} textAnchor="middle" dominantBaseline="middle" className="ss-plan-mlab" fontSize={fs * 1.05}>
        {m.code}
      </text>
      {/* dims */}
      <text x={W / 2} y={base + fs * 1.5} textAnchor="middle" className="ss-plan-dim" fontSize={fs}>
        needs {fmt(needW)} × {fmt(needD)} mm
      </text>
      <text x={W / 2} y={base + fs * 3.1} textAnchor="middle" className="ss-plan-lab" fontSize={fs}>
        your counter {fmt(cw)} × {fmt(cd)} mm · front ↓
      </text>
    </svg>
  );
}

/* ═════════════════════════════════════════════
   PAGE
═════════════════════════════════════════════ */
export default function SoftServeContent() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [enquiry, setEnquiry] = useState<EnquiryTarget | null>(null);
  const [activeNav, setActiveNav] = useState("");

  /* showcase */
  const [selId, setSelId] = useState("taylor-c708");
  const [onCart, setOnCart] = useState(false);
  const [tab, setTab] = useState<"features" | "box" | "extras">("features");
  const sel = byId(selId);
  const selPhotos = PHOTOS[sel.id];
  const showCart = onCart && !!selPhotos.cart;
  const photo = showCart && selPhotos.cart ? selPhotos.cart : selPhotos.main;

  /* heat treatment calendar */
  const [cycle, setCycle] = useState<"isi" | "c708" | "key">("c708");
  const cycleDays = cycle === "key" ? 28 : 14;

  /* RGB panel */
  const [glow, setGlow] = useState("#FF4FA3");

  /* chooser */
  const [menu, setMenu] = useState<Menu>("dairy");
  const [demand, setDemand] = useState<Demand>("steady");
  const [cleaning, setCleaning] = useState<Cleaning>("fewer");
  const [supply, setSupply] = useState<Supply>(16);
  const ranked = useMemo(() => scoreMachines(menu, demand, cleaning, supply), [menu, demand, cleaning, supply]);
  const maxScore = Math.max(...ranked.map((r) => r.score), 1);

  /* fit */
  const [fitId, setFitId] = useState("icetro-isi-301thp");
  const [cw, setCw] = useState(1000);
  const [cd, setCd] = useState(900);
  const fitM = byId(fitId);

  /* FAQ */
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const openEnquiry = useCallback(
    (m?: Machine) =>
      setEnquiry(
        m ? { name: m.name, code: `${m.name} — soft serve machine` } : { name: "Soft serve machines", code: "Soft serve — free consultation" }
      ),
    []
  );
  const closeEnquiry = useCallback(() => setEnquiry(null), []);

  const pick = (id: string) => {
    setSelId(id);
    setTab("features");
    if (!PHOTOS[id].cart) setOnCart(false);
  };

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
    root.querySelectorAll(".ss-reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* section tracking for the sticky menu */
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveNav(e.target.id);
        }),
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
    const update = () => root.style.setProperty("--ss-top", `${Math.round(siteNav.getBoundingClientRect().height)}px`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(siteNav);
    return () => ro.disconnect();
  }, []);

  /* keep the active menu pill in view */
  useEffect(() => {
    if (!activeNav) return;
    const pill = document.querySelector<HTMLElement>(`.ss-subnav a[href="#${activeNav}"]`);
    const bar = pill?.parentElement;
    if (pill && bar) bar.scrollTo({ left: pill.offsetLeft - bar.clientWidth / 2 + pill.clientWidth / 2, behavior: "smooth" });
  }, [activeNav]);

  const lineup = ["taylor-c152", "icetro-isi-301thp", "taylor-c708"].map(byId);
  const tallest = Math.max(...lineup.map((m) => m.h));

  return (
    <div ref={rootRef} className="ss-root">
      {/* ─────────────── HERO ─────────────── */}
      <section className="ss-hero" id="top">
        <div className="ss-sprinkles" aria-hidden>
          {SPRINKLES.map((s, i) => (
            <i key={i} style={{ left: s.left, top: s.top, background: s.colour, transform: `rotate(${s.rot}deg)`, animationDelay: s.delay }} />
          ))}
        </div>
        <div className="ss-wrap ss-hero-grid">
          <div className="ss-hero-copy">
            <div className="ss-lockup">
              <BrandLogo brand="Taylor" height={34} />
              <span className="ss-lockup-plus">+</span>
              <BrandLogo brand="Icetro" height={34} />
              <span className="ss-lockup-sep" />
              <span className="ss-lockup-text">
                <small>Distribution partner</small>
                <strong>ILK Technology</strong>
              </span>
            </div>
            <h1 className="ss-h1">
              Soft serve that keeps <em>the queue moving.</em>
            </h1>
            <p className="ss-lede">
              Taylor and Icetro soft serve machines are trusted by leading brands worldwide: consistently smooth, creamy soft serve with minimal operator effort.
            </p>
            <div className="ss-hero-ctas">
              <a href="#machines" className="ss-btn ss-btn-berry">
                Meet the machines
              </a>
              <a href="#choose" className="ss-btn ss-btn-ghost">
                Which one suits me?
              </a>
            </div>
            <ul className="ss-hero-facts">
              <li>
                <strong>3</strong>
                <span>machines, gravity and pump</span>
              </li>
              <li>
                <strong>51 L</strong>
                <span>an hour from the C708</span>
              </li>
              <li>
                <strong>28 days</strong>
                <span>between full cleans with KEY</span>
              </li>
              <li>
                <strong>12 mo</strong>
                <span>parts &amp; labour warranty</span>
              </li>
            </ul>
          </div>

          <div className="ss-hero-stage">
            <div className="ss-hero-sun" aria-hidden />
            <div className="ss-hero-lineup" style={{ ["--tallest" as string]: tallest }}>
              {lineup.map((m, i) => (
                <a
                  key={m.id}
                  href="#machines"
                  className="ss-hero-machine"
                  style={{ ["--h" as string]: m.h, animationDelay: `${0.15 + i * 0.12}s` }}
                  onClick={() => pick(m.id)}
                >
                  <Image
                    src={PHOTOS[m.id].main.src}
                    alt={m.name}
                    width={PHOTOS[m.id].main.w}
                    height={PHOTOS[m.id].main.h}
                    loading="eager"
                    sizes="(max-width: 900px) 30vw, 220px"
                  />
                  <span className="ss-hero-tag">
                    <b>{m.code}</b>
                    <span>{m.heat ? "Heat treatment" : "Gravity"}</span>
                  </span>
                </a>
              ))}
            </div>
            <div className="ss-hero-counter" aria-hidden />
          </div>
        </div>
        <svg className="ss-drip" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden>
          <path d="M0 0 H1440 V22 C1380 22 1370 58 1330 58 C1290 58 1290 26 1240 26 C1180 26 1170 46 1120 46 C1080 46 1080 20 1020 20 C960 20 950 64 900 64 C850 64 850 24 790 24 C730 24 720 40 680 40 C640 40 630 18 580 18 C520 18 510 56 460 56 C410 56 410 22 350 22 C290 22 280 44 240 44 C200 44 190 16 140 16 C90 16 80 50 40 50 C20 50 10 34 0 30 Z" />
        </svg>
      </section>

      {/* ─────────────── STICKY MENU ─────────────── */}
      <nav className="ss-subnav-wrap" aria-label="On this page">
        <div className="ss-subnav">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={activeNav === n.id ? "is-on" : ""}>
              {n.label}
            </a>
          ))}
        </div>
      </nav>

      {/* ─────────────── ABOUT ─────────────── */}
      <section className="ss-about ss-wrap" id="about">
        <div className="ss-about-cone ss-reveal" aria-hidden>
          <Cone />
        </div>
        <div className="ss-about-copy ss-reveal">
          <p className="ss-kicker">Soft serve ice cream machines</p>
          <h2 className="ss-h2">Built for quality, consistency and profit.</h2>
          <p>
            Taylor and Icetro soft serve machines are trusted by leading brands worldwide for their outstanding performance, reliability and innovation. They produce consistently smooth, creamy soft serve with minimal operator effort, helping businesses serve customers efficiently.
          </p>
          <p>
            Whether you run a high-volume QSR or a small dessert bar, these machines offer fast freeze times, energy-efficient operation and user-friendly controls to help maximise productivity.
          </p>
          <p>Built to last and easy to clean, Taylor and Icetro machines are a smart choice for businesses focused on quality, consistency and profitability.</p>
          <ul className="ss-chips">
            <li>Fast freeze times</li>
            <li>Energy-efficient operation</li>
            <li>User-friendly controls</li>
            <li>Built to last</li>
            <li>Easy to clean</li>
          </ul>
        </div>
        <div className="ss-brands ss-reveal">
          <div className="ss-brand ss-brand-taylor">
            <BrandLogo brand="Taylor" height={42} />
            <p>
              The C152 gravity machine and the C708 heat treatment machine, for anything from a dessert bar to a QSR.
            </p>
            <span>2 machines</span>
          </div>
          <div className="ss-brand ss-brand-icetro">
            <BrandLogo brand="Icetro" height={42} />
            <p>The ISI-301THP counter-top pump machine with heat treatment, for dairy or plant-based mixes.</p>
            <span>1 machine</span>
          </div>
        </div>
      </section>

      {/* ─────────────── MACHINES ─────────────── */}
      <section className="ss-machines" id="machines">
        <div className="ss-wrap">
          <div className="ss-head ss-reveal">
            <p className="ss-kicker">The range</p>
            <h2 className="ss-h2">Three machines. Pick yours.</h2>
          </div>

          <div className="ss-picker ss-reveal" role="tablist" aria-label="Soft serve machines">
            {MACHINES.map((m) => (
              <button
                key={m.id}
                role="tab"
                aria-selected={m.id === sel.id}
                className={`ss-pick${m.id === sel.id ? " is-on" : ""}`}
                onClick={() => pick(m.id)}
              >
                <span className="ss-pick-img">
                  <Image src={PHOTOS[m.id].thumb} alt="" width={300} height={300} sizes="80px" />
                </span>
                <span className="ss-pick-text">
                  <small>{m.brand}</small>
                  <strong>{m.code}</strong>
                  <span className="ss-pick-tags">
                    <em>{m.feed === "gravity" ? "Gravity" : "Pump"}</em>
                    {m.heat && <em className="is-hot">Heat treatment</em>}
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div className="ss-reveal">
          <div className="ss-show" key={sel.id}>
            <div className="ss-show-stage">
              <div className="ss-show-logo">
                <BrandLogo brand={sel.brand} height={30} />
              </div>
              <div className="ss-show-photo">
                <Image
                  key={photo.src}
                  src={photo.src}
                  alt={showCart ? `${sel.name} on the optional ${sel.cart?.name} cart` : sel.name}
                  width={photo.w}
                  height={photo.h}
                  sizes="(max-width: 900px) 70vw, 420px"
                />
              </div>
              <div className="ss-show-dims">
                {fmt(sel.w)} × {fmt(sel.d)} × {fmt(showCart && sel.cart ? sel.cart.h : sel.h)} mm
                <small>W × D × H{showCart ? " on cart" : ""}</small>
              </div>
              {selPhotos.cart && sel.cart && (
                <div className="ss-cart-toggle" role="group" aria-label="Show the machine on its own or on the cart">
                  <button aria-pressed={!onCart} className={!onCart ? "is-on" : ""} onClick={() => setOnCart(false)}>
                    Counter-top
                  </button>
                  <button aria-pressed={onCart} className={onCart ? "is-on" : ""} onClick={() => setOnCart(true)}>
                    On {sel.cart.name} cart
                  </button>
                </div>
              )}
            </div>

            <div className="ss-show-info">
              <p className="ss-show-type">{sel.type}</p>
              <h3 className="ss-show-name">{sel.name}</h3>
              <p className="ss-show-tagline">{sel.tagline}</p>

              <div className="ss-dials">
                <div className="ss-dial ss-dial-hero">
                  <strong>
                    {fmt(sel.output.value)}
                    <small>{sel.output.unit === "L" ? " L" : " kg"}</small>
                  </strong>
                  <span>an hour, approx.</span>
                </div>
                <div className="ss-dial">
                  <strong>
                    {sel.cylinder}
                    <small> L</small>
                  </strong>
                  <span>freezing cylinder</span>
                </div>
                <div className="ss-dial">
                  <strong>
                    {sel.hopper}
                    <small> L</small>
                  </strong>
                  <span>mix hopper</span>
                </div>
              </div>

              <p className="ss-show-menu">
                <b>Serves:</b> {sel.menu}
              </p>

              <div className="ss-tabs" role="tablist" aria-label="Machine details">
                {(
                  [
                    ["features", "Features"],
                    ["box", "In the box"],
                    ["extras", "Options & extras"],
                  ] as const
                ).map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "is-on" : ""} onClick={() => setTab(k)}>
                    {l}
                  </button>
                ))}
              </div>
              <div className="ss-tabpanel" key={`${sel.id}-${tab}`}>
                {tab === "features" && (
                  <ul className="ss-feats">
                    {sel.features.map((f) => (
                      <li key={f.title}>
                        <b>{f.title}</b>
                        <span>{f.text}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {tab === "box" && (
                  <ul className="ss-ticks">
                    {sel.standard.map((s) => (
                      <li key={s}>
                        <Tick />
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
                {tab === "extras" && (
                  <>
                    <p className="ss-mini-head">Model options</p>
                    <ul className="ss-ticks">
                      {sel.options.map((s) => (
                        <li key={s}>
                          <Tick />
                          {s}
                        </li>
                      ))}
                    </ul>
                    <p className="ss-mini-head">Optional extras</p>
                    <ul className="ss-plus">
                      {sel.extras.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>

              <div className="ss-show-ctas">
                <button className="ss-btn ss-btn-berry" onClick={() => openEnquiry(sel)}>
                  Enquire about the {sel.code}
                </button>
                <a className="ss-btn ss-btn-ghost" href={specHref(sel)} download>
                  Spec sheet <small>PDF · {sel.specKb} KB</small>
                </a>
              </div>
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* ─────────────── HEAT TREATMENT ─────────────── */}
      <section className="ss-heat" id="heat">
        <div className="ss-wrap">
          <div className="ss-head ss-head-light ss-reveal">
            <p className="ss-kicker">Heat treatment</p>
            <h2 className="ss-h2">Clean less. Serve more.</h2>
            <p>
              Every night, a heat treatment machine heats the mix in the machine to pasteurise it, then cools it back down ready for service. Dairy stays safe for days instead of hours, so you strip down and clean far less often.
            </p>
          </div>
          <div className="ss-heat-grid">
            <div className="ss-heat-card ss-reveal">
              <p className="ss-heat-cap">One day in the machine</p>
              <CycleChart reduced={reduced} />
              <ol className="ss-steps">
                <li>
                  <b>Serve all day</b>
                  <span>Separate hopper refrigeration holds the mix below 5 °C.</span>
                </li>
                <li>
                  <b>Heat and hold</b>
                  <span>After service the mix is heated for a period of time to kill bacteria: pasteurisation, in the machine.</span>
                </li>
                <li>
                  <b>Cool and ready</b>
                  <span>The mix is cooled back down, ready for the next day’s trade.</span>
                </li>
              </ol>
              <p className="ss-heat-note">Shape of the cycle only. The machine sets the temperatures and timings.</p>
            </div>
            <div className="ss-heat-card ss-reveal">
              <div className="ss-seg" role="group" aria-label="Choose a heat treatment machine">
                {(
                  [
                    ["isi", "ISI-301THP"],
                    ["c708", "C708"],
                    ["key", "C708 + KEY"],
                  ] as const
                ).map(([k, l]) => (
                  <button key={k} aria-pressed={cycle === k} className={cycle === k ? "is-on" : ""} onClick={() => setCycle(k)}>
                    {l}
                  </button>
                ))}
              </div>
              <div className="ss-cal" key={cycle} aria-label={`Four weeks: a full clean every ${cycleDays} days`}>
                {Array.from({ length: 28 }, (_, i) => {
                  const day = i + 1;
                  const clean = day % cycleDays === 0;
                  return (
                    <div key={day} className={`ss-cal-day${clean ? " is-clean" : ""}`} style={{ animationDelay: `${i * 0.02}s` }}>
                      <span>{day}</span>
                      {clean ? <b>Full clean</b> : <i aria-hidden />}
                    </div>
                  );
                })}
              </div>
              <div className="ss-cal-key">
                <span>
                  <i aria-hidden /> Nightly heat cycle
                </span>
                <span>
                  <b aria-hidden /> Full strip-down &amp; clean
                </span>
              </div>
              <div className="ss-heat-stat">
                <strong>
                  up to {cycleDays} days
                  <small> between full cleans</small>
                </strong>
                <span>
                  That’s about <b>{Math.round(365 / cycleDays)}</b> full strip-downs a year.
                </span>
              </div>
              <p className="ss-heat-note">
                {cycle === "isi"
                  ? "Icetro: keeps dairy products up to two weeks. Pasteurise automatically or by hand."
                  : cycle === "c708"
                    ? "Taylor C708: up to 14 days in the standard configuration, with the history of the last 366 heat cycles on screen."
                    : "With the optional 28 day KEY, the C708’s cleaning interval stretches to 28 days."}{" "}
                The gravity C152 has no heat treatment, so it is cleaned on your usual hygiene routine.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── GRAVITY OR PUMP ─────────────── */}
      <section className="ss-how ss-wrap" id="how">
        <div className="ss-head ss-reveal">
          <p className="ss-kicker">How the mix gets in</p>
          <h2 className="ss-h2">Gravity or pump?</h2>
          <p>
            Soft serve is mix frozen with air whipped in. That air is called <b>overrun</b>, and how the machine feeds mix and air into the freezing cylinder shapes the texture of every serve.
          </p>
        </div>
        <div className="ss-how-grid">
          <article className="ss-how-card ss-reveal">
            <FeedDiagram kind="gravity" />
            <h3>Gravity feed</h3>
            <p>Mix flows from the hopper down into the freezing cylinder under its own weight. Fewer parts, simple to run and to clean.</p>
            <p className="ss-how-models">
              <b>Taylor C152</b>
            </p>
          </article>
          <article className="ss-how-card ss-reveal">
            <FeedDiagram kind="pump" />
            <h3>Pump feed</h3>
            <p>An air/mix pump delivers a measured amount of mix and air to the cylinder, for consistent overrun and a smoother, softer serve.</p>
            <p className="ss-how-models">
              <b>Taylor C708</b> · <b>Icetro ISI-301THP</b>
            </p>
          </article>
        </div>
      </section>

      {/* ─────────────── UP CLOSE ─────────────── */}
      <section className="ss-details" id="details">
        <div className="ss-wrap">
          <div className="ss-head ss-reveal">
            <p className="ss-kicker">Up close</p>
            <h2 className="ss-h2">The details that matter behind the counter.</h2>
          </div>
          <div className="ss-bento">
            <figure className="ss-tile ss-tile-photo ss-tile-a ss-reveal">
              <Image src="/soft-serve/detail/c708-air-mix-pump.jpg" alt="The Taylor C708 simplified air/mix pump" width={381} height={455} sizes="(max-width: 700px) 100vw, 400px" />
              <figcaption>
                <small>Taylor C708</small>
                <b>Simplified air/mix pump</b>
                Delivers the precise amount of mix and air for consistent overrun.
              </figcaption>
            </figure>
            <figure className="ss-tile ss-tile-photo ss-tile-b ss-reveal">
              <Image src="/soft-serve/detail/isi-hopper-agitator.jpg" alt="The Icetro ISI-301THP hopper agitator" width={496} height={446} sizes="(max-width: 700px) 100vw, 400px" />
              <figcaption>
                <small>Icetro ISI-301THP</small>
                <b>Hopper agitator</b>
                Circulates the mix to stop it separating and keep the temperature even.
              </figcaption>
            </figure>
            <div className="ss-tile ss-tile-rgb ss-tile-c ss-reveal">
              <small>Icetro ISI-301THP</small>
              <b>RGB illuminated front panel</b>
              <div className="ss-rgb-panel" style={{ ["--glow" as string]: glow }}>
                <span>SOFT ICE CREAM</span>
              </div>
              <div className="ss-rgb-swatches" role="group" aria-label="Try a panel colour">
                {["#FF4FA3", "#12AEEA", "#FFC94A", "#3CE39A", "#A77BFF", "#FFFFFF"].map((c) => (
                  <button key={c} aria-label={`Panel colour ${c}`} aria-pressed={glow === c} className={glow === c ? "is-on" : ""} style={{ background: c }} onClick={() => setGlow(c)} />
                ))}
              </div>
              <p>Set the logo colour to match your venue on installation. Try it.</p>
            </div>
            <figure className="ss-tile ss-tile-photo ss-tile-d ss-reveal">
              <Image src="/soft-serve/detail/isi-side-air-filter.jpg" alt="The Icetro ISI-301THP side panel air filter" width={487} height={680} sizes="(max-width: 700px) 100vw, 320px" />
              <figcaption>
                <small>Icetro ISI-301THP</small>
                <b>Side panel air filter</b>
                Keeps the air-cooled condenser breathing clean air.
              </figcaption>
            </figure>
            <div className="ss-tile ss-tile-rinse ss-tile-g ss-reveal">
              <small>Icetro ISI-301THP</small>
              <b>Built-in rinse shower</b>
              <p>A flexible rinse shower on the machine, plus defrost, product regeneration and water heating functions for easier cleaning.</p>
            </div>
            <div className="ss-tile ss-tile-big ss-tile-e ss-reveal">
              <small>Taylor C708 touch screen</small>
              <strong>366</strong>
              <p>heat cycles of temperature and time history, viewable on screen, in a tempered glass panel with a choice of languages.</p>
            </div>
            <div className="ss-tile ss-tile-big ss-tile-f ss-reveal">
              <small>Taylor C152 Softech™</small>
              <strong>Viscosity</strong>
              <p>is measured to control refrigeration, so every serve comes out the same consistency.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── CHOOSER ─────────────── */}
      <section className="ss-choose ss-wrap" id="choose">
        <div className="ss-head ss-reveal">
          <p className="ss-kicker">Which one?</p>
          <h2 className="ss-h2">Four questions to your machine.</h2>
        </div>
        <div className="ss-choose-grid">
          <div className="ss-qs ss-reveal">
            <OptionGroup label="1. What will you serve?" opts={MENU_OPTS} value={menu} onChange={setMenu} />
            <OptionGroup label="2. How busy does it get?" opts={DEMAND_OPTS} value={demand} onChange={setDemand} />
            <OptionGroup label="3. Cleaning" opts={CLEAN_OPTS} value={cleaning} onChange={setCleaning} />
            <OptionGroup label="4. Power at the counter" opts={SUPPLY_OPTS} value={supply} onChange={setSupply} />
          </div>
          <div className="ss-results ss-reveal" aria-live="polite">
            {ranked.map((r, i) => (
              <article key={r.m.id} className={`ss-result${i === 0 && !r.blocked ? " is-top" : ""}${r.blocked ? " is-blocked" : ""}`}>
                <div className="ss-result-img">
                  <Image src={PHOTOS[r.m.id].thumb} alt="" width={300} height={300} sizes="90px" />
                </div>
                <div className="ss-result-body">
                  {i === 0 && !r.blocked && <span className="ss-result-badge">Best match</span>}
                  <h3>{r.m.name}</h3>
                  <div className="ss-meter" aria-hidden>
                    <span style={{ width: `${Math.max(6, (Math.max(0, r.score) / maxScore) * 100)}%` }} />
                  </div>
                  {r.warn && <p className="ss-result-warn">{r.warn}</p>}
                  <ul>
                    {r.reasons.slice(0, 3).map((t) => (
                      <li key={t}>
                        <Tick />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="ss-result-ctas">
                    <a
                      href="#machines"
                      onClick={() => {
                        pick(r.m.id);
                      }}
                    >
                      See it →
                    </a>
                    <button onClick={() => openEnquiry(r.m)}>Enquire</button>
                  </div>
                </div>
              </article>
            ))}
            <p className="ss-fine">A starting point, not a survey. We’ll confirm the right machine in a free consultation.</p>
          </div>
        </div>
      </section>

      {/* ─────────────── WILL IT FIT ─────────────── */}
      <section className="ss-install" id="install">
        <div className="ss-wrap">
          <div className="ss-head ss-reveal">
            <p className="ss-kicker">Before it arrives</p>
            <h2 className="ss-h2">Will it fit?</h2>
            <p>These are air-cooled machines: they need room at the sides to breathe and sit with their back to the wall. Enter your counter and see it to scale.</p>
          </div>
          <div className="ss-install-grid ss-reveal">
            <div className="ss-install-controls">
              <div className="ss-seg ss-seg-light" role="group" aria-label="Choose a machine">
                {MACHINES.map((m) => (
                  <button key={m.id} aria-pressed={fitId === m.id} className={fitId === m.id ? "is-on" : ""} onClick={() => setFitId(m.id)}>
                    {m.code}
                  </button>
                ))}
              </div>
              <div className="ss-inputs">
                <label>
                  Counter width
                  <span>
                    <input type="number" inputMode="numeric" min={300} max={4000} step={10} value={cw} onChange={(e) => setCw(Math.min(4000, Math.max(300, Number(e.target.value) || 300)))} />
                    mm
                  </span>
                </label>
                <label>
                  Counter depth
                  <span>
                    <input type="number" inputMode="numeric" min={300} max={2000} step={10} value={cd} onChange={(e) => setCd(Math.min(2000, Math.max(300, Number(e.target.value) || 300)))} />
                    mm
                  </span>
                </label>
              </div>
              <ul className="ss-fitlist">
                {MACHINES.map((m) => {
                  const nw = m.w + m.clearance.side * 2;
                  const nd = m.d + m.clearance.back;
                  const ok = nw <= cw && nd <= cd;
                  const why = !ok ? [nw > cw ? `${fmt(nw - cw)} mm too narrow` : "", nd > cd ? `${fmt(nd - cd)} mm too shallow` : ""].filter(Boolean).join(", ") : "Fits with clearance";
                  return (
                    <li key={m.id} className={ok ? "is-ok" : "is-no"}>
                      <button onClick={() => setFitId(m.id)} aria-pressed={fitId === m.id}>
                        <b>{m.code}</b>
                        <span>{why}</span>
                        <i aria-hidden>{ok ? "✓" : "✕"}</i>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="ss-install-plan">
              <PlanView m={fitM} cw={cw} cd={cd} />
              <p className="ss-plan-key">
                <span className="k-zone" /> Air clearance: {fitM.clearance.side} mm each side, {fitM.clearance.back} mm behind
              </p>
            </div>
          </div>

          <div className="ss-install-cards ss-reveal">
            <div className="ss-icard">
              <p className="ss-icard-h">Power</p>
              {fitM.power.map((p) => (
                <div key={p.label} className="ss-icard-power">
                  <b>{p.label}</b>
                  <span>{p.draw}</span>
                  <span>{p.breaker}</span>
                  <span>{p.socket}</span>
                </div>
              ))}
              <p className="ss-icard-note">A dedicated supply that can be fully disconnected. Never on an extension lead.</p>
            </div>
            <div className="ss-icard">
              <p className="ss-icard-h">Weight</p>
              <strong>{fmt(fitM.net)} kg</strong>
              <span>net · {fmt(fitM.crated)} kg crated. Check your delivery route and counter.</span>
              {fitM.cart && (
                <span>
                  On the {fitM.cart.name} cart: {fmt(fitM.cart.h)} mm tall{fitM.cart.weight ? `, cart ${fitM.cart.weight} kg` : ""}.
                </span>
              )}
            </div>
            <div className="ss-icard">
              <p className="ss-icard-h">Cooling &amp; water</p>
              <strong>{fitM.cooling}</strong>
              <span>{fitM.water ?? "No water connection needed."}</span>
              <span>Not designed for built-in installation.</span>
            </div>
            <div className="ss-icard">
              <p className="ss-icard-h">Refrigeration</p>
              {fitM.refrigeration.map((r) => (
                <span key={r}>{r}</span>
              ))}
              <span>Beater motor {fitM.beater}</span>
              {fitM.noise && <span>Noise {fitM.noise}</span>}
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────── COMPARE ─────────────── */}
      <section className="ss-compare ss-wrap" id="compare">
        <div className="ss-head ss-reveal">
          <p className="ss-kicker">Side by side</p>
          <h2 className="ss-h2">Compare the range.</h2>
        </div>
        <div className="ss-table-wrap ss-reveal">
          <table className="ss-table">
            <thead>
              <tr>
                <th scope="col" />
                {MACHINES.map((m) => (
                  <th key={m.id} scope="col">
                    <Image src={PHOTOS[m.id].thumb} alt="" width={300} height={300} sizes="72px" />
                    <span>{m.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Feed", (m: Machine) => (m.feed === "gravity" ? "Gravity" : "Pump")],
                  ["Heat treatment", (m: Machine) => (m.heat ? (m.cleanDaysKey ? "Yes · 14 days, 28 with KEY" : "Yes · up to 2 weeks") : "No")],
                  ["Output an hour", (m: Machine) => `about ${outputLabel(m)}`],
                  ["Freezing cylinder", (m: Machine) => `${m.cylinder} L`],
                  ["Mix hopper", (m: Machine) => `${m.hopper} L`],
                  ["Size W × D × H", (m: Machine) => `${fmt(m.w)} × ${fmt(m.d)} × ${fmt(m.h)} mm`],
                  ["On cart", (m: Machine) => (m.cart ? `${m.cart.name} · ${fmt(m.cart.h)} mm tall` : "Counter-top only")],
                  ["Net weight", (m: Machine) => `${fmt(m.net)} kg`],
                  ["Clearance sides / back", (m: Machine) => `${m.clearance.side} / ${m.clearance.back} mm`],
                  ["Power", (m: Machine) => m.power.map((p) => p.socket.replace(" isolator socket", "")).join(" or ")],
                  ["Refrigerant", (m: Machine) => m.refrigeration.map((r) => r.match(/R\d+\w?/)?.[0]).filter(Boolean).join(" + ") || "—"],
                  ["Warranty", () => "12 months parts & labour"],
                ] as [string, (m: Machine) => string][]
              ).map(([label, fn]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {MACHINES.map((m) => (
                    <td key={m.id}>{fn(m)}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row">Spec sheet</th>
                {MACHINES.map((m) => (
                  <td key={m.id}>
                    <a href={specHref(m)} download className="ss-table-dl">
                      PDF · {m.specKb} KB
                    </a>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ─────────────── DOWNLOADS ─────────────── */}
      <section className="ss-downloads" id="downloads">
        <div className="ss-wrap">
          <div className="ss-head ss-reveal">
            <p className="ss-kicker">Spec sheets</p>
            <h2 className="ss-h2">Download the details.</h2>
          </div>
          <div className="ss-dl-grid">
            {MACHINES.map((m) => (
              <a key={m.id} href={specHref(m)} download className="ss-dl ss-reveal">
                <span className="ss-dl-prev">
                  <Image src={`/soft-serve/previews/${m.id}.jpg`} alt={`First page of the ${m.name} spec sheet`} width={396} height={560} sizes="(max-width: 700px) 45vw, 240px" />
                </span>
                <span className="ss-dl-text">
                  <BrandLogo brand={m.brand} height={20} />
                  <b>{m.name} spec sheet</b>
                  <small>
                    PDF · {m.specKb} KB · {m.specDate}
                  </small>
                </span>
                <span className="ss-dl-arrow" aria-hidden>
                  ↓
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── FAQ ─────────────── */}
      <section className="ss-faq ss-wrap" id="faq">
        <div className="ss-head ss-reveal">
          <p className="ss-kicker">FAQ</p>
          <h2 className="ss-h2">Good questions.</h2>
        </div>
        <div className="ss-faq-list ss-reveal">
          {FAQS.map((f, i) => (
            <div key={f.q} className={`ss-faq-item${openFaq === i ? " is-open" : ""}`}>
              <button aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                {f.q}
                <span aria-hidden>+</span>
              </button>
              <div className="ss-faq-a">
                <div>
                  <p>{f.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─────────────── CTA ─────────────── */}
      <section className="ss-cta" id="enquire">
        <div className="ss-sprinkles" aria-hidden>
          {SPRINKLES.slice(0, 18).map((s, i) => (
            <i key={i} style={{ left: s.left, top: s.top, background: s.colour, transform: `rotate(${s.rot}deg)`, animationDelay: s.delay }} />
          ))}
        </div>
        <div className="ss-wrap ss-cta-inner ss-reveal">
          <Cone className="ss-cta-cone" />
          <div>
            <h2 className="ss-h2">Find out more with a free consultation.</h2>
            <p>Tell us about your venue and menu, or call {PHONE_DISPLAY}. We’ll help you choose, plan the install and get serving.</p>
            <div className="ss-hero-ctas">
              <button className="ss-btn ss-btn-white" onClick={() => openEnquiry()}>
                Request a free consultation
              </button>
              <a href={PHONE_HREF} className="ss-btn ss-btn-outline">
                Call {PHONE_DISPLAY}
              </a>
            </div>
            <div className="ss-cta-brands">
              <span>Specifications from</span>
              <Image src="/soft-serve/logos/taylor-uk-white.webp" alt="Taylor UK" width={104} height={31} />
            </div>
          </div>
        </div>
      </section>

      {enquiry && <EnquiryModal target={enquiry} onClose={closeEnquiry} />}

      <style>{CSS}</style>
    </div>
  );
}

/* ═════════════════════════════════════════════
   STYLES
═════════════════════════════════════════════ */
const CSS = `
.ss-root {
  --cream: #FFF8F0; --vanilla: #FCEBD5; --cocoa: ${COCOA}; --cocoa-2: #3E2318; --muted: #7A6357;
  --berry: ${BERRY}; --berry-deep: #A81F52; --pink: #FFE1EA; --line: rgba(42,23,17,.11);
  --taylor: #0A6EBD; --icetro: #23206B; --cyan: #12AEEA; --mint: #1F9E85; --amber: #F08A24;
  --ss-top: 0px;
  background: var(--cream); color: var(--cocoa); font-family: var(--font-inter), system-ui, sans-serif;
  overflow-x: clip;
}
.ss-root :where(button) { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.ss-root :where(a) { -webkit-tap-highlight-color: transparent; }
.ss-wrap { width: min(1220px, 100% - 40px); margin-inline: auto; }
.ss-root section[id] { scroll-margin-top: calc(var(--ss-top) + 64px); }
.ss-kicker { font-size: 12px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: var(--berry); margin: 0 0 12px; }
.ss-h1, .ss-h2 { font-family: var(--font-heading), var(--font-inter), sans-serif; letter-spacing: -.025em; margin: 0; }
.ss-h1 { font-size: clamp(40px, 5.4vw, 68px); line-height: .98; font-weight: 800; }
.ss-h1 em { font-style: normal; color: var(--berry); display: block; }
.ss-h2 { font-size: clamp(30px, 4vw, 48px); line-height: 1.04; font-weight: 800; }
.ss-head { max-width: 720px; margin-bottom: 36px; }
.ss-head p:not(.ss-kicker) { color: var(--muted); font-size: 17px; line-height: 1.6; margin: 14px 0 0; }
.ss-head-light .ss-h2 { color: #fff; }
.ss-head-light p:not(.ss-kicker) { color: rgba(255,255,255,.72); }

/* reveal */
.ss-reveal { opacity: 0; transform: translateY(22px); transition: opacity .7s ease, transform .7s cubic-bezier(.2,.7,.2,1); }
.ss-reveal.is-in { opacity: 1; transform: none; }

/* buttons */
.ss-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 15px 24px; border-radius: 999px; font-weight: 800; font-size: 15px; text-decoration: none; transition: transform .15s, box-shadow .25s, background .25s, color .25s; white-space: nowrap; }
.ss-btn small { font-weight: 600; opacity: .7; font-size: 12px; }
.ss-btn:active { transform: scale(.97); }
.ss-btn-berry { background: var(--berry); color: #fff; box-shadow: 0 10px 26px rgba(214,51,108,.32); }
.ss-btn-berry:hover { background: var(--berry-deep); }
.ss-btn-ghost { background: #fff; color: var(--cocoa); box-shadow: inset 0 0 0 1.5px var(--line); }
.ss-btn-ghost:hover { box-shadow: inset 0 0 0 1.5px var(--cocoa); }
.ss-btn-white { background: #fff; color: var(--berry); box-shadow: 0 12px 30px rgba(0,0,0,.22); }
.ss-btn-white:hover { background: var(--pink); }
.ss-btn-outline { color: #fff; box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.6); }
.ss-btn-outline:hover { background: rgba(255,255,255,.1); }
.ss-btn-full { width: 100%; }
.ss-btn:disabled { opacity: .6; cursor: progress; }

/* ─── HERO ─── */
.ss-hero { position: relative; background: radial-gradient(120% 90% at 80% 20%, #FFE6EE 0%, var(--vanilla) 48%, #F9E0C4 100%); padding: 56px 0 120px; overflow: hidden; }
.ss-sprinkles { position: absolute; inset: 0; pointer-events: none; }
.ss-sprinkles i { position: absolute; width: 16px; height: 5px; border-radius: 4px; opacity: .55; animation: ss-float 7s ease-in-out infinite; }
@keyframes ss-float { 0%,100% { translate: 0 0; } 50% { translate: 0 -10px; } }
.ss-hero-grid { position: relative; display: grid; grid-template-columns: 1.02fr 1fr; gap: 40px; align-items: center; }
.ss-lockup { display: inline-flex; align-items: center; gap: 12px; padding: 10px 18px 10px 14px; background: #fff; border-radius: 18px; box-shadow: 0 10px 30px rgba(42,23,17,.08); margin-bottom: 26px; flex-wrap: wrap; }
.ss-lockup-plus { font-weight: 800; color: var(--muted); }
.ss-lockup-sep { width: 1px; height: 34px; background: var(--line); }
.ss-lockup-text { display: grid; line-height: 1.15; white-space: nowrap; }
.ss-lockup-text small { font-size: 10.5px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: var(--berry); }
.ss-lockup-text strong { font-size: 16px; }
.ss-brandlogo { height: auto; display: block; }
.ss-lede { font-size: 19px; line-height: 1.6; color: var(--cocoa-2); max-width: 540px; margin: 22px 0 30px; }
.ss-hero-ctas { display: flex; gap: 12px; flex-wrap: wrap; }
.ss-hero-facts { list-style: none; padding: 0; margin: 38px 0 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; max-width: 600px; }
.ss-hero-facts li { background: rgba(255,255,255,.7); border-radius: 16px; padding: 14px 14px 12px; backdrop-filter: blur(6px); }
.ss-hero-facts strong { display: block; font-family: var(--font-heading), sans-serif; font-size: 24px; font-weight: 800; color: var(--berry); letter-spacing: -.02em; }
.ss-hero-facts span { font-size: 12.5px; line-height: 1.35; color: var(--cocoa-2); display: block; margin-top: 4px; }
.ss-hero-stage { position: relative; height: 520px; }
.ss-hero-sun { position: absolute; left: 50%; top: 44%; width: 500px; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; background: radial-gradient(circle at 50% 55%, #fff 0%, #fff 52%, #FFE3EC 72%, #FFCADB 100%); box-shadow: 0 0 0 26px rgba(255,255,255,.4); }
.ss-hero-lineup { --H: 400px; position: absolute; left: 0; right: 0; bottom: 64px; display: flex; justify-content: center; align-items: flex-end; gap: 4px; }
.ss-hero-machine { position: relative; display: block; height: calc(var(--H) * var(--h) / var(--tallest)); animation: ss-rise .9s both cubic-bezier(.2,.7,.2,1); transition: transform .3s; }
.ss-hero-machine img { height: 100%; width: auto; display: block; mix-blend-mode: multiply; }
.ss-hero-machine:hover { transform: translateY(-6px); }
.ss-hero-tag { position: absolute; left: 50%; bottom: -46px; translate: -50% 0; white-space: nowrap; font-size: 11.5px; font-weight: 700; color: var(--cocoa-2); background: #fff; border-radius: 999px; padding: 5px 11px; box-shadow: 0 6px 16px rgba(42,23,17,.1); }
.ss-hero-tag b { color: var(--berry); margin-right: 3px; }
@keyframes ss-rise { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: none; } }
.ss-hero-counter { position: absolute; left: -6%; right: -6%; bottom: 40px; height: 30px; border-radius: 8px; background: linear-gradient(#F3D7B5, #E7C39A); box-shadow: 0 18px 30px rgba(120,70,30,.18); }
@keyframes ss-bob { 0%,100% { transform: rotate(-6deg) translateY(0); } 50% { transform: rotate(-3deg) translateY(-8px); } }
.ss-tier { transform-box: fill-box; transform-origin: 50% 100%; animation: ss-tier .6s both cubic-bezier(.3,1.6,.5,1); }
@keyframes ss-tier { from { transform: scale(.2); opacity: 0; } to { transform: none; opacity: 1; } }
.ss-drip { position: absolute; left: 0; right: 0; bottom: -1px; width: 100%; height: 70px; transform: scaleY(-1); }
.ss-drip path { fill: var(--cream); }

/* ─── STICKY MENU ─── */
.ss-subnav-wrap { position: sticky; top: var(--ss-top); z-index: 30; padding: 10px 0; pointer-events: none; }
.ss-subnav { pointer-events: auto; width: max-content; max-width: calc(100% - 24px); margin-inline: auto; display: flex; gap: 2px; padding: 5px; background: rgba(42,23,17,.92); backdrop-filter: blur(10px); border-radius: 999px; overflow-x: auto; scrollbar-width: none; box-shadow: 0 12px 30px rgba(42,23,17,.22); }
.ss-subnav::-webkit-scrollbar { display: none; }
.ss-subnav a { flex: none; padding: 9px 15px; border-radius: 999px; font-size: 13px; font-weight: 700; color: rgba(255,255,255,.72); text-decoration: none; transition: background .25s, color .25s; white-space: nowrap; }
.ss-subnav a:hover { color: #fff; }
.ss-subnav a.is-on { background: var(--berry); color: #fff; }

/* ─── ABOUT ─── */
.ss-about { display: grid; grid-template-columns: 280px 1fr; gap: 20px 56px; padding: 70px 0 90px; align-items: center; }
.ss-about-cone svg { width: 100%; max-width: 260px; filter: drop-shadow(0 24px 30px rgba(120,60,30,.18)); }
.ss-about-copy p:not(.ss-kicker) { font-size: 17.5px; line-height: 1.7; color: var(--cocoa-2); margin: 16px 0 0; max-width: 760px; }
.ss-about-copy p:first-of-type:not(.ss-kicker) { margin-top: 20px; }
.ss-chips { list-style: none; padding: 0; margin: 24px 0 0; display: flex; flex-wrap: wrap; gap: 8px; }
.ss-chips li { padding: 8px 14px; border-radius: 999px; background: #fff; font-size: 13.5px; font-weight: 700; box-shadow: inset 0 0 0 1.5px var(--line); }
.ss-brands { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: 30px; }
.ss-brand { position: relative; background: #fff; border-radius: 24px; padding: 28px 28px 26px; box-shadow: 0 1px 0 var(--line), 0 20px 40px rgba(42,23,17,.06); overflow: hidden; }
.ss-brand::after { content: ""; position: absolute; right: -50px; top: -50px; width: 160px; height: 160px; border-radius: 50%; opacity: .1; }
.ss-brand-taylor::after { background: var(--taylor); }
.ss-brand-icetro::after { background: var(--cyan); }
.ss-brand p { color: var(--cocoa-2); line-height: 1.6; margin: 18px 0 14px; max-width: 460px; }
.ss-brand span { font-size: 12px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }

/* ─── MACHINES ─── */
.ss-machines { padding: 40px 0 100px; }
.ss-picker { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 22px; }
.ss-pick { display: flex; align-items: center; gap: 14px; text-align: left; padding: 12px 16px 12px 12px; border-radius: 20px; background: #fff; box-shadow: inset 0 0 0 1.5px var(--line); transition: box-shadow .25s, transform .15s, background .25s; }
.ss-pick:hover { box-shadow: inset 0 0 0 1.5px rgba(42,23,17,.3); }
.ss-pick:active { transform: scale(.98); }
.ss-pick.is-on { box-shadow: inset 0 0 0 2.5px var(--berry), 0 14px 30px rgba(214,51,108,.14); }
.ss-pick-img { flex: none; width: 72px; height: 72px; border-radius: 14px; background: var(--cream); overflow: hidden; display: grid; place-items: center; }
.ss-pick-img img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }
.ss-pick-text { display: grid; gap: 2px; min-width: 0; }
.ss-pick-text small { font-size: 11px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
.ss-pick-text strong { font-family: var(--font-heading), sans-serif; font-size: 22px; font-weight: 800; letter-spacing: -.02em; }
.ss-pick-tags { display: flex; gap: 5px; flex-wrap: wrap; }
.ss-pick-tags em { font-style: normal; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 999px; background: var(--cream); color: var(--cocoa-2); }
.ss-pick-tags em.is-hot { background: #FFE8D6; color: #B4520E; }
.ss-show { animation: ss-fade .4s both; display: grid; grid-template-columns: minmax(0, .92fr) minmax(0, 1.08fr); gap: 0; background: #fff; border-radius: 30px; overflow: hidden; box-shadow: 0 30px 70px rgba(42,23,17,.1); }
.ss-show-stage { position: relative; background: radial-gradient(80% 70% at 50% 45%, #fff 0%, #FFEFF4 55%, #FDE3EB 100%); display: grid; place-items: center; padding: 70px 30px 110px; min-height: 600px; }
.ss-show-logo { position: absolute; left: 24px; top: 22px; background: #fff; border-radius: 12px; padding: 8px 12px; box-shadow: 0 6px 18px rgba(42,23,17,.08); }
.ss-show-photo { width: 100%; height: 100%; display: grid; place-items: center; }
.ss-show-photo img { max-height: 440px; width: auto; max-width: 100%; height: auto; mix-blend-mode: multiply; animation: ss-pop .5s both cubic-bezier(.2,.7,.2,1); }
.ss-show-dims { position: absolute; left: 24px; bottom: 24px; font-weight: 800; font-size: 15px; display: grid; }
.ss-show-dims small { font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
.ss-cart-toggle { position: absolute; right: 20px; bottom: 20px; display: flex; padding: 4px; background: #fff; border-radius: 999px; box-shadow: 0 6px 18px rgba(42,23,17,.1); }
.ss-cart-toggle button { padding: 8px 13px; border-radius: 999px; font-size: 12.5px; font-weight: 700; color: var(--muted); transition: background .2s, color .2s; }
.ss-cart-toggle button.is-on { background: var(--cocoa); color: #fff; }
.ss-show-info { padding: 40px 42px 38px; display: flex; flex-direction: column; }
.ss-show-type { font-size: 12px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: var(--berry); margin: 0; }
.ss-show-name { font-family: var(--font-heading), sans-serif; font-size: clamp(32px, 3.6vw, 46px); font-weight: 800; letter-spacing: -.03em; margin: 8px 0 6px; }
.ss-show-tagline { font-size: 17px; color: var(--cocoa-2); line-height: 1.55; margin: 0 0 22px; }
.ss-dials { display: grid; grid-template-columns: 1.25fr 1fr 1fr; gap: 10px; }
.ss-dial { background: var(--cream); border-radius: 18px; padding: 16px 16px 14px; }
.ss-dial strong { display: block; font-family: var(--font-heading), sans-serif; font-size: 30px; font-weight: 800; letter-spacing: -.03em; line-height: 1; }
.ss-dial strong small { font-size: 16px; }
.ss-dial span { display: block; font-size: 12.5px; color: var(--muted); margin-top: 6px; font-weight: 600; }
.ss-dial-hero { background: var(--berry); color: #fff; }
.ss-dial-hero span { color: rgba(255,255,255,.8); }
.ss-show-menu { font-size: 14.5px; line-height: 1.55; color: var(--cocoa-2); margin: 18px 0 20px; }
.ss-tabs { display: flex; gap: 4px; border-bottom: 1.5px solid var(--line); margin-bottom: 16px; overflow-x: auto; scrollbar-width: none; }
.ss-tabs button { flex: none; padding: 10px 14px; font-weight: 800; font-size: 14px; color: var(--muted); position: relative; transition: color .2s; }
.ss-tabs button::after { content: ""; position: absolute; left: 10px; right: 10px; bottom: -1.5px; height: 3px; border-radius: 3px; background: var(--berry); transform: scaleX(0); transition: transform .25s; }
.ss-tabs button.is-on { color: var(--cocoa); }
.ss-tabs button.is-on::after { transform: none; }
.ss-tabpanel { animation: ss-fade .35s both; min-height: 200px; }
.ss-feats { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 14px 22px; }
.ss-feats li { display: grid; gap: 3px; padding-left: 14px; border-left: 3px solid var(--pink); }
.ss-feats b { font-size: 14.5px; }
.ss-feats span { font-size: 13.5px; line-height: 1.5; color: var(--muted); }
.ss-ticks { list-style: none; margin: 0; padding: 0; display: grid; gap: 9px; }
.ss-ticks li { display: flex; gap: 10px; align-items: flex-start; font-size: 15px; line-height: 1.45; }
.ss-ticks svg { flex: none; margin-top: 3px; color: var(--mint); }
.ss-plus { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.ss-plus li { font-size: 13.5px; font-weight: 600; padding: 7px 12px; border-radius: 10px; background: var(--cream); }
.ss-mini-head { font-size: 12px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); margin: 0 0 10px; }
.ss-mini-head:not(:first-child) { margin-top: 18px; }
.ss-show-ctas { display: flex; gap: 10px; flex-wrap: wrap; margin-top: auto; padding-top: 26px; }
@keyframes ss-pop { from { opacity: 0; transform: translateY(16px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes ss-fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }

/* ─── HEAT ─── */
.ss-heat { background: radial-gradient(90% 80% at 15% 0%, #4A2418 0%, var(--cocoa) 60%); color: #fff; padding: 100px 0; position: relative; }
.ss-heat .ss-kicker { color: #FF9C6B; }
.ss-heat-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 20px; }
.ss-heat-card { min-width: 0; background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.1); border-radius: 26px; padding: 26px; }
.ss-heat-cap { font-size: 12px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: rgba(255,255,255,.6); margin: 0 0 10px; }
.ss-cycle { width: 100%; height: auto; display: block; }
.ss-cycle-band { fill: rgba(255,255,255,.04); }
.ss-cycle-band-night { fill: rgba(18,174,234,.08); }
.ss-cycle-ref { stroke: rgba(255,255,255,.35); stroke-dasharray: 5 6; }
.ss-cycle-reftext { fill: rgba(255,255,255,.6); font-size: 13px; font-weight: 700; }
.ss-cycle-line { fill: none; stroke: #FF9C6B; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; }
.ss-heat-card.is-in .ss-cycle-line { animation: ss-draw 2.2s .3s forwards ease-in-out; }
@keyframes ss-draw { to { stroke-dashoffset: 0; } }
.ss-cycle-dot { fill: #fff; stroke: #FF9C6B; stroke-width: 3; }
.ss-cycle-lab { fill: rgba(255,255,255,.85); font-size: 14px; font-weight: 700; }
.ss-cycle-lab-hot { fill: #FFB38C; }
.ss-cycle-lab-dim { fill: rgba(255,255,255,.45); font-size: 12px; letter-spacing: .12em; text-transform: uppercase; }
.ss-steps { list-style: none; counter-reset: st; padding: 0; margin: 18px 0 0; display: grid; gap: 12px; }
.ss-steps li { counter-increment: st; display: grid; grid-template-columns: 34px 1fr; column-gap: 12px; }
.ss-steps li::before { content: counter(st); grid-row: span 2; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; font-weight: 800; background: rgba(255,156,107,.16); color: #FFB38C; }
.ss-steps b { font-size: 15px; }
.ss-steps span { font-size: 13.5px; line-height: 1.5; color: rgba(255,255,255,.66); }
.ss-heat-note { font-size: 13.5px; line-height: 1.55; color: rgba(255,255,255,.62); margin: 14px 0 0; }
.ss-seg { display: flex; padding: 4px; background: rgba(255,255,255,.08); border-radius: 999px; margin-bottom: 18px; overflow-x: auto; scrollbar-width: none; }
.ss-seg button { flex: 1 0 auto; padding: 10px 14px; border-radius: 999px; font-size: 13.5px; font-weight: 800; color: rgba(255,255,255,.7); transition: background .25s, color .25s, transform .15s; white-space: nowrap; }
.ss-seg button:active { transform: scale(.97); }
.ss-seg button.is-on { background: #fff; color: var(--cocoa); }
.ss-seg-light { background: #fff; box-shadow: inset 0 0 0 1.5px var(--line); }
.ss-seg-light button { color: var(--muted); }
.ss-seg-light button.is-on { background: var(--cocoa); color: #fff; }
.ss-cal { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.ss-cal-day { aspect-ratio: 1 / .9; border-radius: 12px; background: rgba(255,255,255,.07); display: grid; place-items: center; align-content: center; gap: 4px; animation: ss-fade .4s both; }
.ss-cal-day span { font-size: 11.5px; font-weight: 700; color: rgba(255,255,255,.55); }
.ss-cal-day i { width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #FFD3B8, #FF7A3D); box-shadow: 0 0 10px rgba(255,122,61,.6); }
.ss-cal-day.is-clean { background: var(--berry); }
.ss-cal-day.is-clean span { color: #fff; }
.ss-cal-day b { font-size: 9.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; text-align: center; line-height: 1.1; }
.ss-cal-key { display: flex; gap: 18px; flex-wrap: wrap; margin-top: 12px; font-size: 12.5px; color: rgba(255,255,255,.65); }
.ss-cal-key span { display: inline-flex; align-items: center; gap: 7px; }
.ss-cal-key i { width: 9px; height: 9px; border-radius: 50%; background: #FF7A3D; }
.ss-cal-key b { width: 12px; height: 12px; border-radius: 4px; background: var(--berry); }
.ss-heat-stat { margin-top: 18px; display: grid; gap: 4px; }
.ss-heat-stat strong { font-family: var(--font-heading), sans-serif; font-size: 34px; font-weight: 800; letter-spacing: -.03em; }
.ss-heat-stat strong small { font-size: 16px; font-weight: 700; color: rgba(255,255,255,.7); letter-spacing: 0; }
.ss-heat-stat span { color: rgba(255,255,255,.75); }
.ss-heat-stat span b { color: #FFB38C; }

/* ─── HOW ─── */
.ss-how { padding: 100px 0 80px; }
.ss-how-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.ss-how-card { background: #fff; border-radius: 26px; padding: 26px 28px 28px; box-shadow: 0 1px 0 var(--line), 0 20px 40px rgba(42,23,17,.05); }
.ss-how-card h3 { font-family: var(--font-heading), sans-serif; font-size: 24px; font-weight: 800; margin: 10px 0 8px; }
.ss-how-card p { color: var(--cocoa-2); line-height: 1.6; margin: 0; }
.ss-how-models { margin-top: 14px !important; font-size: 13.5px; color: var(--muted) !important; }
.ss-feed { width: 100%; height: auto; display: block; background: var(--cream); border-radius: 18px; }
.ss-feed-hopper { fill: #fff; stroke: var(--cocoa); stroke-width: 2; }
.ss-feed-mix { fill: #F9E3C3; }
.ss-feed-cyl { fill: #fff; stroke: var(--cocoa); stroke-width: 2; }
.ss-feed-beater { stroke: var(--berry); stroke-width: 3; stroke-dasharray: 10 8; animation: ss-beat 1s linear infinite; }
@keyframes ss-beat { to { stroke-dashoffset: -18; } }
.ss-feed-door { fill: var(--cocoa); }
.ss-feed-spout { stroke: var(--cocoa); stroke-width: 6; stroke-linecap: round; }
.ss-feed-tube { stroke: var(--cocoa); stroke-width: 2; fill: none; stroke-dasharray: 4 4; }
.ss-feed-air { stroke: var(--cyan); }
.ss-feed-drop { fill: #EBC48E; animation: ss-drop 1.5s ease-in infinite; }
@keyframes ss-drop { from { transform: translateY(0); opacity: 1; } to { transform: translateY(40px); opacity: 0; } }
.ss-feed-pump { fill: var(--berry); }
.ss-feed-rotor { fill: none; stroke: #fff; stroke-width: 2.5; stroke-dasharray: 8 4; transform-box: fill-box; transform-origin: center; animation: ss-spin 1.2s linear infinite; }
@keyframes ss-spin { to { transform: rotate(360deg); } }
.ss-feed-bubble { fill: var(--cyan); animation: ss-bubble 1.4s linear infinite; }
@keyframes ss-bubble { from { transform: translateX(0); opacity: 1; } to { transform: translateX(-62px); opacity: 0; } }
.ss-feed-lab { font-size: 12px; font-weight: 800; fill: var(--cocoa); }
.ss-feed-note { font-size: 11.5px; font-weight: 700; fill: var(--muted); }

/* ─── DETAILS ─── */
.ss-details { padding: 40px 0 100px; }
.ss-bento { display: grid; grid-template-columns: repeat(4, 1fr); grid-auto-rows: 236px; gap: 16px; grid-template-areas: "a d b c" "a d g c" "e e f f"; }
.ss-tile { position: relative; border-radius: 24px; overflow: hidden; margin: 0; background: #fff; box-shadow: 0 1px 0 var(--line), 0 18px 36px rgba(42,23,17,.06); }
.ss-tile small { display: block; font-size: 11px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: var(--berry); }
.ss-tile-a { grid-area: a; } .ss-tile-b { grid-area: b; } .ss-tile-c { grid-area: c; } .ss-tile-d { grid-area: d; }
.ss-tile-e { grid-area: e; } .ss-tile-f { grid-area: f; } .ss-tile-g { grid-area: g; }
.ss-tile-rinse { padding: 20px; background: linear-gradient(160deg, #E4F6FD, #fff 70%); display: flex; flex-direction: column; gap: 6px; }
.ss-tile-rinse small { color: #0B7FB0; }
.ss-tile-rinse b { font-size: 17px; }
.ss-tile-rinse p { margin: 0; font-size: 13.5px; line-height: 1.5; color: var(--cocoa-2); }
.ss-tile-photo img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s; }
.ss-tile-photo:hover img { transform: scale(1.04); }
.ss-tile-photo figcaption { position: absolute; left: 12px; right: 12px; bottom: 12px; background: rgba(255,255,255,.94); backdrop-filter: blur(8px); border-radius: 16px; padding: 12px 14px; font-size: 13px; line-height: 1.45; color: var(--cocoa-2); }
.ss-tile-photo figcaption b { display: block; font-size: 15px; color: var(--cocoa); margin: 2px 0 2px; }
.ss-tile-rgb { background: #17131F; color: #fff; padding: 20px; display: flex; flex-direction: column; gap: 10px; }
.ss-tile-rgb small { color: #FF9CC2; }
.ss-tile-rgb b { font-size: 17px; }
.ss-tile-rgb p { margin: 0; font-size: 13px; line-height: 1.5; color: rgba(255,255,255,.65); }
.ss-rgb-panel { margin-top: 6px; flex: 1; min-height: 120px; border-radius: 14px; background: #0B0A10; display: grid; place-items: center; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.ss-rgb-panel span { font-family: var(--font-heading), sans-serif; font-weight: 800; font-size: 19px; letter-spacing: .05em; color: var(--glow); text-shadow: 0 0 6px var(--glow), 0 0 22px var(--glow), 0 0 44px var(--glow); transition: color .4s, text-shadow .4s; }
.ss-rgb-swatches { display: flex; gap: 8px; flex-wrap: wrap; }
.ss-rgb-swatches button { width: 30px; height: 30px; border-radius: 50%; box-shadow: 0 0 0 2px #17131F, 0 0 0 3px rgba(255,255,255,.2); transition: transform .15s, box-shadow .2s; }
.ss-rgb-swatches button.is-on { box-shadow: 0 0 0 2px #17131F, 0 0 0 4px #fff; }
.ss-rgb-swatches button:active { transform: scale(.9); }
.ss-tile-big { padding: 24px 26px; display: flex; flex-direction: column; justify-content: center; }
.ss-tile-big strong { font-family: var(--font-heading), sans-serif; font-size: clamp(48px, 6vw, 74px); line-height: .95; font-weight: 800; letter-spacing: -.04em; margin: 8px 0 6px; }
.ss-tile-big p { margin: 0; color: var(--cocoa-2); line-height: 1.55; max-width: 420px; }
.ss-tile-e { background: var(--pink); }
.ss-tile-e strong { color: var(--berry); }
.ss-tile-f { background: var(--vanilla); }
.ss-tile-f strong { color: var(--amber); }

/* ─── CHOOSER ─── */
.ss-choose { padding: 40px 0 100px; }
.ss-choose-grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: 24px; align-items: start; }
.ss-qs { display: grid; gap: 22px; }
.ss-q { border: 0; padding: 0; margin: 0; min-width: 0; }
.ss-q legend { font-weight: 800; font-size: 15px; margin-bottom: 10px; padding: 0; }
.ss-q-opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; }
.ss-q-opt { text-align: left; padding: 13px 15px; border-radius: 16px; background: #fff; box-shadow: inset 0 0 0 1.5px var(--line); display: grid; gap: 3px; transition: box-shadow .2s, background .2s, transform .15s; }
.ss-q-opt:active { transform: scale(.97); }
.ss-q-opt strong { font-size: 14.5px; }
.ss-q-opt span { font-size: 12.5px; color: var(--muted); }
.ss-q-opt.is-on { background: var(--cocoa); box-shadow: none; color: #fff; }
.ss-q-opt.is-on span { color: rgba(255,255,255,.7); }
.ss-results { position: sticky; top: calc(var(--ss-top) + 76px); display: grid; gap: 12px; }
.ss-result { display: grid; grid-template-columns: 86px 1fr; gap: 16px; padding: 16px; border-radius: 22px; background: #fff; box-shadow: inset 0 0 0 1.5px var(--line); transition: box-shadow .3s, opacity .3s; }
.ss-result.is-top { box-shadow: inset 0 0 0 2.5px var(--berry), 0 20px 40px rgba(214,51,108,.14); }
.ss-result.is-blocked { opacity: .62; }
.ss-result-img { border-radius: 14px; background: var(--cream); overflow: hidden; aspect-ratio: 1; }
.ss-result-img img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; }
.ss-result-body { min-width: 0; }
.ss-result-badge { display: inline-block; font-size: 10.5px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: #fff; background: var(--berry); padding: 4px 9px; border-radius: 999px; margin-bottom: 6px; }
.ss-result h3 { margin: 0 0 8px; font-size: 18px; font-weight: 800; }
.ss-meter { height: 7px; border-radius: 99px; background: var(--cream); overflow: hidden; margin-bottom: 10px; }
.ss-meter span { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #F59FBC, var(--berry)); transition: width .5s cubic-bezier(.2,.7,.2,1); }
.ss-result-warn { font-size: 13px; font-weight: 700; color: #B4520E; margin: 0 0 8px; }
.ss-result ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 5px; }
.ss-result li { display: flex; gap: 8px; font-size: 13.5px; line-height: 1.4; color: var(--cocoa-2); }
.ss-result li svg { flex: none; margin-top: 2px; color: var(--mint); }
.ss-result-ctas { display: flex; gap: 14px; margin-top: 10px; font-size: 13.5px; font-weight: 800; }
.ss-result-ctas a { color: var(--cocoa); text-decoration: none; }
.ss-result-ctas button { color: var(--berry); }
.ss-fine { font-size: 12.5px; color: var(--muted); margin: 4px 4px 0; }

/* ─── INSTALL ─── */
.ss-install { background: var(--vanilla); padding: 100px 0; }
.ss-install-grid { display: grid; grid-template-columns: 360px 1fr; gap: 24px; background: #fff; border-radius: 28px; padding: 24px; box-shadow: 0 24px 50px rgba(42,23,17,.08); }
.ss-inputs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
.ss-inputs label { display: grid; gap: 6px; font-size: 12.5px; font-weight: 800; color: var(--muted); }
.ss-inputs label > span { display: flex; align-items: center; gap: 6px; padding: 0 12px; border-radius: 12px; background: var(--cream); font-size: 13px; }
.ss-inputs input { width: 100%; min-width: 0; border: 0; background: none; font: inherit; font-size: 18px; font-weight: 800; color: var(--cocoa); padding: 11px 0; }
.ss-inputs input:focus { outline: none; }
.ss-inputs label > span:focus-within { box-shadow: 0 0 0 2px var(--berry); }
.ss-fitlist { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; }
.ss-fitlist button { width: 100%; display: grid; grid-template-columns: auto 1fr auto; gap: 10px; align-items: center; text-align: left; padding: 12px 14px; border-radius: 14px; background: var(--cream); transition: box-shadow .2s, transform .15s; }
.ss-fitlist button:active { transform: scale(.98); }
.ss-fitlist button[aria-pressed="true"] { box-shadow: inset 0 0 0 2px var(--cocoa); }
.ss-fitlist span { font-size: 13px; color: var(--muted); }
.ss-fitlist i { font-style: normal; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-size: 13px; font-weight: 800; color: #fff; }
.ss-fitlist .is-ok i { background: var(--mint); }
.ss-fitlist .is-no i { background: #D9534F; }
.ss-install-plan { background: var(--cream); border-radius: 20px; padding: 16px; display: flex; flex-direction: column; justify-content: center; min-height: 380px; }
.ss-plan { width: 100%; max-height: 440px; height: auto; display: block; }
.ss-plan-wall { fill: #B9A497; }
.ss-plan-counter { fill: #fff; stroke: var(--cocoa); stroke-width: 6; transition: all .3s; }
.ss-plan-counter.is-short { stroke: #D9534F; stroke-dasharray: 22 14; }
.ss-plan-zone { stroke: var(--berry); stroke-width: 3; stroke-dasharray: 12 10; }
.ss-plan-machine { fill: var(--cocoa); }
.ss-plan-mlab { fill: #fff; font-weight: 800; }
.ss-plan-dim { fill: var(--berry); font-weight: 800; }
.ss-plan-lab { fill: var(--muted); font-weight: 700; }
.ss-plan-key { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); margin: 10px 0 0; }
.ss-plan-key .k-zone { width: 18px; height: 12px; border-radius: 3px; background: repeating-linear-gradient(45deg, rgba(214,51,108,.35) 0 3px, transparent 3px 7px); box-shadow: inset 0 0 0 1.5px var(--berry); }
.ss-install-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 16px; }
.ss-icard { background: #fff; border-radius: 20px; padding: 18px 18px 16px; display: flex; flex-direction: column; gap: 5px; font-size: 13.5px; line-height: 1.45; color: var(--cocoa-2); }
.ss-icard-h { font-size: 11px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: var(--berry); margin: 0 0 4px; }
.ss-icard strong { font-family: var(--font-heading), sans-serif; font-size: 20px; color: var(--cocoa); }
.ss-icard-power { display: grid; gap: 2px; padding-bottom: 8px; }
.ss-icard-power + .ss-icard-power { border-top: 1px dashed var(--line); padding-top: 8px; }
.ss-icard-power b { color: var(--cocoa); }
.ss-icard-note { margin: auto 0 0; font-size: 12.5px; color: var(--muted); }

/* ─── COMPARE ─── */
.ss-compare { padding: 100px 0 60px; }
.ss-table-wrap { overflow-x: auto; border-radius: 24px; background: #fff; box-shadow: 0 1px 0 var(--line), 0 20px 40px rgba(42,23,17,.06); }
.ss-table { width: 100%; min-width: 760px; border-collapse: collapse; font-size: 14px; }
.ss-table th, .ss-table td { padding: 13px 18px; text-align: left; border-bottom: 1px solid var(--line); vertical-align: top; }
.ss-table thead th { vertical-align: bottom; padding-top: 18px; }
.ss-table thead img { width: 64px; height: 64px; object-fit: contain; display: block; mix-blend-mode: multiply; margin-bottom: 6px; }
.ss-table thead span { font-family: var(--font-heading), sans-serif; font-size: 17px; font-weight: 800; }
.ss-table tbody th { font-size: 12.5px; font-weight: 800; color: var(--muted); white-space: nowrap; }
.ss-table tbody tr:nth-child(odd) td, .ss-table tbody tr:nth-child(odd) th { background: rgba(255,248,240,.7); }
.ss-table tbody tr:last-child td, .ss-table tbody tr:last-child th { border-bottom: 0; }
.ss-table-dl { color: var(--berry); font-weight: 800; text-decoration: none; }

/* ─── DOWNLOADS ─── */
.ss-downloads { padding: 60px 0 100px; }
.ss-dl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.ss-dl { position: relative; display: grid; grid-template-rows: auto auto; background: #fff; border-radius: 24px; overflow: hidden; text-decoration: none; color: var(--cocoa); box-shadow: 0 1px 0 var(--line), 0 18px 36px rgba(42,23,17,.06); transition: transform .25s, box-shadow .25s; }
.ss-dl:hover { transform: translateY(-4px); box-shadow: 0 26px 46px rgba(42,23,17,.12); }
.ss-dl:active { transform: scale(.98); }
.ss-dl-prev { display: block; height: 250px; overflow: hidden; background: var(--vanilla); padding: 22px 30px 0; }
.ss-dl-prev img { width: 100%; height: auto; display: block; border-radius: 6px 6px 0 0; box-shadow: 0 10px 30px rgba(42,23,17,.18); transition: transform .5s; }
.ss-dl:hover .ss-dl-prev img { transform: translateY(-8px); }
.ss-dl-text { display: grid; gap: 6px; padding: 18px 70px 20px 20px; }
.ss-dl-text b { font-size: 16px; }
.ss-dl-text small { font-size: 12.5px; color: var(--muted); }
.ss-dl-arrow { position: absolute; right: 18px; bottom: 22px; width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--berry); color: #fff; font-weight: 800; }

/* ─── FAQ ─── */
.ss-faq { padding: 20px 0 100px; display: grid; grid-template-columns: 320px 1fr; gap: 40px; }
.ss-faq-list { display: grid; gap: 10px; }
.ss-faq-item { background: #fff; border-radius: 18px; box-shadow: inset 0 0 0 1.5px var(--line); }
.ss-faq-item button { width: 100%; display: flex; justify-content: space-between; gap: 16px; align-items: center; text-align: left; padding: 18px 20px; font-weight: 800; font-size: 16px; }
.ss-faq-item button span { flex: none; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--cream); font-size: 18px; transition: transform .3s, background .3s, color .3s; }
.ss-faq-item.is-open button span { transform: rotate(45deg); background: var(--berry); color: #fff; }
.ss-faq-a { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .35s ease; }
.ss-faq-item.is-open .ss-faq-a { grid-template-rows: 1fr; }
.ss-faq-a > div { overflow: hidden; }
.ss-faq-a p { margin: 0; padding: 0 20px 20px; color: var(--cocoa-2); line-height: 1.65; }

/* ─── CTA ─── */
.ss-cta { position: relative; background: linear-gradient(135deg, var(--berry) 0%, #B8235A 55%, #8E1846 100%); color: #fff; padding: 90px 0; overflow: hidden; }
.ss-cta .ss-sprinkles i { opacity: .35; background: #fff !important; }
.ss-cta-inner { position: relative; display: grid; grid-template-columns: 200px 1fr; gap: 50px; align-items: center; }
.ss-cta-cone { width: 100%; filter: drop-shadow(0 24px 30px rgba(0,0,0,.25)); animation: ss-bob 5s ease-in-out infinite; }
.ss-cta p { font-size: 18px; line-height: 1.6; color: rgba(255,255,255,.85); margin: 16px 0 26px; max-width: 620px; }
.ss-cta-brands { display: flex; align-items: center; gap: 12px; margin-top: 30px; font-size: 12px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: rgba(255,255,255,.7); }
.ss-cta-brands img { height: auto; }

/* ─── MODAL ─── */
.ss-modal-overlay { position: fixed; inset: 0; z-index: 100; background: rgba(42,23,17,.55); backdrop-filter: blur(6px); display: grid; place-items: center; padding: 16px; animation: ss-fade .25s both; }
.ss-modal { position: relative; width: min(600px, 100%); max-height: calc(100vh - 32px); overflow-y: auto; background: #fff; border-radius: 24px; padding: 0 28px 28px; box-shadow: 0 40px 100px rgba(0,0,0,.35); animation: ss-pop .3s both cubic-bezier(.2,.7,.2,1); }
.ss-modal-bar { display: flex; justify-content: space-between; align-items: center; padding: 18px 0 14px; margin-bottom: 14px; border-bottom: 1px solid var(--line); }
.ss-modal-logos { display: flex; gap: 14px; align-items: center; }
.ss-modal-close { width: 36px; height: 36px; border-radius: 50%; background: var(--cream) !important; font-size: 14px; }
.ss-modal-title { font-family: var(--font-heading), sans-serif; font-size: 26px; font-weight: 800; margin: 0 0 18px; }
.ss-form { display: grid; gap: 14px; }
.ss-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ss-form label { display: grid; gap: 6px; font-size: 13px; font-weight: 700; }
.ss-form input, .ss-form textarea { font: inherit; font-size: 15px; font-weight: 400; padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(42,23,17,.18); background: #fff; color: var(--cocoa); resize: vertical; transition: border-color .2s, box-shadow .2s; }
.ss-form input:focus, .ss-form textarea:focus { outline: none; border-color: var(--berry); box-shadow: 0 0 0 3px rgba(214,51,108,.15); }
.ss-form-error { color: #B42318; font-size: 14px; margin: 0; }
.ss-form-note { text-align: center; font-size: 13.5px; color: var(--muted); margin: 0; }
.ss-form-note a { color: var(--berry); font-weight: 700; }
.ss-modal-success { text-align: center; padding: 20px 0 6px; }
.ss-modal-success h3 { font-family: var(--font-heading), sans-serif; font-size: 24px; margin: 14px 0 8px; }
.ss-modal-success p { color: var(--cocoa-2); margin: 0 0 20px; }
.ss-modal-tick { width: 60px; height: 60px; margin: 0 auto; border-radius: 50%; background: var(--mint); color: #fff; display: grid; place-items: center; }
.ss-modal-tick svg { width: 28px; height: 28px; }

/* ─── RESPONSIVE ─── */
@media (max-width: 1100px) {
  .ss-hero-grid { grid-template-columns: 1fr; }
  .ss-hero-stage { height: 460px; max-width: 640px; width: 100%; margin-inline: auto; }
  .ss-show { grid-template-columns: 1fr; }
  .ss-show-stage { min-height: 0; padding: 70px 24px 90px; }
  .ss-show-photo img { max-height: 380px; }
  .ss-heat-grid, .ss-choose-grid { grid-template-columns: minmax(0, 1fr); }
  .ss-results { position: static; }
  .ss-install-grid { grid-template-columns: 1fr; }
  .ss-install-cards { grid-template-columns: 1fr 1fr; }
  .ss-faq { grid-template-columns: 1fr; gap: 0; }
}
@media (max-width: 900px) {
  .ss-about { grid-template-columns: 1fr; padding-top: 40px; }
  .ss-about-cone { display: none; }
  .ss-picker { grid-template-columns: 1fr; gap: 8px; }
  .ss-bento { grid-template-columns: 1fr 1fr; grid-auto-rows: 220px; grid-template-areas: "a d" "a d" "b c" "g c" "e e" "f f"; }
  .ss-dl-grid { grid-template-columns: 1fr; }
  .ss-dl { grid-template-columns: 130px 1fr; grid-template-rows: none; }
  .ss-dl-prev { height: 140px; padding: 14px 14px 0; }
  .ss-dl-text { align-content: center; padding: 14px 64px 14px 16px; }
  .ss-dl-arrow { top: 50%; bottom: auto; translate: 0 -50%; }
  .ss-cta-inner { grid-template-columns: 1fr; gap: 10px; }
  .ss-cta-cone { width: 110px; }
}
@media (max-width: 640px) {
  .ss-wrap { width: calc(100% - 32px); }
  .ss-hero { padding: 30px 0 90px; }
  .ss-lockup { gap: 9px; padding: 9px 12px; margin-bottom: 20px; }
  .ss-lockup .ss-brandlogo { height: 24px !important; width: auto !important; }
  .ss-lockup-text strong { font-size: 14px; }
  .ss-lede { font-size: 17px; margin: 16px 0 22px; }
  .ss-hero-ctas .ss-btn { flex: 1 1 auto; }
  .ss-hero-facts { grid-template-columns: 1fr 1fr; margin-top: 26px; }
  .ss-hero-stage { height: 340px; }
  .ss-hero-sun { width: 300px; }
  .ss-hero-lineup { --H: 186px; bottom: 56px; gap: 0; }
  .ss-hero-tag { font-size: 11px; padding: 4px 9px; bottom: -38px; }
  .ss-hero-tag span { display: none; }
  .ss-hero-tag b { margin: 0; }
  .ss-lockup-sep { display: none; }
  .ss-lockup-text { flex-basis: 100%; }
  .ss-brands { grid-template-columns: 1fr; }
  .ss-heat-stat strong { font-size: 28px; }
  .ss-heat-stat strong small { display: block; font-size: 14px; margin-top: 2px; }
  .ss-hero-counter { bottom: 36px; height: 22px; left: -20px; right: -20px; }
  .ss-subnav a { padding: 8px 12px; font-size: 12.5px; }
  .ss-show { border-radius: 24px; }
  .ss-show-stage { padding: 64px 16px 96px; }
  .ss-show-photo img { max-height: 300px; }
  .ss-cart-toggle { left: 16px; right: auto; bottom: 16px; }
  .ss-show-dims { left: auto; right: 16px; bottom: 66px; text-align: right; font-size: 13.5px; }
  .ss-show-info { padding: 26px 20px 24px; }
  .ss-dials { grid-template-columns: 1fr 1fr; }
  .ss-dial-hero { grid-column: span 2; display: flex; align-items: baseline; gap: 10px; }
  .ss-dial strong { font-size: 26px; }
  .ss-feats { grid-template-columns: 1fr; }
  .ss-show-ctas .ss-btn { flex: 1 1 100%; }
  .ss-heat, .ss-install { padding: 70px 0; }
  .ss-heat-card { padding: 18px; border-radius: 22px; }
  .ss-cal { gap: 4px; }
  .ss-cal-day { border-radius: 8px; }
  .ss-cal-day b { font-size: 7.5px; }
  .ss-how { padding: 70px 0 50px; }
  .ss-how-grid { grid-template-columns: 1fr; }
  .ss-bento { grid-template-columns: 1fr; grid-auto-rows: auto; grid-template-areas: none; }
  .ss-tile-a, .ss-tile-b, .ss-tile-c, .ss-tile-d, .ss-tile-e, .ss-tile-f, .ss-tile-g { grid-area: auto; }
  .ss-tile-photo { aspect-ratio: 4 / 3.6; }
  .ss-tile-a, .ss-tile-d { aspect-ratio: 4 / 4.6; }
  .ss-rgb-panel { min-height: 110px; }
  .ss-q-opts { grid-template-columns: 1fr 1fr; }
  .ss-q-opts > :last-child:nth-child(odd) { grid-column: span 2; }
  .ss-result { grid-template-columns: 64px 1fr; gap: 12px; padding: 14px; }
  .ss-install-grid { padding: 14px; border-radius: 22px; }
  .ss-install-plan { min-height: 0; padding: 10px; }
  .ss-install-cards { grid-template-columns: 1fr; }
  .ss-form-row { grid-template-columns: 1fr; }
  .ss-modal { padding: 0 20px 22px; }
  .ss-dl { grid-template-columns: 104px 1fr; }
  .ss-dl-prev { height: 124px; padding: 12px 12px 0; }
}
@media (hover: none) {
  .ss-hero-machine:hover, .ss-dl:hover { transform: none; }
  .ss-tile-photo:hover img { transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .ss-root *, .ss-root *::before, .ss-root *::after { animation: none !important; transition: none !important; }
  .ss-reveal { opacity: 1; transform: none; }
  .ss-cycle-line { stroke-dashoffset: 0; }
}
`;
