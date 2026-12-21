/**
 * Generates assets/activity.svg — the 31-day contribution graph.
 *
 * This replaces github-readme-activity-graph.vercel.app, whose public
 * deployment went down (HTTP 402 DEPLOYMENT_DISABLED) and left a broken
 * image in the README. Rendering it here and committing the result means
 * the README only ever points at files in this repo; if the fetch fails,
 * the script exits without writing and the last good graph stays up.
 *
 * Needs a token with public read access (the Action passes GITHUB_TOKEN):
 *
 *   GITHUB_TOKEN=$(gh auth token) node tools/build-activity.mjs
 *   node tools/build-light.mjs     # derives activity-light.svg
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, SANS, W, EASE_OUT, svg } from './lib/theme.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets', 'activity.svg');

const LOGIN = 'JyotirmoyLaha';
const DAYS = 31;

const H = 250;
const PLOT = { l: 34, r: 846, t: 62, b: 212 };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDay = (iso) => {
  const [, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}`;
};

async function fetchDays() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not set');

  const to = new Date();
  const from = new Date(Date.UTC(to.getUTCFullYear(), to.getUTCMonth(), to.getUTCDate() - (DAYS - 1)));

  const query = `query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar { weeks { contributionDays { date contributionCount } } }
      }
    }
  }`;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: LOGIN, from: from.toISOString(), to: to.toISOString() } }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));

  const days = json.data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount }));
  // The calendar pads to whole weeks; keep exactly the requested window.
  return days.slice(-DAYS);
}

/** Round the axis top up to 1/2/2.5/5 x 10^n, split into 4 bands. */
function niceMax(max) {
  if (max <= 4) return 4;
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => s >= raw);
  return step * 4;
}

function render(days) {
  const total = days.reduce((s, d) => s + d.count, 0);
  const max = Math.max(...days.map((d) => d.count));
  const top = niceMax(max);

  const x = (i) => PLOT.l + (i * (PLOT.r - PLOT.l)) / (days.length - 1);
  const y = (v) => PLOT.b - (v / top) * (PLOT.b - PLOT.t);
  const pts = days.map((d, i) => [x(i), y(d.count)]);
  const f = (n) => n.toFixed(1);

  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${f(px)} ${f(py)}`).join(' ');
  const area = `${line} L${f(PLOT.r)} ${PLOT.b} L${PLOT.l} ${PLOT.b} Z`;

  const grid = [0, 2, 4]
    .map((k) => {
      const v = (top / 4) * k;
      const gy = f(y(v));
      return `  <line x1="${PLOT.l}" y1="${gy}" x2="${PLOT.r}" y2="${gy}" stroke="${C.border}" stroke-width="1"${k ? ' stroke-dasharray="2 4"' : ''}/>
  <text x="${PLOT.l - 10}" y="${gy}" dy="4" text-anchor="end" font-family="${SANS}" font-size="11" fill="${C.lo}">${v}</text>`;
    })
    .join('\n');

  // Label every 5th day from the right edge, so "today" is always labelled.
  const ticks = days
    .map((d, i) => ({ d, i }))
    .filter(({ i }) => (days.length - 1 - i) % 5 === 0)
    .map(({ d, i }) => {
      const anchor = i === days.length - 1 ? 'end' : 'middle';
      return `  <text x="${f(x(i))}" y="${PLOT.b + 24}" text-anchor="${anchor}" font-family="${SANS}" font-size="11" fill="${C.lo}">${fmtDay(d.date)}</text>`;
    })
    .join('\n');

  // Annotate the latest peak day, nudged inward at the plot edges.
  const pi = days.map((d) => d.count).lastIndexOf(max);
  const [px, py] = pts[pi];
  const anchor = pi < 3 ? 'start' : pi > days.length - 4 ? 'end' : 'middle';
  const peak = max > 0
    ? `  <g class="pk">
    <circle class="pg" cx="${f(px)}" cy="${f(py)}" r="4" fill="none" stroke="${C.cyan}" stroke-width="1.5"/>
    <circle cx="${f(px)}" cy="${f(py)}" r="4" fill="${C.cyan}" stroke="${C.bg}" stroke-width="2"/>
    <text x="${f(px)}" y="${f(py - 13)}" text-anchor="${anchor}" font-family="${SANS}" font-size="12" font-weight="600" fill="${C.hi}">${max} on ${fmtDay(days[pi].date)}</text>
  </g>`
    : '';

  const updated = fmtDay(new Date().toISOString().slice(0, 10));

  const css = `
    @keyframes draw { from { stroke-dashoffset: 1; } }
    @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
    .ln { animation: draw 1.6s ${EASE_OUT} 0.15s both; }
    .ar { animation: fade 1.2s ${EASE_OUT} 0.5s both; }
    .pk { animation: fade 0.5s ${EASE_OUT} 1.2s both; }
    @keyframes ride { from { offset-distance: 0%; } to { offset-distance: 100%; } }
    @keyframes ping { 0% { opacity: 0.6; transform: scale(1); } 100% { opacity: 0; transform: scale(3.2); } }
    .cm { offset-path: path('${line}'); offset-rotate: 0deg; opacity: 0; animation: fade 0.4s linear 1.7s forwards, ride 7s linear 1.7s infinite; }
    .pg { transform-box: fill-box; transform-origin: center; animation: ping 2s ${EASE_OUT} 1.6s infinite; }`;

  const defs = `    <linearGradient id="ac-area" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${C.violet}" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="${C.violet}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="ac-line" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${C.violet}"/>
      <stop offset="100%" stop-color="${C.cyan}"/>
    </linearGradient>`;

  return svg({
    h: H,
    label: `${total} contributions by ${LOGIN} in the last ${DAYS} days, peaking at ${max} on ${fmtDay(days[pi].date)}`,
    css,
    defs,
    body: `  <text x="2" y="24" font-family="${SANS}" font-size="15" fill="${C.lo}"><tspan font-weight="600" fill="${C.hi}">${total} contributions</tspan> in the last ${DAYS} days</text>
  <text x="${W - 2}" y="24" text-anchor="end" font-family="${SANS}" font-size="12" fill="${C.lo}">Updated ${updated}</text>

${grid}
${ticks}

  <path class="ar" d="${area}" fill="url(#ac-area)"/>
  <path class="ln" d="${line}" fill="none" stroke="url(#ac-line)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/>
${peak}
  <g class="cm">
    <circle r="9" fill="${C.cyan}" fill-opacity="0.18"/>
    <circle r="3.5" fill="${C.cyan}"/>
  </g>`,
  });
}

const days = await fetchDays();
if (days.length < 2) throw new Error(`expected ${DAYS} days, got ${days.length}`);
writeFileSync(OUT, render(days), 'utf8');
console.log(`  wrote assets/activity.svg  (${days[0].date} .. ${days.at(-1).date})`);
