/**
 * Generates assets/hero.svg: name, role, a two-line statement and a short
 * facts row on the left; an isometric three-layer stack on the right.
 *
 * The stack is the one authored motion on the page and it acts out the
 * motto (build, break, rebuild): the layers settle into place once on load,
 * then every few seconds the middle layer slides out of the stack, leaving
 * a dashed gap, and docks back in with a brief cyan edge. All of it is
 * transform and opacity on a few dozen nodes.
 *
 *   node tools/build-hero.mjs
 *   node tools/build-light.mjs
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, SANS, W, EASE_OUT, EASE_LOOP, RISE, esc, r1, svg, textWidth } from './lib/theme.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const A = join(ROOT, 'assets');

const H = 280;

/* ─────────────── copy ─────────────── */

const NAME = 'Jyotirmoy Laha';
const ROLE_PREFIX = 'I build';
const ROLES = ['web apps.', 'Android apps.', 'AI-powered tools.', 'full-stack products.'];
const STATEMENT = [
  'Real-world projects, not tutorials. I learn by building,',
  'breaking and rebuilding them better.',
];
const FACTS = [
  ['Studying', 'BCA, year 3'],
  ['Focus', 'AI/ML and web'],
  ['Pronouns', 'he/him'],
];

/* ─────────────── isometric slab geometry ─────────────── */

const CX = 712;        // stack centre
const A_ = 92;         // half-width of a top face
const B_ = 46;         // half-height (2:1 isometric)
const T_ = 12;         // slab thickness
const CYS = [188, 142, 96]; // bottom, middle, top
const BREAK = [-48, 24];     // middle layer slides out along the left axis

const pts = (arr) => arr.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ');

function faces(cy) {
  const top = [[CX, cy - B_], [CX + A_, cy], [CX, cy + B_], [CX - A_, cy]];
  const left = [[CX - A_, cy], [CX, cy + B_], [CX, cy + B_ + T_], [CX - A_, cy + T_]];
  const right = [[CX, cy + B_], [CX + A_, cy], [CX + A_, cy + T_], [CX, cy + B_ + T_]];
  return { top, left, right };
}

/** Inset rhombus on a top face, scaled about its centre. */
function inset(cy, k) {
  return [[CX, cy - B_ * k], [CX + A_ * k, cy], [CX, cy + B_ * k], [CX - A_ * k, cy]];
}

function slab(cy, { topFill, edge, detail }) {
  const f = faces(cy);
  return `      <polygon points="${pts(f.left)}" fill="${C.bg}" stroke="${C.border}" stroke-width="1" stroke-linejoin="round"/>
      <polygon points="${pts(f.right)}" fill="${C.elev}" stroke="${C.border}" stroke-width="1" stroke-linejoin="round"/>
      <polygon points="${pts(f.top)}" fill="${topFill}" stroke="${edge}" stroke-width="1.2" stroke-linejoin="round"/>
${detail ?? ''}`;
}

function hero() {
  const [bottomCy, midCy, topCy] = CYS;

  // Top layer: a small 3×3 module grid, the "interface".
  const grid = [];
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const ox = (i - j) * 22;
      const oy = (i + j) * 11;
      const k = 0.16;
      grid.push(
        `      <polygon points="${pts([
          [CX + ox, topCy + oy - B_ * k],
          [CX + ox + A_ * k, topCy + oy],
          [CX + ox, topCy + oy + B_ * k],
          [CX + ox - A_ * k, topCy + oy],
        ])}" fill="${i === 0 && j === 0 ? C.violetSoft : C.border}"/>`
      );
    }
  }

  const bottom = slab(bottomCy, {
    topFill: C.elev,
    edge: C.border,
    detail: `      <polygon points="${pts(inset(bottomCy, 0.55))}" fill="none" stroke="${C.border}" stroke-width="1" stroke-dasharray="3 4"/>`,
  });

  const middle = slab(midCy, {
    topFill: C.violet,
    edge: C.violetSoft,
    detail: `      <polygon points="${pts(inset(midCy, 0.55))}" fill="none" stroke="${C.violetPale}" stroke-opacity="0.55" stroke-width="1"/>`,
  });

  const top = slab(topCy, {
    topFill: C.elev,
    edge: C.border,
    detail: grid.join('\n'),
  });

  const ghost = `    <polygon class="ghost" points="${pts(faces(midCy).top)}" fill="none" stroke="${C.lo}" stroke-width="1.2" stroke-dasharray="4 4" stroke-linejoin="round"/>`;
  const flash = `      <polygon class="flash" points="${pts(faces(midCy).top)}" fill="none" stroke="${C.cyan}" stroke-width="2" stroke-linejoin="round"/>`;

  /* ── text ── */
  const X = 2;
  const nameW = textWidth(NAME, 58, 700);
  if (nameW > 560) console.warn(`  ! name may crowd the stack (${Math.round(nameW)}px)`);

  const facts = FACTS.map(
    ([k, v], i) => `    <g transform="translate(${X + i * 168}, 0)">
      <text y="234" font-family="${SANS}" font-size="12.5" fill="${C.lo}">${esc(k)}</text>
      <text y="256" font-family="${SANS}" font-size="15" font-weight="600" fill="${C.hi}">${esc(v)}</text>
    </g>`
  ).join('\n');

  /* ── role rotator: one clipped column of lines that steps upward ── */
  const RY = 124;          // baseline of the visible line
  const STEP = 34;         // distance between lines
  const WORD_X = X + 76;   // prefix is pinned to a fixed width with textLength
  const HOLD = 2.3, MOVE = 0.55;
  const ROT = (HOLD + MOVE) * ROLES.length;
  const seg = 100 / ROLES.length;
  const holdPct = (HOLD / (HOLD + MOVE)) * seg;
  const rotKeys = ROLES.map((_, i) =>
    `${(i * seg).toFixed(2)}%, ${(i * seg + holdPct).toFixed(2)}% { transform: translateY(${-i * STEP}px); }`
  ).join(' ') + ` 100% { transform: translateY(${-ROLES.length * STEP}px); }`;
  const roleLines = [...ROLES, ROLES[0]]
    .map((r, i) => `      <text x="${WORD_X}" y="${RY + i * STEP}" font-family="${SANS}" font-size="22" font-weight="600" fill="${C.violetSoft}">${esc(r)}</text>`)
    .join('\n');

  /* ── orbit around the stack ── */
  const OCX = CX, OCY = midCy + 8, ORX = 128, ORY = 50;
  const orbitD = `M ${OCX - ORX} ${OCY} a ${ORX} ${ORY} 0 1 0 ${2 * ORX} 0 a ${ORX} ${ORY} 0 1 0 ${-2 * ORX} 0`;

  const LOOP = 8; // seconds
  const START = 1.4;

  const css = `
    ${RISE}
    @keyframes drop { from { opacity: 0; transform: translateY(-22px); } }
    @keyframes out {
      0%, 28% { transform: translate(0, 0); }
      42%, 62% { transform: translate(${BREAK[0]}px, ${BREAK[1]}px); }
      76%, 100% { transform: translate(0, 0); }
    }
    @keyframes gap { 0%, 30% { opacity: 0; } 40%, 66% { opacity: 1; } 74%, 100% { opacity: 0; } }
    @keyframes dock { 0%, 72% { opacity: 0; } 78% { opacity: 1; } 96%, 100% { opacity: 0; } }
    @keyframes bob { 50% { transform: translateY(-5px); } }
    @keyframes emit { 0% { opacity: 0; transform: translateY(0); } 20% { opacity: 1; } 100% { opacity: 0; transform: translateY(-64px); } }
    @keyframes orbit { to { offset-distance: 100%; } }
    @keyframes spin { to { stroke-dashoffset: -60; } }
    @keyframes roll { ${rotKeys} }
    @keyframes sweep { 0% { transform: translateX(0); } 22%, 100% { transform: translateX(760px); } }
    @keyframes driftA { to { transform: translate(-30px, 8px); } }
    @keyframes driftB { to { transform: translate(60px, -12px); } }
    @keyframes driftC { to { transform: translate(-30px, 6px); } }
    @keyframes run { from { transform: translateX(0); } to { transform: translateX(380px); } }
    .t { animation: rise 0.7s ${EASE_OUT} both; }
    .t2 { animation-delay: 0.08s; }
    .t3 { animation-delay: 0.16s; }
    .t4 { animation-delay: 0.24s; }
    .s { animation: drop 0.8s ${EASE_OUT} both; }
    .s1 { animation-delay: 0.25s; }
    .s2 { animation-delay: 0.4s; }
    .s3 { animation-delay: 0.55s; }
    .brk { animation: out ${LOOP}s ${EASE_LOOP} ${START}s infinite; }
    .ghost { opacity: 0; animation: gap ${LOOP}s linear ${START}s infinite; }
    .flash { opacity: 0; animation: dock ${LOOP}s linear ${START}s infinite; }
    .bob { animation: bob 5s ${EASE_LOOP} infinite; }
    .px { opacity: 0; animation: emit 2.7s ${EASE_OUT} infinite; }
    .px2 { animation-delay: 0.9s; }
    .px3 { animation-delay: 1.8s; }
    .ring { animation: spin 6s linear infinite; }
    .sat { offset-path: path('${orbitD}'); offset-rotate: 0deg; animation: orbit 9s linear infinite; }
    .sat2 { animation-delay: -4.5s; }
    .roll { animation: roll ${ROT.toFixed(2)}s ${EASE_LOOP} 1s infinite; }
    .sw { animation: sweep 7s ${EASE_LOOP} 0.9s infinite; }
    .ba { animation: driftA 13s ${EASE_LOOP} infinite alternate; }
    .bb { animation: driftB 17s ${EASE_LOOP} infinite alternate; }
    .bc { animation: driftC 15s ${EASE_LOOP} infinite alternate; }
    .run { animation: run 3.2s ${EASE_LOOP} 1.2s infinite; }`;

  const blob = (id, color, o) => `    <radialGradient id="${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${color}" stop-opacity="${o}"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>`;

  const defs = `${blob('hr-a', C.violet, 0.24)}
${blob('hr-b', C.cyan, 0.13)}
${blob('hr-c', C.blue, 0.14)}
    <linearGradient id="hr-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000000"/>
      <stop offset="0.5" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#000000"/>
    </linearGradient>
    <mask id="hr-sheen-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <g class="sw"><rect x="-190" y="20" width="150" height="80" transform="skewX(-18)" fill="url(#hr-sheen)"/></g>
    </mask>
    <clipPath id="hr-roll"><rect x="${WORD_X - 4}" y="${RY - 26}" width="420" height="${STEP - 2}"/></clipPath>
    <linearGradient id="hr-run" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.violet}" stop-opacity="0"/>
      <stop offset="1" stop-color="${C.cyan}"/>
    </linearGradient>
    <clipPath id="hr-rule"><rect x="${X}" y="204" width="480" height="3"/></clipPath>`;

  const body = `  <!-- ambient glows: drifting radial gradients (no blur filter) -->
  <ellipse class="ba" cx="${CX - 20}" cy="${H / 2}" rx="150" ry="118" fill="url(#hr-a)"/>
  <ellipse class="bb" cx="300" cy="118" rx="210" ry="100" fill="url(#hr-b)"/>
  <ellipse class="bc" cx="200" cy="196" rx="170" ry="72" fill="url(#hr-c)"/>

  <!-- text column -->
  <g class="t">
    <text x="${X}" y="80" font-family="${SANS}" font-size="58" font-weight="700" letter-spacing="-1.7" fill="${C.hi}">${esc(NAME)}</text>
    <text x="${X}" y="80" font-family="${SANS}" font-size="58" font-weight="700" letter-spacing="-1.7" fill="${C.violetPale}" mask="url(#hr-sheen-m)">${esc(NAME)}</text>
  </g>
  <g class="t t2">
    <text x="${X}" y="${RY}" font-family="${SANS}" font-size="22" fill="${C.mid}" textLength="68" lengthAdjust="spacing">${esc(ROLE_PREFIX)}</text>
    <g clip-path="url(#hr-roll)">
      <g class="roll">
${roleLines}
      </g>
    </g>
  </g>
  <g class="t t3">
    <text x="${X}" y="162" font-family="${SANS}" font-size="15" fill="${C.lo}">${esc(STATEMENT[0])}</text>
    <text x="${X}" y="184" font-family="${SANS}" font-size="15" fill="${C.lo}">${esc(STATEMENT[1])}</text>
  </g>
  <g class="t t4">
    <rect x="${X}" y="205" width="480" height="1" fill="${C.border}"/>
    <g clip-path="url(#hr-rule)">
      <rect class="run" x="${X - 100}" y="204.5" width="100" height="2" fill="url(#hr-run)"/>
    </g>
${facts}
  </g>

  <!-- stack: build, break, rebuild -->
  <path class="ring" d="${orbitD}" fill="none" stroke="${C.violetSoft}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="2 8"/>
  <g class="s s1">
${bottom}
  </g>
${ghost}
  <g class="s s2">
    <g class="brk">
${middle}
${flash}
    </g>
  </g>
  <g class="s s3">
    <g class="bob">
${top}
      <g fill="${C.cyan}">
        <g class="px"><rect x="${CX - 3}" y="${topCy - 3}" width="6" height="6" transform="rotate(45 ${CX} ${topCy})"/></g>
        <g class="px px2"><rect x="${CX - 2.5}" y="${topCy - 2.5}" width="5" height="5" transform="rotate(45 ${CX} ${topCy})"/></g>
        <g class="px px3"><rect x="${CX - 2}" y="${topCy - 2}" width="4" height="4" transform="rotate(45 ${CX} ${topCy})"/></g>
      </g>
    </g>
  </g>
  <circle class="sat" r="3.5" fill="${C.cyan}"/>
  <circle class="sat sat2" r="2.5" fill="${C.violetPale}"/>`;

  return svg({
    h: H,
    label:
      `${NAME}. ${ROLE_PREFIX} ${ROLES.join(', ').replace(/\./g, '')}. ${STATEMENT.join(' ')} ` +
      FACTS.map(([k, v]) => `${k}: ${v}.`).join(' '),
    css,
    defs,
    body,
  });
}

writeFileSync(join(A, 'hero.svg'), hero(), 'utf8');
console.log('  hero.svg written');
