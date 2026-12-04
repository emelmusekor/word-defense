/* 워드 디펜스 — 직접 그린 그림 (배경·길·포탑·적·수호 친구·성) */
(function (root) {
'use strict';
var CORE = root.CORE, TAU = Math.PI * 2;
function mul(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ell(c, x, y, rx, ry, fill, stroke, lw) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw || 2; c.strokeStyle = stroke; c.stroke(); } }
function rr(c, x, y, w, h, r, fill, stroke, lw) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw || 2; c.strokeStyle = stroke; c.stroke(); } }
function poly(c, pts, fill, stroke, lw) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw || 2; c.strokeStyle = stroke; c.lineJoin = 'round'; c.stroke(); } }
function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function m(v) { return Math.max(0, Math.min(255, Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)))); } return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')'; }
function eye(c, x, y, r, dx, dy) { ell(c, x, y, r, r * 1.1, '#fff', '#2b2b3a', r * .25); ell(c, x + (dx || 0) * r * .35, y + (dy || 0) * r * .3, r * .55, r * .65, '#2b2b3a'); ell(c, x + (dx || 0) * r * .35 - r * .18, y - r * .25, r * .2, r * .2, '#fff'); }
function star(c, x, y, r, fill) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); c.fillStyle = fill || '#ffd23f'; c.fill(); c.lineWidth = r * .18; c.strokeStyle = '#c98a00'; c.lineJoin = 'round'; c.stroke(); }

/* ---------- 색 ---------- */
var ZP = {
  acorn: { a: '#b6e47a', b: '#8ccb5d', path: '#e3c68a', edge: '#b9945a' }, brook: { a: '#a7dfb0', b: '#7ec9a0', path: '#e6cf9a', edge: '#b9a066' },
  snow: { a: '#f1f8ff', b: '#d3e4f4', path: '#d8c7a6', edge: '#a99a7e' }, moon: { a: '#34478a', b: '#27386f', path: '#6d6aa3', edge: '#454078' },
  control: { a: '#46587a', b: '#35455f', path: '#9fb3cc', edge: '#5d7392' }, belt: { a: '#20264a', b: '#171c38', path: '#6a72a8', edge: '#3d4573' },
  ice: { a: '#d6eefa', b: '#aed6ec', path: '#85acd0', edge: '#5e86ad' }, edge: { a: '#35205c', b: '#25143f', path: '#8a5db4', edge: '#573a82' }
};
var ZONE_IDS = { 4: ['acorn', 'brook', 'snow', 'moon'], 6: ['control', 'belt', 'ice', 'edge'] };

/* ---------- 배경 (한 번 그려 두고 다시 써요) ---------- */
var bgCache = {};
function bgFor(g, zi, P) {
  var key = g + '-' + zi; if (bgCache[key]) return bgCache[key];
  var S = 2, cv = document.createElement('canvas'); cv.width = 960 * S; cv.height = 540 * S; var c = cv.getContext('2d'); c.scale(S, S);
  var z = ZONE_IDS[g][zi], pal = ZP[z], rng = mul(zi * 77 + g * 13 + 5);
  var gr = c.createLinearGradient(0, 0, 0, 540); gr.addColorStop(0, pal.a); gr.addColorStop(1, pal.b); c.fillStyle = gr; c.fillRect(0, 0, 960, 540);
  function farFromPath(x, y, m) { return CORE_dist(P, x, y) > m; }
  function CORE_dist(P2, x, y) { var m = 1e9; for (var i = 1; i < P2.pts.length; i++) { var a = P2.pts[i - 1], b = P2.pts[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)); } return m; }
  function padNear(x, y, m) { return P.pads.some(function (p) { return Math.hypot(p[0] - x, p[1] - y) < m; }); }
  /* 바탕 무늬 */
  var i, x, y;
  if (g === 4) {
    for (i = 0; i < 160; i++) { x = rng() * 960; y = rng() * 540; ell(c, x, y, 18 + rng() * 26, 8 + rng() * 10, z === 'moon' ? 'rgba(255,255,255,.05)' : z === 'snow' ? 'rgba(180,205,230,.35)' : 'rgba(255,255,255,.12)'); }
    if (z === 'brook') { for (i = 0; i < 4; i++) { x = 120 + rng() * 720; y = 90 + rng() * 360; if (CORE_dist(P, x, y) > 90 && !padNear(x, y, 90)) { ell(c, x, y, 70, 38, '#6ec3e8', '#4aa3cf', 4); ell(c, x - 12, y - 8, 36, 12, 'rgba(255,255,255,.35)'); } } }
  } else {
    if (z === 'control') { c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 2; for (i = 0; i <= 960; i += 60) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 540); c.stroke(); } for (i = 0; i <= 540; i += 60) { c.beginPath(); c.moveTo(0, i); c.lineTo(960, i); c.stroke(); } }
    else if (z === 'ice') { for (i = 0; i < 14; i++) { x = rng() * 960; y = rng() * 540; ell(c, x, y, 20 + rng() * 22, 10 + rng() * 8, 'rgba(120,170,205,.35)', 'rgba(255,255,255,.5)', 2); } }
    else { for (i = 0; i < 170; i++) { c.fillStyle = 'rgba(255,255,255,' + (.2 + rng() * .6) + ')'; c.beginPath(); c.arc(rng() * 960, rng() * 540, .5 + rng() * 1.6, 0, TAU); c.fill(); } if (z === 'edge') { var ng = c.createRadialGradient(700, 160, 10, 700, 160, 260); ng.addColorStop(0, 'rgba(255,120,200,.28)'); ng.addColorStop(1, 'rgba(255,120,200,0)'); c.fillStyle = ng; c.fillRect(0, 0, 960, 540); } }
  }
  /* 길 */
  c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); P.pts.forEach(function (p, k) { k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); });
  c.strokeStyle = pal.edge; c.lineWidth = 62; c.stroke(); c.strokeStyle = pal.path; c.lineWidth = 50; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 3; c.setLineDash(g === 4 ? [4, 16] : [18, 12]); c.stroke(); c.setLineDash([]);
  /* 자리 */
  P.pads.forEach(function (p) {
    if (g === 4) { ell(c, p[0], p[1] + 5, 31, 22, 'rgba(0,0,0,.18)'); ell(c, p[0], p[1], 31, 22, z === 'moon' ? '#7f7bb4' : z === 'snow' ? '#f6fbff' : '#c9a36a', z === 'moon' ? '#524e86' : '#8d6a3a', 3); ell(c, p[0], p[1], 21, 14, z === 'moon' ? '#a9a5d6' : z === 'snow' ? '#dbe9f6' : '#e2c28e'); }
    else { var hx = []; for (var k = 0; k < 6; k++) hx.push([p[0] + Math.cos(k * Math.PI / 3) * 32, p[1] + Math.sin(k * Math.PI / 3) * 26 + 3]); poly(c, hx, 'rgba(0,0,0,.25)'); hx = hx.map(function (q) { return [q[0], q[1] - 4]; }); poly(c, hx, z === 'ice' ? '#bfe0f2' : '#6f86a8', z === 'ice' ? '#7fb0d0' : '#a6bcd8', 3); ell(c, p[0], p[1] - 4, 15, 11, 'rgba(255,255,255,.25)'); }
  });
  /* 꾸밈 */
  var n = 0, tries = 0;
  while (n < 34 && tries++ < 400) {
    x = 30 + rng() * 900; y = 30 + rng() * 480; if (!farFromPath(x, y, 56) || padNear(x, y, 62) || (x < 120 && Math.abs(y - P.pts[P.pts.length - 1][1]) < 90) || (x > 880 && Math.abs(y - P.pts[0][1]) < 80)) continue; n++;
    var r = rng();
    if (g === 4) {
      if (z === 'acorn' || z === 'brook') { if (r < .45) tree(c, x, y, .8 + rng() * .5, z === 'brook' ? '#4fb07a' : '#3f9f4f'); else if (r < .7) bush(c, x, y, '#58b85a'); else if (r < .85) flower(c, x, y, ['#ff7aa8', '#ffd23f', '#fff'][Math.floor(rng() * 3)]); else mush(c, x, y, '#e8504a'); }
      else if (z === 'snow') { if (r < .5) pine(c, x, y, .8 + rng() * .5, true); else if (r < .8) { ell(c, x, y, 22, 12, '#fff', '#c6d9ec', 2); } else snowman(c, x, y); }
      else { if (r < .4) pine(c, x, y, .8 + rng() * .4, false); else if (r < .75) mush(c, x, y, '#8cf0ff', true); else { ell(c, x, y, 16, 9, '#4d5fa8'); } }
    } else {
      if (z === 'control') { if (r < .6) crate6(c, x, y); else rock(c, x, y, 9 + rng() * 8, '#6f83a6'); }
      else if (z === 'ice') { if (r < .6) crystal(c, x, y, '#8fd8ff'); else ell(c, x, y, 16, 9, '#e7f6ff', '#9bc7e0', 2); }
      else if (z === 'belt') { rock(c, x, y, 10 + rng() * 18, '#6a6f9c'); }
      else { if (r < .5) planet(c, x, y, 12 + rng() * 14, ['#ff8fb8', '#8ff0d0', '#ffd27a'][Math.floor(rng() * 3)]); else crystal(c, x, y, '#c79bff'); }
    }
  }
  /* 길 끝 표시 */
  var e0 = P.pts[0], e1 = P.pts[P.pts.length - 1];
  if (g === 4) { ell(c, e0[0] - 10, e0[1], 40, 52, '#4a3a2e', '#2b2018', 4); ell(c, e0[0] - 6, e0[1], 26, 38, '#1c1410'); }
  else { ell(c, e0[0] - 6, e0[1], 38, 54, 'rgba(160,90,255,.35)', '#b98cff', 5); ell(c, e0[0] - 2, e0[1], 22, 38, 'rgba(40,10,90,.8)'); }
  bgCache[key] = cv; return cv;
}
function tree(c, x, y, s, col) { ell(c, x, y + 18 * s, 22 * s, 8 * s, 'rgba(0,0,0,.18)'); rr(c, x - 5 * s, y, 10 * s, 24 * s, 3, '#8b5a2b'); ell(c, x, y - 8 * s, 26 * s, 24 * s, col, shade(col, -.25), 2); ell(c, x - 9 * s, y - 14 * s, 10 * s, 7 * s, 'rgba(255,255,255,.2)'); }
function pine(c, x, y, s, snowy) { ell(c, x, y + 20 * s, 18 * s, 6 * s, 'rgba(0,0,0,.15)'); rr(c, x - 4 * s, y + 6 * s, 8 * s, 16 * s, 2, '#7a4f2a'); [0, 1, 2].forEach(function (k) { poly(c, [[x - (24 - k * 5) * s, y + (8 - k * 15) * s], [x + (24 - k * 5) * s, y + (8 - k * 15) * s], [x, y - (24 + k * 15) * s * .55 - 8 * s]], snowy ? '#e9f3fb' : '#2f7a63', snowy ? '#9bb7d1' : '#1f5a47', 2); }); }
function bush(c, x, y, col) { ell(c, x, y + 8, 22, 7, 'rgba(0,0,0,.16)'); ell(c, x - 10, y, 14, 11, col, shade(col, -.25), 2); ell(c, x + 8, y - 2, 16, 13, col, shade(col, -.25), 2); }
function flower(c, x, y, col) { rr(c, x - 1, y, 2, 12, 1, '#3f9f4f'); for (var k = 0; k < 5; k++) ell(c, x + Math.cos(k * 1.256) * 5, y + Math.sin(k * 1.256) * 5, 4, 4, col); ell(c, x, y, 3, 3, '#ffcf3a'); }
function mush(c, x, y, col, glow) { if (glow) { var g2 = c.createRadialGradient(x, y, 2, x, y, 28); g2.addColorStop(0, 'rgba(140,240,255,.45)'); g2.addColorStop(1, 'rgba(140,240,255,0)'); c.fillStyle = g2; c.fillRect(x - 30, y - 30, 60, 60); } rr(c, x - 4, y, 8, 12, 3, '#f4ead2'); ell(c, x, y, 14, 10, col, shade(col, -.3), 2); ell(c, x - 4, y - 3, 2.5, 2.5, 'rgba(255,255,255,.8)'); ell(c, x + 4, y - 1, 2, 2, 'rgba(255,255,255,.8)'); }
function snowman(c, x, y) { ell(c, x, y + 8, 12, 11, '#fff', '#b9cfe3', 2); ell(c, x, y - 7, 8, 8, '#fff', '#b9cfe3', 2); ell(c, x - 3, y - 9, 1.2, 1.2, '#222'); ell(c, x + 3, y - 9, 1.2, 1.2, '#222'); poly(c, [[x, y - 7], [x + 7, y - 6], [x, y - 5]], '#ff9a3c'); }
function crate6(c, x, y) { rr(c, x - 14, y - 12, 28, 24, 4, '#7f92b0', '#4d5f7d', 2); c.strokeStyle = '#4d5f7d'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 14, y - 12); c.lineTo(x + 14, y + 12); c.moveTo(x + 14, y - 12); c.lineTo(x - 14, y + 12); c.stroke(); }
function lightpad(c, x, y) { ell(c, x, y, 16, 10, '#2c3a52', '#6ee7ff', 2); ell(c, x, y, 7, 4, '#6ee7ff'); }
function crystal(c, x, y, col) { poly(c, [[x - 10, y + 10], [x - 6, y - 12], [x, y - 22], [x + 7, y - 8], [x + 12, y + 10]], col, shade(col, -.35), 2); poly(c, [[x - 2, y + 10], [x, y - 20], [x + 6, y - 6]], 'rgba(255,255,255,.35)'); }
function rock(c, x, y, r, col) { poly(c, [[x - r, y + r * .3], [x - r * .5, y - r * .8], [x + r * .6, y - r * .7], [x + r, y + r * .2], [x + r * .2, y + r * .8]], col, shade(col, -.35), 2); ell(c, x - r * .2, y - r * .2, r * .25, r * .2, 'rgba(255,255,255,.2)'); }
function planet(c, x, y, r, col) { ell(c, x, y, r, r, col, shade(col, -.35), 2); ell(c, x - r * .3, y - r * .3, r * .3, r * .22, 'rgba(255,255,255,.3)'); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r * 1.6, r * .4, -.4, 0, TAU); c.stroke(); }

/* ---------- 수호 친구 (4학년: 동물, 6학년: 로봇·별친구) ---------- */
var CRIT = [
  { n: '다람이', body: '#c97a3a', belly: '#f6e2bc', ear: 'point', tail: 'bushy' }, { n: '부엉이', body: '#8f6f4d', belly: '#ecd8aa', ear: 'tuft', beak: '#f2a43a', wing: 1 },
  { n: '거북이', body: '#7fc66a', belly: '#e9f6c8', ear: 'none', shell: '#4f9a4f' }, { n: '꿀벌이', body: '#ffd23f', belly: '#fff0a8', ear: 'ant', stripes: 1, wing: 1 },
  { n: '토끼', body: '#f4f0f0', belly: '#ffffff', ear: 'long', cheek: '#ffb7c5' }, { n: '고슴이', body: '#8a6a52', belly: '#f1d9b8', ear: 'round', spikes: '#5a4030' },
  { n: '여우', body: '#f08a3c', belly: '#fff3dc', ear: 'point', tail: 'tipped' }, { n: '곰돌이', body: '#a8744a', belly: '#e9c9a0', ear: 'round' },
  { n: '개구리', body: '#5ec46a', belly: '#e7f7c8', ear: 'none', bigEyes: 1 }, { n: '오리', body: '#ffd84a', belly: '#fff4b8', ear: 'none', beak: '#ff9a3c', flat: 1 },
  { n: '사슴', body: '#c99a68', belly: '#f6e3c4', ear: 'point', antler: 1 }, { n: '펭귄', body: '#33415c', belly: '#ffffff', ear: 'none', beak: '#ff9a3c' }
];
var BOT = [
  { n: '비비', body: '#6fb8ff', acc: '#ffd23f', head: 'round', ant: 'ball' }, { n: '코코봇', body: '#ff9a6f', acc: '#fff', head: 'square', ant: 'twin' },
  { n: '삐삐', body: '#8be0a0', acc: '#2d6a4f', head: 'dome', ant: 'dish' }, { n: '루나', body: '#c9b6ff', acc: '#ffe27a', head: 'round', ant: 'moon' },
  { n: '아이언', body: '#9aa8bb', acc: '#ff5a5a', head: 'square', ant: 'none' }, { n: '제트', body: '#ff6b8b', acc: '#fff', head: 'dome', ant: 'fin' },
  { n: '오로라', body: '#6fe3d6', acc: '#ff9ad0', head: 'round', ant: 'twin' }, { n: '모모', body: '#ffd27a', acc: '#a0643a', head: 'round', ant: 'ball' },
  { n: '큐브', body: '#7a8cff', acc: '#fff', head: 'square', ant: 'dish' }, { n: '스파크', body: '#ffe14a', acc: '#444', head: 'dome', ant: 'bolt' },
  { n: '노바', body: '#ff9a3c', acc: '#2b2b6a', head: 'round', ant: 'moon' }, { n: '핑크', body: '#ffa6d8', acc: '#fff', head: 'square', ant: 'twin' }
];
function friendName(g, i) { return (g === 6 ? BOT : CRIT)[i].n; }
function critter(c, x, y, s, sp, t, face, mood) {
  c.save(); c.translate(x, y); c.scale(face < 0 ? -1 : 1, 1); t = t || 0; var bob = Math.sin(t * 3) * s * .03;
  var body = sp.body;
  if (sp.tail === 'bushy') { ell(c, -s * .9, -s * .1 + bob, s * .5, s * .85, body, shade(body, -.3), s * .06); ell(c, -s * .9, -s * .05, s * .22, s * .5, shade(body, .3)); }
  if (sp.tail === 'tipped') { ell(c, -s * .95, s * .05, s * .55, s * .45, body, shade(body, -.3), s * .06); ell(c, -s * 1.25, s * .08, s * .22, s * .25, '#fff'); }
  if (sp.wing) { ell(c, -s * .95, -s * .2 + bob, s * .5, s * .35, shade(body, .2), shade(body, -.3), s * .05); ell(c, s * .95, -s * .2 + bob, s * .5, s * .35, shade(body, .2), shade(body, -.3), s * .05); }
  if (sp.shell) { ell(c, 0, s * .1, s * 1.1, s * .95, sp.shell, shade(sp.shell, -.35), s * .07); c.strokeStyle = shade(sp.shell, -.3); c.lineWidth = s * .05; c.beginPath(); c.moveTo(-s * .5, s * .1); c.lineTo(s * .5, s * .1); c.moveTo(0, -s * .6); c.lineTo(0, s * .8); c.stroke(); ell(c, 0, s * .15, s * .85, s * .75, 'rgba(255,255,255,.0)'); }
  if (sp.spikes) { for (var k = -4; k <= 4; k++) poly(c, [[k * s * .2 - s * .12, -s * .65], [k * s * .2, -s * 1.3 + Math.abs(k) * s * .05], [k * s * .2 + s * .12, -s * .65]], sp.spikes); }
  if (sp.ear === 'point' || sp.ear === 'tuft') { poly(c, [[-s * .75, -s * .5], [-s * .6, -s * 1.25], [-s * .15, -s * .85]], body, shade(body, -.3), s * .05); poly(c, [[s * .75, -s * .5], [s * .6, -s * 1.25], [s * .15, -s * .85]], body, shade(body, -.3), s * .05); poly(c, [[-s * .62, -s * .65], [-s * .58, -s * 1.05], [-s * .32, -s * .8]], '#ffb7c5'); poly(c, [[s * .62, -s * .65], [s * .58, -s * 1.05], [s * .32, -s * .8]], '#ffb7c5'); }
  if (sp.ear === 'long') { ell(c, -s * .4, -s * 1.4 + bob, s * .22, s * .75, body, shade(body, -.25), s * .05); ell(c, s * .4, -s * 1.4 + bob, s * .22, s * .75, body, shade(body, -.25), s * .05); ell(c, -s * .4, -s * 1.4, s * .1, s * .5, '#ffb7c5'); ell(c, s * .4, -s * 1.4, s * .1, s * .5, '#ffb7c5'); }
  if (sp.ear === 'round') { ell(c, -s * .7, -s * .75, s * .3, s * .3, body, shade(body, -.3), s * .05); ell(c, s * .7, -s * .75, s * .3, s * .3, body, shade(body, -.3), s * .05); ell(c, -s * .7, -s * .75, s * .15, s * .15, shade(body, .3)); ell(c, s * .7, -s * .75, s * .15, s * .15, shade(body, .3)); }
  if (sp.ear === 'ant') { c.strokeStyle = '#4a3a20'; c.lineWidth = s * .06; c.beginPath(); c.moveTo(-s * .3, -s * .9); c.quadraticCurveTo(-s * .5, -s * 1.3, -s * .7, -s * 1.3); c.moveTo(s * .3, -s * .9); c.quadraticCurveTo(s * .5, -s * 1.3, s * .7, -s * 1.3); c.stroke(); ell(c, -s * .7, -s * 1.3, s * .1, s * .1, '#4a3a20'); ell(c, s * .7, -s * 1.3, s * .1, s * .1, '#4a3a20'); }
  if (sp.antler) { c.strokeStyle = '#7a4f2a'; c.lineWidth = s * .08; c.lineCap = 'round'; [[-1], [1]].forEach(function (d) { d = d[0]; c.beginPath(); c.moveTo(d * s * .3, -s * .9); c.lineTo(d * s * .5, -s * 1.5); c.moveTo(d * s * .42, -s * 1.2); c.lineTo(d * s * .8, -s * 1.35); c.stroke(); }); }
  /* 몸 */
  ell(c, 0, bob, s * (sp.flat ? 1.1 : 1), s * .95, body, shade(body, -.3), s * .06);
  if (sp.stripes) { c.save(); c.beginPath(); c.ellipse(0, bob, s, s * .95, 0, 0, TAU); c.clip(); c.fillStyle = '#3d2c14'; c.fillRect(-s, s * .05, s * 2, s * .2); c.fillRect(-s, s * .5, s * 2, s * .2); c.restore(); }
  ell(c, 0, s * .35 + bob, s * .62, s * .5, sp.belly);
  if (sp.cheek) { ell(c, -s * .55, s * .1, s * .18, s * .12, sp.cheek); ell(c, s * .55, s * .1, s * .18, s * .12, sp.cheek); }
  var ey = -s * .15 + bob, er = sp.bigEyes ? s * .26 : s * .2, ex = sp.bigEyes ? s * .42 : s * .36;
  if (sp.bigEyes) { ell(c, -ex, -s * .75, er * 1.1, er * 1.1, body, shade(body, -.3), s * .05); ell(c, ex, -s * .75, er * 1.1, er * 1.1, body, shade(body, -.3), s * .05); ey = -s * .75; }
  eye(c, -ex, ey, er, .6, 0); eye(c, ex, ey, er, .6, 0);
  if (sp.beak) poly(c, [[-s * .2, s * .05 + bob], [s * .2, s * .05 + bob], [0, s * .35 + bob]], sp.beak, shade(sp.beak, -.3), s * .04);
  else { ell(c, 0, s * .1 + bob, s * .1, s * .07, '#3a2a2a'); c.strokeStyle = '#3a2a2a'; c.lineWidth = s * .05; c.beginPath(); if (mood === 'sad') c.arc(0, s * .42 + bob, s * .13, Math.PI * 1.1, Math.PI * 1.9); else c.arc(0, s * .2 + bob, s * .16, .15 * Math.PI, .85 * Math.PI); c.stroke(); }
  c.restore();
}
function robot(c, x, y, s, sp, t, face, mood) {
  c.save(); c.translate(x, y); c.scale(face < 0 ? -1 : 1, 1); t = t || 0; var bob = Math.sin(t * 3) * s * .04, b = sp.body, dk = shade(b, -.35);
  /* 안테나 */
  c.strokeStyle = dk; c.lineWidth = s * .06; c.lineCap = 'round';
  if (sp.ant !== 'none') { c.beginPath(); c.moveTo(0, -s * .95 + bob); c.lineTo(0, -s * 1.35 + bob); c.stroke(); }
  if (sp.ant === 'ball') ell(c, 0, -s * 1.42 + bob, s * .13, s * .13, sp.acc, dk, s * .04);
  if (sp.ant === 'twin') { c.beginPath(); c.moveTo(-s * .35, -s * .9 + bob); c.lineTo(-s * .5, -s * 1.35 + bob); c.moveTo(s * .35, -s * .9 + bob); c.lineTo(s * .5, -s * 1.35 + bob); c.stroke(); ell(c, -s * .5, -s * 1.38 + bob, s * .1, s * .1, sp.acc); ell(c, s * .5, -s * 1.38 + bob, s * .1, s * .1, sp.acc); }
  if (sp.ant === 'dish') { ell(c, 0, -s * 1.4 + bob, s * .3, s * .12, sp.acc, dk, s * .04); }
  if (sp.ant === 'moon') { c.beginPath(); c.arc(0, -s * 1.45 + bob, s * .16, Math.PI * .3, Math.PI * 1.7, true); c.fillStyle = sp.acc; c.fill(); }
  if (sp.ant === 'fin') poly(c, [[-s * .08, -s * .95 + bob], [s * .3, -s * 1.4 + bob], [s * .08, -s * .95 + bob]], sp.acc, dk, s * .04);
  if (sp.ant === 'bolt') poly(c, [[-s * .05, -s * .95 + bob], [s * .22, -s * 1.3 + bob], [s * .02, -s * 1.28 + bob], [s * .12, -s * 1.6 + bob], [-s * .2, -s * 1.18 + bob], [s * .0, -s * 1.2 + bob]], sp.acc, dk, s * .03);
  /* 몸통·팔 */
  rr(c, -s * .55, s * .1 + bob, s * 1.1, s * .85, s * .2, b, dk, s * .06); rr(c, -s * .3, s * .3 + bob, s * .6, s * .35, s * .1, shade(b, .3)); ell(c, 0, s * .47 + bob, s * .09, s * .09, sp.acc);
  ell(c, -s * .7, s * .45 + bob, s * .16, s * .26, shade(b, -.1), dk, s * .05); ell(c, s * .7, s * .45 + bob, s * .16, s * .26, shade(b, -.1), dk, s * .05);
  /* 머리 */
  if (sp.head === 'square') rr(c, -s * .75, -s * 1.0 + bob, s * 1.5, s * 1.2, s * .2, b, dk, s * .06);
  else if (sp.head === 'dome') { c.beginPath(); c.moveTo(-s * .8, s * .15 + bob); c.arc(0, s * .1 + bob, s * .8, Math.PI, 0); c.lineTo(s * .8, s * .2 + bob); c.closePath(); c.fillStyle = b; c.fill(); c.lineWidth = s * .06; c.strokeStyle = dk; c.stroke(); }
  else ell(c, 0, -s * .4 + bob, s * .8, s * .72, b, dk, s * .06);
  rr(c, -s * .55, -s * .6 + bob, s * 1.1, s * .5, s * .22, '#1c2740', null);
  var ey = -s * .35 + bob; ell(c, -s * .24, ey, s * .12, s * .14, '#7ff0ff'); ell(c, s * .24, ey, s * .12, s * .14, '#7ff0ff'); ell(c, -s * .27, ey - s * .04, s * .04, s * .04, '#fff'); ell(c, s * .21, ey - s * .04, s * .04, s * .04, '#fff');
  c.strokeStyle = '#7ff0ff'; c.lineWidth = s * .04; c.beginPath(); if (mood === 'sad') c.arc(0, -s * .12 + bob, s * .1, Math.PI * 1.15, Math.PI * 1.85); else c.arc(0, -s * .3 + bob, s * .1, .2 * Math.PI, .8 * Math.PI); c.stroke();
  ell(c, -s * .55, -s * .4 + bob, s * .08, s * .16, sp.acc); ell(c, s * .55, -s * .4 + bob, s * .08, s * .16, sp.acc);
  c.restore();
}
function friend(c, x, y, s, g, idx, t, face, mood) { if (g === 6) robot(c, x, y, s, BOT[idx % 12], t, face, mood); else critter(c, x, y, s, CRIT[idx % 12], t, face, mood); }

/* ---------- 포탑 ---------- */
var TNAME = {
  4: { near: '도토리 던지기', far: '부엉이 망원경', slow: '이끼 거북', splash: '꿀벌 폭탄' },
  6: { near: '레이저 포탑', far: '레일건', slow: '중력 코일', splash: '플라즈마 포' }
};
var TDESC = { near: '가까이에서 세게', far: '멀리까지 쏴요', slow: '적을 느리게', splash: '한꺼번에 터뜨려요' };
function tower(c, x, y, type, lv, g, ang, t, fireT, perm) {
  perm = perm || 0; if (perm > 0) { c.save(); var k = 1 + .045 * perm; c.translate(x, y); c.scale(k, k); c.translate(-x, -y); var pc = ['', '#6ec6ff', '#7dffb0', '#ffd23f', '#ff8ad8'][perm]; c.strokeStyle = pc; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y + 8, 27, 12, 0, 0, TAU); c.stroke(); c.globalAlpha = .35; c.fillStyle = pc; c.fill(); c.globalAlpha = 1; }
  var s = 22, rec = fireT > 0 ? Math.sin(fireT * 12) * 2 : 0;
  if (g === 4) {
    rr(c, x - 17, y - 2, 34, 18, 6, '#a9753e', '#6e4a22', 2); ell(c, x, y - 2, 17, 6, '#c99458', '#6e4a22', 2);
    var idx = { near: 0, far: 1, slow: 2, splash: 3 }[type], face = Math.cos(ang || 0) < 0 ? -1 : 1;
    critter(c, x, y - 18 + rec * .3, s * (1 + (lv - 1) * .1), CRIT[idx], t, face);
    if (type === 'near') ell(c, x + face * 20, y - 10, 5, 6, '#b5762e', '#6e4a22', 1.5);
    if (type === 'far') { c.save(); c.translate(x + face * 14, y - 18); c.rotate(ang || 0); rr(c, 4, -3, 22, 6, 3, '#6a5a44', '#3a2e20', 1.5); c.restore(); }
    if (type === 'slow') { for (var k = 0; k < 3; k++) ell(c, x - 10 + k * 10, y - 6, 4, 3, 'rgba(120,200,150,.8)'); }
    if (type === 'splash') ell(c, x + face * 20, y - 6, 7, 8, '#f6c23a', '#9a6a10', 1.5);
  } else {
    var d0 = type === 'slow' ? '#6a5acd' : type === 'splash' ? '#e0684a' : type === 'far' ? '#3b8fd9' : '#2eb57a';
    ell(c, x, y + 8, 22, 9, '#3a4a66', '#1e2a40', 2); rr(c, x - 14, y - 6, 28, 14, 5, '#8da2c4', '#3a4a66', 2);
    if (type === 'near') { ell(c, x, y - 8, 14, 12, d0, shade(d0, -.4), 2); c.save(); c.translate(x, y - 10); c.rotate(ang || 0); rr(c, 4 + rec, -3.5, 20, 7, 3, '#cfd8e8', '#44546e', 1.5); ell(c, 24 + rec, 0, 3, 3, '#ff6b6b'); c.restore(); }
    if (type === 'far') { rr(c, x - 9, y - 22, 18, 20, 6, d0, shade(d0, -.4), 2); c.save(); c.translate(x, y - 14); c.rotate(ang || 0); rr(c, 2 + rec, -3, 34, 6, 2, '#dfe7f5', '#44546e', 1.5); rr(c, 26 + rec, -4.5, 8, 9, 2, '#7fd8ff'); c.restore(); }
    if (type === 'slow') { ell(c, x, y - 14, 15, 14, 'rgba(160,140,255,.25)', d0, 3); c.strokeStyle = d0; c.lineWidth = 3; for (var j = 0; j < 3; j++) { c.beginPath(); c.ellipse(x, y - 14, 14 - j * 4, 5, t * 2 + j, 0, TAU); c.stroke(); } ell(c, x, y - 14, 4, 4, '#fff'); }
    if (type === 'splash') { ell(c, x, y - 8, 15, 12, d0, shade(d0, -.4), 2); c.save(); c.translate(x, y - 10); c.rotate(ang || -1); rr(c, 2 + rec, -8, 20, 16, 6, '#f2a07a', '#8a3a22', 2); ell(c, 22 + rec, 0, 5, 7, '#ffd27a'); c.restore(); }
  }
  for (var l = 0; l < lv; l++) star(c, x - (lv - 1) * 6 + l * 12, y + 17, 5.5);
  if (lv >= 3) { c.strokeStyle = 'rgba(255,220,90,.7)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 6, 26, 0, TAU); c.stroke(); }
  if (perm > 0) c.restore();
}

/* ---------- 적 ---------- */
var EZ = {
  4: [['#9b7bd4', '#6a4aa8'], ['#3fb8c9', '#2a8aa3'], ['#8fc7ff', '#5e9bd6'], ['#7a5fd0', '#4b3a9a']],
  6: [['#ff7a7a', '#c24545'], ['#ffa94d', '#c27a22'], ['#6ad0ff', '#3a8ec2'], ['#d07aff', '#8e45c2']]
};
function enemy(c, x, y, e, g, zi, t, ang) {
  var type = e.type, col = EZ[g][zi], R = e.r, wob = Math.sin(t * 8 + e.id) * 2, flash = e.flash > 0;
  var body = type === 'gold' ? '#ffcf3a' : flash ? '#ffffff' : col[0], dk = type === 'gold' ? '#c98a00' : col[1];
  var face = Math.cos(ang) < 0 ? -1 : 1;
  c.save(); c.translate(x, y + wob * .5);
  if (type === 'gold') { var gl = c.createRadialGradient(0, 0, 4, 0, 0, R * 2.2); gl.addColorStop(0, 'rgba(255,230,120,.7)'); gl.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = gl; c.fillRect(-R * 2.2, -R * 2.2, R * 4.4, R * 4.4); }
  ell(c, 0, R * .95, R * .9, R * .3, 'rgba(0,0,0,.2)');
  c.scale(face, 1);
  if (g === 4) {
    if (type === 'runner') { ell(c, -R * .4, 0, R * 1.3, R * .8, body, dk, 2.5); poly(c, [[-R * 1.6, -R * .2], [-R * 2.3, -R * .5], [-R * 1.7, R * .2]], body, dk, 2); }
    else if (type === 'tank') { ell(c, 0, 0, R * 1.05, R * .95, body, dk, 3); c.beginPath(); c.arc(0, -R * .1, R * 1.0, Math.PI * 1.05, Math.PI * 1.95); c.fillStyle = '#8a8fa6'; c.fill(); c.strokeStyle = '#4c5068'; c.lineWidth = 3; c.stroke(); }
    else if (type === 'boss') { for (var k = -3; k <= 3; k++) poly(c, [[k * R * .3 - R * .15, -R * .85], [k * R * .3, -R * 1.35 + Math.abs(k) * R * .06], [k * R * .3 + R * .15, -R * .85]], dk); ell(c, 0, 0, R * 1.1, R, body, dk, 4); poly(c, [[-R * .6, -R * .8], [-R * .45, -R * 1.5], [-R * .15, -R * .9]], '#fff3c2', '#a88a2a', 2); poly(c, [[R * .6, -R * .8], [R * .45, -R * 1.5], [R * .15, -R * .9]], '#fff3c2', '#a88a2a', 2); }
    else { for (var k2 = 0; k2 < 6; k2++) { var a = k2 * 1.05 + t * .5; poly(c, [[Math.cos(a - .2) * R * .8, Math.sin(a - .2) * R * .8], [Math.cos(a) * R * 1.25, Math.sin(a) * R * 1.25], [Math.cos(a + .2) * R * .8, Math.sin(a + .2) * R * .8]], dk); } ell(c, 0, 0, R, R * .9, body, dk, 2.5); }
    var er = R * (type === 'swarm' ? .28 : .24), ex = R * .38; eye(c, -ex + R * .2, -R * .1, er, .7, 0); eye(c, ex + R * .2, -R * .1, er, .7, 0);
    c.strokeStyle = '#2b2b3a'; c.lineWidth = Math.max(1.5, R * .09); c.beginPath(); c.moveTo(-ex, -R * .1 - er * 1.6); c.lineTo(-ex + er * 1.6, -R * .1 - er * 1.1); c.moveTo(ex + R * .45, -R * .1 - er * 1.6); c.lineTo(ex - er * .3, -R * .1 - er * 1.1); c.stroke();
    if (type !== 'swarm') { c.beginPath(); c.arc(R * .2, R * .35, R * .22, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
  } else {
    if (type === 'runner') { poly(c, [[R * 1.5, 0], [-R * .9, -R * .8], [-R * .4, 0], [-R * .9, R * .8]], body, dk, 2.5); }
    else if (type === 'tank') { var hx = []; for (var q = 0; q < 6; q++) hx.push([Math.cos(q * Math.PI / 3) * R * 1.1, Math.sin(q * Math.PI / 3) * R * 1.0]); poly(c, hx, body, dk, 3.5); poly(c, hx.map(function (p) { return [p[0] * .6, p[1] * .6]; }), '#8e9bb8', '#4c5878', 2); }
    else if (type === 'boss') { rr(c, -R * 1.1, -R * .9, R * 2.2, R * 1.8, R * .35, body, dk, 4); for (var m = -2; m <= 2; m++) poly(c, [[m * R * .4 - R * .15, -R * .9], [m * R * .4, -R * 1.45], [m * R * .4 + R * .15, -R * .9]], dk); ell(c, -R * 1.15, 0, R * .22, R * .5, dk); ell(c, R * 1.15, 0, R * .22, R * .5, dk); }
    else { ell(c, 0, 0, R, R, body, dk, 2.5); c.strokeStyle = dk; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -R); c.lineTo(0, -R * 1.45); c.stroke(); ell(c, 0, -R * 1.5, R * .18, R * .18, '#ffe27a'); if (type === 'swarm') { /* 작은 드론 */ } }
    if (type === 'swarm') { ell(c, R * .1, 0, R * .42, R * .42, '#fff', '#2b2b3a', 1.5); ell(c, R * .2, 0, R * .2, R * .2, '#d03a3a'); }
    else if (type === 'runner') { ell(c, R * .45, -R * .05, R * .28, R * .28, '#fff', '#2b2b3a', 1.5); ell(c, R * .52, -R * .05, R * .14, R * .14, '#d03a3a'); }
    else { ell(c, R * .15, -R * .05, R * .46, R * .46, '#fff', '#2b2b3a', 2); ell(c, R * .3, -R * .05, R * .24, R * .24, '#d03a3a'); ell(c, R * .26, -R * .15, R * .07, R * .07, '#fff'); }
  }
  c.restore();
  if (e.hp < e.hpMax || type === 'boss') { var w = Math.max(24, R * (type === 'boss' ? 2.6 : 2)); rr(c, x - w / 2, y - R - 14, w, 6, 3, 'rgba(0,0,0,.45)'); rr(c, x - w / 2 + 1, y - R - 13, Math.max(0, (w - 2) * e.hp / e.hpMax), 4, 2, e.hp / e.hpMax > .5 ? '#5fe07a' : '#ffb13a'); }
}

/* ---------- 성 ---------- */
var SKINS = {
  4: [{ n: '나무 집', roof: '#c9533c', wall: '#e2b878' }, { n: '파란 지붕', roof: '#3f7fd0', wall: '#f3e0b0' }, { n: '노란 집', roof: '#e8b02a', wall: '#fff3d0' }, { n: '핑크 집', roof: '#e0709f', wall: '#fff0f5' }],
  6: [{ n: '기본 모듈', roof: '#5f87c9', wall: '#c5d4ea' }, { n: '초록 모듈', roof: '#3fae7a', wall: '#d3f0e0' }, { n: '노을 모듈', roof: '#e67d4a', wall: '#fde3d0' }, { n: '보라 모듈', roof: '#8d63d6', wall: '#e7dcff' }]
};
function base(c, x, y, g, skin, hearts, maxH, t, friendIdx) {
  var sk = SKINS[g][skin % 4]; ell(c, x + 6, y + 40, 52, 12, 'rgba(0,0,0,.2)');
  if (g === 4) {
    rr(c, x - 30, y - 18, 64, 56, 8, sk.wall, shade(sk.wall, -.4), 3); poly(c, [[x - 40, y - 14], [x + 2, y - 52], [x + 44, y - 14]], sk.roof, shade(sk.roof, -.4), 3);
    rr(c, x - 8, y + 6, 18, 32, 8, '#6e4a22', '#3e2a12', 2); rr(c, x + 14, y - 8, 14, 14, 3, '#bfe8ff', '#6e4a22', 2); ell(c, x + 2, y - 28, 6, 6, '#ffe27a', '#a8801a', 2);
    rr(c, x + 22, y - 52, 10, 20, 2, '#a05a3a', '#5a3018', 2);
  } else {
    rr(c, x - 34, y - 6, 70, 44, 12, sk.wall, shade(sk.wall, -.4), 3); c.beginPath(); c.arc(x + 1, y - 6, 30, Math.PI, 0); c.fillStyle = sk.roof; c.fill(); c.lineWidth = 3; c.strokeStyle = shade(sk.roof, -.4); c.stroke();
    rr(c, x - 12, y + 6, 26, 32, 10, '#26334d', '#101826', 2); ell(c, x + 1, y + 20, 5, 5, '#6ee7ff'); ell(c, x - 24, y + 14, 5, 5, '#ffe27a'); ell(c, x + 26, y + 14, 5, 5, '#ffe27a');
    c.strokeStyle = '#8aa0c0'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 1, y - 36); c.lineTo(x + 1, y - 58); c.stroke(); ell(c, x + 1, y - 60, 5, 5, '#ff6b6b');
  }
  if (friendIdx >= 0) friend(c, x + 52, y + 22, 15, g, friendIdx, t, -1, hearts <= 1 ? 'sad' : '');
  for (var i = 0; i < maxH; i++) { var hx = x - 22 + i * 16, hy = y + 52; c.save(); c.translate(hx, hy); c.scale(1.15, 1.15); c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(-9, -3, -5, -10, 0, -5); c.bezierCurveTo(5, -10, 9, -3, 0, 4); c.fillStyle = i < hearts ? '#ff4d6d' : 'rgba(255,255,255,.28)'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = i < hearts ? '#a8203a' : 'rgba(0,0,0,.3)'; c.stroke(); c.restore(); }
}
function crateIcon(c, x, y, t) { var b = Math.sin(t * 5) * 3; rr(c, x - 18, y - 16 + b, 36, 32, 5, '#f2b13a', '#8a5a10', 3); c.strokeStyle = '#8a5a10'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 16 + b); c.lineTo(x, y + 16 + b); c.moveTo(x - 18, y + b); c.lineTo(x + 18, y + b); c.stroke(); star(c, x, y - 28 + b, 7, '#fff1a0'); }

var ICON = {
  bolt: '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M13.5 1.5 4.5 13.5h6l-1.5 9 9.5-13h-6.5z" fill="#ffd23f" stroke="#c98a00" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  heart: '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 21C4 14.5 2 11 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 3-2 6.5-10 13z" fill="#ff4d6d" stroke="#a8203a" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  coin: '<svg viewBox="0 0 24 24" width="1em" height="1em"><circle cx="12" cy="12" r="10" fill="#ffd23f" stroke="#c98a00" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#e0a800" stroke-width="2"/></svg>',
  star: '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.5 5.7 21.2l1.5-7.1L1.8 9.2 9 8.4z" fill="#ffd23f" stroke="#c98a00" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  starOff: '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.5 5.7 21.2l1.5-7.1L1.8 9.2 9 8.4z" fill="#cfd6e6" stroke="#9aa6c0" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  freeze: '<svg viewBox="0 0 24 24" width="1em" height="1em"><g stroke="#2a8fd6" stroke-width="2.4" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9 3.5 12 6l3-2.5M9 20.5 12 18l3 2.5" fill="none"/></g></svg>',
  blast: '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 1l2.6 6.4L21 5l-3 6.2L23 14l-6.8.8L18 22l-6-4-6 4 1.8-7.2L1 14l5-2.8L3 5l6.4 2.4z" fill="#ff8a3c" stroke="#a8480f" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  heal: '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 21C4 14.5 2 11 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 3-2 6.5-10 13z" fill="#5fd08a" stroke="#1f7a46" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 8v7M8.5 11.5h7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>',
  call: '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M4 4l8 8-8 8zM13 4l8 8-8 8z" fill="#fff" stroke="#fff" stroke-linejoin="round"/></svg>',
  sound: function (on) { return '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/>' + (on ? '<path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>' : '<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>') + '</svg>'; },
  pause: '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor"/></svg>'
};

/* 작은 그림 틀 (도감·단추용) */
function portrait(cv, g, idx, lock) { var c = cv.getContext('2d'), w = cv.width, h = cv.height; c.clearRect(0, 0, w, h); var gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, g === 6 ? '#2b3a66' : '#dff3c8'); gr.addColorStop(1, g === 6 ? '#16204a' : '#b8e08a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); if (lock) { c.save(); c.globalAlpha = .9; friend(c, w / 2, h * .55, w * .26, g, idx, 0, 1); c.restore(); c.fillStyle = 'rgba(20,30,50,.82)'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold ' + (w * .4) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', w / 2, h / 2); } else friend(c, w / 2, h * .56, w * .27, g, idx, 0, 1); }
function towerIcon(cv, g, type) { var c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.save(); c.scale(cv.width / 64, cv.height / 64); tower(c, 32, 38, type, 1, g, 0, 0, 0); c.restore(); }

root.ART = { ell: ell, rr: rr, poly: poly, star: star, shade: shade, bgFor: bgFor, ZONE_IDS: ZONE_IDS, friend: friend, friendName: friendName, tower: tower, enemy: enemy, base: base, crateIcon: crateIcon, ICON: ICON, TNAME: TNAME, TDESC: TDESC, SKINS: SKINS, portrait: portrait, towerIcon: towerIcon, ZP: ZP };
})(window);
