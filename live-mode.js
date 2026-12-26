/* 워드 디펜스 — 반 대결판 (play/live/live.js 가 불러요)
   반 모두가 같은 길에서 같은 적을 같은 때에 만나요. 혼자 하는 판과 다른 규칙은 이 파일에 모으고, core.js·game.js·ui.js 에는 S.live 를 보는 짧은 갈래만 있어요. */
(function (root) {
'use strict';
var CORE = root.CORE, QG = root.QG;

/* ---------- 규칙 (화면과 상관없는 부분) ---------- */
var KINDS = { 4: ['pic', 'mean', 'listen', 'spell', 'pic', 'miss', 'listen', 'short'], 6: ['mean6', 'mean6', 'qa', 'blank', 'order', 'listenS', 'okSent', 'qa2'] }; /* 여덟 문제마다 이만큼씩, 차례는 반 모두 같게 */
var FOE = ['swarm', 'grunt', 'runner', 'tank']; /* 친구에게 보내는 적. 뒤로 갈수록 세고, 이 번호로 주고받아요 */
var KILL = { swarm: 1, grunt: 3, runner: 3, tank: 6, gold: 10, boss: 30 }, LEAK = { swarm: 1, grunt: 1, runner: 1, tank: 2, gold: 0, boss: 5 };
var RIGHT = 5, WRONG = 10, SEND = 4, FOE_KILL = 15, FOE_LEAK = 5, FOE_MAX = 3, WAVE = 20, START_E = 8; /* 맞히면 에너지의 다섯 배가 점수 */
function hm(t, g) { var w = t / WAVE; return (1 + .6 * w + .08 * w * w) * (g === 6 ? .85 : 1); } /* 적의 힘: 시간이 갈수록 세져요. 6학년은 문제가 길어서 조금 약하게 */

/* 판 전체의 적 차례: 씨앗과 시간이 같으면 누구에게나 같아요 */
function timeline(seed, secs, g) {
  var r = CORE.rand(seed), list = [], marks = [], fin = secs >= 60 ? 30 : Math.round(secs * .45), n = Math.max(1, Math.round((secs - fin) / WAVE)), len = (secs - fin) / n;
  for (var w = 1; w <= n + 1; w++) {
    var last = w > n, t0 = (w - 1) * len, span = last ? fin : len, cnt = Math.max(3, Math.round(Math.min(13, 6 + w) * span / WAVE)), units = [], k;
    for (k = 0; k < cnt; k++) units.push(w > 2 && k % 6 === 5 ? 'swarm' : w > 2 && k % 5 === 3 ? 'tank' : w > 1 && k % 3 === 1 ? 'runner' : 'grunt');
    if (w % 3 === 2) units[2] = 'gold';
    units = QG.shuffle(units, r); marks.push({ t: t0, w: w, last: last, boss: last || w % 5 === 0 });
    var gap = (span - 1) / cnt;
    units.forEach(function (ty, i) { var t = t0 + 1 + i * gap + r() * gap * .35, m = hm(t, g); if (ty === 'swarm') for (var j = 0; j < 4; j++) list.push({ t: t + j * .45, type: ty, hm: m }); else list.push({ t: t, type: ty, hm: m }); });
    if (last || w % 5 === 0) list.push({ t: t0 + 2.5, type: 'boss', hm: hm(t0, g) * .5 });
  }
  list.sort(function (a, b) { return a.t - b.t; });
  return { list: list, marks: marks };
}

/* o: { g 학년, u 단원, secs, seed 반 모두 같은 수, n 내 번호, sc 이어받은 점수, at 이미 지난 초, net: { answer, score, hit } } */
function make(o) {
  var tl = timeline(o.seed, o.secs, o.g), kr = CORE.rand(o.seed + 11), K = KINDS[o.g], bag = QG.shuffle(K.slice(2), kr).concat([K[1], K[0]]), N = o.net;
  var S = CORE.newRun({ g: o.g, u: o.u, ri: o.seed % 4 * 4, seed: (o.seed + o.n * 7919) | 0, unlocked: CORE.TORDER.slice() });
  var L = S.live = {
    sc: o.sc || 0, max: 26, hm: function (t) { return hm(t, o.g); }, wave: 1, prog: 0, mi: 0, due: 0, next: 0, wait: null, stock: [], inbox: [], inAt: 0, dirty: 0, sync: 0, sum: { q: 0, kill: 0, foe: 0, leak: 0, bad: 0 },
    kind: function () { if (!bag.length) bag = QG.shuffle(K, kr); return bag.pop(); },
    add: function (n, why) { var b = L.sc; L.sc = Math.max(0, L.sc + n); L.sum[why] += L.sc - b; },
    good: function (S, q, first) {
      var pt = first ? RIGHT * q.tier + Math.min(10, Math.max(0, S.streak - 2) * 2) : 2 * q.tier; L.add(pt, 'q');
      if (first) { N.answer(true, L.sc); if (S.streak % SEND === 0) L.due = Math.min(2, L.due + 1); } else N.score(L.sc);
      return pt;
    },
    bad: function (S) { var one = S.q.wrong === 1, pt = one ? WRONG : 3; L.add(-pt, 'bad'); if (one) N.answer(false, L.sc); else N.score(L.sc); return pt; }, /* 한 문제에 한 번만 틀림으로 세요 */
    kill: function (S, e, p) { var pt = e.by ? FOE_KILL : KILL[e.type]; L.add(pt, e.by ? 'foe' : 'kill'); L.dirty = 1; if (FOE.indexOf(e.type) >= 0) { L.stock.push({ type: e.type, x: p.x, y: p.y }); if (L.stock.length > 8) L.stock.shift(); } return pt; },
    leak: function (S, e) { var pt = e.by ? FOE_LEAK : LEAK[e.type]; L.add(-pt, 'leak'); L.dirty = 1; S.escaped++; S.ev.push({ t: 'lleak', pt: pt, by: e.by }); },
    take: function (by, v) { if (L.inbox.length < FOE_MAX) L.inbox.push({ by: by, type: FOE[v] || 'grunt' }); },
    sent: function (ok) { var w = L.wait; L.wait = null; if (!ok && w) { L.stock.push(w); L.due = Math.min(2, L.due + 1); } return w; }, /* 받을 친구가 없었으면 조금 뒤 다시 */
    tick: function (S) {
      var M = tl.marks, m, k;
      while (L.mi < M.length && M[L.mi].t <= S.t) { m = M[L.mi++]; L.wave = m.w; L.last = m.last; if (S.t - m.t < 3) S.ev.push({ t: 'lwave', w: m.w, last: m.last, boss: m.boss }); }
      m = M[L.mi - 1]; L.prog = m ? (S.t - m.t) / ((M[L.mi] ? M[L.mi].t : o.secs) - m.t) : 0;
      if (L.wait && S.t > L.wait.at + 4) L.sent(false);
      if (L.due > 0 && !L.wait && L.stock.length && S.t >= L.next) {
        for (k = 0, m = 0; k < L.stock.length; k++) if (FOE.indexOf(L.stock[k].type) >= FOE.indexOf(L.stock[m].type)) m = k;
        L.wait = L.stock.splice(m, 1)[0]; L.wait.at = S.t; L.next = S.t + 3; L.due--; N.hit('foe', 'up', FOE.indexOf(L.wait.type));
      }
      if (L.inbox.length && S.t >= L.inAt && S.enemies.filter(function (e) { return e.by; }).length < FOE_MAX) { m = L.inbox.shift(); k = CORE.mkEnemy(S, m.type); k.hp = k.hpMax = k.hp * L.hm(S.t) * 1.2; k.by = m.by; L.inAt = S.t + 1.2; S.enemies.push(k); S.ev.push({ t: 'lfoe', by: m.by }); }
      if (L.dirty && S.t >= L.sync) { L.dirty = 0; L.sync = S.t + 1; N.score(L.sc); }
    }
  };
  S.spec = { id: 'live', name: '반 대결', qk: K, hard: null }; S.spawns = tl.list; S.events = []; S.total = tl.list.length; S.mult = 1; S.hearts = S.maxH = 0; S.nc = 4;
  S.energy = Math.min(CORE.ECAP, START_E + Math.floor((o.at || 0) / 6)); S.t = o.at || 0; while (S.si < S.spawns.length && S.spawns[S.si].t < S.t) S.si++;
  S.q = null; S.qn = 0; S.recent = []; S.ev = [];
  return S;
}
root.WDLIVE = { make: make, timeline: timeline, hm: hm, FOE: FOE };
if (!root.document) return; /* 화면이 없는 곳(숫자만 재는 시험)에서는 여기까지 */

/* ---------- 화면 ---------- */
var WD = root.WD, G = WD.G, U = WD.ui, A = root.ART, SFX = WD.SFX, $ = function (s) { return document.querySelector(s); };
var keep = null, fly = null, hint = 0, fullT = 0;
var chip = document.createElement('div'); chip.id = 'lvSc'; chip.className = 'eChip'; chip.innerHTML = '<b>0</b>점'; $('#hud').insertBefore(chip, $('#hud').firstChild);
var pips = document.createElement('div'); pips.id = 'lvSend'; pips.className = 'eChip'; pips.innerHTML = '<canvas width="72" height="72"></canvas><i></i><i></i><i></i><i></i>'; $('#hud').insertBefore(pips, $('#prog')); /* 이어 맞힌 수: 네 칸이 차면 적이 친구에게 가요 */
function pipFace(g, zi) { var d = pips.firstChild.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, 72, 72); A.enemy(d, 36, 36, { id: 0, type: 'grunt', r: 25, hp: 1, hpMax: 1 }, g, zi, 0, Math.PI); }
function now() { return G.S && G.S.live && !G.S.over ? G.S : null; }
function iga(w) { var c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c <= 11171 ? c % 28 ? '이' : '가' : '님이'); }
function short(n) { n = String(n || ''); return n.length > 7 ? n.slice(0, 6) + '…' : n; }
function pop(x, y, txt, col) { WD.pops.push({ k: 'num', x: Math.max(40, Math.min(920, x)), y: y, t: 0, life: .9, txt: txt, col: col }); }
function plus(txt, bad) { var s = document.createElement('span'); s.className = 'gp' + (bad ? ' no' : ''); s.textContent = txt; chip.appendChild(s); setTimeout(function () { s.remove(); }, 900); }

/* 판에서 일어난 일 → 소리·글자. true 를 돌려주면 혼자 하는 판의 반응은 건너뛰어요 */
function event(e) {
  var S = G.S, L = S.live, P = S.P.pts[S.P.pts.length - 1];
  switch (e.t) {
    case 'good': SFX.good(e.streak); U.gainPop(e.gain); U.okFlash(e.streak); plus('+' + e.pt); return true;
    case 'bad': SFX.bad(); U.shake(); plus('-' + e.pt, 1); return true;
    case 'tilebad': return true;
    case 'over': if (Date.now() - fullT > 9000) { fullT = Date.now(); U.toast('⚡ 가득 찼어요! 포탑을 세우거나 강화해요'); } return true;
    case 'kill':
      SFX.kill(); WD.pops.push({ k: 'burst', x: e.x, y: e.y - 4, t: 0, life: .45, sd: Math.random() * 6, big: e.type === 'boss' || e.type === 'tank', col: e.type === 'gold' || e.by ? '#ffd23f' : S.g === 4 ? '#c98a3a' : '#7fd8ff' });
      if (e.type === 'gold' || e.type === 'boss' || e.by) { SFX.gold(); WD.pops.push({ k: 'star', x: e.x, y: e.y, t: 0, life: .7, gold: 1 }); pop(e.x, e.y, '+' + e.pt, '#ffe27a'); } else if (e.pt > 1) pop(e.x, e.y + 14, '+' + e.pt, '#fff');
      return true;
    case 'lleak': if (e.pt) { SFX.leak(); pop(P[0] + 60, P[1] - 40, '-' + e.pt, '#ff9d8f'); if (e.pt > 2) U.shake(); } return true;
    case 'lwave': if (e.last) U.banner('마지막 파도!', '', 1800); else if (e.w > 1 && !e.boss) U.banner('파도 ' + e.w, '', 1200); return true;
    case 'boss': SFX.boss(); if (!L.last) U.banner('보스가 왔어요!', '', 1800); U.toast('맞힐 때마다 보스에게 번개!'); return true;
    case 'lfoe': SFX.boss(); root.LIVE.toast(iga(e.by) + ' 적을 보냈어요!', 1700); return true;
  }
}
/* 적은 한 번 그려 둔 그림을 찍어요: 스무 마리가 넘어도 태블릿에서 느려지지 않게. 하나씩만 나오는 보스와 황금은 그대로 그려요 */
var ink = {}, inkK = 0;
function stamp(c, x, y, e, g, zi, t, ang) {
  if (e.type === 'boss' || e.type === 'gold') { A.enemy(c, x, y, e, g, zi, t, ang); return; }
  var k = c.canvas.width / 960, h = e.r * 2.5, f = g === 4 && (e.type === 'grunt' || e.type === 'swarm') ? Math.floor(t / .2625 + e.id) % 8 : 0, white = e.flash > 0, key = g + e.type + zi + f + white; /* 가시가 도는 적은 여덟 장 */
  if (k !== inkK) { ink = {}; inkK = k; }
  var p = ink[key]; if (!p) { p = ink[key] = document.createElement('canvas'); p.width = p.height = Math.ceil(h * 2 * k); var d = p.getContext('2d'), tf = f * .2625; d.scale(k, k); A.enemy(d, h, h, { id: -tf * 8, type: e.type, r: e.r, hp: 1, hpMax: 1, flash: white ? 1 : 0 }, g, zi, tf, 0); }
  c.save(); c.translate(x, y + Math.sin(t * 8 + e.id)); c.scale(Math.cos(ang) < 0 ? -1 : 1, 1); c.drawImage(p, -h, -h, h * 2, h * 2); c.restore();
  if (e.hp < e.hpMax) { var w = Math.max(24, e.r * 2), q = e.hp / e.hpMax; c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x - w / 2, y - e.r - 14, w, 6); c.fillStyle = q > .5 ? '#5fe07a' : '#ffb13a'; c.fillRect(x - w / 2 + 1, y - e.r - 13, Math.max(0, (w - 2) * q), 4); }
}
/* 친구가 보낸 적의 이름표, 친구에게 날아가는 적 */
function tag(c, x, y, name, fs) {
  c.font = 'bold ' + fs + 'px "Malgun Gothic","Apple SD Gothic Neo",sans-serif'; var w = c.measureText(name).width + fs * .9, h = fs * 1.45; x = Math.max(w / 2 + 3, Math.min(957 - w / 2, x)); y = Math.max(h + 2, y);
  A.rr(c, x - w / 2, y - h, w, h, h * .4, '#d6321f', '#fff', 2.5); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, x, y - h * .47);
}
function draw(c, S, t, dt) {
  var fs = Math.max(15, Math.min(28, 12 / (WD.scale() || 1)));
  c.save(); S.enemies.forEach(function (e) { if (e.by) { var p = CORE.posAt(S.P, e.d); tag(c, p.x, p.y - e.r - 18, short(e.by), fs); } });
  if (fly) { var k = (fly.t += dt) / .9; if (k >= 1) fly = null; else { var x = fly.x + (480 - fly.x) * k * .7, y = fly.y - (fly.y + 60) * k * k; A.enemy(c, x, y, fly.e, S.g, Math.floor(S.ri / 4), t, Math.PI); tag(c, x, y - 26, '→ ' + short(fly.to), fs); } }
  c.restore();
}
function hud(S) {
  var b = chip.firstChild, v = String(S.live.sc); if (b.textContent !== v) b.textContent = v;
  v = String(S.live.due || S.live.wait ? SEND : S.streak % SEND); if (pips.dataset.n !== v) pips.dataset.n = v;
  if (hint && !S.over && S.t > hint) { hint = 0; if (!S.towers.some(Boolean)) { U.toast('빈 자리를 눌러 포탑을 세워요'); } }
}
function net() { var V = root.LIVE; return { answer: V.answer, score: V.score, hit: V.hit }; }

root.LIVE_GAME = {
  id: 'wd',
  quit: function () { /* 무엇을 하던 중이든 첫 화면으로 */
    if (G.S) G.S.over = true; G.S = null; G.paused = false; G.reported = true; fly = null; U.closeMenu(); WD.pops.length = 0;
    ['#result', '#pauseBox', '#banner', '#toast'].forEach(function (s) { $(s).classList.remove('show'); }); $('#game').classList.remove('lv');
    if (keep) { U.sel.g = keep.g; U.sel.u = keep.u; keep = null; } U.show('title'); U.renderTitle();
  },
  prep: function (o) {
    if (!keep) keep = { g: U.sel.g, u: U.sel.u }; var g = o.g === 6 ? 6 : 4, S;
    U.sel.g = G.grade = g; U.sel.u = G.unit = o.u; G.ri = 0; G.endless = false; G.bot = null; G.reported = true; G.paused = true; fly = null; fullT = 0; U.closeMenu(); WD.pops.length = 0;
    ['#result', '#pauseBox', '#banner', '#toast'].forEach(function (s) { $(s).classList.remove('show'); });
    S = G.S = make({ g: g, u: o.u, secs: o.secs, seed: o.seed, n: o.me.n, sc: o.sc, at: Math.max(0, o.secs - root.LIVE.left() / 1000), net: net() });
    var L = S.live; L.from = L.sc; L.event = event; L.draw = draw; L.stamp = stamp; L.hud = hud; hint = S.t + 7;
    L.lag = function (S) { return Math.max(0, Math.min(.5, (Date.now() - L.t0) / 1000 - S.t)); }; /* 잠깐 멈췄던 기기도 반의 시계를 따라잡아요 */
    L.wet = function () { var h = document.getElementById('lvHost'); return !!(h && h.shadowRoot && h.shadowRoot.querySelector('.wet')); }; /* 물에 젖은 동안에는 글자판으로도 못 풀어요 */
    $('#game').classList.add('lv'); $('#qp').className = ''; ['#qgain', '#qemo', '#qtext', '#qsub', '#qslots', '#qch', '#echo'].forEach(function (s) { $(s).innerHTML = ''; }); $('#say').style.visibility = $('#hardBtn').style.visibility = 'hidden'; $('#noSnd').style.display = 'none';
    U.show('game'); WD.layout(); U.skillFace(g); pipFace(g, Math.floor(S.ri / 4));
  },
  go: function (o) { var S = now(); if (!S) return; S.live.t0 = Date.now() - Math.max(0, o.secs * 1000 - root.LIVE.left()); G.paused = false; CORE.nextQ(S); },
  end: function () {
    var S = now(); if (!S) return {}; S.over = true; U.closeMenu(); try { speechSynthesis.cancel(); } catch (e) {}
    var w = WD.wallet(), n = S.live.sc - S.live.from; if (n > 0) { w.coins += Math.min(30, Math.ceil(n / 80)); WD.saveWallet(); }
    return { sc: S.live.sc, review: (S.miss || []).slice(-4).reverse().map(function (en) { return [en, root.ENGR.koOf(S.g, en)]; }) };
  },
  hit: function (k, m) { var S = now(); if (S && k === 'foe') S.live.take(m.by, m.v); },
  did: function (k, m) {
    var S = now(), w = S && k === 'foe' && S.live.sent(!m.no); if (!w || m.no) return;
    fly = { t: 0, x: w.x, y: w.y, to: m.to, e: { id: 1, type: w.type, r: CORE.ENEMIES[w.type].r, hp: 1, hpMax: 1 } }; SFX.skill(); root.LIVE.toast(m.to + '에게 적을 보냈어요!', 1500);
  },
  sfx: function (n) { var f = SFX[{ tap: 'tap', count: 'tile', go: 'build', got: 'gold', throw: 'skill', splash: 'leak', up: 'up', tick: 'tap', end: 'win', win: 'win', fin: 'up', invite: 'buy' }[n]]; if (f) f(); }
};
})(typeof window !== 'undefined' ? window : globalThis);
