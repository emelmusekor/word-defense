/* 워드 디펜스 — 문제 만들기 (content.js 의 낱말·문장·묻고 답하기에서만 파생) */
(function (root) {
'use strict';
var C = root.ENG_CONTENT, E = root.ENGR;
var ZONES = {
  4: [{ id: 'acorn', name: '도토리 숲' }, { id: 'brook', name: '개울가' }, { id: 'snow', name: '눈 덮인 언덕' }, { id: 'moon', name: '달밤 마을' }],
  6: [{ id: 'control', name: '관제 센터' }, { id: 'belt', name: '소행성 띠' }, { id: 'ice', name: '얼음 위성' }, { id: 'edge', name: '먼 별의 문턱' }]
};
/* qk: 판에서 나오는 문제 종류, hard: '도전' 단추로 바꿔 오는 어려운 문제 */
var R4 = [
  { id: 'start', name: '첫 방어', qk: ['pic', 'mean'], hard: 'spell', hint: '그림을 보고 낱말을 골라요' },
  { id: 'ears', name: '귀 쫑긋', qk: ['listen'], hard: 'spell', hint: '소리를 잘 들어요' },
  { id: 'pics', name: '그림 방어', qk: ['pic'], hard: 'spell', hint: '그림에 맞는 낱말!' },
  { id: 'boss1', name: '심술 멧돼지', qk: ['pic', 'mean', 'listen'], hard: 'spell', boss: 1, hint: '보스가 나타났어요!' },
  { id: 'letters', name: '글자 줍기', qk: ['spell', 'spell', 'first'], hard: 'spell', hint: '글자를 차례로 눌러요' },
  { id: 'bonus1', name: '도토리 비', qk: ['pic', 'mean', 'listen'], hard: 'spell', bonus: 1, hint: '황금 손님이 줄지어 와요!' },
  { id: 'first', name: '첫 글자 퀴즈', qk: ['first', 'first', 'mean'], hard: 'spell', hint: '첫 글자를 맞혀요' },
  { id: 'boss2', name: '심술 너구리', qk: ['miss', 'listen', 'mean'], hard: 'spell', boss: 2, hint: '보스가 나타났어요!' },
  { id: 'miss', name: '빠진 글자', qk: ['miss'], hard: 'spell', hint: '빠진 글자를 찾아요' },
  { id: 'speed', name: '쌩쌩 방어', qk: ['pic', 'mean', 'first'], hard: 'spell', speed: 1, hint: '적이 빨라요!' },
  { id: 'review', name: '옛 친구 섞기', qk: ['rev'], hard: 'spell', review: 1, hint: '지난 단원도 나와요' },
  { id: 'boss3', name: '눈보라 곰', qk: ['listen', 'pic', 'miss'], hard: 'spell', boss: 3, hint: '보스가 나타났어요!' },
  { id: 'ears2', name: '귀 쫑긋 둘', qk: ['listen', 'listen', 'spell'], hard: 'spell', hint: '듣고 철자까지!' },
  { id: 'bonus2', name: '별똥별 비', qk: ['pic', 'listen', 'miss'], hard: 'spell', bonus: 1, hint: '황금 손님이 줄지어 와요!' },
  { id: 'short', name: '짧은 말 만들기', qk: ['short', 'short', 'mean'], hard: 'short', hint: '낱말을 차례로 놓아요' },
  { id: 'boss4', name: '달 도깨비', qk: ['listen', 'short', 'spell', 'miss', 'pic', 'mean'], hard: 'short', boss: 4, hint: '마지막 보스예요!' }
];
var R6 = [
  { id: 'signal', name: '신호 받기', qk: ['mean6', 'qa'], hard: 'order', hint: '뜻과 대답을 골라요' },
  { id: 'order', name: '어순 방어', qk: ['order'], hard: 'order', hint: '낱말을 차례로 놓아요' },
  { id: 'blank', name: '빈칸 방어', qk: ['blank'], hard: 'order', hint: '빈칸에 맞는 낱말!' },
  { id: 'boss1', name: '고철 로봇', qk: ['mean6', 'qa', 'blank'], hard: 'order', boss: 1, hint: '보스가 나타났어요!' },
  { id: 'qa', name: '묻고 답하기', qk: ['qa', 'qa2'], hard: 'order', hint: '질문에 맞는 대답!' },
  { id: 'bonus1', name: '별똥별 연발', qk: ['mean6', 'blank', 'qa'], hard: 'order', bonus: 1, hint: '황금 드론이 줄지어 와요!' },
  { id: 'okS', name: '맞는 문장 찾기', qk: ['okSent'], hard: 'order', hint: '바른 문장을 골라요' },
  { id: 'boss2', name: '소행성 거북', qk: ['order', 'qa', 'okSent'], hard: 'order', boss: 2, hint: '보스가 나타났어요!' },
  { id: 'listenS', name: '듣고 문장 고르기', qk: ['listenS'], hard: 'order', hint: '문장을 잘 들어요' },
  { id: 'warp', name: '워프 방어', qk: ['qa', 'blank', 'mean6'], hard: 'order', speed: 1, hint: '적이 빨라요!' },
  { id: 'longspell', name: '긴 낱말 철자', qk: ['spellL', 'mean6'], hard: 'spellL', hint: '철자를 차례로 눌러요' },
  { id: 'boss3', name: '얼음 크라켄', qk: ['order', 'listenS', 'blank'], hard: 'order', boss: 3, hint: '보스가 나타났어요!' },
  { id: 'review', name: '옛 신호 섞기', qk: ['rev'], hard: 'order', review: 1, hint: '지난 단원도 나와요' },
  { id: 'bonus2', name: '혜성 연발', qk: ['qa', 'okSent', 'blank'], hard: 'order', bonus: 1, hint: '황금 드론이 줄지어 와요!' },
  { id: 'dialog', name: '대화 이어 가기', qk: ['qa', 'qa2', 'order'], hard: 'order', hint: '대화를 이어 봐요' },
  { id: 'boss4', name: '먼 별의 왕', qk: ['order', 'listenS', 'qa', 'blank', 'okSent', 'spellL'], hard: 'order', boss: 4, hint: '마지막 보스예요!' }
];
var ROUNDS = { 4: R4, 6: R6 };
var units = function (g) { return C['g' + g]; };
var Wd = function (g, u) { return units(g)[u - 1].words; };
var Sn = function (g, u) { return units(g)[u - 1].sentences; };
var QAs = function (g, u) { return units(g)[u - 1].qa; };
var total = function (g, u) { var U = units(g)[u - 1]; return U.words.length + U.sentences.length + U.qa.length; };

/* 고유명사(문장 가운데에 대문자로 나오는 말) */
var PROPER = {};
['g4', 'g6'].forEach(function (k) { C[k].forEach(function (U) { U.sentences.concat(U.qa.map(function (x) { return { en: x.q }; }), U.qa.map(function (x) { return { en: x.a }; })).forEach(function (s) {
  var tk = s.en.split(' '); tk.forEach(function (t, i) { var p = strip(t); if (i > 0 && !/[.?!]$/.test(tk[i - 1]) && /^[A-Z]/.test(p) && p !== 'I' && !/^I'/.test(p)) PROPER[p] = 1; });
}); }); });
['How', 'What', 'Thank', "It's", 'Stay', 'Number', 'Bus', 'Subway', 'Hanok', 'Ti', 'A'].forEach(function (w) { delete PROPER[w]; });
function strip(t) { return t.replace(/[.,?!]+$/g, '').replace(/^[.,?!]+/g, ''); }
function lowerTok(t, first) { var p = strip(t); if (p === 'I' || /^I'/.test(p) || PROPER[p]) return p; return first ? p.charAt(0).toLowerCase() + p.slice(1) : p; }
function capFirst(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function endPunct(en) { var m = /[.?!]+$/.exec(en); return m ? m[0] : ''; }
function koToks(ko) { return ko.split(/[,\s()·]+/).filter(function (x) { return x.length >= 2; }); }
function koClash(a, b) { var A = koToks(a), B = koToks(b); for (var i = 0; i < A.length; i++) for (var j = 0; j < B.length; j++) if (A[i] === B[j] || (A[i].length > 2 && B[j].indexOf(A[i]) >= 0) || (B[j].length > 2 && A[i].indexOf(B[j]) >= 0)) return true; return false; }

function shuffle(a, rng) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pick(a, rng) { return a[Math.floor(rng() * a.length)]; }
function byLen(cands, len, rng, key) { return shuffle(cands, rng).sort(function (x, y) { return Math.abs(key(x).length - len) - Math.abs(key(y).length - len) + (rng() - .5) * 2.2; }); }
function uniqBy(a, f) { var s = {}, o = []; a.forEach(function (x) { var k = f(x); if (!s[k]) { s[k] = 1; o.push(x); } }); return o; }

function allWords(g) { var o = []; units(g).forEach(function (U, i) { U.words.forEach(function (w) { o.push({ en: w.en, ko: w.ko, emoji: w.emoji, u: i + 1 }); }); }); return o; }
function wordDistractors(g, u, w, n, rng, emo) { // emo: 그림으로 묻는 문제면 헷갈리는 그림끼리 붙이지 않아요
  var multi = w.en.indexOf(' ') >= 0, cap = /^[A-Z]/.test(w.en), sc = function (x) { return /^[A-Z]/.test(x.en) === cap; }, mu = function (x) { return (x.en.indexOf(' ') >= 0) === multi; };
  var ok = function (x) { return x.en !== w.en && !(x.emoji && x.emoji === w.emoji) && !koClash(x.ko, w.ko) && !(emo && E.near(x.en, w.en)); };
  var same = Wd(g, u).filter(ok), all = uniqBy(allWords(g).filter(ok), function (x) { return x.en; }), out = [];
  [[same, function (x) { return sc(x) && mu(x); }], [all, function (x) { return sc(x) && mu(x); }], [same, sc], [all, sc], [same, function () { return true; }], [all, function () { return true; }]].forEach(function (t) {
    if (out.length >= n) return;
    var cand = t[0].filter(function (x) { return t[1](x) && !out.some(function (o) { return o.en === x.en; }); });
    out = out.concat(byLen(cand, w.en.length, rng, function (x) { return x.en; }).slice(0, n - out.length));
  });
  /* 정답만 길면 길이로 찍을 수 있어서, 하나는 정답만큼 긴 낱말로 */
  if (out.length > 1 && out.every(function (x) { return x.en.length < w.en.length; })) { var lg = all.filter(function (x) { return x.en.length >= w.en.length && x.en.length <= w.en.length + 2 && sc(x) && mu(x); }); if (lg.length) out[out.length - 1] = pick(lg, rng); }
  return out;
}
function mkPick(base, rightText, wrongTexts, rng, extra) {
  var ch = shuffle([rightText].concat(wrongTexts), rng);
  var q = base; q.type = 'pick'; q.choices = ch.map(function (t) { return typeof t === 'object' ? t : { t: t }; }); q.ai = ch.indexOf(rightText);
  if (extra) for (var k in extra) q[k] = extra[k];
  return q;
}

/* ---- 낱말 문제 ---- */
function qPic(g, u, w, nc, rng) { // 그림 → 낱말
  var d = wordDistractors(g, u, w, nc - 1, rng, 1);
  return mkPick({ k: 'pic', key: 'w:' + w.en, show: w.en, tier: 4, emo: w.emoji, text: E.vague(w.en) ? w.ko : '' }, { t: w.en }, d.map(function (x) { return { t: x.en }; }), rng);
}
function qMean(g, u, w, nc, rng) { // 뜻 → 낱말
  var d = wordDistractors(g, u, w, nc - 1, rng);
  return mkPick({ k: 'mean', key: 'w:' + w.en, show: w.en, tier: 4, emo: w.emoji || '', text: w.ko }, { t: w.en }, d.map(function (x) { return { t: x.en }; }), rng);
}
function qMean6(g, u, w, nc, rng) { // 낱말 ↔ 뜻 (읽기)
  var d = wordDistractors(g, u, w, nc - 1, rng);
  if (rng() < .5) return mkPick({ k: 'mean6', key: 'w:' + w.en, show: w.en, tier: 4, text: w.en, say: w.en }, { t: w.ko }, d.map(function (x) { return { t: x.ko }; }), rng);
  return mkPick({ k: 'mean6', key: 'w:' + w.en, show: w.en, tier: 4, text: w.ko }, { t: w.en }, d.map(function (x) { return { t: x.en }; }), rng);
}
function qListen(g, u, w, nc, rng) { // 듣고 → 낱말(그림)
  var d = wordDistractors(g, u, w, nc - 1, rng, 1), allEmo = w.emoji && !E.vague(w.en) && d.every(function (x, i) { return x.emoji && !E.vague(x.en) && !d.some(function (y, j) { return j !== i && (y.emoji === x.emoji || E.near(x.en, y.en)); }); }) && rng() < .6;
  var q = mkPick({ k: 'listen', key: 'w:' + w.en, show: w.en, tier: 4, say: w.en, text: '', listen: 1 }, allEmo ? { t: w.emoji, big: 1 } : { t: w.en }, d.map(function (x) { return allEmo ? { t: x.emoji, big: 1 } : { t: x.en }; }), rng);
  /* 소리가 안 나는 기기: 영어 낱말을 보여 주고 뜻/그림 고르기 */
  var fbR = allEmo ? { t: w.emoji, big: 1 } : { t: w.ko }, fbW = d.map(function (x) { return allEmo ? { t: x.emoji, big: 1 } : { t: x.ko }; });
  var fc = shuffle([fbR].concat(fbW), rng); q.fb = { text: w.en, choices: fc, ai: fc.indexOf(fbR) };
  return q;
}
function charsOf(en) { return en.split(''); }
function qSpell(g, u, w, rng, long) {
  var L = w.en.length, tiles = charsOf(w.en), sh = shuffle(tiles, rng), n = 0;
  while (sh.join('') === w.en && n++ < 8) sh = shuffle(tiles, rng);
  return { type: 'build', k: long ? 'spellL' : 'spell', key: 'w:' + w.en, tier: Math.min(9, 4 + Math.ceil(L / 1.5)), emo: w.emoji || '', text: w.ko, say: w.en, tiles: sh, ans: tiles, show: w.en, letters: 1 };
}
function qFirst(g, u, w, nc, rng, miss) { // 첫 글자 / 빠진 글자
  var en = w.en, idx = 0;
  if (miss) { var cand = []; for (var i = 1; i < en.length; i++) cand.push(i); idx = pick(cand, rng); }
  var ans = en.charAt(idx), VOW = 'aeiou', isV = VOW.indexOf(ans) >= 0, pool = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(function (c) { return c !== ans && (VOW.indexOf(c) >= 0) === isV; });
  var ds = shuffle(pool, rng).slice(0, nc - 1), pat = en.split('').map(function (c, i) { return i === idx ? '_' : c; }).join(' ');
  return mkPick({ k: miss ? 'miss' : 'first', key: 'w:' + w.en, show: w.en, tier: 4, emo: w.emoji || '', text: w.ko, pat: pat }, { t: ans }, ds.map(function (c) { return { t: c }; }), rng);
}

/* ---- 문장 문제 ---- */
function sentTiles(s) { var toks = s.en.split(' '); return toks.map(function (t, i) { return lowerTok(t, i === 0 || /[.?!]$/.test(toks[i - 1])); }); }
function qOrder(g, u, s, rng, kind) {
  var tk = sentTiles(s), sh = shuffle(tk, rng), n = 0;
  while (sh.join(' ') === tk.join(' ') && n++ < 8) sh = shuffle(tk, rng);
  /* 뜻이 같은 다른 어순도 받아요 */
  var tok = s.en.split(' '), alt = E.orders(s.en), paths = alt.length > 1 ? alt.map(function (p) { return { t: p.t.map(function (x) { return tk[tok.indexOf(x)]; }), d: p.d }; }) : null;
  return { paths: paths, type: 'build', k: kind || 'order', key: 's:' + s.en, tier: Math.min(10, 4 + tk.length), text: s.ko, say: s.en, tiles: sh, ans: tk, show: s.en, disp: s.en.split(' '), words: 1 };
}
function shuffledSentences(s, rng, n) {
  var toks = s.en.split(' '), end = endPunct(s.en), base = toks.map(function (t, i) { return lowerTok(t, i === 0); }), seen = {}, out = [];
  seen[base.join(' ')] = 1; var tries = 0;
  while (out.length < n && tries++ < 60) { var p = shuffle(base, rng), k = p.join(' '); if (seen[k] || !/^[A-Za-z]/.test(p[0])) continue; seen[k] = 1; if (!E.alsoOK(s.en, k)) out.push(capFirst(p.join(' ')) + end); }
  return out;
}
function qOkSent(g, u, s, nc, rng) {
  var wr = shuffledSentences(s, rng, nc - 1); if (wr.length < nc - 1) return null;
  return mkPick({ k: 'okSent', key: 's:' + s.en, show: s.en, tier: 5, text: s.ko }, { t: s.en }, wr.map(function (t) { return { t: t }; }), rng);
}
function sentDistractors(g, u, s, n, rng, field) {
  var pool = Sn(g, u).filter(function (x) { return x.en !== s.en && !E.koSame(x.ko, s.ko); });
  var out = byLen(pool, s.en.length, rng, function (x) { return x.en; }).slice(0, n);
  return out;
}
function qListenS(g, u, s, nc, rng) {
  var d = sentDistractors(g, u, s, nc - 1, rng); if (d.length < nc - 1) return null;
  var q = mkPick({ k: 'listenS', key: 's:' + s.en, show: s.en, tier: 5, say: s.en, text: '', listen: 1 }, { t: s.en }, d.map(function (x) { return { t: x.en }; }), rng);
  var fbR = { t: s.ko }, fc = shuffle([fbR].concat(d.map(function (x) { return { t: x.ko }; })), rng); q.fb = { text: s.en, choices: fc, ai: fc.indexOf(fbR) };
  return q;
}
function qBlank(g, u, s, nc, rng) {
  var toks = s.en.split(' '), cand = [];
  toks.forEach(function (t, i) { var p = strip(t); if (i > 0 && p.length >= 3 && /^[a-z]/.test(p) && !PROPER[p] && p !== 'I' && !/^I'/.test(p)) cand.push(i); });
  if (!cand.length) toks.forEach(function (t, i) { if (i === toks.length - 1 && strip(t).length >= 2) cand.push(i); });
  if (!cand.length) return null;
  var i = pick(cand, rng), ans = lowerTok(toks[i], false), unitToks = {};
  Sn(g, u).forEach(function (x) { x.en.split(' ').forEach(function (t) { unitToks[strip(t).toLowerCase()] = 1; }); });
  var pool = {}; units(g).forEach(function (U, ui) { if (ui + 1 === u) return; U.sentences.forEach(function (x) { x.en.split(' ').forEach(function (t, j) { var p = lowerTok(t, j === 0); if (p.length >= 2 && /^[a-z]/.test(p) && !PROPER[p] && p !== 'I' && !/^I'/.test(p) && !unitToks[p.toLowerCase()] && p.toLowerCase() !== ans.toLowerCase() && !/'/.test(p) === !/'/.test(ans)) pool[p] = 1; }); }); });
  var ds = byLen(Object.keys(pool), ans.length, rng, function (x) { return x; }).slice(0, nc - 1);
  if (ds.length < nc - 1) return null;
  var show = toks.map(function (t, j) { if (j !== i) return t; var m = /^([^A-Za-z']*)(.*?)([.,?!]*)$/.exec(t); return m[1] + '____' + m[3]; }).join(' ');
  return mkPick({ k: 'blank', key: 's:' + s.en, show: s.en, tier: 5, text: show, sub: s.ko, say: s.en }, { t: ans }, ds.map(function (t) { return { t: t }; }), rng, { sayAfter: 1 });
}
function firstWord(t) { return t.split(' ')[0].toLowerCase().replace(/[^a-z']/g, ''); }
function firstTwo(t) { return t.split(' ').slice(0, 2).join(' ').toLowerCase().replace(/[^a-z' ]/g, ''); }
function qQa(g, u, qa, nc, rng, rev) {
  var ownA = {}; QAs(g, u).filter(function (x) { return x.q === qa.q; }).forEach(function (x) { ownA[x.a] = 1; });
  var fw = firstWord(qa.q), f2 = firstTwo(qa.q), same = [], other = [];
  /* 같은 단원 안에서 '다른 질문'의 대답을 먼저 써서, 낱말만 훑어서는 못 고르게 해요(질문 첫 두 낱말이 같으면 어울릴 수 있어 뺌) */
  units(g).forEach(function (U, ui) { U.qa.forEach(function (x) { if (ui + 1 === u) { if (firstTwo(x.q) !== f2 && !ownA[x.a]) same.push(x); } else if (firstWord(x.q) !== fw && !ownA[x.a]) other.push(x); }); });
  function take(list, f, len) { var out = uniqBy(byLen(list, len, rng, f), f), r = out.slice(0, nc - 1); return r; }
  function fill(f, len, extraOk) { var a1 = take(same.filter(extraOk), f, len); if (a1.length < nc - 1) { var have = {}; a1.forEach(function (x) { have[f(x)] = 1; }); a1 = a1.concat(take(other.filter(extraOk), f, len).filter(function (x) { return !have[f(x)]; })).slice(0, nc - 1); } return a1; }
  if (!rev) { var d = fill(function (x) { return x.a; }, qa.a.length, function (x) { return !E.fits(qa.q, x.a); }); if (d.length < nc - 1) return null;
    return mkPick({ k: 'qa', key: 'q:' + qa.q + '|' + qa.a, show: qa.a, tier: 5, text: qa.q, sub: qa.ko[0], say: qa.q }, { t: qa.a }, d.map(function (x) { return { t: x.a }; }), rng); }
  var d2 = fill(function (x) { return x.q; }, qa.q.length, function (x) { return x.q !== qa.q && !E.fits(x.q, qa.a); });
  if (d2.length < nc - 1) return null;
  return mkPick({ k: 'qa2', key: 'q:' + qa.q + '|' + qa.a, show: qa.q, tier: 5, text: qa.a, sub: qa.ko[1], say: qa.a }, { t: qa.q }, d2.map(function (x) { return { t: x.q }; }), rng);
}

/* 문제 하나 만들기. kind 는 판의 qk 중 하나. 풀이 모자라면 다른 종류로 대신. */
function make(g, u, kind, rng, o) {
  o = o || {}; var nc = o.nc || 3, q = null, tries = 0, W = Wd(g, u), S = Sn(g, u), QQ = QAs(g, u), avoid = o.avoid || {}, prefer = o.prefer || {};
  function choose(arr, keyf) { var a = arr.filter(function (x) { return !avoid[keyf(x)]; }); if (!a.length) a = arr; var m = a.filter(function (x) { return prefer[keyf(x)]; }); if (m.length && rng() < .6) a = m; return pick(a, rng); }
  var fallback = { pic: 'mean', listen: 'mean', first: 'mean', miss: 'mean', spell: 'mean', short: 'mean', mean6: 'mean6', mean: 'mean', blank: 'okSent', okSent: 'mean6', listenS: 'okSent', qa: 'mean6', qa2: 'qa', order: 'mean6', spellL: 'mean6' };
  while (!q && tries++ < 6) {
    if (kind === 'rev') { var uu = o.revUnits && o.revUnits.length ? pick(o.revUnits, rng) : u; var ks = g === 4 ? ['pic', 'mean', 'listen', 'first', 'miss', 'spell'] : ['mean6', 'qa', 'blank', 'okSent', 'order']; return make(g, uu, pick(ks, rng), rng, { nc: nc, avoid: avoid, prefer: prefer }); }
    if (kind === 'pic') { var wp = W.filter(function (w) { return w.emoji; }); if (wp.length >= 4) q = qPic(g, u, choose(wp, function (w) { return 'w:' + w.en; }), nc, rng); }
    else if (kind === 'mean') q = qMean(g, u, choose(W, function (w) { return 'w:' + w.en; }), nc, rng);
    else if (kind === 'mean6') q = qMean6(g, u, choose(W, function (w) { return 'w:' + w.en; }), nc, rng);
    else if (kind === 'listen') q = qListen(g, u, choose(W, function (w) { return 'w:' + w.en; }), nc, rng);
    else if (kind === 'spell' || kind === 'spellL') { var ws = W.filter(function (w) { return /^[a-z]+$/.test(w.en) && w.en.length >= 3 && w.en.length <= (kind === 'spell' ? 6 : 10); }); if (kind === 'spellL') { var lw = ws.filter(function (w) { return w.en.length >= 6; }); if (lw.length >= 2) ws = lw; } if (ws.length >= 2) q = qSpell(g, u, choose(ws, function (w) { return 'w:' + w.en; }), rng, kind === 'spellL'); }
    else if (kind === 'first' || kind === 'miss') { var wf = W.filter(function (w) { return /^[a-z]+$/.test(w.en) && w.en.length >= 3; }); if (wf.length) q = qFirst(g, u, choose(wf, function (w) { return 'w:' + w.en; }), nc, rng, kind === 'miss'); }
    else if (kind === 'short') { var ss = S.filter(function (s) { var n = s.en.split(' ').length; return n >= 2 && n <= 5; }); if (ss.length >= 2) q = qOrder(g, u, choose(ss, function (s) { return 's:' + s.en; }), rng, 'short'); }
    else if (kind === 'order') { var so = S.filter(function (s) { var n = s.en.split(' ').length; return n >= 3 && n <= 9; }); if (so.length >= 2) q = qOrder(g, u, choose(so, function (s) { return 's:' + s.en; }), rng, 'order'); }
    else if (kind === 'okSent') { var sk = S.filter(function (s) { return s.en.split(' ').length >= 3 && !/[.?!,] /.test(s.en); }); if (sk.length) q = qOkSent(g, u, choose(sk, function (s) { return 's:' + s.en; }), nc, rng); }
    else if (kind === 'listenS') q = qListenS(g, u, choose(S, function (s) { return 's:' + s.en; }), nc, rng);
    else if (kind === 'blank') q = qBlank(g, u, choose(S, function (s) { return 's:' + s.en; }), nc, rng);
    else if (kind === 'qa') q = qQa(g, u, choose(QQ, function (x) { return 'q:' + x.q + '|' + x.a; }), nc, rng, false);
    else if (kind === 'qa2') q = qQa(g, u, choose(QQ, function (x) { return 'q:' + x.q + '|' + x.a; }), nc, rng, true);
    if (!q) kind = fallback[kind] || 'mean';
  }
  return q;
}
function repeatQ(q) { return JSON.parse(JSON.stringify(q)); }

root.QG = { ZONES: ZONES, ROUNDS: ROUNDS, total: total, make: make, units: units, shuffle: shuffle, strip: strip, PROPER: PROPER };
})(typeof window !== 'undefined' ? window : globalThis);
