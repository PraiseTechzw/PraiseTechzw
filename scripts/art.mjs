#!/usr/bin/env node
/**
 * Generates the static, brand-owned artwork used by the profile README:
 *
 *   assets/hero-light.svg      assets/hero-dark.svg
 *   assets/stack-light.svg     assets/stack-dark.svg
 *   assets/footer-light.svg    assets/footer-dark.svg
 *   assets/link-portfolio.svg  assets/link-github.svg  ...
 *
 * Everything is drawn here so the banner, link chips, stack plate and footer
 * match the rest of the brand (navy #062b8a on sand #e6dbc7), load from the
 * repository itself, and never depend on a third-party card service.
 *
 * Canvas width is 880 so GitHub renders it at 1:1 instead of downscaling the
 * type. Animation is CSS-only inside the SVG, and every moving part is switched
 * off under prefers-reduced-motion.
 *
 * Usage:  node scripts/art.mjs
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const logos = JSON.parse(readFileSync(join(root, "scripts", "logos.json"), "utf8"));

/** Written by scripts/signals.mjs; absent on a clean checkout, which is fine. */
let projectStats = {};
try {
  projectStats = JSON.parse(readFileSync(join(root, "site", "projects.json"), "utf8"));
} catch {
  projectStats = {};
}

const palette = {
  light: {
    bg: "#e6dbc7",
    ink: "#062b8a",
    soft: "#455d9a",
    line: "rgba(6, 43, 138, 0.16)",
    hair: "rgba(6, 43, 138, 0.10)",
    card: "rgba(255, 255, 255, 0.28)",
    glow: "rgba(6, 43, 138, 0.09)",
    goldText: "#6f5209",
  },
  dark: {
    bg: "#0d1117",
    ink: "#e9dfcc",
    soft: "#8d94a3",
    line: "rgba(233, 223, 204, 0.18)",
    hair: "rgba(233, 223, 204, 0.10)",
    card: "rgba(233, 223, 204, 0.05)",
    glow: "rgba(30, 64, 175, 0.34)",
    goldText: "#e2b84a",
  },
};

const SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const AMBER = "#c9a227";
const CREAM = "#e9dfcc";

/** Brand colour per mark, so the plate reads as a stack rather than a swatch. */
const BRAND = {
  typescript: "#3178c6",
  python: "#3776ab",
  dart: "#0175c2",
  kotlin: "#7f52ff",
  php: "#777bb4",
  react: "#61dafb",
  nextdotjs: "#0d1117",
  flutter: "#02569b",
  nodedotjs: "#5fa04e",
  postgresql: "#4169e1",
  supabase: "#3fcf8e",
  docker: "#2496ed",
  git: "#f05032",
  linux: "#c9a227",
  vite: "#646cff",
  tailwindcss: "#06b6d4",
};

const LABEL = {
  typescript: "TypeScript",
  python: "Python",
  dart: "Dart",
  kotlin: "Kotlin",
  php: "PHP",
  react: "React",
  nextdotjs: "Next.js",
  flutter: "Flutter",
  nodedotjs: "Node.js",
  postgresql: "Postgres",
  supabase: "Supabase",
  docker: "Docker",
  git: "Git",
  linux: "Linux",
  vite: "Vite",
  tailwindcss: "Tailwind",
};

/** Tools actually shipped with, in the order the README names them. */
const STACK = [
  "typescript",
  "python",
  "dart",
  "kotlin",
  "php",
  "react",
  "nextdotjs",
  "flutter",
  "nodedotjs",
  "postgresql",
  "supabase",
  "docker",
  "git",
  "linux",
];

/** Material "public" mark, used for the portfolio link. */
const GLOBE =
  "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.93 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A8.03 8.03 0 0 1 5.08 16zm2.95-8H5.08a8.03 8.03 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z";

const LINKS = [
  { id: "portfolio", label: "praisetech.tech", path: GLOBE },
  { id: "github", label: "GitHub" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "email", label: "Email", icon: "gmail" },
  { id: "x", label: "X" },
];

/**
 * Selected work, ordered by shipped impact rather than stars: production
 * deployments and real users first, then open-source reach.
 */
const PROJECTS = [
  {
    repo: "autopilot-cli",
    title: "Autopilot CLI",
    impact: "Bounded AI in your terminal — read-only by default, commits only with a flag.",
    tag: "DEV TOOLING",
    meta: "Python · PyPI · VS Code",
  },
  {
    repo: "recipe",
    title: "Taste of Zimbabwe",
    impact: "Recipe discovery on Google Play. 100+ installs, saved favourites, guided cooking.",
    tag: "CONSUMER",
    meta: "Android · Web",
  },
  {
    repo: "itrack-zimbabwe",
    title: "itrack Zimbabwe",
    impact: "Inventory, purchases, sales, accounting and requisitions for a distributor.",
    tag: "ERP",
    meta: "PHP · MySQL",
  },
  {
    repo: "borewatch",
    title: "Borewatch",
    impact: "Borehole permits, field inspection and a preliminary groundwater-risk screen.",
    tag: "WATER",
    meta: "Postgres · TypeScript",
  },
  {
    repo: "cut-smartfix",
    title: "CUT SmartFix",
    impact: "Campus maintenance for students, technicians, security and administrators.",
    tag: "CAMPUS",
    meta: "TypeScript · Android",
  },
  {
    repo: "CUT-ICT-HELPDESK",
    title: "CUT ICT Helpdesk",
    impact: "Ticket management for the university's ICT department.",
    tag: "CAMPUS",
    meta: "PHP · MySQL",
  },
  {
    repo: "teachfolio",
    title: "Teachfolio",
    impact: "Lesson planning, reflection and evidence portfolios, scoped per institution.",
    tag: "EDUCATION",
    meta: "TypeScript · Supabase",
  },
  {
    repo: "mama-mobile",
    title: "Mama Mobile",
    impact: "Pregnancy guidance in English, ChiShona and isiNdebele.",
    tag: "HEALTH",
    meta: "TypeScript · Mobile",
  },
];

const byId = new Map(logos.map((l) => [l.id, l]));

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function motionStyles() {
  return `
  .rise { animation: rise 0.9s cubic-bezier(.2,.7,.2,1) both; }
  .d1 { animation-delay: .06s; } .d2 { animation-delay: .16s; }
  .d3 { animation-delay: .26s; } .d4 { animation-delay: .36s; }
  .spin-a { animation: spin 46s linear infinite; }
  .spin-b { animation: spin 82s linear infinite reverse; }
  .spin-c { animation: spin 24s linear infinite; }
  .orbit { animation: spin 16s linear infinite; }
  .orbit-b { animation: spin 27s linear infinite reverse; }
  .spin-a, .spin-b, .spin-c, .orbit, .orbit-b { transform-box: view-box; transform-origin: 724px 128px; }
  .pulse { animation: pulse 2.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
  .rule { animation: rule .9s cubic-bezier(.2,.7,.2,1) .18s both; transform-box: fill-box; transform-origin: left center; }
  .glow { animation: breathe 9s ease-in-out infinite; }
  .sheen { animation: sheen 8s cubic-bezier(.4,0,.2,1) 1.6s infinite; }
  .row-a { animation: slide 58s linear infinite; }
  .row-b { animation: slide 74s linear infinite reverse; }
  @keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes rule { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes pulse { 0%, 100% { opacity: .25; transform: scale(1); } 50% { opacity: .7; transform: scale(2.1); } }
  @keyframes breathe { 0%, 100% { opacity: .72; } 50% { opacity: 1; } }
  @keyframes sheen { 0%, 58% { transform: translateX(0); opacity: 0; } 62% { opacity: .55; } 84% { transform: translateX(760px); opacity: .55; } 86%, 100% { transform: translateX(760px); opacity: 0; } }
  @keyframes slide { from { transform: translateX(0); } to { transform: translateX(var(--shift)); } }
  @media (prefers-reduced-motion: reduce) {
    .rise, .spin-a, .spin-b, .spin-c, .orbit, .orbit-b, .pulse, .rule, .glow, .sheen, .row-a, .row-b { animation: none !important; }
  }`;
}

function cropMarks(t) {
  const c = t.line;
  const m = 16;
  const n = 12;
  return `
  <g stroke="${c}" stroke-width="1" fill="none">
    <path d="M${m} ${m + n} V${m} H${m + n} M${880 - m - n} ${m} H${880 - m} V${m + n}"/>
    <path d="M${m} ${280 - m - n} V${280 - m} H${m + n} M${880 - m - n} ${280 - m} H${880 - m} V${280 - m - n}"/>
  </g>`;
}

function hero(theme) {
  const t = palette[theme];
  const isDark = theme === "dark";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="280" viewBox="0 0 880 280" role="img" aria-label="Praise Masunga, software engineer in Chinhoyi, Zimbabwe. I build the registers, ledgers and helpdesks that institutions run on. Open to collaboration.">
  <style>${motionStyles()}</style>
  <defs>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${isDark ? "#1e40af" : "#062b8a"}" stop-opacity="${isDark ? "0.34" : "0.09"}"/>
      <stop offset="100%" stop-color="${isDark ? "#1e40af" : "#062b8a"}" stop-opacity="0"/>
    </radialGradient>
    <mask id="sheenMask" maskUnits="userSpaceOnUse" x="0" y="0" width="880" height="280">
      <rect class="sheen" x="-200" y="36" width="180" height="130" fill="#fff"/>
    </mask>
    <clipPath id="heroClip"><rect width="880" height="280"/></clipPath>
  </defs>

  <rect width="880" height="280" fill="${t.bg}"/>
  <g clip-path="url(#heroClip)">
    <ellipse class="glow" cx="724" cy="128" rx="230" ry="190" fill="url(#glow)"/>
    <g fill="${t.hair}">
      ${Array.from({ length: 9 }, (_, r) => Array.from({ length: 24 }, (_, c) => `<circle cx="${40 + c * 34}" cy="${28 + r * 28}" r="0.9"/>`).join("")).join("")}
    </g>
  </g>

  ${cropMarks(t)}

  <g class="rise d1" font-family="${SANS}" font-size="10" letter-spacing="2.4" fill="${t.soft}">
    <text x="48" y="42">SOFTWARE ENGINEER · CHINHOYI, ZIMBABWE</text>
    <text x="832" y="42" text-anchor="end">PRAISETECH.TECH</text>
  </g>

  <text class="rise d1" x="48" y="126" font-family="${SERIF}" font-size="72" letter-spacing="-2" fill="${t.ink}">Praise Masunga</text>
  <text x="48" y="126" font-family="${SERIF}" font-size="72" letter-spacing="-2" fill="#ffffff" opacity=".4" mask="url(#sheenMask)">Praise Masunga</text>
  <rect class="rule" x="48" y="150" width="104" height="3" fill="${t.ink}"/>

  <text class="rise d2" x="48" y="182" font-family="${SANS}" font-size="16" fill="${t.soft}">I build the registers, ledgers and helpdesks that institutions run on.</text>

  <g class="rise d3">
    <rect x="48" y="202" width="198" height="32" rx="16" fill="${t.card}" stroke="${t.line}"/>
    <circle class="pulse" cx="67" cy="218" r="4" fill="${AMBER}"/>
    <circle cx="67" cy="218" r="3.2" fill="${AMBER}"/>
    <text x="80" y="222" font-family="${SANS}" font-size="12" fill="${t.ink}">Open to collaboration</text>
  </g>

  <g class="rise d4" font-family="${SANS}" font-size="10" letter-spacing="1.6" fill="${t.soft}">
    <text x="48" y="264">GITHUB · @PRAISETECHZW</text>
    <text x="832" y="264" text-anchor="end">17.36°S · 30.20°E</text>
  </g>
  <line x1="48" y1="246" x2="832" y2="246" stroke="${t.line}" stroke-width="1"/>

  <g>
    <circle cx="724" cy="128" r="90" fill="none" stroke="${t.line}" stroke-width="1"/>
    <circle class="spin-a" cx="724" cy="128" r="90" fill="none" stroke="${t.ink}" stroke-width="1.4" stroke-dasharray="58 508" stroke-linecap="round" opacity="0.85"/>
    <circle cx="724" cy="128" r="67" fill="none" stroke="${t.line}" stroke-width="1"/>
    <circle class="spin-b" cx="724" cy="128" r="67" fill="none" stroke="${t.soft}" stroke-width="1.6" stroke-dasharray="2 11" opacity="0.7"/>
    <circle cx="724" cy="128" r="45" fill="none" stroke="${t.line}" stroke-width="1"/>
    <circle class="spin-c" cx="724" cy="128" r="45" fill="none" stroke="${t.ink}" stroke-width="2" stroke-dasharray="128 155" stroke-linecap="round" opacity="0.55"/>
    <g class="orbit"><circle cx="724" cy="38" r="4.5" fill="${AMBER}"/></g>
    <g class="orbit-b"><circle cx="724" cy="218" r="2.8" fill="${t.ink}" opacity=".55"/></g>
    <g stroke="${t.ink}" stroke-width="1.4" opacity="0.7">
      <line x1="724" y1="128" x2="724" y2="119"/>
      <line x1="724" y1="128" x2="733" y2="128"/>
      <line x1="724" y1="128" x2="724" y2="137"/>
      <line x1="724" y1="128" x2="715" y2="128"/>
    </g>
    <circle cx="724" cy="128" r="6" fill="none" stroke="${t.ink}" stroke-width="1.2"/>
    <circle cx="724" cy="128" r="2.2" fill="${t.ink}"/>
  </g>
</svg>
`;
}

/** Rough advance width for 12–13px system sans; chips are drawn, not laid out by a browser. */
function textWidth(s, size = 13) {
  return s.length * (size * 0.545);
}

function chip(id, t) {
  const label = LABEL[id] || id;
  const color = id === "nextdotjs" ? (t.darkChip ? t.ink : BRAND[id]) : BRAND[id];
  const w = Math.round(14 + 18 + 8 + textWidth(label, 12.5) + 16);
  return { id, w, label, color };
}

function marqueeRow(ids, t, y, cls) {
  const chips = ids.map((id) => chip(id, t));
  const unit = chips.reduce((n, c) => n + c.w + 12, 0);
  const copies = Math.max(2, Math.ceil(1900 / unit) + 1);
  let x = 48;
  const seq = [];
  for (let c = 0; c < copies; c++) {
    for (const ch of chips) {
      seq.push(
        `      <g transform="translate(${x} ${y})">
        <rect width="${ch.w}" height="38" rx="19" fill="${t.card}" stroke="${t.line}"/>
        <g transform="translate(14 10) scale(0.75)"><use href="#lg-${ch.id}" width="24" height="24" fill="${ch.color}"/></g>
        <text x="40" y="24" font-family="${SANS}" font-size="12.5" fill="${t.ink}">${esc(ch.label)}</text>
      </g>`,
      );
      x += ch.w + 12;
    }
  }
  return `    <g class="${cls}" style="--shift: -${unit}px">
${seq.join("\n")}
    </g>`;
}

function stack(theme) {
  const t = { ...palette[theme], darkChip: theme === "dark" };
  const half = Math.ceil(STACK.length / 2);
  const rowA = STACK.slice(0, half);
  const rowB = STACK.slice(half);
  const gradient = `<linearGradient id="mm" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.07" stop-color="#fff"/>
      <stop offset="0.93" stop-color="#fff"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="220" viewBox="0 0 880 220" role="img" aria-label="Stack: TypeScript, Python, Dart, Kotlin, PHP, React, Next.js, Flutter, Node.js, Postgres, Supabase, Docker, Git, Linux.">
  <style>${motionStyles()}</style>
  <defs>
    ${gradient}
    <mask id="edge"><rect width="880" height="220" fill="url(#mm)"/></mask>
    ${[...new Set(STACK)].map((id) => `<symbol id="lg-${id}" viewBox="0 0 24 24"><path d="${byId.get(id).path}"/></symbol>`).join("\n    ")}
  </defs>

  <rect width="880" height="220" fill="${t.bg}"/>
  <line x1="0" y1="0.5" x2="880" y2="0.5" stroke="${t.line}"/>
  <line x1="0" y1="219.5" x2="880" y2="219.5" stroke="${t.line}"/>

  <g font-family="${SANS}" font-size="10" letter-spacing="2.4" fill="${t.soft}">
    <text x="48" y="40">STACK</text>
    <text x="832" y="40" text-anchor="end">TOOLS SHIPPED, NOT A WISH LIST</text>
  </g>

  <g mask="url(#edge)">
${marqueeRow(rowA, t, 62, "row-a")}
${marqueeRow(rowB, t, 112, "row-b")}
  </g>

  <g font-family="${SANS}" font-size="9.5" letter-spacing="1.4" fill="${t.soft}">
    <text x="48" y="196">TYPESCRIPT · PYTHON · DART · KOTLIN · PHP</text>
    <text x="832" y="196" text-anchor="end">REACT · NEXT.JS · FLUTTER · POSTGRES · DOCKER</text>
  </g>
</svg>
`;
}

/**
 * A single link chip. One file per link per theme so each can be wrapped in its
 * own anchor and still read correctly on GitHub light and dark.
 */
function linkChip(link, theme) {
  const iconPath = link.path || byId.get(link.icon || link.id)?.path;
  if (!iconPath) throw new Error(`missing icon for ${link.id}`);
  const dark = theme === "dark";
  const w = Math.round(14 + 15 + 8 + textWidth(link.label, 12) + 16);
  const clip = `clip-${link.id}-${theme}`;
  const fill = dark ? "#1b2432" : "#062b8a";
  const border = dark ? "rgba(233, 223, 204, 0.20)" : "rgba(233, 223, 204, 0.25)";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="36" viewBox="0 0 ${w} 36" role="img" aria-label="${esc(link.label)}">
  <style>
    .shine { animation: sweep 1.2s ease-out 1s both; }
    @keyframes sweep { from { transform: translateX(-180px); } to { transform: translateX(240px); } }
    @media (prefers-reduced-motion: reduce) { .shine { animation: none; opacity: 0; } }
  </style>
  <defs>
    <clipPath id="${clip}"><rect width="${w}" height="36" rx="18"/></clipPath>
    <linearGradient id="sh-${theme}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="${dark ? ".18" : ".34"}"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#${clip})">
    <rect width="${w}" height="36" rx="18" fill="${fill}"/>
    <rect width="${w}" height="36" rx="18" fill="none" stroke="${border}"/>
    <rect class="shine" x="-70" y="0" width="70" height="36" fill="url(#sh-${theme})"/>
  </g>
  <g transform="translate(14 10.5) scale(0.625)" fill="${CREAM}"><path d="${iconPath}"/></g>
  <text x="37" y="22.5" font-family="${SANS}" font-size="12" fill="${CREAM}">${esc(link.label)}</text>
</svg>
`;
}

/** A four-point star, used as the reach marker on the work plate. */
function sparkle(cx, cy, r) {
  const inner = r * 0.32;
  const pts = [];
  for (let k = 0; k < 8; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 4;
    const rad = k % 2 === 0 ? r : inner;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(2)},${(cy + Math.sin(a) * rad).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}

/**
 * The selected-work plate: a compass rose of open-source reach over a
 * two-column index. The rose is the one loud element; the index stays quiet
 * and readable. Star counts come from site/projects.json.
 */
function workBoard(theme) {
  const t = palette[theme];
  const W = 880;
  const H = 920;
  const cx = 440;
  const cy = 256;
  const maxR = 136;
  const innerR = 24;
  const rad = (deg) => (deg * Math.PI) / 180;

  const items = PROJECTS.map((p, i) => {
    const stars = projectStats[p.repo]?.stars ?? null;
    const angle = -90 + i * 45;
    const value = Math.max(0, Math.min(stars ?? 0, 20));
    const r = innerR + (value / 20) * (maxR - innerR);
    return {
      ...p,
      i,
      stars,
      angle,
      r,
      x: cx + Math.cos(rad(angle)) * r,
      y: cy + Math.sin(rad(angle)) * r,
    };
  });

  const totalStars = items.reduce((n, p) => n + (p.stars || 0), 0);
  const fields = new Set(items.map((p) => p.tag)).size;

  const polygon = `${items
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(" ")} Z`;

  const rings = [0.25, 0.5, 0.75, 1]
    .map((k, i) => {
      const r = maxR * k;
      return `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${t.line}" stroke-width="1"${i === 3 ? ' stroke-dasharray="1 6"' : ""}/>`;
    })
    .join("\n");

  const spokes = Array.from({ length: 8 }, (_, i) => {
    const a = rad(-90 + i * 45);
    const x2 = cx + Math.cos(a) * maxR;
    const y2 = cy + Math.sin(a) * maxR;
    return `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${t.hair}" stroke-width="1"/>`;
  }).join("\n");

  const nodes = items
    .map((p) => {
      const marker = 5 + (p.stars || 0) * 0.4;
      const halo = marker * 2.2;
      const delay = 320 + p.i * 75;
      const a = rad(p.angle);
      const out = halo + 16;
      const label = {
        x: p.x + Math.cos(a) * out,
        y: p.y + Math.sin(a) * out + 4,
        anchor: Math.cos(a) > 0.35 ? "start" : Math.cos(a) < -0.35 ? "end" : "middle",
      };
      return `  <g class="node" style="transform-box:view-box;transform-origin:${p.x.toFixed(2)}px ${p.y.toFixed(2)}px;animation-delay:${delay}ms">
    <circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="${halo.toFixed(1)}" fill="${AMBER}" opacity=".18"/>
    <path d="${sparkle(p.x, p.y, marker)}" fill="${AMBER}" stroke="${t.ink}" stroke-width=".8" stroke-linejoin="round"/>
  </g>
  <text class="nodeLabel" x="${label.x.toFixed(2)}" y="${label.y.toFixed(2)}" text-anchor="${label.anchor}" font-family="${SERIF}" font-size="12.5" fill="${t.ink}" style="animation-delay:${delay + 90}ms">${String(p.i + 1).padStart(2, "0")}</text>`;
    })
    .join("\n");

  const domainLabel = (tag) => {
    const map = {
      "DEV TOOLING": "Dev tooling",
      CONSUMER: "Consumer",
      ERP: "ERP",
      WATER: "Water",
      CAMPUS: "Campus",
      EDUCATION: "Education",
      HEALTH: "Health",
    };
    return map[tag] || tag.toLowerCase();
  };

  /** Split a sentence into two balanced lines, never past the column. */
  const wrap = (text, size, maxWidth) => {
    const estimate = (s) => s.length * size * 0.48;
    if (estimate(text) <= maxWidth) return [text];
    const words = text.split(" ");
    const stop = new Set(["and", "or", "a", "an", "the", "of", "for", "with", "in", "to", "on", "by", "at", "from", "as", "but"]);
    const bare = (w) => w.toLowerCase().replace(/[^a-z]/g, "");
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(" ");
      const b = words.slice(i).join(" ");
      const wa = estimate(a);
      const wb = estimate(b);
      if (wa <= maxWidth && wb <= maxWidth) {
        const tail = words[i - 1];
        const bWords = words.length - i;
        let penalty = 0;
        if (stop.has(bare(words[i]))) penalty += 55;
        if (/^[—–-]/.test(words[i])) penalty += 90;
        if (stop.has(bare(tail))) penalty += 70;
        if (/[0-9+]/.test(tail)) penalty += 70;
        if (/[—-]$/.test(tail)) penalty += 60;
        if (/[.!?]$/.test(tail)) penalty -= 45;
        if (bWords === 1) penalty += 120;
        else if (b.length < 20) penalty += 40;
        else if (wb < wa * 0.45) penalty += 25;
        const score = Math.max(wa, wb) + penalty;
        if (!best || score < best.score) best = { lines: [a, b], score };
      }
    }
    if (best) return best.lines;
    const lines = [];
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (!line || estimate(test) <= maxWidth) line = test;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
    return lines;
  };

  const entries = items
    .map((p) => {
      const col = p.i < 4 ? 0 : 1;
      const x = col === 0 ? 48 : 464;
      const y = 460 + (p.i % 4) * 100;
      const textX = x + 40;
      const rightX = col === 0 ? 416 : 832;
      const lines = wrap(p.impact, 10.5, 300).slice(0, 2);
      const meta = `${domainLabel(p.tag)}, ${p.meta.replace(/ · /g, ", ")}`;
      const metaY = y + 74;
      return `  <g class="entry" style="animation-delay:${700 + p.i * 55}ms">
    ${p.i % 4 === 0 ? "" : `<line x1="${textX}" y1="${y - 10}" x2="${rightX}" y2="${y - 10}" stroke="${t.hair}" stroke-width="1"/>`}
    <text x="${x}" y="${y + 21}" font-family="${SERIF}" font-size="21" fill="${t.soft}" opacity=".75">${String(p.i + 1).padStart(2, "0")}</text>
    <text x="${textX}" y="${y + 20}" font-family="${SERIF}" font-size="17" letter-spacing="-.2" fill="${t.ink}">${esc(p.title)}</text>
    ${p.stars == null ? "" : `<text x="${rightX}" y="${y + 20}" text-anchor="end" font-family="${SANS}" font-size="9.5" letter-spacing=".6" fill="${t.goldText}">★ ${p.stars}</text>`}
    <text x="${textX}" y="${y + 40}" font-family="${SANS}" font-size="10.5" fill="${t.soft}">${esc(lines[0] || "")}${lines[1] ? `<tspan x="${textX}" dy="14">${esc(lines[1])}</tspan>` : ""}</text>
    <text x="${textX}" y="${metaY}" font-family="${SANS}" font-size="9.5" fill="${t.soft}">${esc(meta)}</text>
  </g>`;
    })
    .join("\n");

  const legend = [
    { stars: 18, r: 12.2 },
    { stars: 9, r: 8.6 },
    { stars: 2, r: 5.8 },
  ]
    .map((l, i) => {
      const y = 168 + i * 36;
      return `    <circle cx="762" cy="${y}" r="${(l.r * 2.1).toFixed(1)}" fill="${AMBER}" opacity=".18"/>
    <path d="${sparkle(762, y, l.r)}" fill="${AMBER}" stroke="${t.ink}" stroke-width=".7" stroke-linejoin="round"/>
    <text x="786" y="${y + 3.5}" font-family="${SANS}" font-size="9.5" fill="${t.soft}">${l.stars} stars</text>`;
    })
    .join("\n");

  const alt = `Selected work ranked by shipped impact: ${PROJECTS.map((p) => p.title).join(", ")}. A compass rose plots GitHub stars by rank; the index gives each project's field, stack and reach.`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(alt)}">
  <style>
    .rose { stroke-dasharray: 1; stroke-dashoffset: 0; fill-opacity: 1; animation: roseDraw 1.1s cubic-bezier(.2,.7,.2,1) .15s both, roseFade .9s ease-out .55s both; }
    .node { animation: nodePop .6s cubic-bezier(.2,.7,.2,1) both; }
    .nodeLabel { animation: labelIn .5s ease-out both; }
    .entry { animation: entryIn .7s cubic-bezier(.2,.7,.2,1) both; }
    .ring { animation: ringIn .8s ease-out .08s both; }
    @keyframes roseDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
    @keyframes roseFade { from { fill-opacity: 0; } to { fill-opacity: 1; } }
    @keyframes nodePop { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: scale(1); } }
    @keyframes labelIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes entryIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    @keyframes ringIn { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .rose, .node, .nodeLabel, .entry, .ring { animation: none !important; } }
  </style>
  <defs>
    <linearGradient id="roseFill-${theme}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${t.ink}" stop-opacity="${theme === "dark" ? ".13" : ".10"}"/>
      <stop offset="1" stop-color="${AMBER}" stop-opacity=".05"/>
    </linearGradient>
    <radialGradient id="plateGlow-${theme}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${theme === "dark" ? "#1e40af" : "#062b8a"}" stop-opacity="${theme === "dark" ? ".24" : ".07"}"/>
      <stop offset="1" stop-color="${theme === "dark" ? "#1e40af" : "#062b8a"}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="dots-${theme}" width="32" height="11" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r=".8" fill="${t.hair}"/>
    </pattern>
  </defs>

  <rect width="${W}" height="${H}" fill="${t.bg}"/>
  <ellipse cx="${cx}" cy="${cy}" rx="260" ry="190" fill="url(#plateGlow-${theme})"/>
  <rect x="48" y="84" width="784" height="336" fill="url(#dots-${theme})"/>

  <g stroke="${t.line}" stroke-width="1" fill="none">
    <path d="M48 84 V72 H60"/>
    <path d="M820 72 H832 V84"/>
    <path d="M48 420 V432 H60"/>
    <path d="M820 432 H832 V420"/>
  </g>

  <text x="48" y="44" font-family="${SERIF}" font-size="33" letter-spacing="-.7" fill="${t.ink}">Eight systems</text>
  <g font-family="${SANS}" font-size="9.5" fill="${t.soft}">
    <text x="832" y="34" text-anchor="end">Selected work</text>
    <text x="832" y="50" text-anchor="end">Ranked by shipped impact</text>
  </g>
  <line x1="48" y1="64" x2="832" y2="64" stroke="${t.line}" stroke-width="1"/>

  <g class="ring">
${rings}
${spokes}
  </g>

  <path class="rose" pathLength="1" d="${polygon}" fill="url(#roseFill-${theme})" stroke="${t.ink}" stroke-width="1.6" stroke-linejoin="round"/>

  <circle cx="${cx}" cy="${cy}" r="23" fill="${t.bg}" stroke="${t.line}" stroke-width="1"/>
  <path d="${sparkle(cx, cy, 10)}" fill="${AMBER}" stroke="${t.ink}" stroke-width=".7" stroke-linejoin="round"/>
  <circle cx="${cx}" cy="${cy}" r="1.8" fill="${t.ink}"/>

${nodes}

  <g font-family="${SANS}" font-size="10.5" fill="${t.soft}">
    <text x="48" y="128" font-family="${SERIF}" font-style="italic" font-size="19" fill="${t.ink}">How to read it</text>
    <text x="48" y="150">Radius is GitHub stars.</text>
    <text x="48" y="166">Spokes run clockwise in rank order.</text>
    <text x="48" y="182">The index below is the key.</text>
  </g>

  <g font-family="${SANS}" font-size="9.5" fill="${t.soft}">
    <text x="832" y="128" text-anchor="end" font-family="${SERIF}" font-style="italic" font-size="16" fill="${t.ink}">Reach</text>
${legend}
    <text x="832" y="276" text-anchor="end">Bigger node, more stars.</text>
    <text x="832" y="292" text-anchor="end">Stars refresh daily.</text>
  </g>

  <line x1="448" y1="460" x2="448" y2="860" stroke="${t.line}" stroke-width="1"/>
  <path d="M448 454 L451 458 L448 462 L445 458 Z" fill="${AMBER}"/>

${entries}

  <line x1="48" y1="880" x2="832" y2="880" stroke="${t.line}" stroke-width="1"/>
  <text x="48" y="902" font-family="${SANS}" font-size="9.5" fill="${t.soft}">${fields} fields, ${totalStars} stars on these repos.</text>
  <text x="832" y="902" text-anchor="end" font-family="${SERIF}" font-style="italic" font-size="12" fill="${t.ink}">Shipped, not demoed.</text>
</svg>
`;
}

function footer(theme) {
  const t = palette[theme];
  const sealPath = "M 790,84 m -36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="160" viewBox="0 0 880 160" role="img" aria-label="Praise Masunga, software engineer in Chinhoyi, Zimbabwe. Signature and seal.">
  <style>
    .seal { animation: spin 42s linear infinite; transform-box: view-box; transform-origin: 790px 84px; }
    .sig { animation: draw 1.4s ease-out .3s both; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes draw { from { stroke-dashoffset: 320; } to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) { .seal, .sig { animation: none !important; } }
  </style>
  <defs>
    <path id="sealPath" d="${sealPath}"/>
  </defs>

  <rect width="880" height="160" fill="${t.bg}"/>
  <line x1="48" y1="24" x2="832" y2="24" stroke="${t.line}" stroke-width="1"/>

  <text x="48" y="92" font-family="${SERIF}" font-style="italic" font-size="44" fill="${t.ink}">Praise Masunga</text>
  <path class="sig" d="M50 106 C 120 118, 210 96, 304 106" fill="none" stroke="${AMBER}" stroke-width="2" stroke-linecap="round" stroke-dasharray="320"/>

  <g font-family="${SANS}" font-size="9.5" letter-spacing="2" fill="${t.soft}">
    <text x="48" y="132">SOFTWARE ENGINEER · CHINHOYI, ZIMBABWE</text>
    <text x="48" y="148">17.36°S · 30.20°E · PRAISETECH.TECH</text>
  </g>

  <g class="seal">
    <text font-family="${SANS}" font-size="7.5" letter-spacing="1.6" fill="${t.soft}">
      <textPath href="#sealPath">PRAISE MASUNGA · CHINHOYI · ZW </textPath>
    </text>
  </g>
  <circle cx="790" cy="84" r="28" fill="none" stroke="${t.line}" stroke-width="1"/>
  <circle cx="790" cy="84" r="34" fill="none" stroke="${t.line}" stroke-width="1" stroke-dasharray="1 5" opacity=".7"/>
  <text x="790" y="91" text-anchor="middle" font-family="${SERIF}" font-size="21" fill="${t.ink}">PM</text>
  <circle cx="790" cy="84" r="3" fill="${AMBER}"/>
</svg>
`;
}

mkdirSync(join(root, "assets"), { recursive: true });
for (const theme of ["light", "dark"]) {
  writeFileSync(join(root, "assets", `hero-${theme}.svg`), hero(theme));
  writeFileSync(join(root, "assets", `stack-${theme}.svg`), stack(theme));
  writeFileSync(join(root, "assets", `work-${theme}.svg`), workBoard(theme));
  writeFileSync(join(root, "assets", `footer-${theme}.svg`), footer(theme));
  console.log(`wrote hero, stack, work and footer (${theme})`);
}
for (const link of LINKS) {
  for (const theme of ["light", "dark"]) {
    writeFileSync(join(root, "assets", `link-${link.id}-${theme}.svg`), linkChip(link, theme));
  }
}
console.log(`wrote ${LINKS.length * 2} link chips`);
