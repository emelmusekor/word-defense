/* 워드 디펜스 — 저장·소리·판 진행·그리기 */
(function () {
'use strict';
var QG = window.QG, CORE = window.CORE, A = window.ART, C = window.ENG_CONTENT;
var $ = function (s) { return document.querySelector(s); };
var WD = window.WD = {};
window.__err = [];
window.onerror = function (m, s, l) { (window.__err = window.__err || []).push(m + ' @' + (s || '').split('/').pop() + ':' + l); if (/[?&](auto|selftest|asplayer)/.test(location.search)) document.title = 'ERR ' + m + ' @' + (s || '').split('/').pop() + ':' + l; };
var rnd = function (n) { return Math.floor(Math.random() * n); };

/* ---------- 저장 ---------- */
var K = 'word-defense:';
var store = WD.store = { get: function (k, d) { try { var v = localStorage.getItem(K + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} } };
var prog = { g4: store.get('prog4', {}), g6: store.get('prog6', {}) };
function saveProg(g) { store.set('prog' + g, prog['g' + g]); }
function up(g, u) { var P = prog['g' + g], o = P[u] || (P[u] = { stars: [], mast: {}, endless: 0 }); while (o.stars.length < 16) o.stars.push(0); if (!o.mast) o.mast = {}; return o; }
var mastCount = function (g, u) { return Object.keys(up(g, u).mast).length; };
var clearedCount = function (g, u) { return up(g, u).stars.filter(function (x) { return x > 0; }).length; };
var starSum = function (g, u) { return up(g, u).stars.reduce(function (a, b) { return a + b; }, 0); };
var unitDone = function (g, u) { return clearedCount(g, u) >= 16; };
function medal(g, u) { var c = clearedCount(g, u), s = starSum(g, u); if (c >= 16 && s >= 40) return 3; if (c >= 12) return 2; if (c >= 5) return 1; return 0; }
var wallet = { coins: store.get('coins', 0), perm: store.get('perm', { g4: { near: 0, far: 0, slow: 0, splash: 0 }, g6: { near: 0, far: 0, slow: 0, splash: 0 } }), friends: store.get('friends', { g4: [], g6: [] }), eqf: store.get('eqf', { g4: -1, g6: -1 }), skin: store.get('skin', { g4: 0, g6: 0 }), skinOwn: store.get('skinOwn', { g4: [0], g6: [0] }), splash: store.get('splash', { g4: 0, g6: 0 }) };
function saveWallet() { ['coins', 'perm', 'friends', 'eqf', 'skin', 'skinOwn', 'splash'].forEach(function (k) { store.set(k, wallet[k]); }); }
WD.wallet = function () { return wallet; }; WD.saveWallet = saveWallet;
WD.progOf = function (g) { return prog['g' + g]; }; WD.up = up; WD.mastCount = mastCount; WD.clearedCount = clearedCount; WD.starSum = starSum; WD.unitDone = unitDone; WD.medal = medal;
var FRIEND_AT = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 6: 5, 7: 6, 8: 7, 9: 8, 11: 9, 13: 10, 15: 11 };
WD.FRIEND_AT = FRIEND_AT;
WD.friendRound = function (idx) { for (var r in FRIEND_AT) if (FRIEND_AT[r] === idx) return +r + 1; return 0; };
WD.PERM_COST = [20, 40, 70, 110]; WD.SKIN_COST = [0, 30, 60, 90];
var fails = WD.fails = store.get('fails', {});

/* ---------- 소리 ---------- */
var sndOn = store.get('snd', true), ac = null, auto = null;
WD.setAuto = function (a) { auto = a; };
function actx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } try { if (ac && ac.state === 'suspended') ac.resume(); } catch (e) {} return ac; }
function tone(f, d, type, vol, to, delay) {
  if (!sndOn || auto !== null) return; var a = actx(); if (!a) return;
  try { var t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02); } catch (e) {}
}
var lastK = 0;
var SFX = WD.SFX = {
  tap: function () { tone(660, .06, 'triangle', .07); }, good: function (st) { var k = Math.pow(2, Math.min(st || 0, 12) / 12); tone(523 * k, .08, 'triangle', .09); tone(784 * k, .12, 'triangle', .09, 0, .07); if (st >= 5) tone(1047 * k, .1, 'sine', .05, 0, .14); },
  bad: function () { tone(200, .26, 'sawtooth', .08, 90); }, tile: function () { tone(740, .05, 'triangle', .06); },
  build: function () { tone(392, .08, 'square', .05); tone(587, .1, 'square', .05, 0, .07); tone(784, .14, 'triangle', .07, 0, .14); }, up: function () { [523, 659, 880].forEach(function (f, i) { tone(f, .1, 'triangle', .08, 0, i * .07); }); },
  kill: function () { var n = performance.now(); if (n - lastK < 90) return; lastK = n; tone(880, .05, 'square', .025, 440); }, leak: function () { tone(150, .3, 'sawtooth', .12, 60); },
  boss: function () { tone(110, .5, 'sawtooth', .1, 70); tone(82, .6, 'square', .06, 60, .1); }, gold: function () { [880, 1175, 1568, 2093].forEach(function (f, i) { tone(f, .12, 'triangle', .07, 0, i * .06); }); },
  skill: function () { tone(300, .3, 'sawtooth', .08, 900); }, zap: function () { tone(1400, .14, 'sawtooth', .07, 260); tone(180, .22, 'square', .06, 80, .04); },  win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .2, 'triangle', .1, 0, i * .11); }); }, lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, .26, 'sawtooth', .07, 0, i * .15); }); },
  buy: function () { tone(784, .1, 'triangle', .09); tone(1175, .14, 'triangle', .09, 0, .08); }
};
var enVoice = null, ttsState = 'unknown', ttsDead = false, ttsHeard = false, G = WD.G = { screen: 'title', S: null, bot: null, auto: null, paused: false, grade: 4, unit: 1, ri: 0, fast: 1 };
function pickVoice() { if (!window.speechSynthesis) { ttsState = 'none'; return; } var v = speechSynthesis.getVoices(); if (!v.length) return; var en = v.filter(function (x) { return /^en[-_]/i.test(x.lang); }); if (!en.length) { ttsState = 'none'; return; }
  enVoice = en.filter(function (x) { return /en[-_]US/i.test(x.lang) && /(Google|Samantha|Aria|Jenny|Zira|Natural)/i.test(x.name); })[0] || en.filter(function (x) { return /en[-_]US/i.test(x.lang); })[0] || en[0]; ttsState = 'ok'; }
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; setTimeout(pickVoice, 1200); } else ttsState = 'none';
WD.say = function (text) {
  if (!text || !sndOn || ttsState === 'none' || auto !== null) return;
  try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text.replace(/\bTV\b/g, 'T V')); u.lang = 'en-US'; if (enVoice) u.voice = enVoice; u.rate = G.grade === 6 ? .92 : .8; u.pitch = 1.05;
    var heard = false; u.onstart = function () { heard = true; ttsHeard = true; if (ttsDead) { ttsDead = false; if (WD.refreshQ) WD.refreshQ(); } };
    clearTimeout(WD.say.t); WD.say.t = setTimeout(function () { if (!heard && !ttsHeard && !ttsDead && G.screen === 'game' && G.S && !G.S.over && !G.paused) { ttsDead = true; if (WD.refreshQ) WD.refreshQ(); } }, 2600);
    speechSynthesis.speak(u); } catch (e) {}
};
WD.listenText = function () { return !sndOn || ttsState === 'none' || ttsDead || !!store.get('lt', false) || /[?&]nosound\b/.test(location.search); };
WD.sndOn = function () { return sndOn; }; WD.setSnd = function (v, once) { sndOn = v; if (!once) store.set('snd', v); if (!v) { try { speechSynthesis.cancel(); } catch (e) {} } };

/* ---------- 판 시작 ---------- */
function assistOf(g, u, ri, endless) { if (endless || G.auto !== null) return 0; var f = fails[g + '-' + u + '-' + ri] || 0; return f >= 4 ? 3 : f >= 3 ? 2 : f >= 2 ? 1 : 0; }
WD.assistOf = assistOf;
WD.newState = function (g, u, ri, opts) {
  opts = opts || {}; var P = up(g, u), un = ['near', 'far', 'slow']; if (wallet.splash['g' + g]) un.push('splash');
  return CORE.newRun({ g: g, u: u, ri: ri, seed: opts.seed, assist: assistOf(g, u, ri, opts.endless), friend: wallet.eqf['g' + g], perm: wallet.perm['g' + g], unlocked: un, mast: P.mast, endless: opts.endless });
};

/* ---------- 그리기 ---------- */
var cv = $('#cv'), c2 = cv.getContext('2d'), DPR = 1, SC = 1, dims = { w: 960, h: 540 };
var pops = [];
WD.pops = pops;
function layout() {
  var gm = $('#game'), wide = window.innerWidth / window.innerHeight > 1.55; gm.classList.toggle('wide', wide); gm.classList.toggle('tall', !wide); var box = $('#arenaBox'); if (!box) return; var bw = box.clientWidth, bh = box.clientHeight; if (bw < 10 || bh < 10) return;
  var w = bw, h = w * 9 / 16; if (h > bh) { h = bh; w = h * 16 / 9; }
  var ar = $('#arena'); ar.style.width = Math.floor(w) + 'px'; ar.style.height = Math.floor(h) + 'px';
  DPR = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR); SC = w / 960; dims = { w: w, h: h };
}
WD.layout = layout; WD.scale = function () { return SC; };
window.addEventListener('resize', function () { setTimeout(layout, 30); }); window.addEventListener('orientationchange', function () { setTimeout(layout, 300); });

function drawArena(c, S, t, o) {
  o = o || {}; var g = S.g, zi = Math.min(3, Math.floor((S.endless ? 3 : S.ri) / 4)), P = S.P;
  c.drawImage(A.bgFor(g, zi, P), 0, 0, 960, 540);
  /* 자리 표시: 지금 세울 수 있으면 반짝 */
  var cheapest = 99; S.unlocked.forEach(function (ty) { cheapest = Math.min(cheapest, CORE.buildCost(S, ty)); });
  P.pads.forEach(function (p, i) {
    if (!S.towers[i]) { var can = S.energy >= cheapest && !S.over; if (can) { c.save(); c.globalAlpha = .55 + .35 * Math.sin(t * 5 + i); A.ell(c, p[0], p[1], 34, 25, null, '#ffd23f', 4); c.restore(); } A.ell(c, p[0], p[1] - 4, 11, 11, 'rgba(255,255,255,.7)'); c.fillStyle = '#6b4a22'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+', p[0], p[1] - 3.5); }
  });
  var sel = o.selPad;
  S.towers.forEach(function (T) { if (!T) return; var st = CORE.tstat(S, T.type, T.lv); if (sel === T.pad) { c.save(); c.globalAlpha = .22; A.ell(c, T.x, T.y, st.range, st.range, '#fff'); c.globalAlpha = .8; A.ell(c, T.x, T.y, st.range, st.range, null, '#fff', 2); c.restore(); } });
  /* 적과 포탑을 위에서부터 */
  var items = []; S.towers.forEach(function (T) { if (T) items.push({ y: T.y, f: function () { A.tower(c, T.x, T.y, T.type, T.lv, g, T.ang || Math.PI, t, T.fireT, T.perm); } }); });
  S.enemies.forEach(function (e) { var p = CORE.posAt(P, e.d); items.push({ y: p.y, f: function () { if (e.rage || e.by) { c.save(); c.globalAlpha = .35 + .2 * Math.sin(t * 9); A.ell(c, p.x, p.y + e.r * .5, e.r * 1.9, e.r * .8, '#ff3b30'); c.restore(); } (S.live ? S.live.stamp : A.enemy)(c, p.x, p.y, e, g, zi, t, p.a); } }); });
  items.sort(function (a, b) { return a.y - b.y; }); items.forEach(function (it) { it.f(); });
  var ep = P.pts[P.pts.length - 1]; A.base(c, ep[0] + 62, ep[1] - 10, g, wallet.skin['g' + g], S.hearts, S.maxH, t, S.friendIdx);
  if (S.crate) A.crateIcon(c, S.crate.x, S.crate.y, t);
  S.fx.forEach(function (f) {
    var k = f.t / f.life;
    if (f.k === 'dnum') { c.save(); c.globalAlpha = 1 - k * k; c.font = 'bold 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3; c.strokeStyle = 'rgba(40,10,0,.75)'; c.fillStyle = '#fff'; var dy = f.y2 - k * 22; c.strokeText(f.n, f.x2, dy); c.fillText(f.n, f.x2, dy); c.restore(); return; }
    if (f.k === 'shot') { c.save(); c.globalAlpha = 1 - k * .6; var col = f.ty === 'near' ? (g === 4 ? '#c98a3a' : '#7dffb0') : f.ty === 'far' ? (g === 4 ? '#8a6a44' : '#7fd8ff') : f.ty === 'slow' ? '#b9a8ff' : '#ffb347';
      if (f.ty === 'splash') { A.ell(c, f.x2, f.y2, 58 * (.4 + k * .7), 58 * (.4 + k * .7), 'rgba(255,170,70,' + (.45 * (1 - k)) + ')', '#ffb347', 3); }
      else if (f.ty === 'slow') { A.ell(c, f.x2, f.y2, 14 + k * 16, 14 + k * 16, null, '#b9a8ff', 3); }
      else { var px = f.x1 + (f.x2 - f.x1) * Math.min(1, k * 1.6), py = f.y1 + (f.y2 - f.y1) * Math.min(1, k * 1.6); c.strokeStyle = col; c.lineWidth = g === 4 ? 4 : 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.x1 + (f.x2 - f.x1) * Math.max(0, k * 1.6 - .5), f.y1 + (f.y2 - f.y1) * Math.max(0, k * 1.6 - .5)); c.lineTo(px, py); c.stroke(); A.ell(c, px, py, g === 4 ? 5 : 4, g === 4 ? 5 : 4, col); }
      if (f.ty !== 'splash' && f.ty !== 'slow' && k > .3) { var sk = (k - .3) / .7, sr = 5 + sk * 11; c.strokeStyle = '#fff'; c.lineWidth = 2; for (var q2 = 0; q2 < 4; q2++) { var sa = q2 * 1.571 + .785 + f.x1 * .01; c.beginPath(); c.moveTo(f.x2 + Math.cos(sa) * sr * .5, f.y2 + Math.sin(sa) * sr * .5); c.lineTo(f.x2 + Math.cos(sa) * sr, f.y2 + Math.sin(sa) * sr); c.stroke(); } }
      c.restore(); }
    else if (f.k === 'strike') { c.save(); c.globalAlpha = 1 - k * k; var sx = f.x2, sy = f.y2, col2 = g === 4 ? '#ffd23f' : '#9fe8ff', n2 = 7, bx = sx + 26, by = -10; c.lineCap = 'round'; c.lineJoin = 'round';
      [[11, 'rgba(255,255,255,.35)'], [5, col2], [2.2, '#fff']].forEach(function (L) { c.strokeStyle = L[1]; c.lineWidth = L[0]; c.beginPath(); c.moveTo(bx, by); for (var s2 = 1; s2 < n2; s2++) { var f2 = s2 / n2, jx = Math.sin(f.x2 * 3.1 + s2 * 2.3) * 16 * (1 - f2 * .4); c.lineTo(bx + (sx - bx) * f2 + jx, by + (sy - by) * f2); } c.lineTo(sx, sy); c.stroke(); });
      A.ell(c, sx, sy, 16 + k * 34, 16 + k * 34, 'rgba(255,255,255,' + (.55 * (1 - k)) + ')', col2, 3); c.restore(); }
    else if (f.k === 'blast') { c.save(); c.globalAlpha = (1 - k) * .55; c.fillStyle = '#ffb347'; c.fillRect(0, 0, 960, 540); c.restore(); }
  });
  for (var i = pops.length - 1; i >= 0; i--) { var p = pops[i]; p.t += o.dt || .016; if (p.t > p.life) { pops.splice(i, 1); continue; } var k2 = p.t / p.life; c.save(); c.globalAlpha = 1 - k2; if (p.k === 'star') { for (var j = 0; j < 5; j++) { var a = j * 1.256 + p.t * 2; A.star(c, p.x + Math.cos(a) * (8 + k2 * 26), p.y + Math.sin(a) * (8 + k2 * 26) - k2 * 10, 5 * (1 - k2 * .5), p.gold ? '#ffd23f' : '#fff6a8'); } } else if (p.k === 'burst') { for (var j2 = 0; j2 < 9; j2++) { var a2 = j2 * .698 + p.sd, d2 = (22 + (j2 % 3) * 10) * Math.sqrt(k2) * (p.big ? 1.6 : 1); A.ell(c, p.x + Math.cos(a2) * d2, p.y + Math.sin(a2) * d2 + k2 * k2 * 18, (p.big ? 6 : 4) * (1 - k2 * .7), (p.big ? 6 : 4) * (1 - k2 * .7), j2 % 2 ? p.col : '#fff'); } } else if (p.k === 'ring') { A.ell(c, p.x, p.y, 10 + k2 * 40, 10 + k2 * 40, null, p.col || '#fff', 4); } else if (p.k === 'num') { c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeStyle = 'rgba(60,20,0,.8)'; c.fillStyle = p.col || '#ffe27a'; var ty2 = p.y - 30 - k2 * 34; c.strokeText(p.txt, p.x, ty2); c.fillText(p.txt, p.x, ty2); } c.restore(); }
  if (S.live) S.live.draw(c, S, t, o.dt || .016);
  if (S.freeze > 0) { c.save(); c.globalAlpha = Math.min(.28, S.freeze * .12); c.fillStyle = '#9fdcff'; c.fillRect(0, 0, 960, 540); c.restore(); }
  if (S.surge > 0) { c.save(); var gr = c.createRadialGradient(480, 270, 200, 480, 270, 560); gr.addColorStop(0, 'rgba(255,60,60,0)'); gr.addColorStop(1, 'rgba(255,60,60,' + Math.min(.45, S.surge * .2) + ')'); c.fillStyle = gr; c.fillRect(0, 0, 960, 540); c.restore(); }
}
WD.drawArena = drawArena;
var bgKey = '';
function sideBg(S) {
  var box = $('#arenaBox'), cb = $('#arenaBg'); if (!box || !cb) return; var bw = box.clientWidth, bh = box.clientHeight; if (bw < 10 || bh < 10) return;
  var zi = Math.min(3, Math.floor((S.endless ? 3 : S.ri) / 4)), key = S.g + '|' + zi + '|' + bw + 'x' + bh; if (key === bgKey) return; bgKey = key;
  var w = Math.max(8, Math.round(bw / 4)), h = Math.max(8, Math.round(bh / 4)); cb.width = w; cb.height = h;
  var k = Math.max(w / 960, h / 540), c = cb.getContext('2d'); c.setTransform(k, 0, 0, k, (w - 960 * k) / 2, (h - 540 * k) / 2); c.drawImage(A.bgFor(S.g, zi, S.P), 0, 0, 960, 540);
}
WD.render = function (S, t, o) { if (dims.w < 10) layout(); try { sideBg(S); } catch (e) {} c2.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0); drawArena(c2, S, t, o); };
})();
