#!/usr/bin/env node
/**
 * Generates the static, brand-owned artwork used by the profile README:
 *
 *   assets/hero-light.svg    assets/hero-dark.svg
 *   assets/stack-light.svg   assets/stack-dark.svg
 *
 * Everything is drawn here so the banner and the stack plate match the rest of
 * the brand (navy #062b8a on sand #e6dbc7), load from the repository itself,
 * and never depend on a third-party card service.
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
  .spin-a, .spin-b, .spin-c, .orbit { transform-box: view-box; transform-origin: 724px 128px; }
  .pulse { animation: pulse 2.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
  .rule { animation: rule .9s cubic-bezier(.2,.7,.2,1) .18s both; transform-box: fill-box; transform-origin: left center; }
  .row-a { animation: slide 58s linear infinite; }
  .row-b { animation: slide 74s linear infinite reverse; }
  @keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes rule { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes pulse { 0%, 100% { opacity: .25; transform: scale(1); } 50% { opacity: .7; transform: scale(2.1); } }
  @keyframes slide { from { transform: translateX(0); } to { transform: translateX(var(--shift)); } }
  @media (prefers-reduced-motion: reduce) {
    .rise, .spin-a, .spin-b, .spin-c, .orbit, .pulse, .rule, .row-a, .row-b { animation: none !important; }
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
    <clipPath id="heroClip"><rect width="880" height="280"/></clipPath>
  </defs>

  <rect width="880" height="280" fill="${t.bg}"/>
  <g clip-path="url(#heroClip)">
    <ellipse cx="724" cy="128" rx="230" ry="190" fill="url(#glow)"/>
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
  <rect class="rule" x="48" y="150" width="104" height="3" fill="${t.ink}"/>

  <text class="rise d2" x="48" y="182" font-family="${SANS}" font-size="16" fill="${t.soft}">I build the registers, ledgers and helpdesks that institutions run on.</text>

  <g class="rise d3">
    <rect x="48" y="202" width="198" height="32" rx="16" fill="${t.card}" stroke="${t.line}"/>
    <circle class="pulse" cx="67" cy="218" r="4" fill="#c9a227"/>
    <circle cx="67" cy="218" r="3.2" fill="#c9a227"/>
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
    <g class="orbit"><circle cx="724" cy="38" r="4.5" fill="#c9a227"/></g>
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

/** Rough advance width for 13px system sans; chips are drawn, not laid out by a browser. */
function textWidth(s) {
  return s.length * 7.05;
}

function chip(id, t) {
  const label = LABEL[id] || id;
  const color = id === "nextdotjs" ? (t.darkChip ? t.ink : BRAND[id]) : BRAND[id];
  const w = Math.round(14 + 18 + 8 + textWidth(label) + 16);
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

mkdirSync(join(root, "assets"), { recursive: true });
for (const theme of ["light", "dark"]) {
  writeFileSync(join(root, "assets", `hero-${theme}.svg`), hero(theme));
  writeFileSync(join(root, "assets", `stack-${theme}.svg`), stack(theme));
  console.log(`wrote assets/hero-${theme}.svg and assets/stack-${theme}.svg`);
}
