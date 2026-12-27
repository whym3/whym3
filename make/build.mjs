// Draws every graphic of the profile into ../img. Run: npm install && npm run build
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { C, at, chip, line, picture, rect, robot, shape, text, tick } from './draw.mjs';
const OUT = new URL('../img/', import.meta.url).pathname; mkdirSync(OUT, { recursive: true });
const save = (name, svg) => { writeFileSync(OUT + name, svg); console.log(name.padEnd(18), (svg.length / 1024).toFixed(1) + ' KB'); };
const shift = (x, y, more = '') => `transform:translate(${Math.round(x * 10) / 10}px,${Math.round(y * 10) / 10}px)${more}`;
const range = (k) => [...Array(k).keys()];
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ---------- Headline: the last word changes, each on the colour of its project ---------- */
const words = [['doctors.', C.pink], ['commanders.', C.night], ['lawyers.', C.orange], ['accountants.', C.yellow], ['office teams.', C.blue], ['everyone.', null]];
for (const theme of ['light', 'dark']) {
  const ink = theme === 'dark' ? C.ground : C.ink, T = 16.5, H = 196, roll = 0.55, p = picture(1200, 400, 'I build AI for doctors, commanders, lawyers, accountants, office teams and everyone.', T);
  const starts = words.map((_, i) => i * 2.2);
  const blocks = words.map(([w, bg], i) => {
    const s = shape(w, 172), width = s.w + 50, from = starts[i], to = starts[i + 1] ?? T;
    const back = bg ? rect(2, 2, width - 4, H - 4, bg, w === 'commanders.' && theme === 'dark' ? `stroke="${ink}" stroke-width="4"` : '') : [C.pink, C.orange, C.yellow, C.green, C.blue].map((c, j) => rect(2 + ((width - 4) / 5) * j, 2, (width - 4) / 5 + 1, H - 4, c)).join('');
    const body = back + `<path transform="translate(24 146)" fill="${w === 'commanders.' ? C.ground : C.ink}" d="${s.d}"/>`;
    const stops = [[from, shift(0, H)], [from + roll, shift(0, 0), 'cubic-bezier(.7,0,.84,0)'], [to, shift(0, 0), 'cubic-bezier(.16,1,.3,1)']];
    stops.push(to + roll <= T ? [to + roll, shift(0, -H)] : [T, shift(0, 0)]);
    if (i === 5) { stops.splice(2); stops.push([T - roll, shift(0, 0), 'cubic-bezier(.7,0,.84,0)'], [T, shift(0, -H)]); }
    const moved = p.move(body, stops);
    return i === 5 ? moved : moved.replace('<g class="', '<g transform="translate(0 200)" class="');
  }).join('');
  // The agent hops whenever the word changes, and looks down at it.
  const hop = starts.flatMap((s) => [[Math.max(0, s + 0.02), shift(0, 0), 'cubic-bezier(.16,1,.3,1)'], [s + 0.24, shift(0, -22), 'cubic-bezier(.7,0,.84,0)'], [s + 0.46, shift(0, 0)]]);
  const bot = p.move(robot(C.accent, '#fff', ink), hop);
  save(`hello-${theme}.svg`, p.svg(text('I build AI for', 0, 148, 172, { fill: ink }) + at(1062, 148, bot, 1.35) + `<svg x="0" y="196" width="1200" height="${H}" overflow="hidden">${blocks}</svg>`));
}

/* ---------- Project tiles ---------- */
const H = 420;
/** side: which edge keeps the gap to its neighbour. */
const tile = (name, title, sub, T, { bg, side, fg = C.ink, label }, draw) => {
  const p = picture(600, H, label, T), x0 = side === 'left' ? 0 : 4;
  const inner = rect(0, 0, 592, H, bg) + draw(p) + text(title, 26, 92, 88, { fill: fg }) + text(sub, 28, 143, 35, { weight: 500, fill: fg });
  save(name + '.svg', p.svg(`<svg x="${x0}" width="596" height="${H}" viewBox="0 0 592 ${H}" preserveAspectRatio="none" overflow="hidden">${inner}</svg>`));
};
const paper = (w, h, fill, rows = 4, head = true) => rect(0, 0, w, h, fill, `stroke="${C.ink}" stroke-width="4"`) + (head ? rect(12, 14, w * 0.5, 12, C.ink) : '') + range(rows).map((i) => rect(12, 40 + i * 15, w - 24 - (i % 3) * 14, 4, C.ink)).join('');

// Pravah: paper rains in, every sheet lands in its own tray.
tile('pravah', 'Pravah', 'One AI for the finance team', 9, { bg: C.yellow, side: 'left', label: 'Pravah, one AI for the finance team. Bills, orders and bank statements fall in and sort themselves into trays.' }, (p) => {
  const trays = [['Bills', C.paper], ['Orders', C.blue], ['Bank', C.green]].map(([l, c], i) => ({ l, c, x: 28 + i * 182 }));
  const order = [1, 0, 2, 0, 1, 2, 0], land = order.map((_, i) => 1.1 + i * 1.12);
  const back = trays.map((t) => at(t.x + 34, 236, paper(98, 120, t.c))).join('');
  const falling = order.map((k, i) => { const t = trays[k], x = t.x + 34, s = land[i] - 1.05, tilt = i % 2 ? 12 : -10; // in from the right, below the subtitle
    return p.move(paper(98, 120, t.c), [[s, shift(640, 176, ` rotate(${tilt}deg)`), 'cubic-bezier(.3,0,.5,1)'], [s + 0.65, shift(x + 14, 172, ` rotate(${-tilt / 2}deg)`), 'cubic-bezier(.6,0,.8,1)'], [land[i], shift(x, 236, ' rotate(0deg)')], [land[i] + 0.35, shift(x, 390, ' rotate(0deg)')]]).replace('<g class', '<g transform="translate(0 460)" class'); }).join('');
  const fronts = trays.map((t, k) => at(t.x, 322, p.move(rect(0, 0, 166, 74, C.ink) + text(t.l, 83, 48, 34, { weight: 700, track: -0.025, fill: C.yellow, mid: true }), land.flatMap((l, i) => (order[i] === k ? [[l - 0.02, shift(0, 0)], [l + 0.08, shift(0, 9)], [l + 0.4, shift(0, 0)]] : []))))).join('');
  return back + `<svg width="592" height="380" overflow="hidden">${falling}</svg>` + fronts; // cut off behind the trays
});

// CliniFlow: patient and doctor talk, their words fly onto the page and become the note.
tile('cliniflow', 'CliniFlow', 'You talk, AI does the paperwork', 9, { bg: C.pink, side: 'right', label: 'CliniFlow, 1st place at Google Build with AI. Patient and doctor talk while the AI writes the note.' }, (p) => {
  const lines = [['p', 96], ['p', 120], ['d', 108], ['p', 78], ['d', 124], ['d', 88]], say = lines.map((_, i) => 0.7 + i * 0.95), px = 214, py = 192;
  const talk = (who) => lines.flatMap(([w], i) => (w === who ? range(3).flatMap((j) => [[say[i] - 0.5 + j * 0.2, 'transform:rotate(0deg)'], [say[i] - 0.4 + j * 0.2, `transform:rotate(${who === 'p' ? 9 : -9}deg)`]]).concat([[say[i] + 0.15, 'transform:rotate(0deg)']]) : []));
  const jawP = `<path d="M164 170L206 200L278 201C286 206 285 214 278 218L262 236L190 232L156 210Z" fill="#c9764c"/><path d="M164 150L187 150C188 182 200 208 228 215C246 219 262 214 275 220C284 227 284 237 281 246C276 264 258 270 236 266C194 258 158 244 148 204Z" fill="#17171c"/>`;
  const patient = `<path d="M8 480C14 392 56 334 146 306L240 302C322 324 372 388 384 480Z" fill="#f6d868"/><path d="M144 212H226L238 306C216 338 162 338 146 308Z" fill="#a4573a"/><path d="M136 300C152 342 228 344 246 298L254 316C236 366 146 366 126 316Z" fill="#17171c"/><path d="M196 184L270 192L268 218L206 214Z" fill="#5b1420"/><path d="M118 126C118 70 156 36 206 36C250 36 272 62 272 100C272 112 267 118 270 127L299 166C304 176 296 182 281 182C287 190 288 197 280 201L206 204L156 226C126 214 118 176 118 126Z" fill="#c9764c"/>${p.move(jawP, talk('p'), { origin: '12% 5%', ease: 'linear' })}<path d="M268 76C246 84 214 78 199 92C188 104 192 128 188 158H150L152 230C122 222 104 178 104 128C104 62 152 18 212 20C252 22 280 44 274 82Z" fill="#17171c"/><path d="M176 176C166 184 150 176 148 160C147 146 156 138 166 142C174 145 178 152 178 160Z" fill="#c9764c"/><ellipse cx="247" cy="128" rx="5" ry="7.5" fill="#17171c"/><path d="M231 111L262 102" stroke="#17171c" stroke-width="7"/>`;
  const jawD = `<path d="M282 190L236 222L165 223C156 228 156 235 163 240C168 246 162 252 162 260C164 282 184 290 206 287C250 280 284 264 292 226Z" fill="#efb48a"/>`;
  const doctor = `<path d="M52 520C58 424 108 362 190 338L286 336C378 358 426 424 434 520Z" fill="#fbfcfa" stroke="#f7bfd0" stroke-width="16" paint-order="stroke"/><path d="M180 338L234 520L292 334Z" fill="#bdd5f5"/><path d="M300 226H222L206 340C222 380 272 378 292 338Z" fill="#d6946a"/><path d="M178 330L142 382L170 402L160 424L236 520L238 474Z" fill="#fbfcfa" stroke="#17171c" stroke-width="5" stroke-linejoin="round"/><path d="M290 326L324 378L296 400L306 424L236 520L238 474Z" fill="#fbfcfa" stroke="#17171c" stroke-width="5" stroke-linejoin="round"/><path d="M184 316C148 344 132 392 142 440M292 310C326 338 338 376 330 404M330 404L318 436M330 404L344 434" fill="none" stroke="#17171c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="144" cy="458" r="20" fill="#17171c"/><circle cx="144" cy="458" r="8" fill="#fbfcfa"/><circle cx="336" cy="92" r="45" fill="#5a2a1c"/><path d="M246 210L170 216L172 240L240 240Z" fill="#5b1420"/><path d="M322 150C322 92 284 60 234 60C190 60 170 86 170 124C170 136 175 142 172 150L144 189C139 198 147 204 162 204C155 211 155 219 163 223L240 228L290 240C314 230 322 200 322 150Z" fill="#efb48a"/>${p.move(jawD, talk('d'), { origin: '88% 6%', ease: 'linear' })}<path d="M170 108C200 116 238 106 252 124C260 138 256 162 260 184H296L290 248C322 238 338 198 336 150C334 84 288 44 230 46C188 48 162 76 170 108Z" fill="#5a2a1c"/><path d="M270 200C280 208 296 200 298 184C299 170 290 162 280 166C272 169 268 176 268 184Z" fill="#efb48a"/><ellipse cx="195" cy="152" rx="5" ry="7.5" fill="#17171c"/><path d="M178 128L210 131" stroke="#5a2a1c" stroke-width="6"/><path d="M176 140H214V160C214 172 206 177 196 177C184 177 177 170 176 160ZM214 150L272 160" fill="none" stroke="#17171c" stroke-width="5" stroke-linejoin="round"/>`;
  const sheet = at(px, py, rect(0, 0, 164, 196, C.paper, `stroke="${C.ink}" stroke-width="4"`) + rect(16, 16, 74, 14, C.ink));
  const flying = lines.map(([w, len], i) => { const x = px + 16, y = py + 46 + i * 23, mx = w === 'p' ? 152 : 400, my = 286;
    return at(x, y, p.move(rect(0, 0, len, 13, C.accent), [[say[i] - 0.3, `${shift(mx - x, my - y, ' scale(.12,1)')};opacity:0`], [say[i] - 0.22, `${shift(mx - x, my - y, ' scale(.2,1)')};opacity:1`, 'cubic-bezier(.3,0,.2,1)'], [say[i] + 0.55, `${shift(0, 0, ' scale(1,1)')};opacity:1`], [8.5, `${shift(0, 0, ' scale(1,1)')};opacity:1`], [8.8, `${shift(0, 0, ' scale(1,1)')};opacity:0`]])); }).join('');
  const done = at(px + 138, py - 18, p.move(tick(0, 0, 46), [[6.3, 'transform:scale(0)', 'cubic-bezier(.34,1.7,.5,1)'], [6.75, 'transform:scale(1)'], [8.5, 'transform:scale(1)'], [8.8, 'transform:scale(0)']], { origin: 'center' }));
  return sheet + at(-22, 166, patient, 0.54) + at(372, 160, doctor, 0.51) + flying + done + chip('1st place', 424, 40, 28, C.ink, C.pink);
});

// LawBrain: the agent rides between the shelves, fetches a passage from each, and the letter gets written.
tile('lawbrain', 'LawBrain', 'Multi-agent RAG for lawyers', 9, { bg: C.orange, side: 'left', label: 'LawBrain, multi-agent RAG for lawyers. An agent fetches passages from the shelves and a letter gets written.' }, (p) => {
  const floors = [242, 318, 394], stop = [0.6, 2.7, 4.8], pick = [166, 278, 222], col = [C.paper, C.ink, C.yellow, C.pink, C.blue, C.green, C.ink, C.paper]; seed = 11;
  const shelves = floors.map((y, f) => { let x = 134, s = ''; while (x < 388) { const w = 11 + Math.round(rnd() * 12), h = 40 + Math.round(rnd() * 16); if (x + w > 396) break; if (Math.abs(x + w / 2 - pick[f] - 8) > 16) s += rect(x, y - h, w, h, col[Math.floor(rnd() * 8)], `stroke="${C.ink}" stroke-width="2.5"`); x += w + 2; } return s + rect(124, y, 280, 7, C.ink); }).join('');
  const L = 424, ly = 176, books = floors.map((y, f) => { const x = pick[f], tx = L + 16, tyy = ly + 50 + f * 42, t = stop[f];
    return at(L + 16, tyy, range(2).map((j) => p.move(rect(0, j * 17, j ? 74 : 106, 9, C.ink), [[t + 1.35, 'transform:scaleX(0)'], [t + 1.9 + j * 0.2, 'transform:scaleX(1)'], [8.5, 'transform:scaleX(1)'], [8.8, 'transform:scaleX(0)']], { origin: 'left center' })).join('')) + `<g transform="translate(${x} ${y - 52})">${p.move(rect(0, 0, 18, 52, C.accent, `stroke="${C.ink}" stroke-width="2.5"`), [[t + 0.35, shift(0, 0)], [t + 0.65, shift(0, -18), 'cubic-bezier(.5,0,.2,1)'], [t + 1.35, shift(tx - x + 30, tyy - y + 52, ' scale(.5)') + ';opacity:1'], [t + 1.5, shift(tx - x + 30, tyy - y + 52, ' scale(.1)') + ';opacity:0'], [8.55, shift(0, 0) + ';opacity:0'], [8.9, shift(0, 0) + ';opacity:1']])}</g>`; }).join('');
  const lift = line('M66 172V400', C.ink, 5) + at(66, 0, p.move(robot(C.accent, '#fff'), [[0, shift(0, floors[0] + 6)], [stop[0] + 1.3, shift(0, floors[0] + 6), 'cubic-bezier(.65,0,.35,1)'], [stop[1] - 0.05, shift(0, floors[1] + 6)], [stop[1] + 1.3, shift(0, floors[1] + 6), 'cubic-bezier(.65,0,.35,1)'], [stop[2] - 0.05, shift(0, floors[2] + 6)], [8.0, shift(0, floors[2] + 6), 'cubic-bezier(.65,0,.35,1)'], [9, shift(0, floors[0] + 6)]]).replace('<g class', `<g transform="translate(0 ${floors[2] + 6})" class`));
  const letter = at(L, ly, rect(0, 0, 142, 222, C.paper, `stroke="${C.ink}" stroke-width="4"`) + rect(16, 18, 80, 14, C.ink) + line('M16 196C26 176 34 204 44 188S60 198 76 186', C.accent, 5, 'stroke-linecap="round"'));
  const done = at(L + 116, ly - 16, p.move(tick(0, 0, 46), [[7.1, 'transform:scale(0)', 'cubic-bezier(.34,1.7,.5,1)'], [7.5, 'transform:scale(1)'], [8.5, 'transform:scale(1)'], [8.8, 'transform:scale(0)']], { origin: 'center' }));
  return lift + shelves + letter + books + done;
});

// Blinkscope: two pictures of the same sky take turns until the one star that moved stands out.
tile('blinkscope', 'Blinkscope', 'Spots what moved in the sky', 8, { bg: C.space, side: 'right', fg: C.ground, label: 'Blinkscope, 4th place at NASA Space Apps in Cottbus. Two pictures of the same sky blink until the star that moved stands out.' }, (p) => {
  seed = 23; const stars = range(74).map(() => [rnd() * 592, 172 + rnd() * 240, 0.8 + rnd() ** 3 * 2.6]).filter(([x, y]) => Math.hypot(x - 408, y - 282) > 40);
  const a = [372, 306], b = [446, 254], dot = ([x, y], r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
  const field = stars.map(([x, y, r]) => `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${r > 2.4 ? '#ffe9c4' : '#dfe7ff'}"/>`).join('');
  const flip = (on) => { const s = []; for (let i = 0; i < 10; i++) { const v = (i % 2 === 0) === on ? 1 : 0; s.push([i * 0.5, `opacity:${v}`], [i * 0.5 + 0.48, `opacity:${v}`]); } s.push([5, 'opacity:1'], [7.7, 'opacity:1']); return s; };
  const sheen = (on) => p.move(rect(0, 168, 592, 252, on ? '#121b40' : '#0a0e1a'), flip(on).map(([t, c]) => [t, t >= 5 ? 'opacity:0' : c]), { ease: 'steps(1,end)' }).replace('<g class', '<g opacity="0" class');
  const ring = at(446, 254, p.move(`<circle r="30" fill="none" stroke="${C.yellow}" stroke-width="5"/>`, [[4.9, 'transform:scale(2.6);opacity:0'], [5.5, 'transform:scale(1);opacity:1'], [7.6, 'transform:scale(1);opacity:1'], [7.9, 'transform:scale(1);opacity:0']], { origin: 'center' }));
  const trail = p.move(line(`M${a[0] + 12} ${a[1] - 9}L${b[0] - 30} ${b[1] + 21}`, C.yellow, 4, 'stroke-dasharray="7 8"'), [[5.2, 'opacity:0'], [5.7, 'opacity:1'], [7.6, 'opacity:1'], [7.9, 'opacity:0']]);
  return sheen(true) + field + p.move(dot(a), flip(true), { ease: 'steps(1,end)' }) + p.move(dot(b), flip(false), { ease: 'steps(1,end)' }) + trail + ring + rect(0, 166, 592, 3, C.ground, 'opacity=".35"') + chip('4th place', 26, 350, 28, C.ground, C.space) + rect(1.5, 1.5, 589, H - 3, 'none', `stroke="${C.ground}" stroke-opacity=".28" stroke-width="3"`);
});

// German OCR: a word that never ends runs under the reading line and comes out typed.
tile('german-ocr', 'German OCR', 'Reads words that never end', 15, { bg: C.green, side: 'left', label: 'German OCR, a fine-tuned DeepSeek-OCR model that reads very long German words.' }, (p) => {
  // Two words run past the reading line in an endless loop: grey once read, black before.
  const T = 15, X = 296, gap = 250, list = ['Fußgängerüberführung', 'Donaudampfschifffahrt'].map((w) => ({ w, s: shape(w, 92), m: shape(w, 43, 'mono', -0.02) }));
  const [a, b] = list, D = a.s.w + b.s.w + gap * 2, start = X + 40, when = (x) => ((start + x - X) / D) * T; // when the point x of the band is at the line
  const defs = `<defs><path id="a" d="${a.s.d}"/><path id="b" d="${b.s.d}"/></defs>`, use = (id, x) => `<use href="#${id}" xlink:href="#${id}" x="${x.toFixed(0)}"/>`;
  const band = (fill) => p.move(`<g fill="${fill}">${use('b', -gap - b.s.w) + use('a', 0) + use('b', a.s.w + gap) + use('a', D)}</g>`, [[0, shift(start, 268), 'linear'], [T, shift(start - D, 268)]]).replace('<g class', `<g transform="translate(${(X - a.s.w * 0.62).toFixed(0)} 268)" class`);
  const strip = defs + rect(-4, 176, 600, 124, C.paper, `stroke="${C.ink}" stroke-width="4"`);
  const printed = `<svg x="0" y="180" width="${X}" height="116" viewBox="0 180 ${X} 116" overflow="hidden">${band('#b9bdb8')}</svg><svg x="${X}" y="180" width="${592 - X}" height="116" viewBox="${X} 180 ${592 - X} 116" overflow="hidden">${band(C.ink)}</svg>`;
  const typed = list.map(({ w, s, m }, i) => {
    const at0 = i ? a.s.w + gap : 0, t0 = when(at0), t1 = when(at0 + s.w), next = i ? T : when(a.s.w + gap) - 0.3, cw = m.w / w.length;
    const cover = p.move(rect(0, 0, 640, 62, C.green) + rect(2, 8, 20, 44, C.accent), [[t0, shift(0, 0), `steps(${w.length},end)`], [t1, shift(m.w, 0)]]).replace('<g class', `<g transform="translate(${m.w.toFixed(0)} 0)" class`);
    const on = i ? [[0, 'opacity:0'], [when(a.s.w + gap) - 0.3, 'opacity:1']] : [[0, 'opacity:1'], [next, 'opacity:0']];
    return p.move(`<path transform="translate(28 376)" fill="${C.ink}" d="${m.d}"/>` + at(28, 334, cover), on, { ease: 'steps(1,end)' }).replace('<g class', `<g opacity="${i ? 0 : 1}" class`);
  }).join('');
  return strip + printed + rect(X - 26, 170, 52, 136, C.accent, 'opacity=".22"') + rect(X - 3, 164, 6, 148, C.accent) + typed;
});

// Pace: five agents work at the same time and hand each other results.
tile('pace', 'Pace', 'AI agents that share the work', 8, { bg: C.blue, side: 'right', label: 'Pace, a team of AI agents for the office. Five agents work at the same time and pass results to each other.' }, (p) => {
  const who = { lead: [296, 254, C.ink, '#fff'], code: [78, 292, C.accent, '#fff'], mail: [514, 292, C.paper, C.ink], meet: [186, 398, C.yellow, C.ink], task: [406, 398, C.pink, C.ink] };
  const mid = (k) => [who[k][0], who[k][1] - 32], pairs = [['lead', 'code'], ['lead', 'mail'], ['lead', 'meet'], ['lead', 'task'], ['code', 'meet'], ['code', 'task'], ['mail', 'task'], ['mail', 'meet'], ['meet', 'task']];
  const sent = [['lead', 'code', 0.3, C.yellow], ['lead', 'mail', 0.5, C.yellow], ['lead', 'task', 0.8, C.yellow], ['lead', 'meet', 1, C.yellow], ['code', 'task', 2.4, C.accent], ['code', 'meet', 2.7, C.accent], ['mail', 'task', 3.2, C.paper], ['meet', 'mail', 4, C.yellow], ['task', 'mail', 4.4, C.pink], ['task', 'code', 4.9, C.pink], ['mail', 'lead', 6, C.paper], ['code', 'lead', 6.2, C.accent], ['meet', 'lead', 6.5, C.yellow], ['task', 'lead', 6.7, C.pink]];
  const webs = pairs.map(([a, b]) => line(`M${mid(a)}L${mid(b)}`, C.ink, 4)).join('');
  const mail = sent.map(([a, b, t, c]) => { const [x1, y1] = mid(a), [x2, y2] = mid(b); return p.move(rect(-13, -13, 26, 26, c, `stroke="${C.ink}" stroke-width="4"`), [[t, shift(x1, y1), 'cubic-bezier(.5,0,.3,1)'], [t + 0.95, shift(x2, y2)]]).replace('<g class', `<g transform="translate(${x1} ${y1})" class`); }).join('');
  const bots = Object.entries(who).map(([k, [x, y, body, eyes]]) => { const got = sent.filter((s) => s[1] === k).map((s) => s[2] + 0.85).sort((a, b) => a - b).filter((t, i, l) => i === 0 || t - l[i - 1] > 0.45);
    return at(x, y, p.move(robot(body, eyes), got.flatMap((t) => [[t, shift(0, 0), 'cubic-bezier(.16,1,.3,1)'], [t + 0.16, shift(0, -14), 'cubic-bezier(.7,0,.84,0)'], [t + 0.36, shift(0, 0)]]))); }).join('');
  return webs + mail + bots;
});

/* ---------- Sanjaya: the wide one on top ---------- */
{
  const T = 11, p = picture(1200, H, 'Sanjaya, an AI command center for defense. A missile is tracked, the AI proposes a battery, an operator confirms, the missile is stopped.', T);
  const terrain = readFileSync(new URL('./terrain.svg', import.meta.url), 'utf8').replace(/^<svg[^>]*>|<\/svg>\s*$/g, '').replace(/stroke-opacity="([\d.]+)"/g, (_, o) => `stroke-opacity="${o < 0.1 ? 0.12 : Math.min(0.7, o * 2.2).toFixed(2)}"`);
  const bez = (a, c, b, t) => [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i]);
  const from = [1180, 6], bend = [1000, 40], hit = [900, 146], gun = [842, 330], gb = [838, 210], K = 8;
  const fly = (a, c, b, t0, t1, end) => [[t0, shift(...a), 'linear'], ...range(K).map((i) => [t0 + ((t1 - t0) * (i + 1)) / K, shift(...bez(a, c, b, (i + 1) / K)), 'linear']), [end, shift(...b)]];
  const draw = (d, len, c, t0, t1) => p.move(line(d, c, 5, `stroke-dasharray="${len}"`), [[t0, `stroke-dashoffset:${len}`, 'linear'], [t1, 'stroke-dashoffset:0'], [10.3, 'stroke-dashoffset:0;opacity:1'], [10.7, 'stroke-dashoffset:0;opacity:0']]);
  const show = (inner, t) => p.move(inner, [[t, 'opacity:0;transform:translateX(-18px)'], [t + 0.4, 'opacity:1;transform:translateX(0)'], [10.3, 'opacity:1;transform:translateX(0)'], [10.7, 'opacity:0;transform:translateX(0)']]);
  const mark = (x, y, c, name, dx, dy, kind = 'box', edge) => at(x, y, p.move((kind === 'box' ? rect(-15, -12, 30, 24, c) : `<circle r="15" fill="${c}"/>`) + rect(-4, -4, 8, 8, C.night) + text(name, edge ? -26 : 26, 8, 24, { weight: 'mono', fill: c, end: edge }), [[0, shift(0, 0), 'linear'], [T / 2, shift(dx, dy), 'linear'], [T, shift(0, 0)]]));
  const rings = [90, 180, 280].map((r) => `<circle cx="720" cy="322" r="${r}" fill="none" stroke="${C.ground}" stroke-opacity=".3" stroke-width="2"/>`).join('');
  const sweep = at(720, 322, p.move(`<path d="M0 0L280 0A280 280 0 0 0 263 -96Z" fill="${C.sky}" opacity=".17"/>` + line('M0 0H280', C.sky, 3, 'opacity=".7"'), [[0, 'transform:rotate(0deg)', 'linear'], [T, 'transform:rotate(720deg)']], { ease: 'linear' }).replace('transform-box:fill-box', ''));
  const map = `<g fill="none" stroke="#eef2ee">${at(480, -60, terrain, 0.62)}</g>` + rings + sweep + rect(712, 314, 16, 16, C.ground)
    + mark(690, 76, C.sky, 'DRONE', 44, 26, 'dot') + mark(1010, 300, C.yellow, 'DRONE', 40, -30, 'dot') + mark(934, 384, C.green, 'CAR', 70, -6) + mark(1052, 214, C.green, 'PERSON', -20, 12)
    + draw(`M${from}Q${bend} ${hit}`, 340, C.red, 0.3, 5.4) + draw(`M${gun}Q${gb} ${hit}`, 210, C.sky, 3.9, 5.4)
    + at(...gun, rect(-19, -15, 38, 30, C.night, `stroke="${C.sky}" stroke-width="4"`) + rect(-4, -8, 8, 16, C.sky))
    + p.move(`<path d="M0 -19L19 0L0 19L-19 0Z" fill="${C.red}"/>`, [...fly(from, bend, hit, 0.3, 5.4, 10.3), [10.7, shift(...from)]]).replace('<g class', `<g transform="translate(${hit})" class`)
    + at(...hit, p.move(`<circle r="38" fill="none" stroke="#fff" stroke-width="5"/>`, [[5.35, 'transform:scale(.1);opacity:0'], [5.45, 'transform:scale(.4);opacity:1'], [6, 'transform:scale(1);opacity:1'], [10.3, 'transform:scale(1);opacity:1'], [10.7, 'transform:scale(1);opacity:0']], { origin: 'center' }))
    + p.move(text('MISSILE', 846, 154, 26, { weight: 'mono', fill: C.red, end: true }), [[5.4, 'opacity:0'], [5.6, 'opacity:1'], [10.3, 'opacity:1'], [10.7, 'opacity:0']]);
  const log = show(chip('AI proposes battery 2', 36, 226, 31, C.accent, '#fff', { w: 400 }), 1.9) + show(chip('Operator confirms', 36, 286, 31, C.ground, C.ink, { w: 400 }), 3.1) + show(chip('Missile stopped', 38, 348, 31, C.night, C.ground, { w: 396, stroke: C.ground }), 5.7);
  save('sanjaya.svg', p.svg(rect(0, 0, 1200, H, C.night) + map + `<defs><linearGradient id="g"><stop offset=".62" stop-color="${C.night}"/><stop offset="1" stop-color="${C.night}" stop-opacity="0"/></linearGradient></defs>` + rect(0, 0, 720, H, 'url(#g)') + text('Sanjaya', 32, 118, 120, { fill: C.ground }) + text('AI command center for defense', 38, 176, 38, { weight: 500, fill: C.ground }) + log + rect(1.5, 1.5, 1197, H - 3, 'none', `stroke="${C.ground}" stroke-opacity=".28" stroke-width="3"`)));
}

/* ---------- Links ---------- */
for (const [name, label] of [['portfolio', 'Portfolio'], ['linkedin', 'LinkedIn'], ['huggingface', 'Hugging Face'], ['email', 'Email']]) {
  const p = picture(300, 100, label, 1), first = name === 'portfolio', last = name === 'email';
  save(`go-${name}.svg`, p.svg(rect(first ? 0 : 4, 0, first || last ? 296 : 292, 100, C.accent) + text(label, 150, 64, 41, { weight: 700, track: -0.03, fill: '#fff', mid: true })));
}
