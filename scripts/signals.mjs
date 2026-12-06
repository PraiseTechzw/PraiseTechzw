#!/usr/bin/env node
/**
 * Generates assets/signals-light.svg and assets/signals-dark.svg from live
 * GitHub data.
 *
 * Why this exists: the usual profile stats cards are third-party services that
 * rate-limit and render as broken images. These are committed files, so they
 * always load, cost one request, and match the rest of the brand.
 *
 * Usage:  GITHUB_TOKEN=... node scripts/signals.mjs
 * Without a token it still works, minus the contribution count.
 */

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const USER = "PraiseTechzw";

/** Repos the README features; their stars are cached for the artwork. */
const FEATURED = [
  "autopilot-cli",
  "recipe",
  "itrack-zimbabwe",
  "borewatch",
  "cut-smartfix",
  "CUT-ICT-HELPDESK",
  "teachfolio",
  "mama-mobile",
  "Paynow-NodeJS-SDK",
  "mamas-shop",
  "Lunavo",
];

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "PraiseTechzw-signals",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function rest(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`${path} -> ${res.status}`);
  return res.json();
}

async function graphql(query) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.data ?? null;
}

const nf = new Intl.NumberFormat("en-US");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Editorial plate: four figures, a year of weeks, one accent block, nothing else. */
function plate(theme, stats, weeks) {
  const t =
    theme === "dark"
      ? { bg: "#0d1117", ink: "#e9dfcc", soft: "#8d94a3", line: "rgba(233, 223, 204, 0.18)" }
      : { bg: "#e6dbc7", ink: "#062b8a", soft: "#455d9a", line: "rgba(6, 43, 138, 0.16)" };

  const W = 880;
  const H = 180;
  const cols = [40, 250, 460, 670];
  const cells = stats.slice(0, 4);
  const bandTop = 148;
  const bandH = 22;

  const numbers = cells
    .map((c, i) => `  <g class="stat" style="animation-delay:${80 + i * 70}ms"><text x="${cols[i]}" y="70" font-family="Georgia, 'Times New Roman', serif" font-size="58" fill="${t.ink}" letter-spacing="-1.5">${esc(c.value)}</text></g>`)
    .join("\n");

  const labels = cells
    .map((c, i) => {
      const lines = c.label.split("\n");
      const y0 = 98;
      return lines
        .map((line, j) => `  <text x="${cols[i]}" y="${y0 + j * 18}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="13.5" fill="${t.soft}">${esc(line)}</text>`)
        .join("\n");
    })
    .join("\n");

  const langs = esc(stats.map((s) => s.stack).filter(Boolean)[0] || "");
  const max = Math.max(1, ...weeks);
  const barW = 6;
  const gap = 3;
  const bars = weeks.length
    ? weeks
        .map((v, i) => {
          const h = Math.max(2, Math.round((v / max) * bandH));
          const x = 40 + i * (barW + gap);
          const last = i === weeks.length - 1;
          return `  <rect class="bar" style="animation-delay:${i * 11}ms" x="${x}" y="${bandTop + bandH - h}" width="${barW}" height="${h}" rx="1" fill="${last ? "#c9a227" : t.ink}" ${last ? "" : `fill-opacity="${(0.28 + 0.62 * (v / max)).toFixed(2)}"`}/>`;
        })
        .join("\n")
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="GitHub signals for ${esc(USER)}: ${esc(cells.map((c) => `${c.value} ${c.label.replace(/\n/g, " ")}`).join(", "))}">
  <style>
    .stat { animation: rise .7s cubic-bezier(.2,.7,.2,1) both; }
    .bar { animation: grow .6s cubic-bezier(.2,.7,.2,1) both; transform-box: fill-box; transform-origin: center bottom; }
    .pulse { animation: pulse 2.6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
    @keyframes grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
    @keyframes pulse { 0%, 100% { opacity: .2; transform: scale(1); } 50% { opacity: .65; transform: scale(2); } }
    @media (prefers-reduced-motion: reduce) { .stat, .bar, .pulse { animation: none !important; } }
  </style>
  <rect width="${W}" height="${H}" fill="${t.bg}"/>
${numbers}
${labels}
  <line x1="40" y1="134" x2="840" y2="134" stroke="${t.line}" stroke-width="1"/>
${bars}
  <g font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif">
    <text x="840" y="156" text-anchor="end" font-size="13.5" fill="${t.soft}">${langs}</text>
    <circle class="pulse" cx="640" cy="168" r="3.4" fill="#c9a227"/>
    <circle cx="640" cy="168" r="2.6" fill="#c9a227"/>
    <text x="840" y="172" text-anchor="end" font-size="9.5" letter-spacing="1.6" fill="${t.soft}">UPDATED DAILY · 52 WEEKS</text>
  </g>
</svg>
`;
}

async function main() {
  const repos = [];
  for (let page = 1; page <= 3; page++) {
    const batch = await rest(`/users/${USER}/repos?per_page=100&page=${page}&sort=pushed`);
    repos.push(...batch);
    if (batch.length < 100) break;
  }

  const own = repos.filter((r) => !r.fork);
  const stars = own.reduce((n, r) => n + r.stargazers_count, 0);

  const langs = new Map();
  for (const r of own) if (r.language) langs.set(r.language, (langs.get(r.language) || 0) + 1);
  const stack = [...langs.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name]) => name)
    .join(" · ");

  let contributions = null;
  let weeks = [];
  const gql = await graphql(
    `query { user(login: "${USER}") { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { contributionCount } } } totalPullRequestContributions } } }`,
  ).catch(() => null);
  if (gql?.user) {
    contributions = gql.user.contributionsCollection.contributionCalendar.totalContributions;
    weeks = (gql.user.contributionsCollection.contributionCalendar.weeks || [])
      .map((w) => w.contributionDays.reduce((n, d) => n + d.contributionCount, 0))
      .slice(-52);
  }
  const prs = gql?.user?.contributionsCollection?.totalPullRequestContributions ?? null;

  const stats = [
    {
      value: contributions === null ? nf.format(own.length) : nf.format(contributions),
      label: contributions === null ? "public\nrepositories" : "contributions\nin the last year",
    },
    { value: nf.format(own.length), label: "public\nrepositories" },
    { value: nf.format(stars), label: "stars\nearned" },
    { value: prs === null ? String(new Date().getFullYear()) : nf.format(prs), label: prs === null ? "building\nin public" : "pull\nrequests" },
  ].map((s, i) => ({ ...s, stack: i === 0 ? stack : undefined }));

  mkdirSync(join(root, "assets"), { recursive: true });
  for (const theme of ["light", "dark"]) {
    const out = join(root, "assets", `signals-${theme}.svg`);
    writeFileSync(out, plate(theme, stats, weeks));
    console.log(`wrote assets/signals-${theme}.svg`);
  }

  // The showcase reads the same figures, so the README and the site cannot drift.
  const summary = {
    contributions,
    repositories: own.length,
    stars,
    pullRequests: prs,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  mkdirSync(join(root, "site"), { recursive: true });
  writeFileSync(join(root, "site", "signals.json"), `${JSON.stringify(summary, null, 2)}\n`);
  console.log("wrote site/signals.json");

  // Star counts for the selected-work board, so the artwork stays current.
  const projects = Object.fromEntries(
    own
      .filter((r) => FEATURED.includes(r.name))
      .map((r) => [
        r.name,
        {
          stars: r.stargazers_count,
          forks: r.forks_count,
          language: r.language,
          pushedAt: (r.pushed_at || "").slice(0, 10),
        },
      ]),
  );
  writeFileSync(join(root, "site", "projects.json"), `${JSON.stringify(projects, null, 2)}\n`);
  console.log(`wrote site/projects.json (${Object.keys(projects).length} featured repos)`);

  console.log(stats.map((s) => `${s.value} ${s.label.replace(/\n/g, " ")}`).join(" | "));
}

main().catch((err) => {
  console.error(`signals: ${err.message}`);
  process.exit(1);
});
