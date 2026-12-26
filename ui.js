/* 워드 디펜스 — 화면(시작·판 고르기·판·결과·친구/작업실/성) */
(function () {
'use strict';
var WD = window.WD, CORE = window.CORE, QG = window.QG, A = window.ART, C = window.ENG_CONTENT, G = WD.G, store = WD.store, SFX = WD.SFX, ICON = A.ICON;
var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
var qs = new URLSearchParams(location.search), wallet = WD.wallet(), fails = WD.fails;
var sel = Object.assign({ g: 4, u: 1 }, store.get('sel', {})); if (sel.g !== 4 && sel.g !== 6) sel.g = 4; if (!(sel.u >= 1 && sel.u <= 12)) sel.u = 1;
function saveSel() { store.set('sel', sel); }
var screens = ['title', 'rounds', 'game', 'shop'];
var units = function (g) { return C['g' + g]; };
var WORLD = { 4: { name: '숲 마을', sub: '도토리 마을 지킴이', friends: '수호 친구', crate: '도토리 상자', foe: '심술 도깨비', skills: { freeze: '눈바람', blast: '폭풍', heal: '약초' } }, 6: { name: '별빛 정거장', sub: '정거장 방어대', friends: '방어 로봇', crate: '보급 상자', foe: '고장난 드론', skills: { freeze: '냉각', blast: '폭발', heal: '수리' } } };
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function show(id) { screens.forEach(function (s) { $('#' + s).classList.toggle('show', s === id); }); G.screen = id; document.body.className = 'g' + sel.g + ' s-' + id; if (id !== 'game') { try { speechSynthesis.cancel(); } catch (e) {} } else { setTimeout(WD.layout, 20); } }
function refreshSnd() { $('#bSound').innerHTML = ICON.sound(WD.sndOn()); $('#pSound').textContent = '소리 ' + (WD.sndOn() ? '켬' : '끔'); }
function toggleSnd() { WD.setSnd(!WD.sndOn()); refreshSnd(); if (WD.sndOn()) SFX.tap(); }
function starSvg(on) { return on ? ICON.star : ICON.starOff; }

/* ---------- 시작 ---------- */
var heroS = null, heroG = 0;
function heroReset() {
  heroG = sel.g; heroS = CORE.newRun({ g: sel.g, u: 1, ri: 1, seed: 7, unlocked: ['near', 'far', 'slow', 'splash'] }); heroS.hearts = 99; heroS.maxH = 4; heroS.spawns = []; heroS.si = 0; heroS.events = [];
  [['far', 0], ['near', 2], ['slow', 3], ['splash', 4], ['near', 5], ['far', 6]].forEach(function (b) { heroS.energy = 99; CORE.build(heroS, b[1], b[0]); }); heroS.towers.forEach(function (T) { if (T) T.lv = 2; }); heroS.energy = 0; heroS.ev.length = 0; heroS.hearts = 4; heroS.fid = '';
}
function heroStep(dt) {
  if (!heroS || heroG !== sel.g) heroReset(); var S = heroS;
  if (S.enemies.length < 5 && S.t - (heroStep.last || 0) > 2.2) { heroStep.last = S.t; S.enemies.push({ id: S.towers.length + Math.floor(S.t * 10), type: ['grunt', 'runner', 'tank', 'grunt', 'swarm'][Math.floor(S.t) % 5], hp: 60, hpMax: 60, d: 0, speed: S.P.L / 24, slow: 0, r: [15, 12, 20, 15, 10][Math.floor(S.t) % 5], leak: 0 }); }
  S.hearts = 4; S.ev.length = 0; CORE.step(S, dt); S.over = false; S.hearts = 4; S.enemies.forEach(function (e) { e.hp = Math.max(e.hp, 1); if (e.d > S.P.L - 20) e.d = S.P.L - 21; });
  S.enemies = S.enemies.filter(function (e) { return e.d < S.P.L - 25; });
}
function renderTitle() {
  document.body.className = 'g' + sel.g + ' s-' + G.screen;
  $$('#title .gb').forEach(function (b) { b.classList.toggle('on', +b.dataset.g === sel.g); });
  var grid = $('#unitGrid'); grid.innerHTML = '';
  units(sel.g).forEach(function (U, i) {
    var u = i + 1, m = WD.medal(sel.g, u), b = el('button', 'uc' + (u === sel.u ? ' cur' : ''));
    b.innerHTML = '<span class="no">' + u + '</span><b></b><small></small><div class="st">' + starSvg(WD.mastCount(sel.g, u) > 0) + ' ' + WD.mastCount(sel.g, u) + '/' + QG.total(sel.g, u) + '</div>' + (m ? '<span class="md">' + ['', '동', '은', '금'][m] + '</span>' : '');
    b.querySelector('b').textContent = U.title; b.querySelector('small').textContent = U.titleKo;
    b.onclick = function () { SFX.tap(); sel.u = u; saveSel(); openRounds(u); }; grid.appendChild(b);
  });
  $('#tCoin').textContent = wallet.coins; $('#gSub4').textContent = WORLD[4].sub; $('#gSub6').textContent = WORLD[6].sub;
}

/* ---------- 판 고르기 ---------- */
function openRounds(u) {
  sel.u = u; saveSel(); var g = sel.g; try { window.CL && CL.open({ grade: g, unit: u, done: WD.clearedCount(g, u), starSum: WD.starSum(g, u), learned: WD.mastCount(g, u), total: QG.total(g, u) }); } catch (e) {}
  var U = units(g)[u - 1], P = WD.up(g, u);
  $('#rTitle').innerHTML = '<span></span><small></small>'; $('#rTitle').children[0].textContent = U.title; $('#rTitle').children[1].textContent = U.titleKo;
  $('#rMast').innerHTML = starSvg(true) + ' ' + WD.mastCount(g, u) + '/' + QG.total(g, u); $('#rCoin').textContent = wallet.coins;
  var fi = wallet.eqf['g' + g], fb = $('#rFriend'); fb.innerHTML = '<canvas width="64" height="64"></canvas><span></span>';
  if (fi >= 0) { A.portrait(fb.querySelector('canvas'), g, fi, false); fb.querySelector('span').textContent = A.friendName(g, fi); } else { fb.querySelector('canvas').style.display = 'none'; fb.querySelector('span').textContent = WORLD[g].friends + ' 고르기'; }
  var grid = $('#rGrid'); grid.innerHTML = '';
  QG.ZONES[g].forEach(function (Z, zi) {
    var hw = el('div', 'zhw'), hd = el('span', 'zh z-' + Z.id); hd.textContent = Z.name; hw.appendChild(hd); grid.appendChild(hw);
    var row = el('div', 'zr'); grid.appendChild(row);
    for (var k = 0; k < 4; k++) {
      var ri = zi * 4 + k, S = QG.ROUNDS[g][ri], open = ri === 0 || P.stars[ri - 1] > 0, st = P.stars[ri];
      var b = el('button', 'rc' + (open ? '' : ' lock') + (S.boss ? ' boss' : '') + (S.bonus ? ' bonus' : '') + (st >= 3 ? ' gold' : ''));
      b.innerHTML = '<span class="no">' + (ri + 1) + '</span><b></b><div class="stars">' + [1, 2, 3].map(function (n) { return starSvg(st >= n); }).join('') + '</div>' + (S.boss ? '<i class="tag">보스</i>' : S.bonus ? '<i class="tag">보너스</i>' : '');
      b.querySelector('b').textContent = S.name; (function (ri2) { if (open) b.onclick = function () { SFX.tap(); play(g, u, ri2); }; else b.disabled = true; })(ri); row.appendChild(b);
    }
  });
  var ex = el('div', 'zr ex'), done = WD.unitDone(g, u), eb = el('button', 'rc ex' + (done ? '' : ' lock'));
  eb.innerHTML = '<b></b><small></small>'; eb.children[0].textContent = '끝없는 방어'; eb.children[1].textContent = done ? (P.endless ? '기록 ' + P.endless + '파도' : '아직 도전 전') : '16판을 모두 깨면 열려요';
  if (done) eb.onclick = function () { SFX.tap(); play(g, u, 0, { endless: true }); }; else eb.disabled = true; ex.appendChild(eb); grid.appendChild(ex);
  show('rounds');
}

/* ---------- 판 ---------- */
var lastQn = -1, dirtyQ = true, menuPad = -1, bannerT = null, lastHud = '';
function play(g, u, ri, opts) {
  opts = opts || {}; sel.g = g; sel.u = u; saveSel(); G.grade = g; G.unit = u; G.ri = ri; G.endless = !!opts.endless; G.reported = false;
  $('#result').classList.remove('show'); $('#pauseBox').classList.remove('show'); closeMenu();
  G.S = WD.newState(g, u, ri, { endless: opts.endless, seed: opts.seed }); driver.sp = 0; drv.qn = -1; G.paused = false; G.bot = G.auto !== null && G.auto !== undefined ? CORE.botNew(G.auto || 'good', G.S) : null; WD.pops.length = 0; lastQn = -1; dirtyQ = true;
  try { window.CL && CL.begin(); } catch (e) {}
  show('game'); WD.layout(); var sp = G.S.spec; skillFace(g);
  banner(G.endless ? '끝없는 방어' : (ri + 1) + '. ' + sp.name, G.endless ? '파도가 끝없이 와요!' : sp.hint, 2600);
  var pm = []; ['near', 'far', 'slow', 'splash'].forEach(function (ty) { var p = G.S.perm[ty] || 0; if (p > 0) pm.push(A.TNAME[g][ty] + ' +' + p); });
  if (pm.length) setTimeout(function () { if (G.S && !G.S.over) toast('작업실 강화: ' + pm.join(', ')); }, 900);
  if (!store.get('tut', 0) && G.auto === null) { store.set('tut', 1); setTimeout(function () { toast('문제를 맞히면 ⚡가 생겨요. 빈 자리를 눌러 세워요!'); }, 2700); }
}
WD.play = play;
function skillFace(g) { $$('#skills .sk').forEach(function (b) { var id = b.dataset.s; b.querySelector('.si').innerHTML = ICON[id]; b.querySelector('b').textContent = WORLD[g].skills[id]; }); }
function banner(a, b, ms) { var e = $('#banner'); e.innerHTML = '<div class="b1"></div><div class="b2"></div>'; e.children[0].textContent = a; e.children[1].textContent = b || ''; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show'); clearTimeout(bannerT); bannerT = setTimeout(function () { e.classList.remove('show'); }, ms || 2200); }
function toast(t) { var b = $('#toast'); b.textContent = t; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
WD.toast = toast;

/* 이벤트 → 소리·말풍선 */
function handleEvents(S) {
  var W = WORLD[S.g];
  S.ev.forEach(function (e) {
    if (S.live && S.live.event(e)) return;
    switch (e.t) {
      case 'q': dirtyQ = true; break;
      case 'good': SFX.good(e.streak); gainPop(e.gain, e.streak); okFlash(e.streak); dirtyQ = true; if (e.streak >= 3 && e.streak % 3 === 0) toast('연속 ' + e.streak + '번! 콤보 +1'); break;
      case 'bad': SFX.bad(); shake(); dirtyQ = true; toast('틀렸어요! 적이 힘을 냈어요'); break;
      case 'tile': SFX.tile(); dirtyQ = true; break;
      case 'tilebad': SFX.bad(); shake(); dirtyQ = true; toast('순서가 달라요! 적이 힘을 냈어요'); break;
      case 'build': SFX.build(); WD.pops.push({ k: 'ring', x: S.P.pads[e.pad][0], y: S.P.pads[e.pad][1], t: 0, life: .5, col: '#fff' }); break;
      case 'up': SFX.up(); WD.pops.push({ k: 'star', x: S.P.pads[e.pad][0], y: S.P.pads[e.pad][1] - 10, t: 0, life: .7, gold: 1 }); break;
      case 'sell': SFX.tap(); break;
      case 'kill': SFX.kill(); WD.pops.push({ k: 'star', x: e.x, y: e.y, t: 0, life: .5, gold: e.type === 'gold' }); WD.pops.push({ k: 'burst', x: e.x, y: e.y - 4, t: 0, life: e.type === 'boss' ? .9 : .45, sd: Math.random() * 6, big: e.type === 'boss' || e.type === 'tank', col: e.type === 'gold' ? '#ffd23f' : S.g === 4 ? '#c98a3a' : '#7fd8ff' }); if (e.type === 'boss') { shake(); WD.pops.push({ k: 'ring', x: e.x, y: e.y, t: 0, life: .8, col: '#ffe27a' }); } if (e.type === 'gold') { SFX.gold(); toast('황금 손님을 잡았어요! 보너스!'); } break;
      case 'leak': SFX.leak(); shake(); toast(e.n > 1 ? '큰일! 하트가 ' + e.n + '개 줄었어요' : '하나가 지나갔어요!'); break;
      case 'miss': SFX.leak(); break;
      case 'boss': SFX.boss(); banner('보스가 왔어요!', S.spec.name, 2200); setTimeout(function () { if (G.S === S && !S.over) toast('맞힐 때마다 보스에게 번개!'); }, 1800); break;
      case 'strike': SFX.zap(); WD.pops.push({ k: 'num', x: e.x, y: e.y - 10, t: 0, life: .9, txt: '-' + e.dm, col: S.g === 4 ? '#ffe27a' : '#b8f0ff' }); break;
      case 'rage': SFX.boss(); shake(); toast(S.g === 4 ? '보스가 화났어요! 빨라져요!' : '보스가 과열됐어요! 빨라져요!'); break;
      case 'skill': SFX.skill(); break;
      case 'call': SFX.tap(); toast('먼저 불렀어요! ⚡ +3'); break;
      case 'crateOn': toast(W.crate + '가 나타났어요! 눌러 보세요'); break;
      case 'over': if (!G.overT || Date.now() - G.overT > 4000) { G.overT = Date.now(); toast('⚡ 가득 찼어요! 넘친 힘은 코인으로 +' + e.c); } break;
      case 'crate': SFX.gold(); toast(e.what === 'energy' ? '⚡ +8!' : e.what === 'freeze' ? '적이 잠깐 멈췄어요!' : '하트 보너스!'); break;
      case 'storm': toast(S.g === 4 ? '눈바람이 불어요! 적이 멈춰요' : '우주 폭풍! 적이 멈춰요'); break;
      case 'raid': SFX.boss(); banner(S.g === 4 ? '도깨비 떼가 몰려와요!' : '드론 떼가 몰려와요!', '', 1800); break;
      case 'goldOn': toast('황금 손님이 와요! 잡으면 ⚡ +10'); break;
      case 'wave': banner('파도 ' + e.n, '', 1200); break;
      case 'end': break;
    }
  });
  S.ev.length = 0;
}
function gainPop(n, streak) { var e = $('#eChip'), s = el('span', 'gp', '+' + n); e.appendChild(s); setTimeout(function () { s.remove(); }, 900); }
function okFlash(st) { var p = $('#qp'); if (!p) return; p.classList.remove('okf'); void p.offsetWidth; p.classList.add('okf'); var cs = $('#eChip'); cs.classList.remove('bump'); void cs.offsetWidth; cs.classList.add('bump'); if (st === 5 || st === 10 || st === 15) { var a = $('#arena'); a.classList.remove('flr'); void a.offsetWidth; a.classList.add('flr'); WD.pops.push({ k: 'ring', x: 480, y: 270, t: 0, life: .7, col: '#ffe27a' }); } }
function shake() { var a = $('#arena'); a.classList.remove('shk'); void a.offsetWidth; a.classList.add('shk'); }

/* ---------- 문제 칸 ---------- */
function curQ() { return G.S && G.S.q; }
function renderQ() {
  var S = G.S, q = S && S.q; if (!q) return; dirtyQ = false;
  var fb = q.fb && WD.listenText(); q.useFb = !!fb;
  var p = $('#qp'); p.className = 'k-' + q.k + ' t-' + q.type + (q.swapped ? ' hardq' : '');
  var gainTxt = '+' + (CORE.tierOf(S, q) * (S.bonus ? 2 : 1)) + '<i>' + ICON.bolt + '</i>';
  $('#qgain').innerHTML = gainTxt;
  var hb = $('#hardBtn'); hb.style.visibility = (!q.swapped && q.type === 'pick' && q.wrong === 0 && S.spec.hard && !S.over) ? 'visible' : 'hidden';
  var emo = q.emo || '', text = q.text || '', sub = q.sub || '', pat = q.pat || '';
  if (fb) { emo = ''; text = q.fb.text; sub = ''; }
  var say = q.say && (!q.listen || !fb);
  $('#say').style.visibility = q.say && !fb ? 'visible' : 'hidden';
  $('#qemo').textContent = emo; $('#qemo').style.display = emo ? '' : 'none';
  var big = q.listen && !fb ? '<span class="ear">' + '<svg viewBox="0 0 24 24" width="56" height="56"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></span>' : '';
  var qt = $('#qtext'); qt.innerHTML = big; var tx = el('span', 't' + (text.length > 26 ? ' long' : ''), ''); tx.textContent = text; qt.appendChild(tx);
  if (pat) { var pe = el('div', 'pat'); pe.textContent = pat; qt.appendChild(pe); }
  $('#qsub').textContent = sub;
  $('#noSnd').style.display = q.listen && !fb && !WD.listenText() ? '' : 'none'; $('#noSnd').textContent = '소리가 안 나요';
  var ch = $('#qch'), sl = $('#qslots'); ch.innerHTML = ''; sl.innerHTML = '';
  if (q.type === 'pick') {
    var list = fb ? q.fb.choices : q.choices, long = list.some(function (c) { return c.t.length > 17 && !c.big; });
    ch.className = long ? 'c1' : list.length === 4 ? 'c2' : list.length === 2 ? 'c2' : 'c3'; if (list.some(function (c) { return c.big; })) ch.className += ' bigc'; if (long && list.length === 4) ch.className += ' four';
    list.forEach(function (c, i) { var isR = q.reveal && i === CORE.curAi(q), b = el('button', 'ch' + (c.big ? ' emoC' : '') + (q.dis[i] ? ' wrong' : '') + (isR ? ' right' : '')); b.innerHTML = '<kbd>' + (i + 1) + '</kbd><span></span>'; b.children[1].textContent = c.t; b.disabled = !!q.dis[i] || !!q.reveal; b.onclick = function () { pickChoice(i); }; ch.appendChild(b); });
  } else {
    sl.className = q.letters ? 'slots letters' : 'slots words';
    q.ans.forEach(function (t, i) { var on = i < q.pos || q.reveal, s = el('span', 'sl' + (on ? ' on' : i === q.pos ? ' cur' : '')); s.textContent = on ? (q.disp && q.disp.length === q.ans.length ? q.disp[i] : t) : ''; sl.appendChild(s); });
    ch.className = 'tiles ' + (q.letters ? 'tl' : 'tw');
    var hi = -1; if (q.hint) for (var hj = 0; hj < q.tiles.length; hj++) if (!q.used[hj] && q.tiles[hj] === q.ans[q.pos]) { hi = hj; break; }
    q.tiles.forEach(function (t, i) { var b = el('button', 'tile' + (q.used[i] ? ' used' : '') + (i === hi ? ' hint' : '')); b.textContent = t; b.disabled = !!q.reveal; b.onclick = function () { pickTile(i); }; ch.appendChild(b); });
  }
  if (q.listen && !fb && !G.auto) setTimeout(function () { if (S.q === q) WD.say(q.say); }, 250);
}
WD.refreshQ = function () { dirtyQ = true; };
function early(S) { return S.live && S.t - S.qAt < .3; } /* 대결: 새 문제가 뜨자마자 잘못 눌린 것은 세지 않아요 */
function pickChoice(i) { var S = G.S, q = S.q; if (!q || G.paused || S.over || G.bot || early(S)) return; var ok = CORE.answerPick(S, i); if (ok) { echoAfter(q); } dirtyQ = true; }
function pickTile(i) { var S = G.S, q = S.q; if (!q || G.paused || S.over || G.bot || early(S)) return; CORE.tapTile(S, i); if (S.q !== q) echoAfter(q); dirtyQ = true; }
function echoAfter(q) {
  var txt = q.show || ''; var e = $('#echo'); e.textContent = txt ? '✔ ' + txt : ''; e.classList.remove('show'); void e.offsetWidth; e.classList.add('show');
  if (!q.listen && txt && !G.auto && (q.type === 'build' || q.k === 'pic' || q.k === 'mean' || q.k === 'first' || q.k === 'miss')) setTimeout(function () { WD.say(txt); }, 120);
}

/* ---------- 포탑 메뉴 ---------- */
function closeMenu() { menuPad = -1; $('#menu').className = ''; $('#menu').innerHTML = ''; }
function openMenu(i) {
  var S = G.S; if (!S || S.over) return; menuPad = i; var m = $('#menu'), T = S.towers[i], names = A.TNAME[S.g]; m.innerHTML = '';
  if (!T) {
    var row = el('div', 'mrow'); CORE.TORDER.forEach(function (ty) {
      var locked = S.unlocked.indexOf(ty) < 0, cost = CORE.buildCost(S, ty), b = el('button', 'tb' + (locked ? ' lock' : '') + (S.energy < cost ? ' poor' : ''));
      b.innerHTML = '<canvas width="64" height="64"></canvas><b></b><small></small>'; A.towerIcon(b.querySelector('canvas'), S.g, ty); b.children[1].textContent = names[ty];
      b.dataset.cost = cost; b.children[2].innerHTML = locked ? '보스를 깨면' : ICON.bolt + ' ' + cost + ' · ' + A.TDESC[ty];
      b.onclick = function () { if (locked) { toast('첫 보스를 깨면 열려요'); return; } if (S.energy < cost) { toast('에너지가 모자라요! 문제를 풀어요'); return; } if (CORE.build(S, i, ty)) { closeMenu(); } };
      row.appendChild(b);
    }); m.appendChild(row);
  } else {
    var st = CORE.tstat(S, T.type, T.lv), uc = T.lv < CORE.maxLv(S) ? CORE.upCost(S, T.type, T.lv) : 0, head = el('div', 'mh'); head.textContent = names[T.type] + ' · ' + T.lv + '단계'; m.appendChild(head);
    var r2 = el('div', 'mrow2'), ub = el('button', 'tb up' + (T.lv >= CORE.maxLv(S) ? ' max' : S.energy < uc ? ' poor' : ''));
    ub.innerHTML = T.lv >= CORE.maxLv(S) ? '<b>가장 강해요</b>' : '<b>강화하기</b><small>' + ICON.bolt + ' ' + uc + '</small>'; if (T.lv < CORE.maxLv(S)) ub.dataset.cost = uc; ub.onclick = function () { if (T.lv >= CORE.maxLv(S)) return; if (S.energy < uc) { toast('에너지가 모자라요! 문제를 풀어요'); return; } CORE.upgrade(S, i); openMenu(i); };
    var sb = el('button', 'tb sell'); sb.innerHTML = '<b>되돌리기</b><small>' + ICON.bolt + ' +' + Math.floor(T.inv * .6) + '</small>'; sb.onclick = function () { CORE.sell(S, i); closeMenu(); };
    r2.appendChild(ub); r2.appendChild(sb); m.appendChild(r2);
  }
  var p = S.P.pads[i], sc = WD.scale(), w = m.offsetWidth || 340, h = m.offsetHeight || 110, aw = $('#arena').clientWidth, ah = $('#arena').clientHeight;
  m.className = 'show'; w = m.offsetWidth; h = m.offsetHeight; var x = p[0] * sc - w / 2, y = p[1] * sc - 44 * sc - h; if (y < 46) y = p[1] * sc + 30 * sc; x = Math.max(4, Math.min(aw - w - 4, x)); y = Math.max(46, Math.min(ah - h - 4, y)); m.style.left = x + 'px'; m.style.top = y + 'px';
}
function arenaPoint(ev) { var r = $('#arena').getBoundingClientRect(); return { x: (ev.clientX - r.left) / WD.scale(), y: (ev.clientY - r.top) / WD.scale() }; }
$('#cv').addEventListener('pointerdown', function (ev) {
  var S = G.S; if (!S || S.over || G.paused || G.bot) return; var p = arenaPoint(ev);
  if (S.crate && Math.hypot(S.crate.x - p.x, S.crate.y - p.y) < 40) { CORE.tapCrate(S); return; }
  var best = -1, bd = 52; S.P.pads.forEach(function (pd, i) { var d = Math.hypot(pd[0] - p.x, pd[1] - p.y); if (d < bd) { bd = d; best = i; } });
  S.towers.forEach(function (T, i) { if (T && Math.hypot(T.x - p.x, T.y - p.y) < 40) best = i; });
  if (best >= 0) { SFX.tap(); if (menuPad === best) closeMenu(); else openMenu(best); } else closeMenu();
});
$$('#skills .sk').forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); b.onclick = function () { var S = G.S; if (!S || G.bot) return; var id = b.dataset.s; if (S.cd[id] > 0) return; if (S.energy < CORE.SKILLS[id].cost) { toast('에너지가 모자라요!'); return; } if (id === 'heal' && S.hearts >= S.maxH) { toast('하트가 가득해요'); return; } CORE.useSkill(S, id); }; });
$('#callBtn').onclick = function () { var S = G.S; if (S && !G.bot) CORE.callWave(S); };
$('#hardBtn').onclick = function () { var S = G.S; if (S && !G.bot && CORE.hardSwap(S)) { SFX.tap(); toast('도전! 맞히면 에너지가 더 많아요'); } };
$('#say').onclick = function () { var q = curQ(); if (q && q.say) WD.say(q.say); };
$('#noSnd').onclick = function () { store.set('lt', !store.get('lt', false)); dirtyQ = true; };
$('#qp').addEventListener('pointerdown', function (e) { e.stopPropagation(); });

/* ---------- 틀 안 표시 ---------- */
function updateHud() {
  var S = G.S; if (!S) return; var h = '';
  for (var i = 0; i < S.maxH; i++) h += '<i class="hh' + (i < S.hearts ? '' : ' off') + '">' + ICON.heart + '</i>';
  if ($('#hearts').dataset.h !== h) { $('#hearts').innerHTML = h; $('#hearts').dataset.h = h; }
  $('#eN').textContent = S.energy; var done = S.live ? S.live.prog : S.endless ? 0 : (S.kills + S.escaped) / Math.max(1, S.total); $('#prog i').style.width = Math.min(100, done * 100) + '%';
  $('#progTxt').textContent = S.endless || S.live ? '파도 ' + (S.live ? S.live.wave : S.endlessWave) : S.bonus ? '잡은 수 ' + S.kills : '';
  $$('#skills .sk').forEach(function (b) { var id = b.dataset.s, cost = CORE.SKILLS[id].cost, cd = S.cd[id]; b.classList.toggle('poor', S.energy < cost && cd <= 0); b.classList.toggle('cd', cd > 0); b.querySelector('.cdb').style.height = cd > 0 ? Math.min(100, cd / CORE.skillCd(S, id) * 100) + '%' : '0'; b.style.display = id === 'heal' && (S.bonus || S.live) ? 'none' : ''; });
  var cb = $('#callBtn'), can = !S.endless && !S.live && !S.over && S.si < S.spawns.length && S.enemies.length <= 1 && S.spawns[S.si].t - S.t >= 3; cb.style.display = can ? '' : 'none';
  $$('#menu .tb[data-cost]').forEach(function (b) { b.classList.toggle('poor', S.energy < +b.dataset.cost); });
  if (S.live) S.live.hud(S);
}

/* ---------- 끝 ---------- */
function finish() {
  var S = G.S; if (G.reported || G.sim) return; G.reported = true; var g = S.g, u = S.u, ri = S.ri, P = WD.up(g, u), res = { win: S.win, stars: S.stars || 0, coins: S.coinsTotal, newMast: 0, redo: S.redo, newFriend: -1, unlockSplash: false, endless: S.endless, waves: S.endlessWave || 0, kills: S.kills };
  Object.keys(S.got).forEach(function (k) { if (!P.mast[k]) { P.mast[k] = 1; res.newMast++; } });
  if (S.endless) { res.record = (S.endlessWave || 0) > (P.endless || 0); if (res.record) P.endless = S.endlessWave; res.best = P.endless; }
  else if (S.win) {
    var old = P.stars[ri]; P.stars[ri] = Math.max(old, S.stars); res.unlock = old === 0 && ri < 15;
    var fi = WD.FRIEND_AT[ri]; if (fi != null && wallet.friends['g' + g].indexOf(fi) < 0) { wallet.friends['g' + g].push(fi); res.newFriend = fi; }
    if (S.spec.boss === 1 && !wallet.splash['g' + g]) { wallet.splash['g' + g] = 1; res.unlockSplash = true; }
    if (G.auto === null) { delete fails[g + '-' + u + '-' + ri]; store.set('fails', fails); }
  } else if (G.auto === null) { var fk = g + '-' + u + '-' + ri; fails[fk] = (fails[fk] || 0) + 1; store.set('fails', fails); }
  wallet.coins += res.coins; WD.saveWallet();
  saveProgAll(g);
  if (!S.endless) { try { window.CL && CL.round({ grade: g, unit: u, round: ri + 1, stars: res.stars, done: WD.clearedCount(g, u), starSum: WD.starSum(g, u), learned: WD.mastCount(g, u), total: QG.total(g, u), redo: S.redo }); } catch (e) {} }
  showResult(res);
  if (G.auto !== null || G.asplayer) document.title = 'END ' + (S.win ? 'win' : 'lose') + ' g' + g + 'u' + u + 'r' + (ri + 1) + ' st' + res.stars + ' t' + Math.round(S.t) + ' leaks' + S.leaks + ' kills' + S.kills + ' e' + S.earned;
  if (!window.__res) window.__res = []; window.__res.push({ g: g, u: u, ri: ri + 1, win: S.win, stars: res.stars, t: Math.round(S.t), leaks: S.leaks, kills: S.kills, earned: S.earned, answered: S.answered, wrong: S.wrongN, k: S.spec.id });
  if ((G.auto !== null || G.asplayer) && qs.has('all')) { setTimeout(function () { autoNext(); }, 250); }
}
function saveProgAll(g) { WD.store.set('prog' + g, WD.progOf(g)); }
function autoNext() {
  var r = window.__res, n = r.length, m = G.asplayer ? 'good' : (qs.get('auto') || 'good'), adv = G.S.win || m === 'bad' || m === 'idle', nxt = G.ri + (adv ? 1 : 0);
  if (nxt > 15 || n >= 24 || G.endless) { var ok = r.filter(function (x) { return x.win; }).length; document.title = 'ALLDONE g' + G.grade + 'u' + G.unit + ' n=' + n + ' wins=' + ok + ' time=' + Math.round(r.reduce(function (a2, x) { return a2 + x.t; }, 0)); return; }
  play(G.grade, G.unit, nxt);
}
var PRAISE = ['잘했어요!', '멋져요!', '대단해요!', '야호!'];
/* 이번 판에서 틀린 말. 누르면 다시 들려줘요 */
function missHtml(S) {
  var L = (S.miss || []).slice(-4); if (!L.length) return '';
  return '<div class="rev"><b>다시 볼 말</b>' + L.map(function (en) { return '<button class="rvi"><span>' + en + '</span><small>' + ENGR.koOf(S.g, en) + '</small></button>'; }).join('') + '</div>';
}
function showResult(res) {
  var S = G.S, g = S.g, u = S.u, ri = S.ri, c = $('#resCard'), h = '', W = WORLD[g];
  var stars = '<div class="rst">' + [1, 2, 3].map(function (k) { return '<span class="rs' + (res.stars >= k ? ' on' : '') + '" style="--d:' + k * .18 + 's">' + starSvg(res.stars >= k) + '</span>'; }).join('') + '</div>';
  if (res.endless) { h = '<h2>' + (res.record ? '새 기록!' : '수고했어요!') + '</h2><div class="big2">' + res.waves + '<small>파도 버텼어요</small></div><p class="rl">' + (res.record ? '' : '기록 ' + res.best + '파도') + '</p><div class="rl">' + ICON.coin + ' +' + res.coins + '</div>'; h += '<div class="rbtns"><button class="big" id="rAgain">다시 지키기</button><button class="pill" id="rList">판 고르기</button></div>'; }
  else if (res.win) {
    h = '<h2>' + PRAISE[Math.floor(Math.random() * 4)] + '</h2>' + stars + '<div class="rl">' + ICON.coin + ' +' + res.coins + '</div>';
    if (res.newMast > 0) h += '<div class="rl">' + ICON.star + ' 새로 익힌 말 ' + res.newMast + '</div>';
    if (res.redo > 0) h += '<div class="rl">다시 맞힌 것 ' + res.redo + '</div>';
    if (res.newFriend >= 0) h += '<div class="rl nf"><canvas id="nfc" width="96" height="96"></canvas><span>새 ' + (g === 4 ? '수호 친구' : '방어 로봇') + ': ' + A.friendName(g, res.newFriend) + '!</span></div>';
    if (res.unlockSplash) h += '<div class="rl">새 포탑이 열렸어요: ' + A.TNAME[g].splash + '</div>';
    if (res.unlock) h += '<div class="rl">다음 판이 열렸어요!</div>';
    h += '<div class="rbtns">' + (ri < 15 ? '<button class="big" id="rNext">다음 판</button>' : '') + '<button class="pill" id="rAgain">다시</button><button class="pill" id="rList">판 고르기</button></div>';
  } else {
    h = '<h2>' + (S.bonus ? '아깝다!' : '뚫렸어요!') + '</h2><p class="rl">' + (S.bonus ? '황금 손님을 더 잡아 봐요' : g === 4 ? '마을을 못 지켰어요' : '정거장이 위험해요') + '</p><div class="rl">' + ICON.coin + ' +' + res.coins + '</div>';
    if (WD.assistOf(g, u, ri, false) > 0) h += '<div class="rl">다음엔 조금 도와줄게요!</div>';
    h += '<div class="rbtns"><button class="big" id="rAgain">다시 지키기</button><button class="pill" id="rList">판 고르기</button></div>';
  }
  h = h.replace('<div class="rbtns">', missHtml(S) + '<div class="rbtns">');
  c.innerHTML = h; $$('#resCard .rvi').forEach(function (b) { b.onclick = function () { WD.say(b.querySelector('span').textContent); }; }); $('#result').classList.add('show'); (S.win ? SFX.win : SFX.lose)();
  if (res.newFriend >= 0) A.portrait($('#nfc'), g, res.newFriend, false);
  var ag = $('#rAgain'); if (ag) ag.onclick = function () { SFX.tap(); play(g, u, ri, { endless: res.endless }); };
  var nx = $('#rNext'); if (nx) nx.onclick = function () { SFX.tap(); play(g, u, ri + 1); };
  $('#rList').onclick = function () { SFX.tap(); openRounds(u); };
}

/* ---------- 친구·작업실·성 ---------- */
var shopTab = 'f';
function openShop(tab) { shopTab = tab || shopTab; renderShop(); show('shop'); }
function renderShop() {
  var g = sel.g, b = $('#shopBody'); b.innerHTML = ''; $('#sCoin').textContent = wallet.coins; $$('#shop .tabs .gb').forEach(function (x) { x.classList.toggle('on', x.dataset.t === shopTab); });
  $$('#shop .tabs .gb').forEach(function (x) { if (x.dataset.t === 'f') x.textContent = WORLD[g].friends; });
  var have = wallet.friends['g' + g];
  if (shopTab === 'f') {
    var info = el('div', 'finfo'); var eq = wallet.eqf['g' + g]; info.textContent = eq >= 0 ? A.friendName(g, eq) + ' — ' + CORE.FRIENDS[eq].d : '함께할 친구를 골라요 (한 명)'; b.appendChild(info);
    var grid = el('div', 'fgrid'); for (var i = 0; i < 12; i++) (function (i) {
      var own = have.indexOf(i) >= 0, card = el('button', 'fc' + (own ? '' : ' lock') + (eq === i ? ' on' : '')), cv = el('canvas'); cv.width = cv.height = 96; A.portrait(cv, g, i, !own); card.appendChild(cv);
      var nm = el('span'); nm.textContent = own ? A.friendName(g, i) : (WD.friendRound(i) + '판 깨기'); card.appendChild(nm);
      if (own) card.onclick = function () { SFX.tap(); wallet.eqf['g' + g] = eq === i ? -1 : i; WD.saveWallet(); renderShop(); };
      grid.appendChild(card);
    })(i); b.appendChild(grid);
  } else if (shopTab === 'l') {
    var perm = wallet.perm['g' + g]; CORE.TORDER.forEach(function (ty) {
      var lock = ty === 'splash' && !wallet.splash['g' + g], lv = perm[ty], row = el('div', 'lrow' + (lock ? ' lock' : '')), cv = el('canvas'); cv.width = cv.height = 64; A.towerIcon(cv, g, ty); row.appendChild(cv);
      var mid = el('div', 'lmid'); mid.innerHTML = '<b></b><small></small><div class="pips"></div>'; mid.children[0].textContent = A.TNAME[g][ty]; mid.children[1].textContent = lock ? '첫 보스를 깨면 열려요' : A.TDESC[ty] + ' · 더 강하게'; for (var k = 0; k < 4; k++) mid.children[2].innerHTML += '<i class="' + (k < lv ? 'on' : '') + '"></i>'; row.appendChild(mid);
      var btn = el('button', 'pill'); if (lock) { btn.textContent = '잠김'; btn.disabled = true; } else if (lv >= 4) { btn.textContent = '최고'; btn.disabled = true; } else { var cost = WD.PERM_COST[lv]; btn.innerHTML = ICON.coin + ' ' + cost; btn.disabled = wallet.coins < cost; btn.onclick = function () { wallet.coins -= cost; perm[ty]++; WD.saveWallet(); SFX.buy(); renderShop(); }; }
      row.appendChild(btn); b.appendChild(row);
    });
  } else {
    var skg = el('div', 'sgrid'); A.SKINS[g].forEach(function (sk, i) {
      var own = wallet.skinOwn['g' + g].indexOf(i) >= 0, on = wallet.skin['g' + g] === i, card = el('div', 'sc' + (on ? ' on' : '')), cv = el('canvas'); cv.width = 180; cv.height = 150; var c = cv.getContext('2d'); var zp = A.ZP[A.ZONE_IDS[g][0]]; c.fillStyle = zp.a; c.fillRect(0, 0, 180, 150); c.save(); c.translate(0, 0); A.base(c, 70, 78, g, i, 4, 4, 0, -1); c.restore(); card.appendChild(cv);
      var nm = el('b'); nm.textContent = sk.n; card.appendChild(nm); var bt = el('button', 'pill');
      if (on) { bt.textContent = '쓰는 중'; bt.disabled = true; } else if (own) { bt.textContent = '바꾸기'; bt.onclick = function () { wallet.skin['g' + g] = i; WD.saveWallet(); SFX.tap(); renderShop(); }; } else { var cost = WD.SKIN_COST[i]; bt.innerHTML = ICON.coin + ' ' + cost; bt.disabled = wallet.coins < cost; bt.onclick = function () { wallet.coins -= cost; wallet.skinOwn['g' + g].push(i); wallet.skin['g' + g] = i; WD.saveWallet(); SFX.buy(); renderShop(); }; }
      card.appendChild(bt); skg.appendChild(card);
    }); b.appendChild(skg);
  }
}

/* ---------- 반복 ---------- */
var last = 0, tAnim = 0, sinceHud = 0, drv = { at: 0, qn: -1 };
/* ?asplayer: 입력만 자동, 나머지는 직접 플레이와 같은 길(G.auto===null)로 */
function driver(S) {
  if (S.over || G.paused) return; var q = S.q; if (!q || q.reveal) return;
  if (drv.qn !== S.qn) { drv.qn = S.qn; drv.at = S.t + 1.2 + Math.random() * 1.2; }
  if (S.t >= drv.at) { drv.at = S.t + (q.type === 'build' ? .35 : 1.5);
    if (q.type === 'pick') pickChoice(CORE.curAi(q)); else { for (var i = 0; i < q.tiles.length; i++) if (!q.used[i] && q.tiles[i] === q.ans[q.pos]) { pickTile(i); break; } } }
  if (!driver.sp || S.t >= driver.sp) { driver.sp = S.t + 1.5; var free = -1; for (var p = 0; p < S.P.pads.length; p++) if (!S.towers[p]) { free = p; break; }
    if (free >= 0 && S.energy >= 6) { openMenu(free); var b = document.querySelector('#menu .tb:not(.poor):not(.lock)'); if (b) b.click(); else closeMenu(); }
    else if (S.energy >= 14) { var T = S.towers.filter(function (x) { return x && x.lv < CORE.maxLv(S); })[0]; if (T) { openMenu(T.pad); var u2 = document.querySelector('#menu .tb.up:not(.poor):not(.max)'); if (u2) u2.click(); closeMenu(); } } }
}
function frame(ts) {
  requestAnimationFrame(frame); var dt0 = Math.min(.1, (ts - last) / 1000 || 0); last = ts; tAnim += dt0;
  if (G.screen === 'title') { var hc = $('#hero'); if (hc.clientWidth > 10) { var dpr = Math.min(2, window.devicePixelRatio || 1), w = hc.clientWidth, h = hc.clientHeight; if (hc.width !== Math.round(w * dpr)) { hc.width = Math.round(w * dpr); hc.height = Math.round(h * dpr); } var c = hc.getContext('2d'), k = Math.max(w / 960, h / 540); c.setTransform(dpr * k, 0, 0, dpr * k, dpr * (w - 960 * k) / 2, dpr * (h - 540 * k) / 2); heroStep(dt0); WD.drawArena(c, heroS, tAnim, { dt: dt0 }); } }
  else if (G.screen === 'game' && G.S) {
    var S = G.S; if (!G.paused && !S.over) { var dt = S.live ? S.live.lag(S) : dt0 * (G.fast || 1); while (dt > 1e-6 && !S.over) { var d = Math.min(.05, dt); dt -= d; if (G.bot) CORE.botTick(S, G.bot); else if (G.asplayer) driver(S); CORE.step(S, d); if (S.ev.length) handleEvents(S); } }
    if (S.ev.length) handleEvents(S); if (dirtyQ) renderQ(); updateHud(); WD.render(S, tAnim, { selPad: menuPad, dt: dt0 });
    if (S.over && !G.reported) finish();
  }
}
requestAnimationFrame(frame);

/* ---------- 눌러서 하기 ---------- */
$('#bSound').onclick = toggleSnd; $('#pSound').onclick = toggleSnd;
$$('#title .gb').forEach(function (b) { b.onclick = function () { SFX.tap(); sel.g = +b.dataset.g; saveSel(); renderTitle(); }; });
var shopFrom = 'title'; function goShop() { SFX.tap(); shopFrom = G.screen === 'rounds' ? 'rounds' : 'title'; openShop('f'); }
$('#bShop').onclick = goShop; $('#rShop').onclick = goShop; $('#rFriend').onclick = goShop;
$('#rBack').onclick = function () { SFX.tap(); renderTitle(); show('title'); }; $('#sBack').onclick = function () { SFX.tap(); if (shopFrom === 'rounds') openRounds(sel.u); else { renderTitle(); show('title'); } };
function goBack() { // 태블릿의 뒤로 가기는 한 화면씩 돌아가요
  if (G.screen === 'title') return false;
  if (G.S && G.S.live) { closeMenu(); return true; } /* 대결 중에는 화면을 옮기지 않아요 */
  if (G.screen === 'shop') $('#sBack').onclick();
  else if (G.screen === 'game' && G.S && !G.S.over) { if (menuPad >= 0) closeMenu(); else pause(!G.paused); }
  else if (G.screen === 'game') openRounds(G.unit);
  else { renderTitle(); show('title'); }
  return true;
}
$$('#shop .tabs .gb').forEach(function (b) { b.onclick = function () { SFX.tap(); shopTab = b.dataset.t; renderShop(); }; });
$('#bPause').onclick = function () { pause(true); }; $('#pResume').onclick = function () { pause(false); }; $('#pQuit').onclick = function () { pause(false); openRounds(G.unit); };
function pause(on) { if (!G.S || G.S.over || G.S.live) return; G.paused = on; $('#pauseBox').classList.toggle('show', on); if (on) { try { speechSynthesis.cancel(); } catch (e) {} } }
document.addEventListener('visibilitychange', function () { if (document.hidden && G.screen === 'game' && G.S && !G.S.over && G.auto === null) pause(true); });
document.addEventListener('keydown', function (ev) {
  if (G.screen !== 'game' || !G.S || G.bot || ev.ctrlKey || ev.metaKey || ev.altKey) return; var S = G.S, q = S.q, k = ev.key; if (S.live && S.live.wet()) return;
  if (k === 'Escape') { if (menuPad >= 0) closeMenu(); else pause(!G.paused); return; } if (G.paused || S.over) return;
  if (k === ' ') { ev.preventDefault(); if (q && q.say) WD.say(q.say); return; }
  if (menuPad >= 0) { var m = '1234'.indexOf(k); if (m >= 0) { var T = S.towers[menuPad]; if (!T) { var ty = CORE.TORDER[m]; if (S.unlocked.indexOf(ty) >= 0 && CORE.build(S, menuPad, ty)) closeMenu(); } else if (k === '1') { CORE.upgrade(S, menuPad); openMenu(menuPad); } else if (k === '2') { CORE.sell(S, menuPad); closeMenu(); } return; } }
  if (k === 'ArrowRight' || k === 'ArrowLeft' || k === 'Tab') { ev.preventDefault(); var n = S.P.pads.length; menuPad = menuPad < 0 ? 0 : (menuPad + (k === 'ArrowLeft' ? n - 1 : 1)) % n; openMenu(menuPad); return; }
  if (k === 'Enter') { if (menuPad < 0) openMenu(0); return; }
  if (!q) return;
  if (q.type === 'pick') { var i = '1234'.indexOf(k); if (i >= 0 && i < q.choices.length) pickChoice(i); }
  else if (q.letters && /^[a-z]$/i.test(k)) { var want = q.ans[q.pos], ti = -1; for (var j = 0; j < q.tiles.length; j++) if (!q.used[j] && q.tiles[j] === k.toLowerCase()) { ti = j; if (q.tiles[j] === want) break; } if (ti >= 0) pickTile(ti); }
  else if (q.words && /^[1-9]$/.test(k)) { var idx = +k - 1; if (idx < q.tiles.length) pickTile(idx); }
});

WD.ui = { sel: sel, show: show, renderTitle: renderTitle, closeMenu: closeMenu, banner: banner, toast: toast, gainPop: gainPop, okFlash: okFlash, shake: shake, skillFace: skillFace }; /* 대결판(live-mode.js)이 쓰는 것 */

/* ---------- 시작 ---------- */
(function init() {
  if (qs.get('g')) { var g = +qs.get('g'); if (g === 4 || g === 6) sel.g = g; }
  if (qs.has('asplayer')) { G.asplayer = true; } else if (qs.get('auto') !== null) { G.auto = qs.get('auto') || 'good'; WD.setAuto(G.auto); } G.fast = +qs.get('fast') || 1;
  refreshSnd(); if (qs.has('mute')) WD.setSnd(false, true);
  renderTitle(); show('title'); WD.layout();
  try { CL.mount($('#clHost')); CL.ready(function (i) { if (i.grade && !qs.get('g') && G.screen === 'title') { sel.g = i.grade; saveSel(); renderTitle(); } }); CL.back(goBack); } catch (e) {}
  window.__wd = { WD: WD, G: G, sel: sel, openRounds: openRounds, play: play, CORE: CORE };
  var u = +qs.get('u'); if (u >= 1 && u <= 12) { sel.u = u; saveSel(); openRounds(u); }
  if (qs.get('round') !== null && u >= 1) play(sel.g, u, Math.max(0, Math.min(15, +qs.get('round') - 1)), { seed: qs.has('seed') ? +qs.get('seed') : undefined });
  else if (qs.has('all') && u >= 1) play(sel.g, u, 0);
  if (qs.has('endless') && u >= 1) play(sel.g, u, 0, { endless: true });
  if (qs.has('selftest')) runSelf(sel.g, u >= 1 ? u : 1);
})();
function runSelf(g, u) {
  var out = [], t0 = performance.now(), un = ['near', 'far', 'slow', 'splash'];
  for (var ri = 0; ri < 16; ri++) { var r = { ri: ri + 1, id: QG.ROUNDS[g][ri].id }; ['good', 'mid', 'bad', 'idle'].forEach(function (m) { var S = CORE.simulate({ g: g, u: u, ri: ri, seed: ri * 13 + 1, unlocked: un }, m); r[m] = S.win ? 'win' : 'lose'; r[m + 'T'] = Math.round(S.t); }); out.push(r); }
  window.__st = out; var bad = out.filter(function (r) { return r.good !== 'win' || r.bad === 'win' || r.idle === 'win'; }).length; document.title = 'ST g' + g + 'u' + u + ' bad=' + bad + ' ms=' + Math.round(performance.now() - t0);
}
})();
