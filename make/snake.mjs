// Colors the snake game after it is drawn. Run by the daily workflow: node make/snake.mjs dist
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const strong = ['#ff4f87', '#ff7a2f', '#ffbf1f', '#2fc26b', '#3f8cff', '#9b6bff']; // the project colors of the portfolio, stronger
const LENGTH = 12; // squares of the snake
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
/** The color at t (0 to 1) of a palette that runs smoothly from left to right. */
const along = (list, t) => { const x = Math.min(0.9999, Math.max(0, t)) * (list.length - 1), i = Math.floor(x); return mix(list[i], list[i + 1], x - i); };

export function paint(svg, dark) {
  const ground = dark ? '#0d1117' : '#ffffff', head = dark ? '#8f7dff' : '#3b22d6', right = Math.max(...[...svg.matchAll(/<rect class="c[^"]*" x="([\d.]+)"/g)].map((m) => +m[1]));
  const total = +svg.match(/\.s\{[^}]*?(\d+)ms/)?.[1], tail = svg.match(/<rect class="s s3"[^>]*>/)?.[0];
  if (!total || !tail || !Number.isFinite(right)) return svg; // drawn differently than expected: leave it as it is
  // The board: a soft rainbow. Days with contributions: strong colors, two steps further along, so they stand out.
  svg = svg.replace(/<rect class="(c[^"]*)" x="([\d.]+)" y="([\d.]+)"/g, (all, cls, x, y) => {
    const t = +x / right, empty = mix(ground, along(strong, t), dark ? 0.32 : 0.3), full = strong[(Math.round(t * 5) + 2 + Math.round(+y / 16) % 3) % 6];
    return `${all} style="--ce:${empty}${cls.includes(' ') ? `;--c1:${full};--c2:${full};--c3:${full};--c4:${full}` : ''}"`;
  });
  // The snake: a head with eyes, and a longer body that runs through all the colors.
  const color = (i) => (i === 0 ? head : strong[(i - 1) % 6]);
  const box = (i) => { const w = 14.4 - i * 0.45, o = ((16 - w) / 2).toFixed(1); return `x="${o}" y="${o}" width="${w.toFixed(1)}" height="${w.toFixed(1)}" rx="4" ry="4"`; }; // gets a little thinner towards the tail
  svg = svg.replace(/<rect class="s s([0-3])"[^>]*>/g, (_, i) => `<rect class="s s${i}" style="fill:${color(+i)}" ${box(+i)}/>`);
  const more = Array.from({ length: LENGTH - 4 }, (_, k) => k + 4).reverse().map((i) => {
    return `<rect class="s s3" style="fill:${color(i)};animation-delay:${(i - 3) * 100 - total}ms" ${box(i)}/>`; // follows the one before it, 100 ms later
  }).join('');
  const eyes = [4.4, 9].map((x) => `<rect class="s s0" style="fill:#fff" x="${x}" y="4.6" width="2.6" height="5.4" rx="1" ry="1"/>`).join('');
  svg = svg.replace(/<rect class="s s0"/, `${more}$&`).replace('</svg>', `${eyes}</svg>`);
  // The bar below fills up in the same colors.
  let n = 0; svg = svg.replace(/<rect class="u u[^"]*"/g, (all) => `${all} style="fill:${strong[n++ % 6]}"`);
  return svg.replace('</style>', '@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>');
}
const dir = process.argv[2];
if (dir) for (const name of ['github-snake.svg', 'github-snake-dark.svg']) {
  const file = `${dir}/${name}`; if (existsSync(file)) writeFileSync(file, paint(readFileSync(file, 'utf8'), name.includes('dark')));
}
