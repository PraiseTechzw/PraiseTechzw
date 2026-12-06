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
  },
  dark: {
    bg: "#0d1117",
    ink: "#e9dfcc",
    soft: "#8d94a3",
    line: "rgba(233, 223, 204, 0.18)",
    hair: "rgba(233, 223, 204, 0.10)",
    card: "rgba(233, 223, 204, 0.05)",
    glow: "rgba(30, 64, 175, 0.34)",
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

/**
 * The selected-work board: one editorial row per project, ranked by impact.
 * Star counts come from site/projects.json so the artwork never goes stale.
 */
function workBoard(theme) {
  const t = palette[theme];
  const W = 880;
  const headerH = 56;
  const rowH = 90;
  const cardH = 78;
  const H = headerH + PROJECTS.length * rowH + 40;

  const rows = PROJECTS.map((p, i) => {
    const y = headerH + i * rowH;
    const stars = projectStats[p.repo]?.stars;
    const tagW = Math.round(24 + p.tag.length * 6.7);
    const tagX = 832 - tagW;
    const meta = `<text x="832" y="${y + 53}" text-anchor="end" font-family="${SANS}" font-size="11.5" fill="${t.soft}">${stars == null ? "" : `<tspan fill="${AMBER}">★ ${stars}</tspan> · `}${esc(p.meta)}</text>`;
    return `  <g class="w" style="animation-delay:${60 + i * 45}ms">
    <rect x="24" y="${y}" width="832" height="${cardH}" rx="14" fill="${t.card}" stroke="${t.line}"/>
    <rect x="24" y="${y + 12}" width="3" height="54" rx="1.5" fill="${t.ink}" opacity=".8"/>
    <text x="48" y="${y + 34}" font-family="${SERIF}" font-size="26" fill="${t.soft}" opacity=".55">${String(i + 1).padStart(2, "0")}</text>
    <text x="92" y="${y + 31}" font-family="${SERIF}" font-size="22" letter-spacing="-.3" fill="${t.ink}">${esc(p.title)}</text>
    <text x="92" y="${y + 54}" font-family="${SANS}" font-size="12" fill="${t.soft}">${esc(p.impact)}</text>
    <rect x="${tagX}" y="${y + 13}" width="${tagW}" height="20" rx="10" fill="none" stroke="${t.line}"/>
    <text x="${tagX + tagW / 2}" y="${y + 27}" text-anchor="middle" font-family="${SANS}" font-size="9" letter-spacing="1.3" fill="${t.soft}">${esc(p.tag)}</text>
    ${meta}
  </g>`;
  }).join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Selected work: ${PROJECTS.map((p) => `${p.title}. ${p.impact}`).join(" ")}">
  <style>
    .w { animation: wr .7s cubic-bezier(.2,.7,.2,1) both; }
    @keyframes wr { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    @media (prefers-reduced-motion: reduce) { .w { animation: none !important; } }
  </style>

  <rect width="${W}" height="${H}" fill="${t.bg}"/>
  <g font-family="${SANS}" font-size="10" letter-spacing="2.4" fill="${t.soft}">
    <text x="48" y="34">SELECTED WORK</text>
    <text x="832" y="34" text-anchor="end">RANKED BY SHIPPED IMPACT</text>
  </g>
  <line x1="24" y1="46" x2="856" y2="46" stroke="${t.line}" stroke-width="1"/>

${rows}

  <line x1="24" y1="${H - 28}" x2="856" y2="${H - 28}" stroke="${t.line}" stroke-width="1"/>
  <g font-family="${SANS}" font-size="9" letter-spacing="1.5" fill="${t.soft}">
    <text x="48" y="${H - 12}">STARS REFRESHED DAILY · EVERYTHING ELSE SHIPPED AND RUNNING</text>
    <text x="832" y="${H - 12}" text-anchor="end">PRAISETECH.TECH</text>
  </g>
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
