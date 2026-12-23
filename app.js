{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
let calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- drawings ---------- */
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join('');
const wheel = (x, y, r, c = '') => `<g transform="translate(${x} ${y})"><g class="${c}"><circle r="${r}" fill="#0b1626" stroke="#fff" stroke-width="3"/><circle r="${r * .45}" fill="var(--orange)" stroke="#fff" stroke-width="2"/>${ring(5, a => `<path transform="rotate(${a})" d="M0 ${-r * .45}V${-r * .86}" stroke="#fff" stroke-width="2"/>`)}</g></g>`;
// side view, facing right, tyres touch y=0
const scooter = (body, c) => `<g stroke="#fff" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"><path d="M112 -62 124 -18" fill="none" stroke-width="5"/><path fill="${body}" d="M4 -44C2 -56 12 -62 26 -62L66 -60C72 -50 74 -38 80 -26L96 -26C100 -44 100 -64 104 -86L114 -90C119 -70 121 -52 116 -34L106 -14 62 -12C56 -30 34 -36 16 -34Z"/><path fill="#16212c" d="M12 -63C24 -73 50 -73 68 -69L70 -60 14 -61Z"/><path d="M106 -88 101 -98 90 -100M104 -94 114 -96" fill="none"/><path d="M116 -72 123 -70 121 -60 118 -61Z" fill="var(--orange)"/></g>${wheel(24, -17, 17, c)}${wheel(124, -17, 17, c)}`;
const groups = [
  ['On the move', 'Electric two-wheelers, petrol and hybrid two-wheelers, three-wheelers, light commercial vehicles, range extenders, micromobility, marine outboards', `<svg viewBox="-6 -106 156 112">${scooter('#1c8583', 'spin')}</svg>`],
  ['Work machines', 'Tow tractors, compact tractors and mowers, wheel loaders, forklifts, dumpers and mini-excavators, robots', `<svg viewBox="0 0 190 124"><g stroke="#fff" stroke-width="2.500" stroke-linejoin="round" fill="none"><path fill="#1d3c58" d="M8 98V62L22 54H56L68 76H112V98Z"/><path d="M46 54 56 12H98L112 76"/><path d="M124 6V106M132 6V106M124 22H132M124 44H132"/><path stroke-width="4" d="M134 104H184M134 74V104"/><path fill="#1c8583" d="M140 66H176V100H140Z"/><path d="M152 66V78H164V66"/></g>${wheel(34, 102, 18, 'spin')}${wheel(98, 104, 16, 'spin')}</svg>`],
  ['Industry', 'Conveyors, hoists and winches, mixers, extruders, pumps, compressors, textile machines, mining', `<svg viewBox="0 0 200 110"><g stroke="#fff" stroke-width="2.500" stroke-linejoin="round" fill="none"><rect x="6" y="52" width="188" height="32" rx="16"/><path d="M34 84V106M166 84V106"/><path fill="#1c8583" d="M36 22H66V50H36Z"/><path fill="#1d3c58" d="M88 30H112V50H88ZM134 14H168V50H134Z"/></g>${[22, 61, 100, 139, 178].map(x => wheel(x, 68, 11, 'spin')).join('')}</svg>`],
  ['Cooling', 'HVAC and chillers, refrigerated transport, data centres', `<svg viewBox="0 0 170 120"><g stroke="#fff" stroke-width="2.500" fill="none"><rect fill="#1d3c58" x="6" y="8" width="158" height="100" rx="5"/><circle fill="#0b1626" cx="62" cy="58" r="42"/><path d="M118 26H152M118 38H152M118 50H152M118 62H152M20 108V116M150 108V116"/></g><g class="spin"><circle cx="62" cy="58" r="38" fill="none"/>${ring(5, a => `<path transform="rotate(${a} 62 58)" d="M62 58C50 44 52 28 66 22 76 34 72 48 62 58Z" fill="var(--orange)" stroke="#fff" stroke-width="2"/>`)}</g></svg>`],
  ['Energy', 'Generators, small wind', `<svg viewBox="0 0 170 130"><g stroke="#fff" stroke-width="2.500" stroke-linejoin="round" fill="none"><path fill="#1d3c58" d="M80 52H90L94 126H76Z"/><path d="M20 126H150"/></g><g class="spin"><circle cx="85" cy="50" r="48" fill="none"/>${ring(3, a => `<path transform="rotate(${a} 85 50)" d="M85 50C78 38 80 16 86 3 92 18 92 38 85 50Z" fill="#fff"/>`)}<circle cx="85" cy="50" r="6" fill="var(--orange)" stroke="#fff" stroke-width="2"/></g></svg>`]];
$('#groups').innerHTML = groups.map(([n, t, s]) => `<div>${s.replace('<svg', '<svg aria-hidden="true"')}<h3>${n}</h3><p>${t}</p></div>`).join('');

/* ---------- two scooters, one road: a hill for the first half, then a fast flat ---------- */
const ROAD = 'M0 150H120C190 150 220 142 260 128L500 44C540 30 570 28 620 28H1200';
const arc = (a, b) => { const p = d => `${(-50 * Math.cos(d * 3.1416)).toFixed(1)} ${(-50 * Math.sin(d * 3.1416)).toFixed(1)}`; return `M${p(a)}A50 50 0 0 1 ${p(b)}`; };
// hill and flat are travel speeds; say(where) gives the motor's place on the dial (0 slow, 0.5 sweet spot, 1 flat out) and the words
const lanes = [
  { col: '#5c6b7a', line: '#a9b8c6', hill: .36, flat: .6, say: w => [[.4, 'Setting off'], [.12, 'Struggling on the hill'], [.93, 'At its limit, can\u2019t go faster'], [.93, 'At its limit, can\u2019t go faster']][w] },
  { col: '#1c8583', line: '#ff5a1f', hill: .75, flat: 1, say: w => [[.5, 'In its sweet spot'], [.46, 'In its sweet spot'], [.54, 'In its sweet spot'], [.5, 'Arrived first']][w] }].map((l, i) => {
  const el = $$('.lane')[i]; el.firstElementChild.insertAdjacentHTML('beforeend', `<div class="dial"><svg viewBox="-58 -58 116 66" aria-hidden="true"><g fill="none" stroke-width="11"><path d="${arc(0, 1)}" stroke="#3a4b5c"/><path d="${arc(.36, .64)}" stroke="#35b3ae"/></g><path class="n" d="M-3 0 0 -46 3 0Z" fill="#fff"/><circle r="6" fill="#fff"/></svg><div><span>Motor speed</span><b></b></div></div>`);
  el.insertAdjacentHTML('beforeend', `<svg viewBox="0 -78 1200 236" aria-hidden="true"><path d="${ROAD}" fill="none" stroke="#5f7488" stroke-width="3"/><path class="done" d="${ROAD}" fill="none" stroke="${l.line}" stroke-width="5" stroke-linecap="round"/><g>${scooter(l.col, 'w')}</g></svg>`);
  const s = el.lastElementChild; return { ...l, p: s.querySelector('path'), done: s.querySelector('.done'), g: s.querySelector('g'), w: [...s.querySelectorAll('.w')], n: el.querySelector('.n'), b: el.querySelector('b'), at: .4 };
});
const TOP = 640, LAP = 1 / .36 + 1 / .6 + .8; // path length where the hill ends; one lap plus a pause at the end
function race(t, dt) {
  const q = t / 2.2 % LAP;
  for (const l of lanes) { const len = l.p.getTotalLength() - 150, th = 1 / l.hill, d = q < th ? TOP * q * l.hill : Math.min(len, TOP + (len - TOP) * (q - th) * l.flat), a = l.p.getPointAtLength(d + 24), b = l.p.getPointAtLength(d + 124);
    l.g.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 57.3}) translate(-24 -1)`); l.done.setAttribute('stroke-dasharray', `${d + 24} 2000`); l.w.forEach(w => w.setAttribute('transform', `rotate(${d / 17 * 57.3})`));
    const [to, words] = l.say(d < 90 ? 0 : d < 560 ? 1 : d < len ? 2 : 3); l.at = dt ? l.at + (to - l.at) * Math.min(1, dt * 5) : to; l.n.setAttribute('transform', `rotate(${(l.at - .5) * 180})`); if (l.b.textContent !== words) l.b.textContent = words; }
}

/* ---------- the disc from above ---------- */
function discView(svg, box) {
  svg.setAttribute('viewBox', box);
  svg.innerHTML = `<g class="d"><circle r="99" fill="#d3dbe2" stroke="#fff" stroke-width="1.500"/>${[84, 66, 48, 32].map(r => `<circle r="${r}" fill="none" stroke="#b4c0ca" stroke-width=".8"/>`).join('')}${ring(6, a => `<path transform="rotate(${a})" d="M0 -21V-97" stroke="#8d9ba8" stroke-width="1.200"/>`)}<circle r="17" fill="#22313f" stroke="#fff"/>${ring(4, a => `<circle transform="rotate(${a})" cy="-12" r="1.800" fill="#d3dbe2"/>`)}<circle r="6" fill="#0b1626" stroke="#fff"/></g><circle class="t" fill="none" stroke="#ff5a1f" stroke-width="2" stroke-dasharray="5 4"/><g class="r"><rect x="2" y="-8" width="118" height="16" rx="2" fill="#8296a8" stroke="#fff"/><g class="s" stroke="#22313f" stroke-width="1.500"></g><rect x="-2.500" y="-18" width="5" height="36" rx="1" fill="#ff5a1f" stroke="#fff"/></g>`;
  const d = svg.querySelector('.d'), t = svg.querySelector('.t'), r = svg.querySelector('.r'), s = svg.querySelector('.s'); let a = 0, b = 0;
  return (ratio, dt) => { b += dt * 5; a += dt * 5 / ratio; const R = ratio * 18; d.setAttribute('transform', `rotate(${a * 57.3})`); t.setAttribute('r', R); r.setAttribute('transform', `translate(${R} 0)`);
    s.innerHTML = [0, 1, 2, 3].map(i => { const q = (b / 2 + i * .7854) % 3.1416; return `<path d="M10 ${(-8 * Math.cos(q)).toFixed(2)}H112" opacity="${Math.sin(q).toFixed(2)}"/>`; }).join(''); };
}
function beltView(svg) {
  svg.setAttribute('viewBox', '-70 -72 320 144');
  const pulley = x => `<g transform="translate(${x} 0)"><g class="p"><circle r="62" fill="#38505f" stroke="#fff" stroke-width="1.500"/>${ring(6, a => `<path transform="rotate(${a})" d="M0 -16V-58" stroke="#8fa5b1" stroke-width="1.500"/>`)}<circle r="12" fill="#0b1626" stroke="#fff"/></g></g>`;
  svg.innerHTML = pulley(0) + pulley(180) + '<path class="b" fill="none" stroke="#14181c" stroke-width="13"/><path class="b" fill="none" stroke="#6d7a84" stroke-width="7" stroke-dasharray="2 7"/>';
  const p = svg.querySelectorAll('.p'), b = svg.querySelectorAll('.b'), an = [0, 0]; let off = 0;
  return (k, dt) => { const r = [mix(24, 52, k), mix(52, 24, k)], nx = (r[0] - r[1]) / 180, ny = Math.sqrt(1 - nx * nx), v = 110; off -= v * dt;
    const q = (i, s) => `${(i * 180 + r[i] * nx).toFixed(2)} ${(s * r[i] * ny).toFixed(2)}`, big = i => (i ? nx < 0 : nx > 0) ? 1 : 0;
    const path = `M${q(0, -1)}L${q(1, -1)}A${r[1]} ${r[1]} 0 ${big(1)} 1 ${q(1, 1)}L${q(0, 1)}A${r[0]} ${r[0]} 0 ${big(0)} 1 ${q(0, -1)}Z`;
    b.forEach(e => e.setAttribute('d', path)); b[1].setAttribute('stroke-dashoffset', off); p.forEach((e, i) => { an[i] += v / r[i] * dt; e.setAttribute('transform', `rotate(${an[i] * 57.3})`); }); };
}
// two meshing gears; the stepped gearbox swaps to the next pair every two seconds
function gearView(svg, pairs) {
  svg.setAttribute('viewBox', '-70 -72 320 144');
  const gear = n => { const r = n * 4, h = Math.PI / n; return `<path fill="#d3dbe2" stroke="#fff" stroke-width="1.500" stroke-linejoin="round" d="M${Array.from({ length: n }, (_, i) => [[-.75, -5], [-.35, 4], [.35, 4], [.75, -5]].map(([o, e]) => { const a = i * 2 * h + o * h; return `${((r + e) * Math.cos(a)).toFixed(1)} ${((r + e) * Math.sin(a)).toFixed(1)}`; }).join('L')).join('L')}Z"/><path d="M${10 - r} 0H-10M10 0H${r - 10}M0 ${10 - r}V-10M0 10V${r - 10}" stroke="#8d9ba8" stroke-width="2"/><circle r="9" fill="var(--ink)" stroke="#fff"/>`; };
  svg.innerHTML = pairs.map(([a, b]) => `<g transform="translate(${90 - (a + b) * 2} 0)"><g>${gear(a)}</g><g transform="translate(${(a + b) * 4} 0)"><g>${gear(b)}</g></g></g>`).join('');
  const g = [...svg.children]; let t = 0;
  return dt => { t += dt; g.forEach((e, i) => { const [a, b] = pairs[i]; e.style.display = i === Math.floor(t / 2) % pairs.length ? '' : 'none'; e.firstChild.setAttribute('transform', `rotate(${t * 70})`); e.lastChild.firstChild.setAttribute('transform', `rotate(${180 + 180 / b - t * 70 * a / b})`); }); };
}
const drawG1 = gearView($('#g1'), [[9, 17]]), drawG2 = gearView($('#g2'), [[9, 17], [13, 13], [17, 9]]), drawG3 = beltView($('#g3')), drawG4 = discView($('#g4'), '-104 -104 330 208');
const drawToka = discView($('#toka'), '-104 -104 330 208'), drawBelt = beltView($('#belt'));

/* ---------- one loop, drawing only what is on screen ---------- */
const seen = new Set(), io = new IntersectionObserver(x => x.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target.id))); ['race', 'toka', 'belt', 'g1', 'g2', 'g3', 'g4', 'how', 'track'].forEach(i => io.observe($('#' + i)));
let last = 0, clock = 0;
function frame(now, once) {
  const dt = calm ? 0 : Math.min(.05, (now - last) / 1000); last = now; clock += dt; const wave = .5 - .5 * Math.cos(clock * .7);
  if (once || seen.has('race')) race(calm ? 4 : clock, dt);
  if (once || seen.has('toka') || seen.has('belt')) { drawToka(mix(5.16, 1.38, wave), dt); drawBelt(wave, dt); }
  if (seen.has('how')) technology();
  if (seen.has('track')) journey();
  if (once || ['g1', 'g2', 'g3', 'g4'].some(i => seen.has(i))) { drawG1(dt); drawG2(dt); drawG3(wave, dt); drawG4(mix(5.16, 1.38, wave), dt); }
}
/* ---------- technology page: one rendered clip of the real transmission per step ---------- */
const how = $('#how'), clips = $$('.stage video'), steps = $$('.how li'), slide = $('#ratio'), ASSEMBLED = 4; let hstep = -1, held = false; // the first clip loops from the moment the parts are together
const openClips = () => { clips[0].currentTime = 0; clips.forEach(v => { if (!v.src) { v.preload = 'auto'; v.src = `clips/${v.dataset.clip}.mp4`; } }); };
clips[0].onended = () => { clips[0].currentTime = ASSEMBLED; clips[0].play(); };
slide.oninput = () => { const v = clips[2]; held = true; v.pause(); if (v.duration) v.currentTime = v.duration * Math.acos(slide.value / 50 - 1) / 6.2832; };
slide.onchange = () => { held = false; if (!calm) clips[2].play().catch(() => {}); };
steps.forEach((li, i) => li.querySelector('button').onclick = () => scrollTo({ top: how.offsetTop - 68 + (how.offsetHeight - innerHeight + 68) * (i + 1.5) / 5, behavior: calm ? 'instant' : 'smooth' }));
const bar = (id, v) => $(id).style.setProperty('--v', v);
function technology() {
  const r = how.getBoundingClientRect(), n = Math.min(4, Math.floor(clamp((68 - r.top) / (r.height - innerHeight + 68)) * 5));
  if (n !== hstep) { hstep = n; held = false; steps.forEach((li, i) => { const o = i === n - 1; li.classList.toggle('on', o); li.querySelector('button').setAttribute('aria-expanded', o); li.lastElementChild.inert = !o; });
    clips.forEach((v, i) => { v.classList.toggle('on', i === n); if (i === n && !calm) v.play().catch(() => {}); else v.pause(); }); if (calm) clips[0].currentTime = ASSEMBLED; }
  const t = clips[n].currentTime / (clips[n].duration || 1), w = .5 + .5 * Math.cos(t * 6.2832);
  if (n === 2) { if (!held) slide.value = 100 * w; bar('#pull', slide.value / 100); bar('#fast', 1 - slide.value / 100); }
  if (n === 3) { bar('#push', 1 - w); bar('#grip', 1 - w); }
}
/* ---------- journey: a nut runs down a screw as you scroll ---------- */
const track = $('#track'), nut = $('#nut'), stops = $$('.track li'); let nutAt = 0;
function journey() {
  const r = track.getBoundingClientRect(), y = r.height * clamp((innerHeight * .35 - r.top) / (r.height * .9)); nutAt += (y - nutAt) * (calm ? 1 : .16);
  nut.style.transform = `translate(-50%, ${(nutAt - 24).toFixed(1)}px)`;
  // the three or four sides of the hexagon that face the reader
  nut.innerHTML = [0, 1, 2, 3, 4, 5].map(i => { const p = nutAt / 34 + i * 1.0472, q = p + 1.0472, x0 = -38 * Math.cos(p), x1 = -38 * Math.cos(q), f = Math.sin(p + .5236); return x1 > x0 + .5 ? `<path d="M${x0.toFixed(1)} -20H${x1.toFixed(1)}V20H${x0.toFixed(1)}Z" fill="hsl(16 100% ${(38 + 24 * f).toFixed(0)}%)" stroke="#fff" stroke-width="1.500"/>` : ''; }).join('');
  let cur = stops[0]; stops.forEach(li => { const on = li.offsetTop <= nutAt + 30; li.classList.toggle('on', on); if (on) cur = li; }); if ($('#year').textContent !== cur.dataset.y) $('#year').textContent = cur.dataset.y;
}
$$('.brg').forEach(s => s.innerHTML = `<circle r="97" fill="#e4eaee" stroke="#fff" stroke-width="2"/><circle r="80" fill="#0b2f33"/><g class="balls">${ring(12, a => `<circle transform="rotate(${a})" cy="-68" r="11" fill="#fff" stroke="#8fa9ab" stroke-width="2"/>`)}</g><circle r="56" fill="#ff5a1f" stroke="#fff" stroke-width="2"/><text y="15" text-anchor="middle" font-size="42" font-weight="600" fill="#0b1626">${s.dataset.i}</text>`);
$$('.filt button').forEach(b => b.onclick = () => { $$('.filt button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.news li').forEach(l => l.hidden = b.dataset.f && l.dataset.k !== b.dataset.f); });
const hero = $('#hero'), film = $('#film');
frame(0, true); (function loop(t) { frame(t); requestAnimationFrame(loop); })(0);

/* ---------- opening film: headline first, film when it has arrived, headline again ---------- */
const fb = $('#fb'), label = t => { fb.hidden = false; fb.lastElementChild.textContent = t; }, atTop = () => now === 'home' && scrollY < innerHeight / 3;
let ready = null;
const stop = () => { film.pause(); hero.classList.remove('play'); label('Watch the film'); };
const start = async () => { label('Loading the film'); try { film.src ||= await (ready ??= load()); film.currentTime = 0; hero.classList.add('play'); label('Skip the film'); await film.play(); } catch { ready = null; stop(); } };
// shortcut: the whole film (about 19 MB) is fetched before it plays; stream a lighter copy if visitors on slow connections wait too long
async function load() { const r = await fetch('film.mp4'); if (!r.ok) throw Error(r.status); const size = +r.headers.get('content-length') || 20164771, parts = [], rd = r.body.getReader(); for (let got = 0, c; !(c = await rd.read()).done;) { parts.push(c.value); got += c.value.length; label(`Loading the film ${Math.min(99, Math.round(got / size * 100))}%`); } return URL.createObjectURL(new Blob(parts, { type: 'video/mp4' })); }
// the film's own last scene (from 23.3 s) is replaced by the real headline, facts and buttons underneath
film.ontimeupdate = () => { if (film.currentTime >= 23.2 && hero.classList.contains('play')) stop(); };
film.onended = stop;
fb.onclick = () => { if (hero.classList.contains('play')) stop(); else start(); };

/* ---------- pages, with the roller between them ---------- */
const roller = $('#roller'), pages = $$('.page');
roller.innerHTML = `<circle r="98" fill="#e4eaee" stroke="#fff" stroke-width="2"/><circle r="90" fill="none" stroke="#a9b8c4" stroke-width="2"/><circle r="76" fill="#ff5a1f"/><circle r="68" fill="#12233a"/>${ring(16, a => `<circle transform="rotate(${a})" cy="-57" r="8" fill="#f4f7f9" stroke="#8296a8" stroke-width="2"/>`)}<circle r="46" fill="#c3d0db" stroke="#fff" stroke-width="2"/><circle r="30" fill="#12233a"/><path d="M-6 -36H6V-24H-6Z" fill="#12233a"/>`;
let now = null, busy = false;
const want = () => { const h = location.hash.slice(1); return document.getElementById('p-' + h) ? h : 'home'; };
const pageOf = n => $('#p-' + n);
async function go() {
  const n = want(); setMenu(false); if (busy || n === now) return; busy = true; const old = now && pageOf(now), el = pageOf(n);
  hstep = -1; clips.forEach(v => v.pause()); if (n === 'technology') openClips();
  if (old && old !== el && !calm) {
    if (hero.classList.contains('play')) stop();
    const d = roller.clientWidth || Math.min(innerHeight * .26, innerWidth * .34), r = d / 2, W = innerWidth, o = { duration: 950, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'both' };
    el.hidden = false; el.classList.add('coming'); roller.style.visibility = 'visible';
    const at = x => `translate(${x - r}px,-50%) rotate(${x / r}rad)`;
    const a = [el.animate([{ clipPath: `inset(0 ${W + r}px 0 0)` }, { clipPath: `inset(0 ${-r}px 0 0)` }], o), roller.animate([{ transform: at(-r) }, { transform: at(W + r) }], o)];
    await Promise.allSettled(a.map(x => x.finished)); a.forEach(x => x.cancel()); el.classList.remove('coming'); roller.style.visibility = '';
  }
  pages.forEach(p => p.hidden = p !== el); now = n; scrollTo({ top: 0, behavior: 'instant' });
  $$('#menu a').forEach(a => a.hash === '#' + n ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); if (old) el.querySelector('h1').focus({ preventScroll: true }); busy = false;
  if (want() !== now) go();
}
const mb = $('#mb'); function setMenu(o) { $('#menu').classList.toggle('open', o); mb.setAttribute('aria-expanded', o); mb.lastElementChild.textContent = o ? 'Close' : 'Menu'; }
mb.onclick = () => setMenu(!$('#menu').classList.contains('open'));
// contact and skip links scroll on the page you are on, they do not change page
document.addEventListener('click', e => { const h = e.target.closest?.('a[href^="#"]')?.hash; if (h === '#contact' || h === '#main') { e.preventDefault(); setMenu(false); $(h).scrollIntoView({ behavior: calm ? 'instant' : 'smooth' }); (h === '#main' ? $(h) : $('#nm')).focus({ preventScroll: true }); } });
history.scrollRestoration = 'manual'; addEventListener('hashchange', go); go();

const setCalm = c => { calm = c; hstep = -1; document.body.classList.toggle('calm', c); $('#calm').setAttribute('aria-pressed', c); $('#calm').textContent = c ? 'Play motion' : 'Pause motion'; }; setCalm(calm); $('#calm').onclick = () => setCalm(!calm);
if (calm || now !== 'home') label('Watch the film'); else (async () => { try { await new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r)); film.src = await (ready = load()); if (atTop() && !calm) start(); else label('Watch the film'); } catch { ready = null; fb.hidden = true; } })();

/* ---------- contact ---------- */
const mail = () => ({ s: ['TokaTrac enquiry', $('#org').value.trim()].filter(Boolean).join(' – '), b: `${$('#msg').value}\n\n${$('#nm').value}\n${$('#org').value}`.trim() }), sent = t => $('#sent').textContent = t;
$('#ask').onsubmit = e => { e.preventDefault(); const m = mail(); location.href = `mailto:bruce@toka.technology?subject=${encodeURIComponent(m.s)}&body=${encodeURIComponent(m.b)}`; sent('Your email app should open with this message. If it does not, copy it and send it to bruce@toka.technology.'); };
$('#copy').onclick = async () => { const m = mail(); try { await navigator.clipboard.writeText(`To: bruce@toka.technology\nSubject: ${m.s}\n\n${m.b}`); sent('Copied. Paste it into an email to bruce@toka.technology.'); } catch { sent('Copying is blocked here. Please write to bruce@toka.technology.'); } };
}
