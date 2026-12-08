// P-521 / C512 curve explorer. External file because the page CSP forbids inline scripts.
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const DPR = () => Math.min(window.devicePixelRatio || 1, 2);
function fit(c) { const r = c.getBoundingClientRect(), d = DPR(), ar = c.height / c.width;
  c.width = Math.round(r.width * d); c.height = Math.round(r.width * ar * d); const g = c.getContext('2d'); g.setTransform(d,0,0,d,0,0); return { g, w: r.width, h: r.width * ar }; }
const evtPos = (c, e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
function bindHover(c, fn) { const h = e => fn(evtPos(c, e)); c.addEventListener('pointermove', h); c.addEventListener('pointerdown', h); }
const fmt = (v, d=4) => (Math.abs(v) < 1e-12 ? 0 : v).toFixed(d);
const md = (a, m) => ((a % m) + m) % m;
const isPrime = n => { if (n < 2) return false; for (let d = 2; d*d <= n; d++) if (n % d === 0) return false; return true; };

const P521_B = 0x0051953eb9618e1c9a1f929a21a0b68540eea2da725b99b315f3b8b489918ef109e156193951ec7e937b1652c0bd3bb1bf073573df883d2c34f1ef451fd46b503f00n;
const CURVES = {
  p521: {
    name: 'P-521', title: 'P-521 Curve Explorer', a: -3, bBig: P521_B, bits: 521, data: '/content/p521-explorer/p521_points.json', hexLen: 132,
    intro: 'NIST P-521, <span class="eq">y² = x³ − 3x + b</span> over <span class="eq">p = 2⁵²¹ − 1</span>, three ways: its shape over the real numbers, its equation reduced modulo a small prime, and the real curve itself. Hover or tap any plot to read exact values.',
    realH: 'The shape of y² = x³ − 3x + b', realBadge: true,
    realL: 'P-521\'s b is a 521-bit number, far too large to plot, so this panel shows the same a = −3 family with a small b you can drag. When |b| < 2 the real curve splits into two pieces (an oval and a branch); at |b| = 2 it becomes singular. P-521 itself has one piece.',
    toyL: 'Here the equation is P-521\'s own, reduced mod a small prime: a = −3 and b = (P-521\'s b) mod p. There is no smooth line, only the integer pairs (x, y) that satisfy it. When the point count is prime, every point is k·G for exactly one k.',
    primes: [ {p:137}, {p:359}, {p:503, note:'with P-521\'s b, this curve has exactly 521 points'}, {p:739}, {p:1019}, {p:67, note:'point count is not prime here, so G may not reach every point'} ],
    defaultPrime: 503,
    bigTag: '3 · the real P-521', bigH: 'P-521: the first 200 multiples of NIST\'s G',
    bigL: 'P-521 has about 2⁵²¹ points, far too many to draw, so this shows G, 2G, … 200G using NIST\'s published base point. Each dot sits at (x / p, y / p), its position inside the field. The scatter looks random, which is the point: nothing about kG\'s position reveals k.',
    statsHtml: d => `<span>p = <strong>2⁵²¹ − 1</strong></span><span>n = <strong>521-bit prime</strong>, cofactor 1</span><span>G = <strong>NIST base point</strong></span><span>showing <strong>1·G … 200·G</strong></span>`,
  },
  c512: {
    name: 'C512', title: 'C512 Curve Explorer', a: 0, b: 7, bits: 512, data: '/content/p521-explorer/c512_points.json', hexLen: 128,
    intro: 'Bitcoin\'s equation <span class="eq">y² = x³ + 7</span> over the 512-bit prime <span class="eq">p = 2⁵¹² − 521577</span>, three ways: as a smooth curve over the real numbers, as a scatter of points over a small prime, and as the 512-bit curve. Hover or tap any plot to read exact values.',
    realH: 'The shape you usually see drawn', realBadge: false,
    realL: 'Over the reals y² = x³ + 7 is one smooth branch, symmetric about the x-axis, starting at x = −∛7 ≈ −1.913. Move along it to read coordinates.',
    toyL: 'Modulo a prime p there is no smooth line, only the integer pairs (x, y) with y² ≡ x³ + 7. When the point count is prime, every point is k·G for exactly one k.',
    primes: [ {p:67}, {p:211}, {p:349}, {p:733}, {p:991},
      {p:101, note:'p ≡ 2 mod 3: supersingular, exactly p + 1 points (the 2⁵¹² − 569 failure in miniature)'},
      {p:127, note:'anomalous: point count equals p, which Smart\'s attack breaks in polynomial time'} ],
    defaultPrime: 211,
    bigTag: '3 · the 512-bit curve', bigH: 'C512: the first 200 multiples of G',
    bigL: 'Over a 512-bit prime there are about 2⁵¹² points, so this shows G, 2G, … 200G. Each dot sits at (x / p, y / p), its position inside the field. Nothing about kG\'s position reveals k.',
    statsHtml: d => `<span>p = <strong>2⁵¹² − 521577</strong></span><span>n = <strong>512-bit prime</strong>, cofactor 1</span><span>G = <strong>(1, y)</strong> (our rule)</span><span>showing <strong>1·G … 200·G</strong></span>`,
  },
};
let C = CURVES.p521;
const dataCache = {};

/* ---------- 1. real curve ---------- */
const real = { x0: -2.6, x1: 4.2, y0: -9.5, y1: 9.5, hover: null, b: 1 };
const realA = () => C.a, realB = () => C === CURVES.p521 ? real.b : 7;
const f = x => x*x*x + realA()*x + realB();
function roots() { const r = []; const N = 4000; let prev = f(real.x0);
  for (let i = 1; i <= N; i++) { const x = real.x0 + i*(real.x1 - real.x0)/N, v = f(x); if (prev < 0 !== v < 0) { let lo = x - (real.x1-real.x0)/N, hi = x;
      for (let j = 0; j < 50; j++) { const m = (lo+hi)/2; (f(lo) < 0) !== (f(m) < 0) ? hi = m : lo = m; } r.push((lo+hi)/2); } prev = v; } return r; }
function drawReal() {
  const c = document.getElementById('cReal'), { g, w, h } = fit(c), pad = 34;
  const sx = x => pad + (x - real.x0) / (real.x1 - real.x0) * (w - 2*pad), sy = y => h - pad - (y - real.y0) / (real.y1 - real.y0) * (h - 2*pad);
  real.sy = sy; real.ix = px => real.x0 + (px - pad) / (w - 2*pad) * (real.x1 - real.x0);
  g.clearRect(0,0,w,h); g.font = `11px ${css('--font-mono')}`; g.fillStyle = css('--muted'); g.lineWidth = 1; g.strokeStyle = css('--grid');
  for (let x = -2; x <= 4; x++) { g.beginPath(); g.moveTo(sx(x), pad/2); g.lineTo(sx(x), h-pad); g.stroke(); g.fillText(x, sx(x)-3, h-pad+16); }
  for (let y = -8; y <= 8; y += 4) { g.beginPath(); g.moveTo(pad, sy(y)); g.lineTo(w-pad/2, sy(y)); g.stroke(); g.fillText(y, 4, sy(y)+4); }
  g.strokeStyle = css('--axis'); g.beginPath(); g.moveTo(sx(0), pad/2); g.lineTo(sx(0), h-pad); g.moveTo(pad, sy(0)); g.lineTo(w-pad/2, sy(0)); g.stroke();
  g.strokeStyle = css('--curve'); g.lineWidth = 2.2;
  const N = 1400, segs = []; let cur = null;
  for (let i = 0; i <= N; i++) { const x = real.x0 + i*(real.x1-real.x0)/N, v = f(x);
    if (v >= 0 && Math.sqrt(v) <= real.y1) { (cur ||= []).push(x); } else if (cur) { segs.push(cur); cur = null; } }
  if (cur) segs.push(cur);
  const rs = roots();
  for (const seg of segs) { // extend segment ends to exact roots so pieces close up
    const lo = rs.find(r => Math.abs(r - seg[0]) < 0.01), hi = rs.find(r => Math.abs(r - seg[seg.length-1]) < 0.01);
    const xs = [...(lo !== undefined ? [lo] : []), ...seg, ...(hi !== undefined ? [hi] : [])];
    for (const s of [1, -1]) { g.beginPath(); xs.forEach((x, i) => { const y = s*Math.sqrt(Math.max(0, f(x))); i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)); }); g.stroke(); } }
  if (real.hover) { const { x, y } = real.hover; g.fillStyle = css('--hot');
    for (const yy of [y, -y]) { g.beginPath(); g.arc(sx(x), sy(yy), yy === y ? 5.5 : 3.5, 0, 7); g.fill(); } }
  const disc = 4*realA()**3 + 27*realB()**2;
  g.fillStyle = css('--muted'); g.fillText(`4a³ + 27b² = ${fmt(disc, 2)}${Math.abs(disc) < 1e-9 ? '  (singular)' : disc < 0 ? '  (two real pieces)' : '  (one real piece)'}`, pad + 6, pad/2 + 10);
}
bindHover(document.getElementById('cReal'), ({ x: px, y: py }) => {
  let x = Math.max(real.x0, Math.min(real.x1, real.ix(px)));
  if (f(x) < 0) { // snap to the nearest x where the curve exists
    let best = null; for (let i = 0; i <= 2000; i++) { const t = real.x0 + i*(real.x1-real.x0)/2000; if (f(t) >= 0 && (best === null || Math.abs(t - x) < Math.abs(best - x))) best = t; } x = best; }
  let y = Math.sqrt(Math.max(0, f(x))); if (y > real.y1) return;
  const up = py < real.sy(0); real.hover = { x, y: up ? y : -y };
  document.getElementById('rReal').innerHTML = `x = <b>${fmt(x)}</b> · y = <b>${fmt(up ? y : -y)}</b> <span class="k">(mirror y = ${fmt(up ? -y : y)}; x³ ${realA() ? '− 3x ' : ''}+ ${fmt(realB(), 2)} = ${fmt(f(x))})</span>`;
  drawReal();
});
function setupRealCtl() {
  const ctl = document.getElementById('realCtl'); ctl.innerHTML = '';
  if (C.realBadge) { ctl.innerHTML = `<label for="bSlider">b = <span id="bVal">${real.b.toFixed(2)}</span> <input id="bSlider" type="range" min="-4" max="4" step="0.05" value="${real.b}"></label>`;
    document.getElementById('bSlider').oninput = e => { real.b = +e.target.value; document.getElementById('bVal').textContent = real.b.toFixed(2); real.hover = null; drawReal(); }; }
}

/* ---------- 2. toy field ---------- */
function inv(a, m) { let [r0, r1, s0, s1] = [md(a, m), m, 1, 0]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q*r1]; [s0, s1] = [s1, s0 - q*s1]; } return md(s0, m); }
function ecAdd(P, Q, p, a) { if (!P) return Q; if (!Q) return P; const [x1,y1] = P, [x2,y2] = Q;
  if (x1 === x2 && md(y1 + y2, p) === 0) return null;
  const l = x1 === x2 && y1 === y2 ? md((3*x1*x1 + a) * inv(2*y1, p), p) : md((y2 - y1) * inv(x2 - x1, p), p);
  const x3 = md(l*l - x1 - x2, p); return [x3, md(l*(x1 - x3) - y1, p)]; }
const toy = { cur: null, hover: null };
function buildToy(p) {
  const a = md(C.a, p), b = C.bBig !== undefined ? Number(C.bBig % BigInt(p)) : md(C.b, p);
  const roots = new Map(); for (let y = 0; y < p; y++) { const s = y*y % p; if (!roots.has(s)) roots.set(s, []); roots.get(s).push(y); }
  const pts = []; for (let x = 0; x < p; x++) for (const y of roots.get(md(x*x*x + a*x + b, p)) || []) pts.push([x, y]);
  const order = pts.length + 1, x0 = pts[0][0];
  const G = pts.find(P => P[0] === x0 && P[1] % 2 === 0) || pts[0];
  const kOf = new Map(); let P = G, k = 1; while (P && k <= order) { kOf.set(P[0] + ',' + P[1], k); P = ecAdd(P, G, p, a); k++; }
  return { p, a, b, pts, order, G, kOf, gOrd: k, prime: isPrime(order) };
}
function drawToy() {
  const t = toy.cur, c = document.getElementById('cToy'), { g, w, h } = fit(c), pad = 36, p = t.p;
  const s = (w - 2*pad) / (p - 1 || 1); toy.map = { pad, s, h };
  const X = x => pad + x*s, Y = y => h - pad - y*s;
  g.clearRect(0,0,w,h); g.font = `11px ${css('--font-mono')}`; g.fillStyle = css('--muted');
  g.strokeStyle = css('--grid'); g.lineWidth = 1; const step = p > 400 ? 200 : p > 150 ? 50 : 10;
  for (let v = 0; v < p; v += step) { g.beginPath(); g.moveTo(X(v), pad/2); g.lineTo(X(v), h-pad); g.moveTo(pad, Y(v)); g.lineTo(w-pad/2, Y(v)); g.stroke(); g.fillText(v, X(v)-4, h-pad+16); if (v) g.fillText(v, 2, Y(v)+4); }
  g.strokeStyle = css('--axis'); g.setLineDash([4,4]); g.beginPath(); g.moveTo(pad, Y(p/2)); g.lineTo(w-pad/2, Y(p/2)); g.stroke(); g.setLineDash([]);
  const r = p > 600 ? 1.9 : p > 250 ? 2.6 : 3.6; g.fillStyle = css('--pt');
  for (const [x, y] of t.pts) { g.beginPath(); g.arc(X(x), Y(y), r, 0, 7); g.fill(); }
  g.fillStyle = css('--curve'); g.beginPath(); g.arc(X(t.G[0]), Y(t.G[1]), r + 3, 0, 7); g.fill(); g.fillText('G', X(t.G[0]) + 8, Y(t.G[1]) - 6);
  if (toy.hover) { const [x, y] = toy.hover; g.strokeStyle = css('--hot'); g.lineWidth = 2; g.beginPath(); g.arc(X(x), Y(y), r + 4, 0, 7); g.stroke();
    g.fillStyle = css('--hot'); g.beginPath(); g.arc(X(x), Y(md(-y, p)), r + 1, 0, 7); g.fill(); }
}
function selectToy(p) {
  toy.cur = buildToy(p); toy.hover = null; const t = toy.cur, info = C.primes.find(q => q.p === p) || {};
  document.querySelectorAll('#primeBtns button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.p === p)));
  const eqn = C === CURVES.p521 ? `y² = x³ − 3x + ${t.b} (mod ${p})` : `y² = x³ + 7 (mod ${p})`;
  document.getElementById('toyStats').innerHTML = `<span><strong>${eqn}</strong></span><span>points incl. ∞ = <strong>${t.order}</strong> ${t.prime ? '(prime)' : '(not prime)'}</span><span>G = <strong>(${t.G})</strong>, order ${t.gOrd}</span>` + (info.note ? `<span class="flag">${info.note}</span>` : '');
  document.getElementById('rToy').textContent = 'Hover a dot to see its coordinates and which multiple of G it is. The dashed line is y = p/2: every point has a mirror (x, p − y).';
  drawToy();
}
bindHover(document.getElementById('cToy'), ({ x: px, y: py }) => {
  const t = toy.cur, { pad, s, h } = toy.map; let best = null, bd = 1e9;
  for (const P of t.pts) { const d = (pad + P[0]*s - px)**2 + (h - pad - P[1]*s - py)**2; if (d < bd) { bd = d; best = P; } }
  if (!best || bd > 900) return; toy.hover = best; const [x, y] = best, k = t.kOf.get(x + ',' + y), my = md(-y, t.p);
  document.getElementById('rToy').innerHTML = `(x, y) = <b>(${x}, ${y})</b> · ${k ? `this is <b>${k}·G</b>` : '<span class="flag">not a multiple of G</span> (G generates only part of the group)'} <span class="k">· check: y² mod p = ${y*y % t.p}, x³ ${t.a ? '− 3x ' : ''}+ ${t.b} mod p = ${md(x*x*x + t.a*x + t.b, t.p)} · mirror (${x}, ${my})${t.kOf.get(x + ',' + my) ? ' = ' + t.kOf.get(x + ',' + my) + '·G' : ''}</span>`;
  drawToy();
});

/* ---------- 3. full-size curve ---------- */
const big = { pts: [], hover: null };
function drawBig() {
  const c = document.getElementById('cBig'), { g, w, h } = fit(c), pad = 36, S = w - 2*pad; big.map = { pad, S, h };
  const X = u => pad + u*S, Y = v => h - pad - v*S;
  g.clearRect(0,0,w,h); g.font = `11px ${css('--font-mono')}`; g.fillStyle = css('--muted'); g.strokeStyle = css('--grid'); g.lineWidth = 1;
  for (let i = 0; i <= 4; i++) { const u = i/4, lab = u === 0 ? '0' : u === 1 ? 'p' : u + 'p'; g.beginPath(); g.moveTo(X(u), pad/2); g.lineTo(X(u), h-pad); g.moveTo(pad, Y(u)); g.lineTo(w-pad/2, Y(u)); g.stroke();
    g.fillText(lab, X(u) - 6, h - pad + 16); if (u) g.fillText(lab, 2, Y(u) + 4); }
  big.pts.forEach((P, i) => { g.beginPath(); g.arc(X(P.u), Y(P.v), i === 0 ? 6 : 3.4, 0, 7); g.fillStyle = i === 0 ? css('--curve') : css('--pt'); g.fill(); });
  if (big.pts.length) { g.fillStyle = css('--curve'); g.fillText('G', X(big.pts[0].u) + 9, Y(big.pts[0].v) - 6); }
  if (big.hover != null && big.pts[big.hover]) { const P = big.pts[big.hover]; g.strokeStyle = css('--hot'); g.lineWidth = 2; g.beginPath(); g.arc(X(P.u), Y(P.v), 8, 0, 7); g.stroke(); }
}
const group = hex => hex.match(/.{1,16}/g).join(' ');
function loadBig() {
  const cur = C; big.pts = []; big.hover = null; drawBig();
  document.getElementById('bigStats').textContent = 'Loading points…';
  document.getElementById('rBig').textContent = 'Hover a dot to see its full coordinates.';
  const use = d => { if (C !== cur) return; const pBig = BigInt(d.p), shift = BigInt(cur.bits - 53);
    const frac = hex => Number(BigInt('0x' + hex) >> shift) / Number(pBig >> shift);
    big.pts = d.pts.map(([x, y], i) => ({ x, y, u: frac(x), v: frac(y), k: i + 1 }));
    document.getElementById('bigStats').innerHTML = cur.statsHtml(d); drawBig(); };
  if (dataCache[cur.data]) return use(dataCache[cur.data]);
  fetch(cur.data).then(r => r.json()).then(d => { dataCache[cur.data] = d; use(d); })
    .catch(() => { document.getElementById('bigStats').textContent = 'The point file did not load. Reload the page to try again.'; });
}
bindHover(document.getElementById('cBig'), ({ x: px, y: py }) => {
  if (!big.pts.length) return; const { pad, S, h } = big.map; let best = -1, bd = 1e9;
  big.pts.forEach((P, i) => { const d = (pad + P.u*S - px)**2 + (h - pad - P.v*S - py)**2; if (d < bd) { bd = d; best = i; } });
  if (bd > 900) return; big.hover = best; const P = big.pts[best];
  document.getElementById('rBig').innerHTML = `<b>${P.k}·G</b> <span class="k">on ${C.name}, at (${P.u.toFixed(4)}·p, ${P.v.toFixed(4)}·p)</span><br>x = 0x${group(P.x)}<br>y = 0x${group(P.y)}<br><button class="copy" id="copyPt" type="button">Copy x, y</button>`;
  document.getElementById('copyPt').onclick = ev => { const t = `x=0x${P.x}\ny=0x${P.y}`, b = ev.currentTarget;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => b.textContent = 'Copied', () => b.textContent = 'Select the text above to copy'); };
  drawBig();
});

/* ---------- curve switch ---------- */
function setCurve(id) {
  C = CURVES[id]; real.hover = null;
  document.querySelectorAll('.switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === id)));
  document.getElementById('title').textContent = C.title; document.title = C.title + ' · philly-bitdevs';
  document.getElementById('intro').innerHTML = C.intro;
  document.getElementById('h-real').textContent = C.realH; document.getElementById('l-real').textContent = C.realL;
  document.getElementById('l-toy').textContent = C.toyL;
  document.getElementById('t-big').textContent = C.bigTag; document.getElementById('h-big').textContent = C.bigH; document.getElementById('l-big').textContent = C.bigL;
  document.getElementById('rReal').textContent = 'Hover the plot to read a point on the curve.';
  const pb = document.getElementById('primeBtns'); pb.innerHTML = '';
  C.primes.forEach(({ p }) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.p = p; b.id = `p${id}-${p}`; b.textContent = 'p = ' + p; b.onclick = () => selectToy(p); pb.appendChild(b); });
  setupRealCtl(); drawReal(); selectToy(C.defaultPrime); loadBig();
}
document.querySelectorAll('.switch button').forEach(b => b.onclick = () => setCurve(b.dataset.c));
setCurve('p521');
function drawAll() { drawReal(); if (toy.cur) drawToy(); drawBig(); }
let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(drawAll, 120); });
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawAll);
new MutationObserver(drawAll).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
