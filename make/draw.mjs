// Small helpers: text as shapes, animation as plain CSS inside the SVG.
import * as fontkit from 'fontkit';
const rubik = fontkit.openSync(new URL('./fonts/rubik.ttf', import.meta.url).pathname);
const mono = fontkit.openSync(new URL('./fonts/dm-mono.ttf', import.meta.url).pathname);
const cuts = {};
const cut = (w) => (w === 'mono' ? mono : (cuts[w] ??= rubik.getVariation({ wght: w })));
const n = (v) => String(Math.round(v * 10) / 10);

export const C = { ink: '#17171c', paper: '#fbfcfa', ground: '#edf0eb', accent: '#3b22d6', night: '#07070c', space: '#0a0e1a', pink: '#f7bfd0', orange: '#ffab7b', yellow: '#f6d868', green: '#bfe0be', blue: '#bdd5f5', red: '#ff5a4f', sky: '#6cc3ff' };

/** Text as one path. Returns { d, w }: the shape at the origin, and how wide it is. */
export function shape(text, size, weight = 800, track = -0.045) {
  const font = cut(weight), k = size / font.unitsPerEm, run = font.layout(text); let x = 0, d = '';
  run.glyphs.forEach((g, i) => {
    const p = run.positions[i], ox = x + p.xOffset * k;
    for (const { command, args } of g.path.commands) {
      const a = []; for (let j = 0; j < args.length; j += 2) a.push(n(ox + args[j] * k), n(-args[j + 1] * k));
      d += { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[command] + a.join(' ');
    }
    x += p.xAdvance * k + track * size;
  });
  return { d, w: x - track * size };
}
export function text(str, x, y, size, { weight = 800, track = weight === 'mono' ? -0.02 : weight >= 700 ? -0.045 : -0.02, fill = C.ink, end = false, mid = false } = {}) {
  const s = shape(str, size, weight, track);
  return `<path transform="translate(${n(end ? x - s.w : mid ? x - s.w / 2 : x)} ${n(y)})" fill="${fill}" d="${s.d}"/>`;
}
export const rect = (x, y, w, h, fill, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${more}/>`;
export const line = (d, stroke = C.ink, width = 4, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${more}/>`;
export const at = (x, y, inner, scale = 1) => `<g transform="translate(${n(x)} ${n(y)})${scale === 1 ? '' : ` scale(${scale})`}">${inner}</g>`;
/** A label block: text on a solid bar. */
export const chip = (str, x, y, size, bg, fg, { pad = 0.42, h = 1.62, weight = 700, w, stroke } = {}) => {
  const s = shape(str, size, weight, -0.025);
  return rect(x, y, w ?? s.w + size * pad * 2, size * h, bg, stroke ? `stroke="${stroke}" stroke-width="3"` : '') + text(str, x + size * pad, y + size * (h / 2 + 0.35), size, { weight, track: -0.025, fill: fg });
};
export const tick = (x, y, s = 40) => at(x, y, rect(0, 0, 40, 40, C.accent) + line('M10 21L17 28L31 13', '#fff', 5), s / 40);

/** One picture: collects shapes and keyframes. Without animation every part rests in its finished state. */
export function picture(w, h, label, T) {
  const rules = []; let i = 0;
  return {
    /** stops: [second, css, ease?]. The part is drawn at rest; the animation overrides it. */
    move(inner, stops, { origin, ease = 'cubic-bezier(.16,1,.3,1)' } = {}) {
      const id = `a${i++}`;
      const all = [...stops]; if (all[0][0] > 0) all.unshift([0, all[0][1]]); if (all.at(-1)[0] < T) all.push([T, all.at(-1)[1]]);
      rules.push(`@keyframes ${id}{${all.map(([t, css, e]) => `${n((t / T) * 1000 / 10)}%{${css}${e ? `;animation-timing-function:${e}` : ''}}`).join('')}}.${id}{animation:${id} ${T}s ${ease} infinite${origin ? `;transform-box:fill-box;transform-origin:${origin}` : ''}}`);
      return `<g class="${id}">${inner}</g>`;
    },
    svg(body) {
      return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}"><title>${label}</title><style>@media (prefers-reduced-motion:no-preference){${rules.join('')}}</style>${body}</svg>\n`;
    },
  };
}
/** The little agent from the portfolio. 84 wide, 88 high, standing on y = 0. */
export const robot = (body, eyes, edge = C.ink) => `<path d="M0 -66V-78" stroke="${edge}" stroke-width="4"/><rect x="-6" y="-90" width="12" height="12" fill="${body}" stroke="${edge}" stroke-width="4"/><rect x="-42" y="-64" width="84" height="64" fill="${body}" stroke="${edge}" stroke-width="4"/><rect x="-17" y="-44" width="10" height="22" fill="${eyes}"/><rect x="7" y="-44" width="10" height="22" fill="${eyes}"/>`;
