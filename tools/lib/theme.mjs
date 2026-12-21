/**
 * Shared tokens and helpers for every generated README asset.
 *
 * Rendering context, which drives most decisions here: GitHub shows README
 * images as <img> (through its Camo proxy). In that mode an SVG gets no
 * scripts, no pointer events, no external fonts and no <foreignObject>. CSS
 * @keyframes and media queries inside the SVG do work.
 *
 * Performance rules every asset follows:
 *  - Backgrounds are transparent, so the page shows through and no large
 *    surface is repainted when something animates.
 *  - Motion is CSS transform / opacity only. No SMIL, no animated filters,
 *    and no feGaussianBlur anywhere: an animated <img> SVG is re-rasterised
 *    as a whole each frame, so a blur filter costs on every frame.
 *  - Entrances run once and settle. Loops are few, slow and small.
 *  - Every animation starts from the element's visible resting state, so a
 *    renderer that skips CSS animation still shows the full content.
 *  - prefers-reduced-motion turns all of it off.
 *
 * Every colour below has a light-theme pair in tools/build-light.mjs.
 */

export const C = {
  bg: '#0d1117',
  elev: '#161b22',
  border: '#30363d',
  hi: '#e6edf3',
  mid: '#c9d1d9',
  lo: '#8b949e',
  violet: '#8B5CF6',
  violetSoft: '#a78bfa',
  violetPale: '#c4b5fd',
  blue: '#3B82F6',
  cyan: '#22d3ee',
};

export const SANS =
  "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
export const MONO = "ui-monospace,SFMono-Regular,'Cascadia Code',Consolas,monospace";

export const W = 850;

/** Confident deceleration for arrivals; a symmetric curve for loops. */
export const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
export const EASE_LOOP = 'cubic-bezier(0.65, 0, 0.35, 1)';

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const r1 = (n) => +n.toFixed(1);

/**
 * Rough advance width for the system sans at a given size. Only used to warn
 * about overflow before an asset ships, so it errs wide.
 */
export const textWidth = (s, size, weight = 400) => s.length * size * (weight >= 600 ? 0.58 : 0.53);

/** Shared keyframes: a short fade-and-rise used for one-time entrances. */
export const RISE = `@keyframes rise { from { opacity: 0; transform: translateY(8px); } }
    @keyframes fade { from { opacity: 0; } }`;

/** Wrap a document. `css` lands in one <style>; reduced motion is appended. */
export function svg({ h, label, css = '', defs = '', body }) {
  const style = css.trim()
    ? `
  <style>
    ${css.trim()}
    @media (prefers-reduced-motion: reduce) {
      * { animation: none !important; }
    }
  </style>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-label="${esc(label)}">${style}${defs ? `\n  <defs>\n${defs}\n  </defs>` : ''}
${body}
</svg>
`;
}
