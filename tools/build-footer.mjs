/**
 * Generates assets/footer.svg: the motto as a large outlined marquee, with a
 * row of tools drifting the other way beneath it, both faded out at the edges.
 *
 * A seamless loop needs each copy to be an exact, known width, and font
 * metrics differ per platform, so every copy is pinned with textLength.
 *
 *   node tools/build-footer.mjs
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, SANS, W, svg } from './lib/theme.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets', 'footer.svg');

const H = 150;
const MOTTO = 'build · break · rebuild ·';
const TOOLS = 'Kotlin · Jetpack Compose · React · TypeScript · Python · FastAPI · Flask · Firebase · Three.js · Groq ·';

const BIG = { size: 76, y: 82, len: 980, gap: 24, dur: 26 };
const SMALL = { size: 15, y: 128, len: 900, gap: 6, dur: 34 };

function row(text, o, attrs) {
  const unit = o.len + o.gap;
  return [0, 1]
    .map((k) => `      <text x="${k * unit}" y="${o.y}" font-family="${SANS}" font-size="${o.size}" textLength="${o.len}" lengthAdjust="spacingAndGlyphs" ${attrs}>${text}</text>`)
    .join('\n');
}

const css = `
    @keyframes left { to { transform: translateX(-${BIG.len + BIG.gap}px); } }
    @keyframes right { from { transform: translateX(-${SMALL.len + SMALL.gap}px); } to { transform: translateX(0); } }
    @keyframes fade { from { opacity: 0; } }
    .big { animation: left ${BIG.dur}s linear infinite; }
    .small { animation: right ${SMALL.dur}s linear infinite; }
    .all { animation: fade 1s ease-out both; }`;

const defs = `    <linearGradient id="ft-ink" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">
      <stop offset="0" stop-color="${C.violet}"/>
      <stop offset="0.5" stop-color="${C.blue}"/>
      <stop offset="1" stop-color="${C.cyan}"/>
    </linearGradient>
    <linearGradient id="ft-edge" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000000"/>
      <stop offset="0.12" stop-color="#ffffff"/>
      <stop offset="0.88" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#000000"/>
    </linearGradient>
    <mask id="ft-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <rect width="${W}" height="${H}" fill="url(#ft-edge)"/>
    </mask>`;

const body = `  <g class="all" mask="url(#ft-mask)">
    <g class="big">
${row(MOTTO, BIG, `font-weight="800" fill="none" stroke="url(#ft-ink)" stroke-width="1.4"`)}
    </g>
    <g class="small">
${row(TOOLS, SMALL, `fill="${C.lo}"`)}
    </g>
  </g>`;

writeFileSync(OUT, svg({ h: H, label: 'Build, break, rebuild.', css, defs, body }), 'utf8');
console.log('  footer.svg written');
