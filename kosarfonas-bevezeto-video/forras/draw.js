const cv = document.getElementById('c'), g = cv.getContext('2d');
const W = 1280, H = 720;
const FONT = '"Segoe UI","Helvetica Neue",Arial,"DejaVu Sans",sans-serif';
const COL = {bg1:'#f7efdc', bg2:'#efe0bf', ink:'#3b2b17', soft:'#7a6446', rod:'#b88a4a', rodD:'#8a5f2c', rodL:'#d9b573', pale:'#ecd9ae',
             green:'#5f8a46', greenL:'#a9c78a', blue:'#4a86a8', red:'#c25a3c', card:'#fffaf0', line:'#d8c5a0'};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => x < .5 ? 4*x*x*x : 1 - Math.pow(-2*x + 2, 3) / 2;
const easeOut = x => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, x) => a + (b - a) * x;

// ---------- primitives ----------
function txt(s, x, y, size, color, weight = 400, align = 'left', alpha = 1) {
  g.save(); g.globalAlpha *= alpha; g.fillStyle = color; g.font = `${weight} ${size}px ${FONT}`;
  g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); g.restore();
}
function wrap(s, maxW, size, weight = 400) {
  g.save(); g.font = `${weight} ${size}px ${FONT}`;
  const words = s.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); g.restore(); return lines;
}
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function card(x, y, w, h, a = 1, fill = COL.card, stroke = COL.line) {
  g.save(); g.globalAlpha *= a; g.shadowColor = 'rgba(80,55,20,.18)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
  rr(x, y, w, h, 18); g.fillStyle = fill; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 2; g.strokeStyle = stroke; g.stroke(); g.restore();
}
function line(pts, color, w, cap = 'round') {
  if (pts.length < 2) return; g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); g.restore();
}
function part(pts, p) { // first fraction p of polyline
  const n = Math.max(1, Math.floor((pts.length - 1) * clamp(p))); return pts.slice(0, n + 1);
}
function circ(x, y, r, fill, stroke, lw = 3) { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } }
function arrow(x1, y1, x2, y2, color, w = 4, a = 1) {
  g.save(); g.globalAlpha *= a; const ang = Math.atan2(y2 - y1, x2 - x1);
  line([[x1, y1], [x2, y2]], color, w); g.fillStyle = color; g.beginPath(); g.moveTo(x2, y2);
  g.lineTo(x2 - 16 * Math.cos(ang - .45), y2 - 16 * Math.sin(ang - .45)); g.lineTo(x2 - 16 * Math.cos(ang + .45), y2 - 16 * Math.sin(ang + .45)); g.closePath(); g.fill(); g.restore();
}
function label(s, x, y, a = 1, size = 30, color = COL.ink, align = 'center') { txt(s, x, y, size, color, 700, align, a); }
function pill(s, x, y, a = 1, size = 26, fill = COL.green, color = '#fff') {
  g.save(); g.globalAlpha *= a; g.font = `600 ${size}px ${FONT}`; const w = g.measureText(s).width + 36, h = size + 22;
  rr(x - w / 2, y - h / 2, w, h, h / 2); g.fillStyle = fill; g.fill(); g.restore(); txt(s, x, y + size * .35, size, color, 600, 'center', a);
}

// ---------- basket ----------
const NST = 11;
function bowl(u, w) { return (w / 2) * (0.66 + 0.34 * Math.pow(u, 0.85)); }
function basket(cx, by, w, h, build, o = {}) {
  const R = 16, sagK = 0.2, nst = NST; const hl = o.hl || {};
  const P = (u, th) => [cx + bowl(u, w) * Math.cos(th), by - u * h + bowl(u, w) * sagK * Math.sin(th)];
  // back rim arc
  const back = []; for (let i = 0; i <= 40; i++) back.push(P(1, Math.PI + Math.PI * i / 40 * -1 + Math.PI)); // 0..PI mirrored
  const rimBack = []; for (let i = 0; i <= 40; i++) { const th = Math.PI * i / 40; const [x, y] = P(1, th); rimBack.push([x, by - h - (y - (by - h))]); }
  line(rimBack, COL.rodD, 7);
  // base ellipse hint
  const thS = []; for (let i = 0; i < nst; i++) thS.push(Math.PI * (i + .5) / nst);
  const rowsDone = build * R;
  const frontSegs = [], backSegs = [];
  for (let k = 0; k < R; k++) {
    if (k >= rowsDone) break; const u = (k + .6) / (R + .6) * (build > 0.999 ? 1 : 1);
    const frac = clamp(rowsDone - k); const col = k % 2 ? COL.rodL : COL.rod;
    for (let j = 0; j <= nst; j++) { // between stakes j-1 and j
      const a0 = j === 0 ? 0 : thS[j - 1], a1 = j === nst ? Math.PI : thS[j];
      const pts = []; for (let i = 0; i <= 8; i++) pts.push(P(u, a0 + (a1 - a0) * i / 8));
      // stake j-1 and j: weaver passes in front of one, behind the other
      const front = ((j + k) % 2 === 0);
      const seg = {pts: part(pts, frac), col, front: front, w: 10.5};
      (front ? frontSegs : backSegs).push(seg);
    }
  }
  backSegs.forEach(s => line(s.pts, s.col, s.w, 'butt'));
  // stakes
  for (let i = 0; i < nst; i++) {
    const pts = []; for (let s = 0; s <= 24; s++) pts.push(P(s / 24, thS[i]));
    const c = (hl.stake === i) ? COL.red : COL.rodD; line(pts, c, hl.stake === i ? 9 : 8, 'butt');
  }
  frontSegs.forEach(s => line(s.pts, s.col, s.w, 'butt'));
  if (hl.row != null) { const u = (hl.row + .6) / (R + .6); const pts = []; for (let i = 0; i <= 50; i++) pts.push(P(u, Math.PI * i / 50)); line(pts, COL.red, 12); }
  // bottom
  const bt = []; for (let i = 0; i <= 40; i++) bt.push(P(0, Math.PI * i / 40)); line(bt, COL.rodD, 9);
  if (hl.base) line(bt, COL.red, 13);
  // front rim
  if (build > .98 || o.rim) { const rim = []; for (let i = 0; i <= 50; i++) rim.push(P(1, Math.PI * i / 50)); line(rim, hl.rim ? COL.red : COL.rodD, hl.rim ? 12 : 9); }
  // handle
  if (o.handle > 0) {
    const L = P(1, Math.PI * .5 * 0 + .02), Rr = P(1, Math.PI - .02); const pts = [];
    for (let i = 0; i <= 60; i++) { const t = i / 60; const x = lerp(L[0] - 4, Rr[0] + 4, t); const y = L[1] - Math.sin(Math.PI * t) * h * .85 - 0; pts.push([x, y]); }
    // arc shaped like a bow
    const hp = part(pts, o.handle); line(hp, COL.rodD, 15); line(hp, hl.handle ? COL.red : COL.rodL, 8);
    if (o.handle > .95 && o.wrapH) { const n = Math.floor(o.wrapH * 14); for (let i = 0; i < n; i++) { const t = .08 + .84 * i / 13; const k = Math.floor(t * 60); const [x, y] = pts[k]; line([[x - 7, y - 11], [x + 7, y + 11]], COL.green, 5); } }
  }
  return {P, stakeTh: thS};
}

// ---------- icons ----------
function rod(x1, y1, x2, y2, bend, col, w) { // curved rod
  const pts = [], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  for (let i = 0; i <= 24; i++) { const t = i / 24, b = Math.sin(Math.PI * t) * bend; pts.push([lerp(x1, x2, t) + nx * b, lerp(y1, y2, t) + ny * b]); }
  line(pts, col, w);
}
function bundle(cx, cy, len, col, a = 1, spread = 1) {
  g.save(); g.globalAlpha *= a;
  for (let i = -5; i <= 5; i++) { const dx = i * 7 * spread; rod(cx + dx * 1.6 - len / 2 * .22, cy + len / 2, cx + dx * .3 + len / 2 * .22, cy - len / 2, (i % 3) * 5, i % 2 ? col : shade(col), 6); }
  g.restore();
}
function shade(c) { return c === COL.pale ? '#d9c389' : c === COL.rod ? COL.rodD : c === COL.rodL ? COL.rod : COL.rodL; }
function iconScissors(x, y, s, a) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  line([[-34, -50], [34, 52]], '#7d8590', 9); line([[34, -50], [-34, 52]], '#a9b1ba', 9); circ(-30, 58, 16, null, COL.red, 8); circ(30, 58, 16, null, COL.red, 8); circ(0, 0, 6, '#444'); g.restore(); }
function iconKnife(x, y, s, a) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.rotate(-.5);
  g.beginPath(); g.moveTo(-14, 10); g.lineTo(-14, -62); g.quadraticCurveTo(14, -50, 16, 10); g.closePath(); g.fillStyle = '#b8c0c8'; g.fill();
  rr(-16, 10, 34, 56, 8); g.fillStyle = COL.rodD; g.fill(); g.restore(); }
function iconAwl(x, y, s, a) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.rotate(.5);
  rr(-14, 12, 28, 52, 12); g.fillStyle = COL.rod; g.fill(); line([[0, 12], [0, -62]], '#8f98a2', 7); g.beginPath(); g.moveTo(-5, -50); g.lineTo(0, -72); g.lineTo(5, -50); g.fillStyle = '#8f98a2'; g.fill(); g.restore(); }
function iconTape(x, y, s, a) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  circ(-14, 0, 46, null, COL.blue, 16); circ(-14, 0, 24, COL.card, COL.line, 3); line([[18, 36], [62, 36]], COL.blue, 14, 'butt');
  g.lineWidth = 5; g.strokeStyle = '#6e7780'; g.beginPath(); for (let i = 0; i < 4; i++) { g.arc(44 + i * 0, -30 + i * 0, 0, 0, 0); } g.stroke();
  g.beginPath(); g.strokeStyle = '#6e7780'; g.lineWidth = 5; for (let i = 0; i < 40; i++) { const t = i / 39; const px = 22 + t * 40, py = -34 + Math.sin(t * 18) * 8 + t * 6; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); g.restore(); }
function iconTub(x, y, s, a, t = 0) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  for (let i = -3; i <= 3; i++) line([[i * 12 - 8, -64 + (i % 2) * 6], [i * 12 + 6, 14]], i % 2 ? COL.rod : COL.rodD, 6);
  g.beginPath(); g.moveTo(-70, -6); g.lineTo(70, -6); g.lineTo(54, 56); g.lineTo(-54, 56); g.closePath(); g.fillStyle = '#8aa7b8'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#5c7587'; g.stroke();
  g.beginPath(); g.moveTo(-66, -4); for (let i = 0; i <= 12; i++) g.lineTo(-66 + i * 11, -4 + Math.sin(i * 1.4 + t * 3) * 4); g.strokeStyle = '#e8f3f9'; g.lineWidth = 5; g.stroke(); g.restore(); }
function iconCloth(x, y, s, a, t = 0) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-64, -44); for (let i = 0; i <= 10; i++) g.lineTo(-64 + i * 12.8, -44 + Math.sin(i * 1 + t * 2) * 5);
  g.lineTo(64, 40); for (let i = 10; i >= 0; i--) g.lineTo(-64 + i * 12.8, 40 + Math.sin(i * 1 + 1 + t * 2) * 5); g.closePath(); g.fillStyle = '#d7e6ee'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#8aa7b8'; g.stroke();
  const dy = ((t * 30) % 40); g.fillStyle = '#6fa3c0'; for (const dx of [-30, 5, 36]) { g.beginPath(); g.moveTo(dx, -8 + dy % 24); g.quadraticCurveTo(dx + 10, 10 + dy % 24, dx, 16 + dy % 24); g.quadraticCurveTo(dx - 10, 10 + dy % 24, dx, -8 + dy % 24); g.fill(); } g.restore(); }
function iconApron(x, y, s, a) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-28, -60); g.lineTo(28, -60); g.lineTo(26, -30); g.lineTo(52, 56); g.lineTo(-52, 56); g.lineTo(-26, -30); g.closePath(); g.fillStyle = '#c9b38a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#8f7a52'; g.stroke();
  rr(-26, 8, 52, 28, 6); g.strokeStyle = '#8f7a52'; g.stroke(); g.restore(); }
function iconGlove(x, y, s, a) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#d99a4e'; g.strokeStyle = '#9a6828'; g.lineWidth = 4; rr(-30, -10, 60, 62, 14); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { rr(-30 + i * 15.5, -56 + (i === 1 || i === 2 ? -8 : 0), 13, 52, 6); g.fill(); g.stroke(); }
  rr(24, 4, 38, 14, 7); g.save(); g.translate(0, 0); g.fill(); g.stroke(); g.restore(); rr(-34, 44, 68, 14, 4); g.fillStyle = '#b87f3b'; g.fill(); g.stroke(); g.restore(); }
function iconDrop(x, y, s, col = '#6fa3c0') { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(18, 4, 0, 16); g.quadraticCurveTo(-18, 4, 0, -22); g.fill(); g.restore(); }

// ---------- scene framework ----------
let TLs = null, CUR = null, cache = null;
function R(s, i, dur = .7) { const sn = s.sents[i]; if (!sn) return 0; return ease(clamp((CUR.t - sn.start) / dur)); } // reveal at sentence i start
function bg() {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, COL.bg1); gr.addColorStop(1, COL.bg2); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = .06; g.strokeStyle = COL.rodD; g.lineWidth = 6; for (let x = -40; x < W + 40; x += 52) { g.beginPath(); for (let y = 0; y <= H; y += 12) g.lineTo(x + ((Math.floor(y / 52) + (x / 52 | 0)) % 2 ? 10 : -10), y); g.stroke(); } g.restore();
}
function header(s, idx) {
  const a = ease(clamp((CUR.t - s.start) / .5));
  txt(s.title, 64, 92, 52, COL.ink, 800, 'left', a);
  g.save(); g.globalAlpha = a; g.fillStyle = COL.green; rr(64, 108, 120 * a, 8, 4); g.fill(); g.restore();
  txt(`${idx + 1} / ${TLs.scenes.length}`, W - 56, 80, 24, COL.soft, 600, 'right');
}
function subtitle(t) {
  if (!SUBS) return; let cur = null;
  for (const s of TLs.scenes) for (const sn of s.sents) if (t >= sn.start - .05 && t <= sn.end + .35) cur = sn;
  if (!cur) return; const size = 29, lines = wrap(cur.text, 1080, size, 600), lh = size * 1.3, bh = lines.length * lh + 24, y0 = H - 22 - bh;
  g.save(); g.fillStyle = 'rgba(30,22,10,.78)'; rr(W / 2 - 560, y0, 1120, bh, 16); g.fill(); g.restore();
  lines.forEach((l, i) => txt(l, W / 2, y0 + 13 + size * .98 + i * lh, size, '#fff', 600, 'center'));
}
let SUBS = true;

// ---------- scenes ----------
const SC = {};
SC.cim = (s, p) => {
  const t = CUR.t - s.start; const b = clamp(t / (s.end - s.start - 2));
  basket(960, 520, 340, 250, b, {handle: clamp((b - .72) / .28), rim: true});
  const a = ease(clamp(t / .8)); txt('Kosárfonás', 90, 300, 112, COL.ink, 900, 'left', a);
  txt('bevezető teljesen kezdőknek', 94, 366, 44, COL.soft, 600, 'left', ease(clamp((t - .5) / .8)));
  const r = R(s, 1, 1);
  [['mi kell hozzá', 0], ['hogyan épül fel', 1], ['az első fülesű kosár', 2]].forEach(([x, i], k) => pill(x, 190, 440 + k * 60, clamp(r * 1.6 - k * .35)));
  
};
SC.mi = (s) => {
  const st = [R(s, 0), R(s, 1), R(s, 2)];
  // stage 1: rods -> weave -> basket
  const y = 300;
  card(70, 150, 1140, 270, st[0]);
  bundle(190, y - 10, 140, COL.rodL, st[0]); label('hajlékony szálak', 190, 392, st[0], 26);
  arrow(300, y, 420, y, COL.green, 6, st[0]);
  // weave grid
  g.save(); g.globalAlpha *= st[0]; for (let i = 0; i < 6; i++) { line([[480 + i * 26, 205], [480 + i * 26, 335]], COL.rodD, 8); }
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { if ((i + j) % 2 === 0) line([[480 + i * 26 - 3, 220 + j * 26], [480 + i * 26 + 29, 220 + j * 26]], COL.rodL, 9, 'butt'); }
  g.restore(); label('egymásba fonva', 545, 392, st[0], 26);
  arrow(660, y, 790, y, COL.green, 6, st[0]);
  basket(930, 360, 170, 100, st[0], {rim: true, handle: st[0]}); label('kosár, tálca', 930, 396, st[0], 26);
  // badges
  const by = 475; pill('két kéz', 330, by, st[1], 34, COL.rod); pill('türelem', 530, by, st[1], 34, COL.rodD); txt('nem kell hozzá bonyolult gép', 660, by + 12, 30, COL.ink, 600, 'left', st[1]);
  // source card
  card(70, 510, 1140, 70, st[2]); txt('Hagyományok Háza: lépésenkénti leírás egy fűzvesszőből készülő tálcáról', 100, 555, 30, COL.ink, 600, 'left', st[2]);
};
SC.anyag = (s) => {
  const r = [R(s, 0), R(s, 1), R(s, 2), R(s, 3)];
  bundle(330, 370, 300, COL.rodL, r[0]);
  txt('fűzvessző', 330, 550, 38, COL.ink, 800, 'center', r[0]);
  // dimension
  g.save(); g.globalAlpha *= r[1]; line([[170, 215], [170, 520]], COL.red, 5); line([[150, 215], [190, 215]], COL.red, 5); line([[150, 520], [190, 520]], COL.red, 5); g.restore();
  g.save(); g.translate(130, 380); g.rotate(-Math.PI / 2); txt('80–100 cm', 0, 0, 34, COL.red, 800, 'center', r[1]); g.restore();
  card(560, 160, 640, 130, r[1]); txt('Hagyományok Háza: egy köteg', 590, 215, 30, COL.ink, 600, 'left', r[1]); txt('80–100 cm-es vessző a tálcához', 590, 258, 30, COL.ink, 600, 'left', r[1]);
  // two types
  card(560, 320, 300, 150, r[2]); bundle(625, 395, 110, COL.rod, r[2], .5); txt('hántolatlan', 665, 408, 27, COL.ink, 700, 'left', r[2]);
  card(900, 320, 300, 150, r[2]); bundle(950, 395, 110, COL.pale, r[2], .5); txt('hántolt', 990, 408, 27, COL.ink, 700, 'left', r[2]);
  card(560, 490, 640, 80, r[3]); txt('kosárfonó mesterek · kézműves alapanyag-kereskedők', 590, 540, 25, COL.ink, 600, 'left', r[3]);
};
SC.eszkoz = (s) => {
  const t = CUR.t;
  const r = [R(s, 0), R(s, 1), R(s, 2), R(s, 3), R(s, 4), R(s, 5)];
  const tiles = [
    {x: 70, y: 130, f: (x, y, a) => iconScissors(x, y - 8, .75, a), n: 'metszőolló', u: 'vessző vágása', i: 1},
    {x: 360, y: 130, f: (x, y, a) => iconKnife(x, y, 1, a), n: 'kés', u: 'hegyezés', i: 1},
    {x: 650, y: 130, f: (x, y, a) => iconAwl(x, y, 1, a), n: 'ár vagy vékony szög', u: 'lyuk nyitása a fenéken', i: 2},
    {x: 940, y: 130, f: (x, y, a) => iconTape(x, y, 1, a), n: 'ragasztószalag, drót', u: 'ideiglenes rögzítés', i: 3},
    {x: 70, y: 360, f: (x, y, a) => iconTub(x, y, 1, a, t), n: 'nagy kád', u: 'a vessző áztatása', i: 4},
    {x: 360, y: 360, f: (x, y, a) => iconCloth(x, y, 1, a, t), n: 'nedves ruha', u: 'nedvesen tartás', i: 4},
    {x: 650, y: 360, f: (x, y, a) => { iconApron(x - 50, y, 1, a); iconGlove(x + 62, y, 1, a); }, n: 'vászonkötény, kesztyű', u: 'a kéz védelme', i: 5}
  ];
  tiles.forEach(T => { const a = r[T.i]; if (a <= 0) return; const yy = T.y + (1 - a) * 24; card(T.x, yy, 270, 215, a); T.f(T.x + 135, yy + 80, a); label(T.n, T.x + 135, yy + 170, a, T.n.length > 18 ? 22 : 26); txt(T.u, T.x + 135, yy + 198, 19, COL.soft, 500, 'center', a); });
  card(940, 360, 270, 215, r[0]); txt('kevés eszköz', 1075, 445, 28, COL.green, 800, 'center', r[0]); txt('is elég', 1075, 478, 28, COL.green, 800, 'center', r[0]); txt('egyszerű, olcsó', 1075, 515, 22, COL.soft, 500, 'center', r[0]);
};
SC.elokesz = (s) => {
  const t = CUR.t, r = [R(s, 0), R(s, 1), R(s, 2), R(s, 3), R(s, 4)];
  const xs = [200, 500, 800, 1100], steps = [
    {n: 'válogatás', sub: 'ép, egyforma hosszú szálak', k: 1, f: (x, y, a) => bundle(x, y, 130, COL.rodL, a, .7)},
    {n: 'áztatás', sub: 'idő: a mester útmutatása szerint', k: 2, f: (x, y, a) => iconTub(x, y + 12, .9, a, t)},
    {n: 'hegyezés', sub: 'a karónak szánt vég', k: 3, f: (x, y, a) => { g.save(); g.globalAlpha *= a; line([[x - 50, y + 50], [x + 40, y - 30]], COL.rod, 14, 'butt'); g.beginPath(); g.moveTo(x + 32, y - 40); g.lineTo(x + 66, y - 66); g.lineTo(x + 50, y - 22); g.closePath(); g.fillStyle = COL.rod; g.fill(); g.restore(); iconKnife(x - 40, y - 20, .6, a * .0); }},
    {n: 'nedvesen tartás', sub: 'amíg dolgozol', k: 4, f: (x, y, a) => iconCloth(x, y, .8, a, t)}
  ];
  steps.forEach((S, i) => { const a = r[S.k]; if (a <= 0) return; const x = xs[i]; card(x - 130, 170 + (1 - a) * 20, 260, 345, a); circ(x, 215 + (1 - a) * 20, 28, COL.green); txt(String(i + 1), x, 226 + (1 - a) * 20, 32, '#fff', 800, 'center', a);
    S.f(x, 340 + (1 - a) * 20, a); label(S.n, x, 450 + (1 - a) * 20, a, 28);
    g.save(); g.globalAlpha *= a; const ls = wrap(S.sub, 230, 21, 500); ls.forEach((l, j) => txt(l, x, 482 + j * 24 + (1 - a) * 20, 21, COL.soft, 500, 'center')); g.restore();
    if (i < 3 && r[steps[i + 1].k] > 0) arrow(x + 134, 335, x + 166, 335, COL.green, 5, r[steps[i + 1].k]); });
  txt('A száraz vesszőt áztatni kell, hogy hajlékony legyen.', W / 2, 555, 30, COL.ink, 600, 'center', r[2]);
};
SC.reszek = (s) => {
  const r = [R(s, 0), R(s, 1), R(s, 2), R(s, 3), R(s, 4)];
  const act = CUR.t < s.sents[2].start ? 'base' : CUR.t < s.sents[3].start ? 'stake' : CUR.t < s.sents[4].start ? 'row' : 'top';
  const b = r[0]; const o = {hl: {}, rim: true, handle: b};
  if (act === 'base' && r[1] > 0) o.hl.base = 1; if (act === 'stake') o.hl.stake = 5; if (act === 'row') o.hl.row = 8; if (act === 'top') { o.hl.rim = 1; o.hl.handle = 1; }
  const B = basket(600, 545, 420, 215, b, o);
  // labels
  const L = (txt_, x, y, tx, ty, a, col = COL.red) => { if (a <= 0) return; pill(txt_, x, y, a, 30, col); arrow(tx > x ? x + 60 : x - 60, y + (ty > y ? 18 : -18) * 0, tx, ty, col, 4, a); };
  const [bx, by] = B.P(0, Math.PI * .5); L('fenék', 160, 545, bx - 140, by + 2, r[1]);
  const [sx, sy] = B.P(.55, B.stakeTh[5]); L('karó', 1050, 400, sx + 14, sy, r[2]);
  const [wx, wy] = B.P((8 + .6) / 16.6, Math.PI * .85); L('fonó', 160, 330, wx - 10, wy, r[3]);
  const [px, py] = B.P(1, Math.PI * .1); L('perem', 1050, 220, px + 12, py - 4, r[4]);
  L('fül', 940, 150, 700, 190, r[4], COL.green);
};
SC.alapfonas = (s) => {
  const t = CUR.t - s.start, r = [R(s, 0), R(s, 1), R(s, 2), R(s, 3)];
  // stakes
  const x0 = 130, gap = 70, n = 7, top = 180, bot = 520;
  g.save(); g.globalAlpha *= r[0];
  for (let i = 0; i < n; i++) line([[x0 + i * gap, top], [x0 + i * gap, bot]], COL.rodD, 12, 'butt'); g.restore();
  // weaver rows animate: draw rows with over/under
  const rows = 6, prog = clamp((CUR.t - s.sents[1].start) / (s.sents[2].start - s.sents[1].start));
  const total = rows * (n - 1); const cnt = prog * total;
  for (let k = 0; k < rows; k++) for (let i = 0; i < n - 1; i++) {
    const idx = k * (n - 1) + i; if (idx >= cnt) break; const frac = clamp(cnt - idx);
    const yy = bot - 30 - k * 44; const a = x0 + i * gap, b2 = a + gap; const frontA = ((i + k) % 2 === 0);
    // weaver runs: front of stake i? draw segment
    const mx = a + (b2 - a) * frac;
    const segs = [[a + 6, yy], [mx - 6 < a + 6 ? a + 6 : mx - 6, yy + (k % 2 ? -3 : 3)]];
    // simple: draw weaver piece with lighter color, then overdraw front parts of stakes
    line([[a, yy + 2], [a + (b2 - a) * frac, yy + 2]], 'rgba(60,35,10,.55)', 18, 'butt'); line([[a, yy], [a + (b2 - a) * frac, yy]], k % 2 ? COL.rodL : COL.rod, 14, 'butt');
  }
  // re-draw stakes where weaver is behind
  for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) { const idx = k * (n - 1) + Math.min(i, n - 2); if (idx >= cnt) continue; const behind = ((i + k) % 2 === 0); if (behind) { const yy = bot - 30 - k * 44; line([[x0 + i * gap, yy - 16], [x0 + i * gap, yy + 16]], COL.rodD, 12, 'butt'); line([[x0 + i * gap - 3, yy - 16], [x0 + i * gap - 3, yy + 16]], '#a87a43', 3, 'butt'); } }
  // right panel
  card(640, 170, 570, 130, r[1]); txt('egyszerű fonás', 670, 225, 36, COL.ink, 800, 'left', r[1]); txt('a fonó elöl, majd hátul halad a karóknál', 670, 268, 25, COL.soft, 600, 'left', r[1]);
  card(640, 320, 570, 120, r[2]); txt('gyakorlás papírcsíkkal', 670, 372, 34, COL.ink, 800, 'left', r[2]); txt('olcsó, és nem kell áztatni', 670, 412, 26, COL.soft, 600, 'left', r[2]);
  card(640, 460, 570, 130, r[3]); txt('feladat: 30 cm-es sáv', 670, 515, 34, COL.ink, 800, 'left', r[3]);
  g.save(); g.globalAlpha *= r[3]; rr(670, 540, 500, 22, 11); g.fillStyle = COL.line; g.fill(); rr(670, 540, 500 * clamp((CUR.t - s.sents[3].start) / 3), 22, 11); g.fillStyle = COL.green; g.fill(); g.restore();
};
SC.fenek = (s) => {
  const r = [R(s, 0), R(s, 1), R(s, 2), R(s, 3)]; const cx = 360, cy = 360;
  const k = clamp((CUR.t - s.sents[1].start) / 3);
  // horizontal rods then vertical rods
  for (let i = -2; i <= 2; i++) { const a = clamp(k * 2 - .0 - 0); line(part([[cx - 150, cy + i * 22 - 0], [cx + 150, cy + i * 22]], a), COL.rod, 12, 'butt'); }
  for (let i = -2; i <= 2; i++) { const a = clamp(k * 2 - 1); if (a > 0) line(part([[cx + i * 22, cy - 150], [cx + i * 22, cy + 150]], a), COL.rodL, 12, 'butt'); }
  // centre binding
  if (k > .95) { rr(cx - 62, cy - 62, 124, 124, 8); g.lineWidth = 7; g.strokeStyle = COL.blue; g.stroke(); circ(cx, cy, 8, COL.red); }
  pill('keresztfenék', cx, 175, r[1], 28, COL.rodD);
  // stakes: dots around edge
  const sa = r[2]; if (sa > 0) { for (let i = 0; i < 12; i++) { const ang = i / 12 * Math.PI * 2; const rr_ = 165 * sa; circ(cx + Math.cos(ang) * rr_ * .9, cy + Math.sin(ang) * rr_ * .9, 12, COL.green, COL.ink, 3); } }
  // right info
  card(700, 190, 510, 120, r[1]); txt('vesszők keresztben', 730, 240, 34, COL.ink, 800, 'left', r[1]); txt('középen rögzítve, az ár is segíthet', 730, 280, 26, COL.soft, 600, 'left', r[1]);
  card(700, 330, 510, 110, r[2]); txt('karók felállítása', 730, 380, 34, COL.ink, 800, 'left', r[2]); txt('a fenék szélén', 730, 418, 26, COL.soft, 600, 'left', r[2]);
  const a3 = r[3]; card(700, 460, 510, 140, a3); txt('első gyakorlat', 730, 510, 34, COL.ink, 800, 'left', a3); txt('kicsi, kb. 15 cm-es fenék', 730, 556, 30, COL.green, 700, 'left', a3);
  if (a3 > 0) { g.save(); g.globalAlpha *= a3; line([[cx - 150, 545], [cx + 150, 545]], COL.red, 5); line([[cx - 150, 532], [cx - 150, 558]], COL.red, 5); line([[cx + 150, 532], [cx + 150, 558]], COL.red, 5); g.restore(); txt('≈ 15 cm', cx, 580, 28, COL.red, 800, 'center', a3); }
};
SC.oldal = (s) => {
  const r = [R(s, 0), R(s, 1), R(s, 2), R(s, 3)];
  const b = clamp((CUR.t - s.sents[1].start) / (s.end - s.sents[1].start - 2.2)) * .62;
  basket(400, 545, 420, 300, b, {});
  // height measure
  const top = 545 - 300 * b * 1.0; if (r[3] > 0) { g.save(); g.globalAlpha *= r[3]; line([[130, 545], [130, top - 6]], COL.red, 5); line([[112, 545], [148, 545]], COL.red, 5); line([[112, top - 6], [148, top - 6]], COL.red, 5); g.restore(); txt('10 cm', 120, (545 + top) / 2 + 10, 30, COL.red, 800, 'right', r[3]); }
  card(760, 170, 450, 110, r[1]); txt('karók felfelé hajlítása', 790, 235, 32, COL.ink, 800, 'left', r[1]);
  card(760, 300, 450, 110, r[1]); txt('fonás körbe-körbe', 790, 365, 32, COL.ink, 800, 'left', r[1]);
  card(760, 430, 450, 110, r[2]); txt('egyenletes sorok', 790, 478, 32, COL.ink, 800, 'left', r[2]); txt('a forma ne torzuljon', 790, 518, 26, COL.soft, 600, 'left', r[2]);
};
SC.perem = (s) => {
  const t = CUR.t, r = [R(s, 0), R(s, 1), R(s, 2)];
  const B = basket(400, 545, 420, 270, 1, {rim: true, hl: {rim: r[0] > .9 && r[1] < .5}});
  // stake tips bending over
  const k = clamp((t - s.sents[1].start) / 3.2);
  const top = []; for (let i = 0; i < NST; i++) { const [x, y] = B.P(1, B.stakeTh[i]); top.push([x, y]); }
  for (let i = 0; i < NST; i++) { const [x, y] = top[i]; const dir = i % 2 ? 1 : -1; const ang = lerp(0, 1.15, ease(k)); const len = 60;
    const ex = x + Math.sin(ang) * len * dir, ey = y - Math.cos(ang) * len + (1 - ease(k)) * 0 + 8 * ease(k);
    line([[x, y], [x + Math.sin(ang * .5) * len * .55 * dir, y - Math.cos(ang * .5) * len * .55], [ex, ey]], COL.green, 9); }
  // finished rim emphasised
  if (r[2] > 0) { const rim = []; for (let i = 0; i <= 50; i++) rim.push(B.P(1, Math.PI * i / 50)); line(rim, COL.rodD, 14 * r[2]); line(rim, COL.rodL, 6 * r[2]); }
  card(760, 190, 450, 130, r[1]); txt('karók visszahajtása', 790, 245, 32, COL.ink, 800, 'left', r[1]); txt('a fonásba illesztve', 790, 288, 26, COL.soft, 600, 'left', r[1]);
  card(760, 340, 450, 120, r[1]); txt('szegés', 790, 400, 38, COL.green, 800, 'left', r[1]); txt('így is nevezik', 790, 436, 26, COL.soft, 600, 'left', r[1]);
  card(760, 480, 450, 110, r[2]); txt('rendezett, szilárd perem', 790, 545, 31, COL.ink, 800, 'left', r[2]);
};
SC.ful = (s) => {
  const t = CUR.t, r = [R(s, 0), R(s, 1), R(s, 2)];
  const h = clamp((t - s.sents[1].start) / 2.2), wr = clamp((t - s.sents[1].start - 2) / 2.5);
  basket(400, 550, 420, 210, 1, {rim: true, handle: h, wrapH: wr});
  card(780, 190, 430, 110, r[1]); txt('beépítés', 810, 255, 36, COL.ink, 800, 'left', r[1]);
  card(780, 320, 430, 110, r[1] * clamp((wr + .05) * 4)); txt('megerősítés', 810, 385, 36, COL.ink, 800, 'left', r[1] * clamp((wr + .05) * 4));
  card(780, 460, 430, 130, r[2]); txt('Magyar videó a listában:', 810, 510, 26, COL.soft, 600, 'left', r[2]); txt('fül készítése, 1. és 2. rész', 810, 553, 30, COL.ink, 800, 'left', r[2]);
};
SC.tippek = (s) => {
  const r = [R(s, 1), R(s, 2), R(s, 3), R(s, 4)];
  const tips = [
    ['Papírcsík az első 2 hétben', 'olcsó gyakorlás, nem kell áztatni', 0],
    ['Nedvesen tartott vessző, kicsi kosár', 'kezdd kicsiben és ne hagyd kiszáradni', 1],
    ['Nézz meg 2 magyar videót', 'írd le: mi a fenék, a karó, a fonó', 2],
    ['Keress mestert vagy egyesületet', 'élőben a legkönnyebb tanulni', 3]
  ];
  const pos = [[70, 140], [660, 140], [70, 360], [660, 360]];
  tips.forEach((T, i) => { const a = r[T[2]], [x, y] = pos[i]; if (a <= 0) return; card(x, y + (1 - a) * 20, 550, 195, a); circ(x + 60, y + 100 + (1 - a) * 20, 34, COL.green); txt(String(i + 1), x + 60, y + 113 + (1 - a) * 20, 38, '#fff', 800, 'center', a);
    const ls = wrap(T[0], 380, 30, 800); ls.forEach((l, j) => txt(l, x + 115, y + 85 + j * 36 + (1 - a) * 20 - (ls.length - 1) * 10, 30, COL.ink, 800, 'left', a));
    const ls2 = wrap(T[1], 400, 23, 500); ls2.forEach((l, j) => txt(l, x + 115, y + 85 + ls.length * 36 - (ls.length - 1) * 10 + j * 28 + (1 - a) * 20, 23, COL.soft, 500, 'left', a)); });
};
SC.terv = (s) => {
  const t = CUR.t, r = [R(s, 0), R(s, 1), R(s, 2), R(s, 3)];
  const mods = ['Ismerkedés', 'Vessző előkészítése', 'Alapfonás', 'Fenék', 'Oldal felfonása', 'Perem lezárása', 'Fül', 'Befejezés, értékelés'];
  const w = 270, h = 120, gx = 20;
  mods.forEach((m, i) => { const col = i % 4, row = (i / 4) | 0; const delay = s.sents[1].start + i * .7; const a = ease(clamp((t - delay + .2) / .6)); if (a <= 0) return;
    const x = 70 + col * (w + gx), y = 160 + row * (h + 30) + (1 - a) * 20; card(x, y, w, h, a); txt(`${i + 1}. hét`, x + 20, y + 36, 22, COL.green, 800, 'left', a);
    const ls = wrap(m, w - 36, 26, 800); ls.forEach((l, j) => txt(l, x + 20, y + 72 + j * 30, 26, COL.ink, 800, 'left', a)); });
  txt('heti 3–4 óra · nyolc hét · a végén egy fülesű kosár', W / 2, 505, 30, COL.soft, 700, 'center', r[0]);
  const e = r[3];
  if (e > 0) { g.save(); g.globalAlpha = e; g.fillStyle = COL.bg1; g.fillRect(0, 130, W, 510); g.restore(); basket(640, 515, 260, 140, 1, {rim: true, handle: 1});
    txt('Sok sikert, jó fonást!', W / 2, 205, 62, COL.ink, 900, 'center', e);
    txt('Forrás: Hagyományok Háza leírása, a kosárfonás kezdő tanfolyami terve és magyar anyaglista', W / 2, 552, 22, COL.soft, 600, 'center', e);
    txt('Hang: számítógéppel generált magyar beszéd (espeak-ng)', W / 2, 578, 20, COL.soft, 500, 'center', e); }
};

// ---------- main render ----------
function renderAt(t) {
  t = clamp(t, 0, TLs.total - .001);
  let idx = TLs.scenes.findIndex(s => t >= s.start && t < s.end); if (idx < 0) idx = TLs.scenes.length - 1;
  const s = TLs.scenes[idx]; CUR = {t, idx}; g.clearRect(0, 0, W, H); bg();
  // scene fade
  const fi = clamp((t - s.start) / .35), fo = clamp((s.end - t) / .35); g.save(); g.globalAlpha = Math.min(fi, fo > 0 ? 1 : 1) * (idx === 0 ? 1 : 1);
  if (idx > 0 || true) g.globalAlpha = Math.min(1, .15 + fi * .85);
  if (idx !== 0 || true) header(s, idx); SC[s.id](s, 0); g.restore();
  // progress bar
  g.fillStyle = 'rgba(60,40,15,.12)'; g.fillRect(0, H - 8, W, 8); g.fillStyle = COL.green; g.fillRect(0, H - 8, W * t / TLs.total, 8);
  subtitle(t);
}
window.renderAt = renderAt;

// ---------- player ----------
(function () {
  TLs = TL; const au = document.getElementById('au'), play = document.getElementById('play'), seek = document.getElementById('seek'), time = document.getElementById('time'), cc = document.getElementById('cc'), mute = document.getElementById('mute');
  if (new URLSearchParams(location.search).has('render')) { document.querySelector('header').style.display = 'none'; document.querySelector('.bar').style.display = 'none'; document.getElementById('chapters').style.display = 'none'; return; }
  const fmt = x => { x = Math.floor(x); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
  time.textContent = '0:00 / ' + fmt(TLs.total);
  let t = 0, playing = false, last = 0, hasAudio = true;
  au.addEventListener('error', () => { hasAudio = false; document.getElementById('err').style.display = 'block'; });
  const nav = document.getElementById('chapters');
  TLs.scenes.forEach((s, i) => { const b = document.createElement('button'); b.className = 'sec'; b.textContent = (i + 1) + '. ' + s.title; b.onclick = () => { setT(s.start + .01); }; nav.appendChild(b); });
  function setT(x) { t = clamp(x, 0, TLs.total - .01); try { au.currentTime = t; } catch (e) {} draw(); }
  function draw() {
    renderAt(t); seek.value = Math.round(t / TLs.total * 1000); time.textContent = fmt(t) + ' / ' + fmt(TLs.total);
    const idx = TLs.scenes.findIndex(s => t >= s.start && t < s.end); [...nav.children].forEach((b, i) => b.classList.toggle('on', i === idx));
  }
  function tick(ts) {
    if (!playing) return; const dt = (ts - last) / 1000; last = ts;
    if (hasAudio && !au.paused && au.readyState > 2) t = au.currentTime; else t += dt;
    if (t >= TLs.total - .02) { playing = false; au.pause(); play.textContent = '↻ Újra'; t = TLs.total - .03; draw(); return; }
    draw(); requestAnimationFrame(tick);
  }
  function start() { if (t >= TLs.total - .05) setT(0); playing = true; last = performance.now(); try { au.currentTime = t; au.play().catch(() => {}); } catch (e) {} play.textContent = '❚❚ Szünet'; requestAnimationFrame(tick); }
  function stop() { playing = false; au.pause(); play.textContent = '▶ Lejátszás'; }
  play.onclick = () => playing ? stop() : start(); cv.onclick = () => playing ? stop() : start();
  seek.oninput = () => { setT(seek.value / 1000 * TLs.total); };
  cc.onclick = () => { SUBS = !SUBS; cc.textContent = 'Felirat: ' + (SUBS ? 'be' : 'ki'); cc.setAttribute('aria-pressed', SUBS); draw(); };
  mute.onclick = () => { au.muted = !au.muted; mute.textContent = 'Hang: ' + (au.muted ? 'ki' : 'be'); mute.setAttribute('aria-pressed', au.muted); };
  document.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); playing ? stop() : start(); } if (e.code === 'ArrowRight') setT(t + 5); if (e.code === 'ArrowLeft') setT(t - 5); });
  document.fonts && document.fonts.ready.then(draw); draw();
})();
