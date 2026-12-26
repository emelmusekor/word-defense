/* 워드 디펜스 — 규칙 엔진 (화면과 상관없는 부분: 길·포탑·적·에너지·문제 흐름·자동 시험용 봇) */
(function (root) {
'use strict';
var QG = root.QG, AW = 960, AH = 540;

/* ---------- 길과 자리 ---------- */
var MAPS = [
  [[990, 110], [650, 110], [650, 270], [860, 270], [860, 420], [450, 420], [450, 200], [210, 200], [210, 400], [30, 400]],
  [[990, 400], [700, 400], [700, 150], [520, 150], [520, 380], [330, 380], [330, 120], [160, 120], [160, 300], [30, 300]],
  [[990, 120], [800, 120], [600, 260], [800, 400], [500, 440], [330, 300], [470, 180], [250, 120], [150, 260], [30, 260]],
  [[990, 440], [760, 440], [760, 250], [600, 250], [600, 110], [380, 110], [380, 330], [200, 330], [200, 150], [30, 150]]
];
function mkPath(pts) {
  var cum = [0], L = 0;
  for (var i = 1; i < pts.length; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(L); }
  return { pts: pts, cum: cum, L: L };
}
function posAt(P, d) {
  if (d <= 0) return { x: P.pts[0][0], y: P.pts[0][1], a: Math.PI };
  if (d >= P.L) { var e = P.pts[P.pts.length - 1]; return { x: e[0], y: e[1], a: Math.PI }; }
  var i = 1; while (P.cum[i] < d) i++;
  var a = P.pts[i - 1], b = P.pts[i], f = (d - P.cum[i - 1]) / (P.cum[i] - P.cum[i - 1]);
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
function distSeg(px, py, a, b) {
  var dx = b[0] - a[0], dy = b[1] - a[1], t = ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy); t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t);
}
function distPath(P, x, y) { var m = 1e9; for (var i = 1; i < P.pts.length; i++) m = Math.min(m, distSeg(x, y, P.pts[i - 1], P.pts[i])); return m; }
function genPads(P, n) {
  var samples = []; for (var d = 0; d < P.L; d += 12) { var p = posAt(P, d); samples.push([p.x, p.y]); }
  var cands = [];
  for (var x = 70; x <= 890; x += 14) for (var y = 82; y <= 462; y += 14) { var dd = distPath(P, x, y); var ep = P.pts[P.pts.length - 1]; if (dd >= 50 && dd <= 105 && !(x < 140 && Math.abs(y - ep[1]) < 95) && !(x > 840 && Math.abs(y - P.pts[0][1]) < 80)) cands.push([x, y]); }
  var cov = samples.map(function () { return 0; }), pads = [];
  while (pads.length < n) {
    var best = null, bs = -1;
    cands.forEach(function (c) {
      if (pads.some(function (p) { return Math.hypot(p[0] - c[0], p[1] - c[1]) < 104; })) return;
      var s = 0; samples.forEach(function (sp, i) { if (Math.hypot(sp[0] - c[0], sp[1] - c[1]) < 125) s += cov[i] === 0 ? 1 : .25; });
      if (s > bs) { bs = s; best = c; }
    });
    if (!best) break;
    pads.push(best); samples.forEach(function (sp, i) { if (Math.hypot(sp[0] - best[0], sp[1] - best[1]) < 125) cov[i]++; });
  }
  pads.sort(function (a, b) { return b[0] - a[0]; });
  return pads;
}
var MAPOBJ = {};
function mapFor(g, ri) {
  var zi = Math.min(3, Math.floor(ri / 4)), key = g + '-' + zi;
  if (!MAPOBJ[key]) {
    var pts = MAPS[zi].map(function (p) { return g === 6 ? [p[0], AH - p[1]] : [p[0], p[1]]; });
    var P = mkPath(pts); P.pads = genPads(P, 7); MAPOBJ[key] = P;
  }
  return MAPOBJ[key];
}

/* ---------- 포탑·적·기술 ---------- */
var TOWERS = {
  near: { id: 'near', range: 98, dmg: 18, rate: .55, cost: 6, up: [8, 14] },
  far: { id: 'far', range: 195, dmg: 12, rate: 1.05, cost: 8, up: [10, 16] },
  slow: { id: 'slow', range: 128, dmg: 2, rate: .8, cost: 7, up: [8, 12], slow: .42 },
  splash: { id: 'splash', range: 150, dmg: 17, rate: 1.7, cost: 12, up: [14, 22], aoe: 58 }
};
var TORDER = ['near', 'far', 'slow', 'splash'];
var LVMUL = [1, 1.55, 2.2, 2.9, 3.7, 4.6], LVRNG = [1, 1.08, 1.16, 1.22, 1.28, 1.34], LVSLOW = [0, .1, .2, .25, .3, .35], EXTRA_UP = [22, 30, 40];
var ENEMIES = {
  grunt: { T: 22, hp: 32, r: 15, leak: 1 }, runner: { T: 13, hp: 17, r: 12, leak: 1 }, tank: { T: 34, hp: 105, r: 20, leak: 1 },
  swarm: { T: 19, hp: 9, r: 10, leak: 1 }, gold: { T: 16, hp: 42, r: 14, leak: 0 }, boss: { T: 50, hp: 640, r: 30, leak: 3 }
};
var SKILLS = { freeze: { cost: 10, cd: 22 }, blast: { cost: 16, cd: 30 }, heal: { cost: 18, cd: 40 } };
/* 수호 친구가 주는 힘 (친구 번호 = 도감 번호) */
var FRIENDS = [
  { id: 'energy', d: '시작 에너지 +5' }, { id: 'heart', d: '하트 +1' }, { id: 'cheap', d: '세우는 값 -1' }, { id: 'near', d: '가까이 포탑 +20%' },
  { id: 'far', d: '멀리 포탑 더 멀리' }, { id: 'slow', d: '느리게 포탑 더 강하게' }, { id: 'splash', d: '터뜨리기 포탑 +25%' }, { id: 'calm', d: '틀려도 덜 아파요' },
  { id: 'skill', d: '기술을 더 빨리' }, { id: 'gain', d: '에너지 +20%' }, { id: 'gold', d: '황금 손님 보상 2배' }, { id: 'rate', d: '모든 포탑 더 빠르게' }
];
function friendId(i) { return i >= 0 && FRIENDS[i] ? FRIENDS[i].id : ''; }

/* ---------- 난수 ---------- */
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- 파도 만들기 ---------- */
function hpMul(g, ri) { return (1 + TUNE.slope * ri) * (g === 6 ? 1.0 : 1); }
var TUNE = { hp: .3, gap: .16, slope: .02, startE: 4 };
function mkSpawns(g, ri, spec, rng, endlessWave) {
  var out = [], i, t;
  if (spec.bonus) { for (i = 0; i < 22; i++) out.push({ t: 1.5 + i * 2.2, type: 'gold' }); return out; }
  var n = Math.round(25 + ri * .9), gap = Math.max(3.2, 4.6 - ri * .09) * (spec.speed ? .72 : 1);
  if (spec.boss) n = Math.round(n * .7);
  [.8, 2.6, 4.4, 6.2].forEach(function (x) { out.push({ t: x, type: 'grunt' }); });
  t = 6.2 + gap;
  for (i = 4; i < n; i++) {
    var ty = 'grunt';
    if (ri >= 2 && i % 5 === 3) ty = 'runner'; else if (ri >= 4 && i % 7 === 5) ty = 'tank';
    var hm = 1 + TUNE.hp * i / n;
    if (ri >= 3 && i % 9 === 6) { for (var k = 0; k < 4; k++) out.push({ t: t + k * .5, type: 'swarm', hm: hm }); }
    else out.push({ t: t, type: ty, hm: hm });
    t += gap * (.85 + rng() * .3) * (1 - TUNE.gap * i / n);
  }
  if (spec.boss) {
    t += 2; out.push({ t: t, type: 'boss' });
    for (i = 0; i < 4; i++) out.push({ t: t + 5 + i * 2.2, type: i % 2 ? 'runner' : 'grunt' });
  }
  return out;
}

/* ---------- 판 만들기 ---------- */
/* o: {g,u,ri, seed, assist(0~2), friend(-1~11), perm:{near,far,slow,splash}, unlocked:[...], mast:{key:1}, endless, sim} */
function newRun(o) {
  var g = o.g, u = o.u, ri = o.ri, spec = o.endless ? { id: 'endless', name: '끝없는 방어', qk: o.endlessKinds || (g === 4 ? ['pic', 'mean', 'listen', 'first', 'miss', 'spell', 'short'] : ['mean6', 'qa', 'blank', 'okSent', 'order', 'listenS', 'qa2']), hard: g === 4 ? 'spell' : 'order', rev: 1 } : QG.ROUNDS[g][ri];
  var rng = mulberry(o.seed != null ? o.seed : (Math.random() * 1e9) | 0), fid = friendId(o.friend == null ? -1 : o.friend), as = o.assist || 0;
  var P = mapFor(g, o.endless ? 3 : ri);
  var S = {
    g: g, u: u, ri: ri, spec: spec, rng: rng, P: P, t: 0, over: false, win: null, endless: !!o.endless, bonus: !!spec.bonus,
    fid: fid, friendIdx: o.friend == null ? -1 : o.friend, assist: as, perm: o.perm || { near: 0, far: 0, slow: 0, splash: 0 }, unlocked: o.unlocked || ['near', 'far', 'slow'],
    mast: o.mast || {}, maxH: 4 + (fid === 'heart' ? 1 : 0) + (as >= 2 ? 1 : 0), towers: [], enemies: [], fx: [], ev: [], uid: 1,
    energy: TUNE.startE + (fid === 'energy' ? 5 : 0) + (as >= 1 ? 5 : 0), streak: 0, leaks: 0, kills: 0, escaped: 0, goldKilled: 0, coins: 0, surge: 0, freeze: 0, calm: 0,
    cd: { freeze: 0, blast: 0, heal: 0 }, got: {}, redo: 0, redoQ: [], recent: [], qn: 0, q: null, earned: 0, spent: 0, answered: 0, okN: 0, wrongN: 0, wave: 0,
    crate: null, events: [], si: 0, spawnEnd: 0, mult: hpMul(g, o.endless ? 8 : ri) * (as >= 3 ? .8 : 1), revUnits: null, nc: g === 6 && ri >= 8 ? 4 : 3, lastCall: -9
  };
  S.hearts = S.maxH;
  if (o.endless) { S.endlessWave = 0; S.spawns = []; S.waveAt = 8; S.energy += 8; S.nc = g === 6 ? 4 : 3; }
  else S.spawns = mkSpawns(g, ri, spec, rng);
  S.spawns.sort(function (a, b) { return a.t - b.t; });
  S.spawnEnd = S.spawns.length ? S.spawns[S.spawns.length - 1].t : 0; S.total = S.spawns.length;
  if (!spec.bonus && !o.endless) { /* 깜짝: 날마다 같은 판도 조금씩 달라요 */
    var pool = ['crate', 'storm', 'raid', 'crate', 'gold'], pick2 = []; while (pick2.length < 2) { var e = pool[Math.floor(rng() * pool.length)]; if (pick2.indexOf(e) < 0 && !(e === 'raid' && ri < 2)) pick2.push(e); }
    S.events = pick2.map(function (e, i) { return { t: S.spawnEnd * (.28 + .22 * i + rng() * .1), e: e, done: 0 }; });
    if (pick2.indexOf('gold') < 0) S.events.push({ t: S.spawnEnd * (.45 + rng() * .15), e: 'gold', done: 0 });
  }
  if (spec.review || o.endless) { var us = []; for (var k = 1; k < u; k++) us.push(k); us.push(u); if (o.endless) { us = []; for (k = 1; k <= 12; k++) us.push(k); } S.revUnits = us; }
  nextQ(S);
  return S;
}

/* ---------- 능력치 ---------- */
function tstat(S, type, lv) {
  var b = TOWERS[type], p = S.perm[type] || 0, f = S.fid, st = {};
  st.dmg = b.dmg * LVMUL[lv - 1] * (1 + .1 * p) * (f === 'near' && type === 'near' ? 1.2 : 1) * (f === 'splash' && type === 'splash' ? 1.25 : 1);
  st.range = b.range * LVRNG[lv - 1] * (1 + .03 * p) * (f === 'far' && type === 'far' ? 1.15 : 1);
  st.rate = b.rate / (f === 'rate' ? 1.12 : 1) / (1 + (lv - 1) * .08);
  st.slow = b.slow ? Math.min(.85, b.slow + LVSLOW[lv - 1] + .04 * p + (f === 'slow' ? .1 : 0)) : 0;
  st.aoe = b.aoe ? b.aoe * (f === 'splash' ? 1.25 : 1) : 0;
  return st;
}
function buildCost(S, type) { return Math.max(4, TOWERS[type].cost - (S.fid === 'cheap' ? 1 : 0)); }
function maxLv(S) { return S.endless || S.live ? 6 : 3; }
function upCost(S, type, lv) { return (lv <= 2 ? TOWERS[type].up[lv - 1] : EXTRA_UP[lv - 3]) - (S.fid === 'cheap' ? 1 : 0); }
function skillCd(S, id) { return SKILLS[id].cd * (S.fid === 'skill' ? .7 : 1); }

/* ---------- 문제 흐름 ---------- */
function curAi(q) { return q.useFb && q.fb ? q.fb.ai : q.ai; }
/* 화면에서 읽을 영어 글자 수 */
function loadOf(q) { return ENGR.extra([q.text].concat(q.type === 'pick' ? q.choices.map(function (c) { return c.t; }) : q.tiles.join(' ')), 1, 999); }
/* 적이 오는 빠르기: 천천히 읽고 푸는 학생에게는 적도 천천히 와요. 손을 놓으면 제 빠르기로 돌아가요 */
function waveRate(S) { var p = S.pace || 0; return S.live || S.bonus || p <= 6 || S.t - S.qAt > Math.max(20, p * 1.8) ? 1 : Math.max(.4, 6 / p); }
function nextQ(S) {
  var q = null, spec = S.spec, due = S.redoQ.length && S.redoQ[0].due <= S.qn;
  if (due) { var r = S.redoQ.shift(); q = JSON.parse(JSON.stringify(r.q)); q.again = 1; q.reveal = 0; q.hint = 0; q.wrong = 0; q.pos = 0; q.used = []; q.dis = {}; if (q.type === 'pick') { var right = q.choices[q.ai]; q.choices = QG.shuffle(q.choices, S.rng); q.ai = q.choices.indexOf(right) < 0 ? q.choices.map(function (c) { return c.t; }).indexOf(right.t) : q.choices.indexOf(right); if (q.fb) { var fr = q.fb.choices[q.fb.ai]; q.fb.choices = QG.shuffle(q.fb.choices, S.rng); q.fb.ai = q.fb.choices.map(function (c) { return c.t; }).indexOf(fr.t); } } }
  else {
    var kinds = spec.qk, kind = S.live ? S.live.kind() : kinds[Math.floor(S.rng() * kinds.length)], avoid = {}; S.recent.forEach(function (k) { avoid[k] = 1; });
    var prefer = {}; /* 아직 못 익힌 것을 더 자주 */
    var mast = S.mast; q = QG.make(S.g, S.u, kind, S.rng, { nc: S.nc, avoid: avoid, revUnits: S.revUnits, prefer: null });
    for (var tries = 0; tries < 4 && q && S.recent.indexOf(q.key) >= 0; tries++) q = QG.make(S.g, S.u, kind, S.rng, { nc: S.nc, avoid: avoid, revUnits: S.revUnits });
    if (q && mast[q.key] && S.rng() < .5) { var q2 = QG.make(S.g, S.u, kind, S.rng, { nc: S.nc, avoid: avoid, revUnits: S.revUnits }); if (q2 && !mast[q2.key]) q = q2; }
    for (tries = 0; tries < 8 && !S.live && S.qn < 2 && loadOf(q) > 60; tries++) { var q3 = QG.make(S.g, S.u, kinds[Math.floor(S.rng() * kinds.length)], S.rng, { nc: S.nc, avoid: avoid, revUnits: S.revUnits }); if (q3 && loadOf(q3) < loadOf(q)) q = q3; } /* 처음 두 문제는 짧은 것으로 */
    q.wrong = 0; q.pos = 0; q.used = []; q.dis = {};
  }
  S.q = q; S.qAt = S.t; S.qn++; S.recent.push(q.key); if (S.recent.length > 7) S.recent.shift();
  S.ev.push({ t: 'q' });
}
var ECAP = 40;
function addE(S, n) { S.energy += n; S.earned += n; if (S.energy > ECAP) { var o = S.energy - ECAP; S.energy = ECAP; var c = Math.ceil(o / 2); S.coins += c; S.overC = (S.overC || 0) + c; S.ev.push({ t: 'over', c: c }); } }
/* 열에 다섯도 못 맞히면 에너지가 절반도 안 나와요(아무거나 찍어서는 못 이기게) */
function tierOf(S, q) { var n = S.okN + S.wrongN; return n >= 5 && S.okN / n < .45 ? Math.max(1, Math.round(q.tier * .4)) : q.tier; }
function gainFor(S, q, first) {
  var g = tierOf(S, q); if (!first) g = q.type === 'build' && q.wrong < 3 ? Math.max(1, Math.round(g * (q.wrong === 1 ? .6 : .3))) : 1; /* 맞추기에서 한두 번 잘못 눌러도 조금은 받아요 */
  if (S.streak >= 3 && first) g += 1;
  if (S.fid === 'gain') g = Math.round(g * 1.2 + .01);
  if (S.bonus) g *= 2;
  return g;
}
function penalty(S) {
  S.streak = 0; S.wrongN++; if (S.q && S.q.show) { S.miss = S.miss || []; if (S.miss.indexOf(S.q.show) < 0) S.miss.push(S.q.show); }
  var calm = S.fid === 'calm' || S.assist >= 3;
  S.energy = Math.max(0, S.energy - (calm ? 1 : 2)); if (!S.live) S.surge = Math.max(S.surge, calm ? 1.6 : 3); S.ev.push({ t: 'bad', pt: S.live ? S.live.bad(S) : 0 });
}
function correct(S) {
  var q = S.q, first = q.wrong === 0, gain = gainFor(S, q, first);
  addE(S, gain); S.answered++; S.badRow = 0;
  if (first) { S.okN++; S.pace = S.pace ? S.pace * .6 + (S.t - S.qAt) * .4 : S.t - S.qAt; S.streak++; if (!S.got[q.key]) S.got[q.key] = 1; if (q.again) S.redo++; }
  else { S.streak = 0; if (!q.again) S.redoQ.push({ q: JSON.parse(JSON.stringify(q)), due: S.qn + 3 }); }
  S.ev.push({ t: 'good', gain: gain, streak: S.streak, hard: !!q.swapped, pt: S.live ? S.live.good(S, q, first) : 0 });
  if (!S.bonus) bossStrike(S, first);
  nextQ(S);
}
function answerPick(S, i) {
  var q = S.q; if (S.over || !q || q.type !== 'pick' || q.dis[i] || q.reveal) return false;
  if (i === curAi(q)) { correct(S); return true; }
  /* 틀리면: 정답을 잠깐 보여 주고 다음 문제로 (같은 문제는 몇 문제 뒤에 다시) */
  /* 이어서 틀리면 정답을 더 오래 보여 줘요(아무거나 찍어서는 못 이기게) */
  q.dis[i] = 1; q.wrong++; penalty(S); S.badRow = (S.badRow || 0) + 1; q.reveal = S.t + (S.live ? 1.3 : 1.1 + Math.min(4, S.badRow - 1) * 1.3);
  if (!q.again) S.redoQ.push({ q: JSON.parse(JSON.stringify(q)), due: S.qn + 3 });
  return false;
}
function tapTile(S, i) {
  var q = S.q; if (S.over || !q || q.type !== 'build' || q.used[i] || q.reveal) return false;
  var go = q.paths ? q.paths.filter(function (p) { return p.t[q.pos] === q.tiles[i] && p.t.slice(0, q.pos).join('|') === q.ans.slice(0, q.pos).join('|'); }) : [];
  if (go.length && go[0].t[q.pos] !== q.ans[q.pos]) { q.ans = go[0].t; q.disp = go[0].d; }
  if (q.tiles[i] === q.ans[q.pos]) { q.used[i] = true; q.pos++; q.hint = 0; S.ev.push({ t: 'tile' }); if (q.pos >= q.ans.length) correct(S); return true; }
  q.wrong++; penalty(S); q.hint = S.t + 1.2; S.ev.push({ t: 'tilebad', i: i });
  if (S.live && q.wrong >= 2) { q.reveal = S.t + 1.4; if (!q.again) S.redoQ.push({ q: JSON.parse(JSON.stringify(q)), due: S.qn + 3 }); } /* 대결: 두 번 어긋나면 정답을 보여 주고 다음 문제로 */
  return false;
}
function clearTiles(S) { var q = S.q; if (q && q.type === 'build') { q.pos = 0; q.used = []; } }
function undoTile(S) { var q = S.q; if (q && q.type === 'build' && q.pos > 0) { q.pos--; var t = q.ans[q.pos]; for (var i = q.tiles.length - 1; i >= 0; i--) if (q.used[i] && q.tiles[i] === t) { q.used[i] = false; break; } } }
/* 어려운 문제로 바꾸기: 에너지가 더 많지만 시간이 걸려요 */
function hardSwap(S) {
  var q = S.q; if (S.over || !q || q.swapped || q.type !== 'pick' || q.wrong > 0) return false;
  var h = QG.make(S.g, S.u, S.spec.hard, S.rng, { nc: S.nc, revUnits: S.revUnits });
  if (!h || h.type !== 'build') return false;
  h.wrong = 0; h.pos = 0; h.used = []; h.dis = {}; h.swapped = 1; S.q = h; S.ev.push({ t: 'q' }); return true;
}

/* ---------- 세우기·강화·팔기·기술 ---------- */
function canBuild(S, pad, type) { return !S.over && !S.towers[pad] && S.unlocked.indexOf(type) >= 0 && S.energy >= buildCost(S, type); }
function build(S, pad, type) {
  if (!canBuild(S, pad, type)) return false; var c = buildCost(S, type); S.energy -= c; S.spent += c;
  S.towers[pad] = { id: S.uid++, pad: pad, type: type, perm: S.perm[type] || 0, lv: 1, cd: .3, inv: c, x: S.P.pads[pad][0], y: S.P.pads[pad][1] }; S.ev.push({ t: 'build', pad: pad }); return true;
}
function upgrade(S, pad) {
  var T = S.towers[pad]; if (S.over || !T || T.lv >= maxLv(S)) return false; var c = upCost(S, T.type, T.lv); if (S.energy < c) return false;
  S.energy -= c; S.spent += c; T.lv++; T.inv += c; S.ev.push({ t: 'up', pad: pad }); return true;
}
function sell(S, pad) { var T = S.towers[pad]; if (S.over || !T) return false; addE(S, Math.floor(T.inv * .6)); S.earned -= Math.floor(T.inv * .6); S.towers[pad] = null; S.ev.push({ t: 'sell', pad: pad }); return true; }
function useSkill(S, id) {
  var k = SKILLS[id]; if (S.over || !k || S.cd[id] > 0 || S.energy < k.cost) return false;
  if (id === 'heal' && S.hearts >= S.maxH) return false;
  S.energy -= k.cost; S.spent += k.cost; S.cd[id] = skillCd(S, id);
  if (id === 'freeze') S.freeze = 3.2; else if (id === 'heal') S.hearts = Math.min(S.maxH, S.hearts + 1);
  else { var dm = S.live ? 40 * S.live.hm(S.t) : 40 + 6 * S.ri; S.enemies.slice().forEach(function (e) { hit(S, e, dm); }); S.fx.push({ k: 'blast', t: 0, life: .6 }); }
  S.ev.push({ t: 'skill', id: id }); return true;
}
function callWave(S) { /* 먼저 부르기: 다음 적이 올 때까지 기다리지 않아요 */
  if (S.over || S.endless || S.si >= S.spawns.length || S.enemies.length > 1) return false;
  var nxt = S.spawns[S.si].t; if (nxt - S.t < 3) return false;
  var skip = nxt - S.t - .5; S.t += skip; S.qAt += skip; S.spawns.slice(S.si).forEach(function (s) { s.t -= skip; }); S.spawnEnd -= skip; S.events.forEach(function (e) { e.t -= skip; });
  addE(S, 3); S.ev.push({ t: 'call' }); return true;
}
function tapCrate(S) {
  var c = S.crate; if (!c || S.over) return false; S.crate = null; var r = S.rng();
  if (r < .45) { addE(S, 8); S.ev.push({ t: 'crate', what: 'energy' }); }
  else if (r < .75) { S.freeze = Math.max(S.freeze, 3); S.ev.push({ t: 'crate', what: 'freeze' }); }
  else { if (S.hearts < S.maxH) S.hearts++; else { S.energy += 6; } S.ev.push({ t: 'crate', what: 'heart' }); }
  return true;
}

/* ---------- 한 걸음 ---------- */
function mkEnemy(S, type, hpOverride) {
  var D = ENEMIES[type], m = S.mult, hp = D.hp * m; if (type === 'boss') hp = D.hp * (1 + .15 * (S.spec.boss || 1)) * (S.g === 6 ? .92 : 1) * (S.assist >= 3 ? .8 : 1); if (type === 'gold') hp = D.hp * Math.min(m, 2);
  return { id: S.uid++, type: type, hp: hp, hpMax: hp, d: 0, speed: S.P.L / D.T, slow: 0, r: D.r, leak: D.leak };
}
function hit(S, e, dm) { if (e.hp <= 0) return; e.hp -= dm; e.flash = .12; if (e.type !== 'swarm' && e.type !== 'runner' && (!e.nt || S.t - e.nt > .3)) { e.nt = S.t; var hp0 = posAt(S.P, e.d); S.fx.push({ k: 'dnum', t: 0, life: .55, x2: hp0.x + (e.id % 3 - 1) * 8, y2: hp0.y - e.r - 6, n: Math.max(1, Math.round(dm)) }); } if (e.hp <= 0) die(S, e); else if (e.type === 'boss' && !e.rage && e.hp <= e.hpMax * .5) { e.rage = 1; e.speed *= 1.2; S.ev.push({ t: 'rage' }); } }
/* 보스가 나와 있을 때 정답은 번개가 되어 보스를 쳐요 (영어가 보스전의 힘) */
function bossStrike(S, first) {
  var b = null; for (var i = 0; i < S.enemies.length; i++) if (S.enemies[i].type === 'boss') { b = S.enemies[i]; break; } if (!b) return;
  var dm = b.hpMax * (first ? (S.streak >= 3 ? .06 : .05) : .02), p = posAt(S.P, b.d);
  S.fx.push({ k: 'strike', t: 0, life: .5, x2: p.x, y2: p.y }); S.ev.push({ t: 'strike', dm: Math.round(dm), x: p.x, y: p.y }); hit(S, b, dm);
}
function die(S, e) {
  var i = S.enemies.indexOf(e); if (i >= 0) S.enemies.splice(i, 1); S.kills++;
  if (e.type === 'gold') { S.goldKilled++; var g2 = S.fid === 'gold' ? 2 : 1; if (!S.bonus) addE(S, 10 * g2); else addE(S, 2); S.coins += 4 * g2; }
  if (e.type === 'boss') S.coins += 15;
  var p = posAt(S.P, e.d); S.ev.push({ t: 'kill', type: e.type, x: p.x, y: p.y, by: e.by, pt: S.live ? S.live.kill(S, e, p) : 0 });
}
function step(S, dt) {
  if (S.over) return; S.t += dt;
  var lag = dt * (1 - waveRate(S));
  if (lag > 0) { for (var sk = S.si; sk < S.spawns.length; sk++) S.spawns[sk].t += lag; S.spawnEnd += lag; if (S.waveAt) S.waveAt += lag; S.events.forEach(function (e) { if (!e.done) e.t += lag; }); }
  if (S.live) S.live.tick(S);
  if (S.surge > 0) S.surge -= dt; if (S.freeze > 0) S.freeze -= dt; if (S.calm > 0) S.calm -= dt;
  for (var id in S.cd) if (S.cd[id] > 0) S.cd[id] -= dt;
  if (S.q && S.q.reveal && S.t >= S.q.reveal) nextQ(S);
  if (S.q && S.q.hint && S.t >= S.q.hint) { S.q.hint = 0; S.ev.push({ t: 'q' }); }
  /* 끝없는 방어: 파도가 계속 와요 */
  if (S.endless && S.t >= S.waveAt) {
    S.endlessWave++; var w = S.endlessWave, n = 6 + Math.floor(w * 1.8), gap = Math.max(1.0, 2.8 - w * .07);
    for (var k = 0; k < n; k++) { var ty = 'grunt'; if (w >= 2 && k % 4 === 3) ty = 'runner'; if (w >= 3 && k % 6 === 5) ty = 'tank'; if (w >= 4 && k % 8 === 7) ty = 'swarm'; S.spawns.push({ t: S.t + .5 + k * gap, type: ty }); }
    if (w % 5 === 0) S.spawns.push({ t: S.t + 2 + n * gap, type: 'boss' });
    if (w % 3 === 1) S.spawns.push({ t: S.t + 6, type: 'gold' });
    S.spawns.sort(function (a, b) { return a.t - b.t; }); S.waveAt = S.t + 5 + n * gap * .62; S.mult = hpMul(S.g, 8) * (1 + .16 * w + .03 * w * w);
    S.ev.push({ t: 'wave', n: w });
  }
  while (S.si < S.spawns.length && S.spawns[S.si].t <= S.t) { var sp = S.spawns[S.si++]; if (S.live && S.enemies.length >= S.live.max) continue; var en = mkEnemy(S, sp.type); if (sp.hm && sp.type !== 'gold') { en.hp *= sp.hm; en.hpMax = en.hp; } S.enemies.push(en); if (sp.type === 'boss') S.ev.push({ t: 'boss' }); }
  S.events.forEach(function (e) {
    if (e.done || S.t < e.t) return; e.done = 1;
    if (e.e === 'crate') { var pp = posAt(S.P, S.P.L * (.2 + S.rng() * .6)); S.crate = { x: pp.x + (S.rng() < .5 ? -1 : 1) * 40, y: Math.max(90, Math.min(460, pp.y + 36)), until: S.t + 12 }; S.ev.push({ t: 'crateOn' }); }
    else if (e.e === 'storm') { S.freeze = Math.max(S.freeze, 4); S.ev.push({ t: 'storm' }); }
    else if (e.e === 'raid') { for (var k = 0; k < 6; k++) S.spawns.splice(S.si + k, 0, { t: S.t + .4 + k * .45, type: 'swarm' }); S.ev.push({ t: 'raid' }); }
    else if (e.e === 'gold') { S.spawns.splice(S.si, 0, { t: S.t + .5, type: 'gold' }); S.ev.push({ t: 'goldOn' }); }
  });
  if (S.crate && S.t > S.crate.until) S.crate = null;
  /* 느리게 */
  S.enemies.forEach(function (e) { e.slow = 0; if (e.flash > 0) e.flash -= dt; });
  S.towers.forEach(function (T) { if (!T || T.type !== 'slow') return; var st = tstat(S, 'slow', T.lv); S.enemies.forEach(function (e) { var p = posAt(S.P, e.d); if (Math.hypot(p.x - T.x, p.y - T.y) <= st.range && e.type !== 'boss') e.slow = Math.max(e.slow, st.slow); else if (e.type === 'boss' && Math.hypot(p.x - T.x, p.y - T.y) <= st.range) e.slow = Math.max(e.slow, st.slow * .6); }); });
  /* 걷기 */
  for (var i = S.enemies.length - 1; i >= 0; i--) {
    var e = S.enemies[i], sp2 = S.freeze > 0 ? 0 : e.speed * (1 - e.slow) * (S.surge > 0 ? 1.5 : 1); e.d += sp2 * dt;
    if (e.d >= S.P.L) {
      S.enemies.splice(i, 1);
      if (S.live) S.live.leak(S, e); else if (S.bonus || e.type === 'gold') { S.escaped++; S.ev.push({ t: 'miss' }); } else { S.hearts -= e.leak; S.leaks += e.leak; S.escaped++; S.ev.push({ t: 'leak', n: e.leak }); }
    }
  }
  /* 쏘기 */
  S.towers.forEach(function (T) {
    if (!T) return; T.cd -= dt; if (T.fireT > 0) T.fireT -= dt; if (T.cd > 0 || T.type === 'slow' && false) return;
    var st = tstat(S, T.type, T.lv), tg = null, td = -1;
    S.enemies.forEach(function (e) { var p = posAt(S.P, e.d); if (Math.hypot(p.x - T.x, p.y - T.y) <= st.range && e.d > td) { td = e.d; tg = e; } });
    if (!tg) { T.cd = Math.min(T.cd, 0); return; }
    T.cd = st.rate; T.fireT = .2; var tp = posAt(S.P, tg.d); T.ang = Math.atan2(tp.y - T.y, tp.x - T.x);
    S.fx.push({ k: 'shot', t: 0, life: T.type === 'splash' ? .3 : .16, x1: T.x, y1: T.y, x2: tp.x, y2: tp.y, ty: T.type });
    if (T.type === 'splash') { S.enemies.slice().forEach(function (e) { var p = posAt(S.P, e.d); if (Math.hypot(p.x - tp.x, p.y - tp.y) <= st.aoe) hit(S, e, st.dmg); }); }
    else hit(S, tg, st.dmg);
  });
  for (var f = S.fx.length - 1; f >= 0; f--) { S.fx[f].t += dt; if (S.fx[f].t > S.fx[f].life) S.fx.splice(f, 1); }
  /* 끝내기 (대결은 시간이 다 될 때까지) */
  if (S.live) return;
  if (S.hearts <= 0) { finish(S, false); return; }
  if (!S.endless && S.si >= S.spawns.length && S.enemies.length === 0) {
    if (S.bonus) finish(S, S.kills >= Math.ceil(S.total * .4)); else finish(S, true);
  } else if (S.bonus && S.escaped > S.total * .6) finish(S, false);
}
function finish(S, win) {
  S.over = true; S.win = win; var st = 0;
  if (win) { if (S.bonus) { var fr = S.kills / S.total; st = fr >= .85 ? 3 : fr >= .65 ? 2 : 1; } else st = S.leaks === 0 ? 3 : S.leaks <= 1 ? 2 : 1; }
  S.stars = st;
  S.coinsTotal = S.coins + (win ? 10 + 5 * st + (S.spec.boss ? 20 : 0) : 3);
  S.ev.push({ t: 'end', win: win });
}

/* ---------- 자동 시험용 봇 (화면의 같은 조작 함수만 써요) ---------- */
var BOTS = {
  good: { acc: .96, d0: 2.6, d1: 1.6, tile: .7, tileErr: .01, smart: 1, think: .5 },
  mid: { acc: .75, d0: 3.2, d1: 3.2, tile: 1.0, tileErr: .07, smart: 0, think: 1.6 },
  bad: { acc: .1, d0: 4, d1: 3, tile: .7, tileErr: .7, smart: 0, think: 3 },
  idle: null
};
function botNew(mode, S) { var B = BOTS[mode]; if (!B) return { idle: 1 }; return { B: B, at: 0, tileAt: 0, spendAt: 3, qid: null, plan: 0, mode: mode, plannedWrong: false }; }
function padOrder(S) { return S.P.pads.map(function (p, i) { var c = 0; for (var d = 0; d < S.P.L; d += 14) { var q = posAt(S.P, d); if (Math.hypot(q.x - p[0], q.y - p[1]) < 130) c++; } return { i: i, c: c }; }).sort(function (a, b) { return b.c - a.c; }).map(function (x) { return x.i; }); }
function botTick(S, bot) {
  if (bot.idle || S.over) return; var B = bot.B, rng = S.rng;
  /* 문제 */
  var q = S.q;
  if (q && bot.qid !== S.qn) { bot.qid = S.qn; bot.at = S.t + B.d0 + rng() * B.d1; bot.wrongFirst = rng() > B.acc; bot.step = 0; }
  if (q && S.t >= bot.at) {
    if (q.type === 'pick') {
      var ai = curAi(q), idx = ai;
      if (bot.wrongFirst && q.wrong === 0) { var ws = q.choices.map(function (c, i) { return i; }).filter(function (i) { return i !== ai; }); idx = ws[Math.floor(rng() * ws.length)]; }
      else if (q.wrong > 0) { var left = q.choices.map(function (c, i) { return i; }).filter(function (i) { return !q.dis[i]; }); idx = left.indexOf(ai) >= 0 && rng() < .5 ? ai : left[Math.floor(rng() * left.length)]; }
      answerPick(S, idx); bot.at = S.t + .6 + rng() * .8;
    } else if (q.type === 'build') {
      var want = q.ans[q.pos], ti = -1, err = rng() < B.tileErr;
      for (var i = 0; i < q.tiles.length; i++) if (!q.used[i] && (err ? q.tiles[i] !== want : q.tiles[i] === want)) { ti = i; break; }
      if (ti < 0) for (i = 0; i < q.tiles.length; i++) if (!q.used[i] && q.tiles[i] === want) { ti = i; break; }
      tapTile(S, ti); bot.at = S.t + B.tile * (.6 + rng() * .8);
    }
  }
  /* 쓰기 */
  if (S.t >= bot.spendAt) {
    bot.spendAt = S.t + B.think; var order = padOrder(S), nT = S.towers.filter(function (x) { return x; }).length;
    var free = order.filter(function (p) { return !S.towers[p]; });
    if (S.hearts <= 2 && S.hearts < S.maxH && B.smart | (S.hearts <= 1)) useSkill(S, 'heal');
    var near = S.enemies.some(function (e) { return e.d > S.P.L * .8 && e.type !== 'gold'; });
    if (near && (B.smart || rng() < .5)) { if (!useSkill(S, 'freeze') && B.smart && S.enemies.length > 4) useSkill(S, 'blast'); }
    var kinds = S.unlocked.length > 3 ? ['near', 'far', 'near', 'far', 'slow', 'splash'] : ['near', 'far', 'near', 'far', 'slow'], want = B.smart ? ['far', 'near', 'slow', 'near', 'far', 'splash', 'near'][Math.min(nT, 6)] : kinds[Math.floor(rng() * kinds.length)];
    if (kinds.indexOf(want) < 0) want = 'near';
    if (free.length && (nT < (B.smart ? 5 : 4) || !S.towers.some(function (x) { return x && x.lv < maxLv(S); }))) {
      var pad = B.smart ? free[0] : free[Math.min(free.length - 1, Math.floor(rng() * rng() * 4))];
      if (S.energy >= buildCost(S, want)) build(S, pad, want);
    } else {
      var ups = S.towers.filter(function (x) { return x && x.lv < maxLv(S); }).sort(function (a, b) { return a.lv - b.lv; });
      if (ups.length) { var T = ups[0]; if (S.energy >= upCost(S, T.type, T.lv) + (B.smart ? 0 : 2)) upgrade(S, T.pad); }
      else if (free.length && S.energy >= buildCost(S, want)) build(S, free[0], want);
    }
  }
}
function simulate(o, mode) {
  var S = newRun(o), bot = botNew(mode, S), dt = .1, n = 0;
  while (!S.over && S.t < 600 && n++ < 8000) { botTick(S, bot); step(S, dt); S.ev.length = 0; }
  return S;
}

root.CORE = { rand: mulberry, nextQ: nextQ, mkEnemy: mkEnemy, ECAP: ECAP, TUNE: TUNE, AW: AW, AH: AH, mapFor: mapFor, posAt: posAt, TOWERS: TOWERS, TORDER: TORDER, ENEMIES: ENEMIES, SKILLS: SKILLS, FRIENDS: FRIENDS, newRun: newRun, step: step, answerPick: answerPick, tapTile: tapTile, clearTiles: clearTiles, undoTile: undoTile, hardSwap: hardSwap, build: build, upgrade: upgrade, sell: sell, useSkill: useSkill, callWave: callWave, tapCrate: tapCrate, tstat: tstat, buildCost: buildCost, upCost: upCost, maxLv: maxLv, skillCd: skillCd, curAi: curAi, botNew: botNew, botTick: botTick, simulate: simulate, tierOf: tierOf, hpMul: hpMul, BOTS: BOTS, LVMUL: LVMUL };
})(typeof window !== 'undefined' ? window : globalThis);
