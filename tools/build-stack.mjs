/**
 * Generates assets/tech_stack.svg: one row per category, label on the left,
 * the tools as outlined chips on the right, wrapping when a row runs long.
 *
 *   node tools/build-stack.mjs
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, SANS, W, EASE_OUT, esc, svg } from './lib/theme.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets', 'tech_stack.svg');

const STACK = [
  ['Languages', ['Python', 'JavaScript', 'TypeScript', 'C', 'Kotlin', 'SQL', 'HTML5', 'CSS3']],
  ['Frontend & mobile', ['React', 'Jetpack Compose', 'React Native', 'Expo', 'Vite', 'Tailwind CSS', 'Three.js']],
  ['Backend & data', ['FastAPI', 'Flask', 'Node.js', 'Express.js', 'Firebase', 'PostgreSQL', 'MySQL', 'REST APIs']],
  ['AI / ML', ['Groq', 'Hugging Face', 'pdfplumber']],
  ['Security & PQC', ['Post-quantum crypto', 'Utimaco HSM', 'PKCS#11', 'AES-256-GCM', 'X25519', 'Ed25519', 'SSL pinning', 'Play Integrity', 'App Attest']],
  ['Tools & deploy', ['Git', 'GitHub', 'Postman', 'Render', 'Netlify']],
];

const LABEL_X = 2;
const CHIP_X = 200;
const RIGHT = W - 2;
const CHIP_H = 28;
const GAP = 8;
const LINE = CHIP_H + GAP;
const PAD_Y = 14;
const WAVE = [C.violet, C.blue, C.cyan];
const WAVE_T = 5.5; // one highlight wave sweeps the grid per cycle

function build() {
  let y = 0;
  const rows = [];

  STACK.forEach(([label, items], r) => {
    const chips = [];
    let x = CHIP_X;
    let line = 0;
    for (const item of items) {
      const w = Math.round(item.length * 13 * 0.5 + 24);
      if (x + w > RIGHT) {
        x = CHIP_X;
        line++;
      }
      const cy = y + PAD_Y + line * LINE;
      chips.push(
        `    <rect x="${x + 0.5}" y="${cy + 0.5}" width="${w - 1}" height="${CHIP_H - 1}" rx="7" fill="${C.elev}" stroke="${C.border}"/>
    <rect class="w" style="animation-delay: ${(((x - CHIP_X) / (RIGHT - CHIP_X)) * 1.4 + (y + line * LINE) / 260).toFixed(2)}s" x="${x + 0.5}" y="${cy + 0.5}" width="${w - 1}" height="${CHIP_H - 1}" rx="7" fill="${WAVE[r % WAVE.length]}" fill-opacity="0.14" stroke="${WAVE[r % WAVE.length]}"/>
    <text x="${x + w / 2}" y="${cy + 18.5}" text-anchor="middle" font-family="${SANS}" font-size="13" fill="${C.mid}">${esc(item)}</text>`
      );
      x += w + GAP;
    }
    const rowH = PAD_Y * 2 + (line + 1) * LINE - GAP;
    rows.push(`  <g class="r" style="animation-delay: ${(r * 0.06).toFixed(2)}s">
    ${r ? `<rect x="0" y="${y}" width="${W}" height="1" fill="${C.border}"/>` : ''}
    <text x="${LABEL_X}" y="${y + PAD_Y + 18.5}" font-family="${SANS}" font-size="14" font-weight="600" fill="${C.hi}">${esc(label)}</text>
${chips.join('\n')}
  </g>`);
    y += rowH;
  });

  const css = `
    @keyframes rise { from { opacity: 0; transform: translateY(6px); } }
    @keyframes wave { 0% { opacity: 0; } 6% { opacity: 1; } 22%, 100% { opacity: 0; } }
    .r { animation: rise 0.6s ${EASE_OUT} both; }
    .w { opacity: 0; animation: wave ${WAVE_T}s linear infinite; }`;

  return svg({
    h: y,
    label: 'Technical stack. ' + STACK.map(([l, items]) => `${l}: ${items.join(', ')}.`).join(' '),
    css,
    body: rows.join('\n'),
  });
}

writeFileSync(OUT, build(), 'utf8');
console.log('  tech_stack.svg written');
