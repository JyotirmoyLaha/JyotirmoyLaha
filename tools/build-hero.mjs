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
const ROLE = 'Web developer working across AI/ML and the web.';
const STATEMENT = [
  'I ship real-world projects, not tutorials, and learn by',
  'building, breaking and rebuilding them better.',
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
      <text y="230" font-family="${SANS}" font-size="12.5" fill="${C.lo}">${esc(k)}</text>
      <text y="252" font-family="${SANS}" font-size="15" font-weight="600" fill="${C.hi}">${esc(v)}</text>
    </g>`
  ).join('\n');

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
    .flash { opacity: 0; animation: dock ${LOOP}s linear ${START}s infinite; }`;

  const defs = `    <radialGradient id="hr-wash" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${C.violet}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${C.violet}" stop-opacity="0"/>
    </radialGradient>`;

  const body = `  <!-- text column -->
  <g class="t">
    <text x="${X}" y="80" font-family="${SANS}" font-size="58" font-weight="700" letter-spacing="-1.7" fill="${C.hi}">${esc(NAME)}</text>
  </g>
  <g class="t t2">
    <text x="${X}" y="122" font-family="${SANS}" font-size="20" fill="${C.mid}">${esc(ROLE)}</text>
  </g>
  <g class="t t3">
    <text x="${X}" y="158" font-family="${SANS}" font-size="15" fill="${C.lo}">${esc(STATEMENT[0])}</text>
    <text x="${X}" y="180" font-family="${SANS}" font-size="15" fill="${C.lo}">${esc(STATEMENT[1])}</text>
  </g>
  <g class="t t4">
    <rect x="${X}" y="202" width="480" height="1" fill="${C.border}"/>
${facts}
  </g>

  <!-- stack: build, break, rebuild -->
  <ellipse cx="${CX}" cy="${H / 2}" rx="150" ry="120" fill="url(#hr-wash)"/>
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
${top}
  </g>`;

  return svg({
    h: H,
    label:
      `${NAME}. ${ROLE} ${STATEMENT.join(' ')} ` +
      FACTS.map(([k, v]) => `${k}: ${v}.`).join(' '),
    css,
    defs,
    body,
  });
}

writeFileSync(join(A, 'hero.svg'), hero(), 'utf8');
console.log('  hero.svg written');
