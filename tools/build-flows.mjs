/**
 * Generates the assets/project_*_flow.svg architecture diagrams.
 *
 * The previous hand-authored diagrams had drifted from reality (they showed
 * FastAPI + NLTK for a backend that is actually Flask + pdfplumber, and
 * "Sakura particles" as an architecture step). Every step below is taken
 * from the repository source — see tools/build-cards.mjs for the same note.
 *
 *   node tools/build-flows.mjs
 */
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, SANS, MONO, W, EASE_OUT, esc, svg, textWidth } from './lib/theme.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets');

const H = 112;
const NODE_W = 190;
const NODE_H = 84;
const NODE_Y = 14;
const XS = [2, 221, 440, 659]; // 4 columns, 29px gutters, right edge 849
const TRAVEL = 2.4; // seconds for one packet to cross one connector

function node(step, i, accent) {
  const x = XS[i];
  if (textWidth(step.title, 13, 600) > NODE_W - 50) console.warn(`  ! title too long: ${step.title}`);
  for (const l of step.lines) {
    if (l.length * 11.5 * 0.5 > NODE_W - 28) console.warn(`  ! desc too long: ${l}`);
  }
  return `  <g class="n" style="animation-delay: ${(i * 0.07).toFixed(2)}s">
    <rect x="${x + 0.5}" y="${NODE_Y + 0.5}" width="${NODE_W - 1}" height="${NODE_H - 1}" rx="10" fill="${C.elev}" stroke="${C.border}"/>
    <text x="${x + 14}" y="${NODE_Y + 26}" font-family="${MONO}" font-size="11" font-weight="600" fill="${accent}">${i + 1}</text>
    <text x="${x + 30}" y="${NODE_Y + 26}" font-family="${SANS}" font-size="13" font-weight="600" fill="${C.hi}">${esc(step.title)}</text>
    <text x="${x + 14}" y="${NODE_Y + 50}" font-family="${SANS}" font-size="11.5" fill="${C.lo}">${esc(step.lines[0])}</text>
    <text x="${x + 14}" y="${NODE_Y + 66}" font-family="${SANS}" font-size="11.5" fill="${C.lo}">${esc(step.lines[1] ?? '')}</text>
  </g>`;
}

/** Hairline connector with one packet crossing it, connectors firing in turn. */
function connector(i, accent) {
  const x1 = XS[i] + NODE_W;
  const x2 = XS[i + 1];
  const y = NODE_Y + NODE_H / 2;
  return `  <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${C.border}" stroke-width="1"/>
  <circle class="pk" style="animation-delay: ${(i * TRAVEL / 3).toFixed(2)}s" cx="${x1 + 3}" cy="${y}" r="2.5" fill="${accent}"/>`;
}

function flow(p) {
  const span = XS[1] - XS[0] - NODE_W - 6;
  const css = `
    @keyframes fade { from { opacity: 0; } }
    @keyframes hop { 0% { opacity: 0; transform: translateX(0); } 15%, 85% { opacity: 1; } 100% { opacity: 0; transform: translateX(${span}px); } }
    .n { animation: fade 0.6s ${EASE_OUT} both; }
    .pk { opacity: 0; animation: hop ${TRAVEL}s linear infinite; }`;
  return svg({
    h: H,
    label: p.aria,
    css,
    body: `${[0, 1, 2].map((i) => connector(i, p.accent)).join('\n')}

${p.steps.map((s, i) => node(s, i, p.accent)).join('\n')}`,
  });
}

/* ─────────────── flows, derived from repo source ─────────────── */

const flows = [
  {
    id: 'svf',
    file: 'project_studyverse_flow.svg',
    accent: C.violet,
    aria:
      'StudyVerse architecture: Google sign-in via Firebase Auth, Canvas-based image ' +
      'compression, writes to Cloud Firestore, then streak and stat computation on read.',
    steps: [
      {
        title: 'Google Sign-In',
        lines: ['signInWithPopup via Firebase', 'Auth compat SDK.'],
      },
      {
        title: 'Compose Entry',
        lines: ['Study or life log captured', 'in the browser.'],
      },
      {
        title: 'Canvas Compress',
        lines: ['Images downscaled with the', 'Canvas API before upload.'],
      },
      {
        title: 'Firestore Write',
        lines: ['Entries persisted per user;', 'streaks derived on read.'],
      },
    ],
  },
  {
    id: 'raf',
    file: 'project_resume_flow.svg',
    accent: C.cyan,
    aria:
      'AI Resume Analyzer architecture: the browser posts a PDF and target role to a Flask ' +
      'API, pdfplumber extracts the text, skill_gap scores it against the role, and the ' +
      'response carries matched skills, gaps and a learning roadmap.',
    steps: [
      {
        title: 'Upload + Role',
        lines: ['Tailwind UI posts the PDF', 'and target role to /analyze.'],
      },
      {
        title: 'Extract Text',
        lines: ['resume_parser reads the PDF', 'using pdfplumber.'],
      },
      {
        title: 'Skill Gap Scan',
        lines: ['skill_gap compares skills', 'against the selected role.'],
      },
      {
        title: 'Roadmap Out',
        lines: ['Returns matches, gaps and', 'an ordered learning path.'],
      },
    ],
  },
  {
    id: 'mmf',
    file: 'project_mess_flow.svg',
    accent: C.blue,
    aria:
      'Mess Manager architecture: Google sign-in gated by Firestore security rules, expenses ' +
      'written to a shared ledger, onSnapshot listeners fan changes out to every client, and ' +
      'the Expo app exports statements as PDF.',
    steps: [
      {
        title: 'Google Sign-In',
        lines: ['Access gated by', 'firestore.rules.'],
      },
      {
        title: 'Log Expense',
        lines: ['Meals and costs written to', 'the shared Firestore ledger.'],
      },
      {
        title: 'Live Sync',
        lines: ['onSnapshot listeners push', 'updates to every client.'],
      },
      {
        title: 'Split + Export',
        lines: ['Balances split per member;', 'expo-print emits a PDF.'],
      },
    ],
  },
  {
    id: 'wxf',
    file: 'project_weather_flow.svg',
    accent: C.cyan,
    aria:
      'J.SkyCast architecture: a city search or browser geolocation lookup resolves a query, ' +
      'weatherapi.com returns forecast, air quality and astronomy data, which is parsed and ' +
      'rendered into a backdrop that reflects the current conditions.',
    steps: [
      {
        title: 'Resolve Location',
        lines: ['City search or navigator', 'geolocation lookup.'],
      },
      {
        title: 'WeatherAPI Fetch',
        lines: ['Async request to', 'api.weatherapi.com.'],
      },
      {
        title: 'Parse Metrics',
        lines: ['Forecast, AQI, UV index', 'and astronomy extracted.'],
      },
      {
        title: 'Render Scene',
        lines: ['UI and backdrop swap to', 'match live conditions.'],
      },
    ],
  },
  {
    id: 'pff',
    file: 'project_portfolio_flow.svg',
    accent: C.violet,
    aria:
      'Portfolio architecture: a React and Vite single-page app renders Three.js and Spline 3D ' +
      'scenes, a FastAPI backend scrapes site content with BeautifulSoup, and Groq LLM ' +
      'completions stream back into the in-page assistant.',
    steps: [
      {
        title: 'Vite SPA',
        lines: ['React + TypeScript bundle', 'styled with Tailwind.'],
      },
      {
        title: '3D Scenes',
        lines: ['Three.js via react-three-', 'fiber, plus Spline runtime.'],
      },
      {
        title: 'FastAPI Layer',
        lines: ['Backend scrapes context', 'with BeautifulSoup.'],
      },
      {
        title: 'Groq Assistant',
        lines: ['LLM completions answer', 'questions about the site.'],
      },
    ],
  },
];

for (const f of flows) {
  console.log(`building ${f.file}`);
  writeFileSync(join(OUT, f.file), flow(f), 'utf8');
}
console.log(`\ndone — ${flows.length} flow diagrams written`);
