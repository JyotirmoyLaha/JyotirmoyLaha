/**
 * Generates assets/project_*.svg from a single template.
 *
 * Why a generator: the cards must use native <text>/<rect> (GitHub's image
 * proxy does not render <foreignObject>), which means every baseline is
 * hand-positioned. Deriving all five from one spec keeps them consistent and
 * makes copy edits a one-line change.
 *
 * Layout: text on the page itself (transparent background, no box), with the
 * artwork in a quiet panel on the right. Each artwork has one slow ambient
 * loop in CSS transform / opacity; see tools/lib/theme.mjs for the rules.
 *
 *   node tools/build-cards.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, SANS, MONO, W, EASE_LOOP, RISE, EASE_OUT, esc, svg, textWidth } from './lib/theme.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets');

const H = 196;
const X = 2;
const COL = 560; // text column right edge
const PANEL = { x: 608, y: 14, w: 240, h: 168 };

function stackLine(items, y) {
  const sep = `<tspan fill="${C.border}">  /  </tspan>`;
  const line = items.map((t) => `<tspan>${esc(t)}</tspan>`).join(sep);
  const w = textWidth(items.join('  /  '), 13.5);
  if (w > COL - X) console.warn(`  ! stack line may overflow (${Math.round(w)}px)`);
  return `  <text x="${X}" y="${y}" font-family="${SANS}" font-size="13.5" fill="${C.mid}" xml:space="preserve">${line}</text>`;
}

function card(p) {
  const uid = p.id;
  for (const l of p.desc) {
    const w = textWidth(l, 15);
    if (w > COL - X + 20) console.warn(`  ! ${p.id} description line may overflow (${Math.round(w)}px)`);
  }
  const css = `
    ${RISE}
    .t { animation: rise 0.7s ${EASE_OUT} both; }
    .t2 { animation-delay: 0.08s; }
    .t3 { animation-delay: 0.16s; }
    .art { animation: fade 0.9s ${EASE_OUT} 0.2s both; }
    @keyframes beam { to { stroke-dashoffset: -100; } }
    @keyframes sheen { 0% { transform: translateX(0); } 30%, 100% { transform: translateX(${COL + 220}px); } }
    .beam { animation: beam 6s linear infinite; }
    .sh { animation: sheen 6s ${EASE_LOOP} 0.6s infinite; }
    ${p.css}`;

  const defs = `    <radialGradient id="${uid}-wash" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}-sg" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000000"/>
      <stop offset="0.5" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#000000"/>
    </linearGradient>
    <mask id="${uid}-sm" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <g class="sh"><rect x="-160" y="20" width="120" height="44" transform="skewX(-18)" fill="url(#${uid}-sg)"/></g>
    </mask>`;

  const body = `  <g class="t">
    <text x="${X}" y="50" font-family="${SANS}" font-size="24" font-weight="700" letter-spacing="-0.4" fill="${C.hi}">${esc(p.name)}</text>
    <text x="${X}" y="50" font-family="${SANS}" font-size="24" font-weight="700" letter-spacing="-0.4" fill="${p.accent}" mask="url(#${uid}-sm)">${esc(p.name)}</text>
    <text x="${COL}" y="49" text-anchor="end" font-family="${SANS}" font-size="13" fill="${C.lo}">${esc(p.kind)}</text>
  </g>
  <g class="t t2">
    <text x="${X}" y="84" font-family="${SANS}" font-size="15" fill="${C.lo}">${esc(p.desc[0])}</text>
    <text x="${X}" y="106" font-family="${SANS}" font-size="15" fill="${C.lo}">${esc(p.desc[1])}</text>
  </g>
  <g class="t t3">
    <rect x="${X}" y="128" width="${COL - X}" height="1" fill="${C.border}"/>
  ${stackLine(p.tech, 156)}
  </g>

  <!-- artwork panel -->
  <g class="art">
    <rect x="${PANEL.x + 0.5}" y="${PANEL.y + 0.5}" width="${PANEL.w - 1}" height="${PANEL.h - 1}" rx="14" fill="${C.elev}" stroke="${C.border}"/>
    <rect class="beam" x="${PANEL.x + 0.5}" y="${PANEL.y + 0.5}" width="${PANEL.w - 1}" height="${PANEL.h - 1}" rx="14" fill="none" stroke="${p.accent}" stroke-opacity="0.25" stroke-width="4" pathLength="100" stroke-dasharray="16 84" stroke-linecap="round"/>
    <rect class="beam" x="${PANEL.x + 0.5}" y="${PANEL.y + 0.5}" width="${PANEL.w - 1}" height="${PANEL.h - 1}" rx="14" fill="none" stroke="${p.accent}" stroke-width="1.5" pathLength="100" stroke-dasharray="16 84" stroke-linecap="round"/>
    <ellipse cx="${PANEL.x + PANEL.w / 2}" cy="${PANEL.y + PANEL.h / 2}" rx="100" ry="76" fill="url(#${uid}-wash)"/>
${p.art}
  </g>`;

  return svg({ h: H, label: `${p.name}: ${p.aria}`, css, defs, body });
}

/* ─────────────── artwork motifs ───────────────
 * Each is drawn in a ~112×120 local box and placed by an outer translate.
 * Animated groups carry a class and never a transform attribute, because a
 * CSS transform replaces the attribute rather than composing with it.
 */

const artStudyverse = {
  css: `
    @keyframes float { 50% { transform: translateY(-6px); } }
    @keyframes twinkle { 50% { opacity: 0.25; } }
    .bk { animation: float 6s ${EASE_LOOP} infinite; }
    .st1 { animation: twinkle 3.2s ${EASE_LOOP} infinite; }
    .st2 { animation: twinkle 3.8s ${EASE_LOOP} -1.4s infinite; }`,
  art: `    <g transform="translate(672, 32)">
      <ellipse cx="56" cy="112" rx="38" ry="5" fill="#000000" opacity="0.28"/>
      <g class="bk">
        <polygon points="56,52 16,30 16,70 56,92" fill="#4c1d95"/>
        <polygon points="56,52 96,30 96,70 56,92" fill="#5b21b6"/>
        <polygon points="53,48 18,28 18,66 53,86" fill="${C.violetSoft}"/>
        <polygon points="59,48 94,28 94,66 59,86" fill="${C.violetPale}"/>
        <line x1="56" y1="48" x2="56" y2="88" stroke="${C.violet}" stroke-width="2"/>
        <g stroke="#6d28d9" stroke-width="1.2" opacity="0.75">
          <line x1="24" y1="40" x2="47" y2="53"/>
          <line x1="24" y1="48" x2="47" y2="61"/>
          <line x1="65" y1="53" x2="88" y2="40"/>
          <line x1="65" y1="61" x2="88" y2="48"/>
        </g>
      </g>
      <path d="M18,14 A11,11 0 0,0 35,27 A12,12 0 0,1 18,14" fill="${C.violetPale}" opacity="0.9"/>
      <polygon class="st1" points="88,6 89.6,10 94,10 90.4,12.8 91.8,17 88,14.4 84.2,17 85.6,12.8 82,10 86.4,10" fill="${C.cyan}"/>
      <polygon class="st2" points="70,20 71.2,23 74.4,23 71.8,25 72.8,28 70,26.2 67.2,28 68.2,25 65.6,23 68.8,23" fill="${C.violetSoft}"/>
    </g>`,
};

const artResume = {
  css: `
    @keyframes scan { 50% { transform: translateY(84px); } }
    @keyframes score { 0% { stroke-dashoffset: 126; } 35%, 85% { stroke-dashoffset: 28; } 100% { stroke-dashoffset: 126; } }
    .beam { animation: scan 5s ${EASE_LOOP} infinite; }
    .ring { animation: score 5s ${EASE_LOOP} infinite; }`,
  art: `    <g transform="translate(674, 30)">
      <rect x="10" y="6" width="86" height="112" rx="8" fill="${C.bg}" stroke="${C.border}" stroke-width="1.2"/>
      <rect x="24" y="22" width="42" height="5" rx="2.5" fill="${C.blue}"/>
      <g fill="${C.border}">
        <rect x="24" y="38" width="58" height="4" rx="2"/>
        <rect x="24" y="50" width="48" height="4" rx="2"/>
        <rect x="24" y="62" width="58" height="4" rx="2"/>
        <rect x="24" y="74" width="38" height="4" rx="2"/>
        <rect x="24" y="86" width="52" height="4" rx="2"/>
        <rect x="24" y="98" width="30" height="4" rx="2"/>
      </g>
      <g class="beam">
        <rect x="12" y="14" width="82" height="14" fill="${C.cyan}" opacity="0.14"/>
        <rect x="12" y="27" width="82" height="1.5" fill="${C.cyan}" opacity="0.9"/>
      </g>
      <g transform="translate(92, 100)">
        <circle r="20" fill="${C.bg}" stroke="${C.border}" stroke-width="3"/>
        <circle class="ring" r="20" fill="none" stroke="#3fb950" stroke-width="3" stroke-linecap="round" stroke-dasharray="126" stroke-dashoffset="28" transform="rotate(-90)"/>
        <text y="4.5" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="700" fill="#3fb950">AI</text>
      </g>
    </g>`,
};

const artMess = {
  css: `
    @keyframes mark { 0%, 40% { opacity: 0; } 50%, 100% { opacity: 1; } }
    .mk { animation: mark 5s ${EASE_LOOP} infinite; }`,
  art: `    <g transform="translate(672, 36)">
      <rect x="8" y="12" width="96" height="86" rx="8" fill="${C.bg}" stroke="${C.border}" stroke-width="1.2"/>
      <path d="M8,20 A8,8 0 0,1 16,12 L96,12 A8,8 0 0,1 104,20 L104,32 L8,32 Z" fill="${C.blue}"/>
      <rect x="26" y="5" width="5" height="13" rx="2.5" fill="${C.lo}"/>
      <rect x="81" y="5" width="5" height="13" rx="2.5" fill="${C.lo}"/>
      <g fill="${C.elev}" stroke="${C.border}" stroke-width="0.9">
${[40, 57, 74]
  .flatMap((y, r) =>
    [17, 34, 51, 68, 85].slice(0, r === 2 ? 3 : 5).map((x) => `        <rect x="${x}" y="${y}" width="13" height="12" rx="2.5"/>`)
  )
  .join('\n')}
      </g>
      <g fill="#3fb950" opacity="0.85">
        <rect x="17" y="40" width="13" height="12" rx="2.5"/>
        <rect x="34" y="40" width="13" height="12" rx="2.5"/>
        <rect x="68" y="40" width="13" height="12" rx="2.5"/>
        <rect x="17" y="57" width="13" height="12" rx="2.5"/>
        <rect x="51" y="57" width="13" height="12" rx="2.5"/>
        <rect x="85" y="57" width="13" height="12" rx="2.5"/>
        <rect class="mk" x="34" y="74" width="13" height="12" rx="2.5"/>
      </g>
      <g transform="translate(98, 92)">
        <circle r="17" fill="${C.bg}" stroke="${C.blue}" stroke-width="1.6"/>
        <text y="4.5" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="700" fill="#38bdf8">₹</text>
      </g>
    </g>`,
};

const artWeather = {
  css: `
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes drift { 50% { transform: translate(5px, -4px); } }
    @keyframes rain { 0% { opacity: 0; transform: translateY(-3px); } 40% { opacity: 0.9; } 100% { opacity: 0; transform: translateY(5px); } }
    .rays { transform-box: fill-box; transform-origin: center; animation: spin 30s linear infinite; }
    .cl { animation: drift 7s ${EASE_LOOP} infinite; }
    .dr { opacity: 0.8; animation: rain 1.6s linear infinite; }
    .d2 { animation-delay: -0.55s; }
    .d3 { animation-delay: -1.1s; }`,
  art: `    <g transform="translate(680, 36)">
      <g transform="translate(30, 26)">
        <circle r="15" fill="#fbbf24"/>
        <g class="rays" stroke="#fbbf24" stroke-width="2.2" stroke-linecap="round" opacity="0.8">
          <line x1="0" y1="-22" x2="0" y2="-27"/>
          <line x1="0" y1="22" x2="0" y2="27"/>
          <line x1="-22" y1="0" x2="-27" y2="0"/>
          <line x1="22" y1="0" x2="27" y2="0"/>
          <line x1="-15.5" y1="-15.5" x2="-19" y2="-19"/>
          <line x1="15.5" y1="15.5" x2="19" y2="19"/>
          <line x1="-15.5" y1="15.5" x2="-19" y2="19"/>
          <line x1="15.5" y1="-15.5" x2="19" y2="-19"/>
        </g>
      </g>
      <g class="cl">
        <path d="M40,74 A17,17 0 0,1 57,57 A21,21 0 0,1 96,52 A16,16 0 0,1 100,74 Z" fill="#38bdf8" fill-opacity="0.28" stroke="#38bdf8" stroke-width="1.6"/>
      </g>
      <g stroke="${C.cyan}" stroke-width="2.2" stroke-linecap="round">
        <line class="dr" x1="54" y1="82" x2="50" y2="94"/>
        <line class="dr d2" x1="70" y1="82" x2="66" y2="94"/>
        <line class="dr d3" x1="86" y1="82" x2="82" y2="94"/>
      </g>
      <text x="70" y="120" text-anchor="middle" font-family="${SANS}" font-size="15" font-weight="700" fill="${C.hi}">28°C</text>
    </g>`,
};

const artPortfolio = {
  css: `
    @keyframes glow { 50% { opacity: 0.45; } }
    @keyframes point { 0%, 100% { transform: translate(0, 0); } 35% { transform: translate(46px, 26px); } 65% { transform: translate(12px, 34px); } }
    .hb { animation: glow 4s ${EASE_LOOP} infinite; }
    .cur { animation: point 9s ${EASE_LOOP} infinite; }`,
  art: `    <g transform="translate(672, 42)">
      <rect x="0" y="0" width="112" height="86" rx="8" fill="${C.bg}" stroke="${C.border}" stroke-width="1.2"/>
      <line x1="0" y1="18" x2="112" y2="18" stroke="${C.border}" stroke-width="1"/>
      <circle cx="12" cy="9" r="2.6" fill="#ff5f57"/>
      <circle cx="21" cy="9" r="2.6" fill="#febc2e"/>
      <circle cx="30" cy="9" r="2.6" fill="#28c840"/>
      <rect x="44" y="6" width="56" height="6" rx="3" fill="${C.border}"/>
      <rect class="hb" x="10" y="26" width="44" height="26" rx="4" fill="${C.violet}" opacity="0.85"/>
      <g fill="${C.border}">
        <rect x="60" y="26" width="42" height="4" rx="2"/>
        <rect x="60" y="35" width="34" height="4" rx="2"/>
        <rect x="60" y="44" width="42" height="4" rx="2"/>
      </g>
      <g fill="${C.elev}" stroke="${C.border}" stroke-width="1">
        <rect x="10" y="60" width="28" height="16" rx="3"/>
        <rect x="42" y="60" width="28" height="16" rx="3"/>
        <rect x="74" y="60" width="28" height="16" rx="3"/>
      </g>
      <g class="cur">
        <path d="M56,52 L56,70 L61,65 L64,72 L67,70 L64,63 L70,63 Z" fill="${C.hi}" stroke="${C.bg}" stroke-width="1.2" stroke-linejoin="round"/>
      </g>
    </g>`,
};

const artPhatak = {
  css: `
    @keyframes arm { 0%, 44% { transform: rotate(0deg); } 54%, 86% { transform: rotate(-56deg); } 96%, 100% { transform: rotate(0deg); } }
    @keyframes pass { 0%, 4% { transform: translateX(0); } 40%, 100% { transform: translateX(390px); } }
    @keyframes shut { 0%, 49.9% { opacity: 1; } 50%, 85.9% { opacity: 0; } 86%, 100% { opacity: 1; } }
    @keyframes free { 0%, 49.9% { opacity: 0; } 50%, 85.9% { opacity: 1; } 86%, 100% { opacity: 0; } }
    .arm { transform-box: fill-box; transform-origin: 0% 50%; animation: arm 8s ${EASE_LOOP} infinite; }
    .tr { animation: pass 8s linear infinite; }
    .shut { animation: shut 8s linear infinite; }
    .free { opacity: 0; animation: free 8s linear infinite; }`,
  art: `    <defs>
      <clipPath id="ph-clip"><rect x="616" y="22" width="224" height="152" rx="10"/></clipPath>
    </defs>
    <g transform="translate(628, 30)">
      <g clip-path="url(#ph-clip)" transform="translate(-628, -30)">
        <g transform="translate(628, 30)">
          <!-- track -->
          <g fill="${C.border}">
${Array.from({ length: 15 }, (_, i) => `            <rect x="${i * 14 + 2}" y="104" width="6" height="16" rx="1"/>`).join('\n')}
          </g>
          <rect x="-12" y="107" width="224" height="2.5" fill="${C.lo}"/>
          <rect x="-12" y="115" width="224" height="2.5" fill="${C.lo}"/>
          <!-- train, parked off-panel until its pass -->
          <g class="tr">
            <g transform="translate(-150, 4)">
              <path d="M0,70 a8,8 0 0 1 8,-8 h96 q14,0 18,14 l4,18 a6,6 0 0 1 -6,8 h-112 a8,8 0 0 1 -8,-8 z" fill="${C.blue}"/>
              <g fill="${C.bg}" opacity="0.85">
                <rect x="10" y="70" width="16" height="11" rx="2"/>
                <rect x="32" y="70" width="16" height="11" rx="2"/>
                <rect x="54" y="70" width="16" height="11" rx="2"/>
                <rect x="76" y="70" width="16" height="11" rx="2"/>
                <path d="M100,70 h10 q6,0 8,6 l1,5 h-19 z"/>
              </g>
              <rect x="0" y="92" width="122" height="3" fill="#fbbf24"/>
            </g>
          </g>
      <!-- gate post, lamps, barrier -->
      <rect x="10" y="72" width="10" height="52" rx="2" fill="${C.lo}"/>
      <rect x="4" y="44" width="22" height="30" rx="5" fill="${C.bg}" stroke="${C.border}"/>
      <circle class="shut" cx="15" cy="53" r="5" fill="#ef4444"/>
      <circle class="free" cx="15" cy="65" r="5" fill="#3fb950"/>
      <g class="arm">
        <rect x="15" y="84" width="170" height="8" rx="4" fill="#ef4444"/>
        <g fill="#ffffff">
${[0, 1, 2, 3, 4].map((i) => `          <path d="M${38 + i * 32},84 h12 l-6,8 h-12 z"/>`).join('\n')}
        </g>
      </g>
      <circle cx="15" cy="88" r="5" fill="${C.mid}"/>
        </g>
      </g>
      <!-- status -->
      <g font-family="${SANS}" font-size="12" font-weight="700" letter-spacing="0.6" text-anchor="end">
        <text class="shut" x="196" y="14" fill="#ef4444">CLOSED</text>
        <text class="free" x="196" y="14" fill="#3fb950">OPEN</text>
      </g>
    </g>`,
};

/* ─────────────── project data ─────────────── */

/**
 * Stacks below are taken from the repositories themselves (GitHub's language
 * breakdown plus the actual manifests and CDN script tags), not from
 * memory. Re-verify against the repo before editing; several are non-obvious
 * (the resume backend is Flask, not FastAPI; Mess Manager is Firebase, not
 * Node/Mongo).
 */
const projects = [
  {
    id: 'ph',
    file: 'project_phatak.svg',
    name: 'Phatak Live',
    kind: 'Android app',
    accent: '#fbbf24',
    aria:
      'Android app showing live open or closed status for any railway gate (phatak) in India: ' +
      'closing and reopening times, the train causing it and live delays, in English, Hindi ' +
      'and Bengali. Kotlin, Jetpack Compose, Material 3, Coroutines, OkHttp.',
    desc: [
      'Live open/closed status for any railway gate in India, with the',
      'reopening time, the train behind it and live delays. EN, HI, BN.',
    ],
    tech: ['Kotlin', 'Jetpack Compose', 'Material 3', 'Coroutines', 'OkHttp'],
    ...artPhatak,
  },
  {
    id: 'sv',
    file: 'project_studyverse.svg',
    name: 'StudyVerse',
    kind: 'Web app',
    accent: C.violet,
    aria:
      'zen-inspired study and life journal with Google Sign-In, Firestore-backed entries, ' +
      'Canvas-based image compression and daily streak tracking. HTML5, CSS3, JavaScript, ' +
      'Firebase, Firestore, Google Auth, Canvas API.',
    desc: [
      'Zen-inspired study and life journal: Google Sign-In, Firestore-',
      'backed entries, Canvas image compression and daily streaks.',
    ],
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Firebase', 'Firestore', 'Canvas API'],
    ...artStudyverse,
  },
  {
    id: 'ra',
    file: 'project_resume.svg',
    name: 'AI Resume Analyzer',
    kind: 'Full stack',
    accent: C.cyan,
    aria:
      'upload a PDF resume and pick a target role; a Flask API extracts the text with ' +
      'pdfplumber, scores skill gaps and returns a learning roadmap. HTML5, JavaScript, ' +
      'Tailwind, Python, Flask, pdfplumber.',
    desc: [
      'Upload a PDF resume and pick a target role. A Flask API extracts',
      'the text, scores skill gaps and returns a learning roadmap.',
    ],
    tech: ['JavaScript', 'Tailwind', 'Python', 'Flask', 'pdfplumber', 'REST'],
    ...artResume,
  },
  {
    id: 'mm',
    file: 'project_mess.svg',
    name: 'Mess Manager',
    kind: 'Web + mobile',
    accent: C.blue,
    aria:
      'shared mess expense tracker with a Firestore ledger and live sync, plus a React ' +
      'Native and Expo companion app with Google Sign-In and PDF export. JavaScript, ' +
      'Tailwind, Firebase, Firestore, React Native, Expo.',
    desc: [
      'Shared mess expense tracker with a live-synced Firestore ledger,',
      'plus an Expo companion app with Google Sign-In and PDF export.',
    ],
    tech: ['JavaScript', 'Tailwind', 'Firebase', 'React Native', 'Expo'],
    ...artMess,
  },
  {
    id: 'wx',
    file: 'project_weather.svg',
    name: 'J.SkyCast Weather',
    kind: 'Web app',
    accent: C.cyan,
    aria:
      'live conditions and forecasts from WeatherAPI via city search or geolocation, ' +
      'surfacing AQI, UV index and astronomy data. HTML5, CSS3, JavaScript, WeatherAPI, ' +
      'Geolocation.',
    desc: [
      'Live conditions and forecasts from WeatherAPI by city search or',
      'geolocation, with AQI, UV index and astronomy data.',
    ],
    tech: ['HTML5', 'CSS3', 'JavaScript', 'WeatherAPI', 'Geolocation'],
    ...artWeather,
  },
  {
    id: 'pf',
    file: 'project_portfolio.svg',
    name: 'Personal Portfolio',
    kind: 'Full stack',
    accent: C.violet,
    aria:
      'React and Vite portfolio with Three.js and Spline 3D scenes, plus a FastAPI chatbot ' +
      'running Groq LLM completions over scraped content. React, Vite, TypeScript, ' +
      'Tailwind, Three.js, FastAPI, Groq.',
    desc: [
      'React and Vite portfolio with Three.js and Spline 3D scenes, plus',
      'a FastAPI chatbot answering with Groq LLM completions.',
    ],
    tech: ['React', 'TypeScript', 'Three.js', 'FastAPI', 'Groq'],
    ...artPortfolio,
  },
];

mkdirSync(OUT, { recursive: true });
for (const p of projects) {
  writeFileSync(join(OUT, p.file), card(p), 'utf8');
  console.log(`  ${p.file}`);
}
console.log(`\ndone — ${projects.length} cards written`);
