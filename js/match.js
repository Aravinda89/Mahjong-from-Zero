// A full four-player game as plain data plus functions. No page code in here.
// Player 0 is you. Turns go 0 -> 1 -> 2 -> 3: player 1 sits on your right,
// player 2 across, player 3 on your left (counterclockwise, as at a real table).

const Match = (() => {
  const M = typeof MJ !== 'undefined' ? MJ : require('./engine.js');

  function create(opts = {}, random = Math.random) {
    const g = {
      opts: { min: 0, flowers: false, level: 'easy', ...opts },
      scores: [0, 0, 0, 0], dealer: 0, round: 0, handNo: 1,
    };
    deal(g, random);
    return g;
  }

  function deal(g, random = Math.random) {
    const wall = [];
    for (let t = 0; t < 34; t++) wall.push(t, t, t, t);
    if (g.opts.flowers) for (let t = 34; t < 42; t++) wall.push(t);
    for (let i = wall.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [wall[i], wall[j]] = [wall[j], wall[i]];
    }
    Object.assign(g, {
      wall, hands: [[], [], [], []], melds: [[], [], [], []], flowers: [[], [], [], []], ponds: [[], [], [], []],
      turn: g.dealer, phase: 'draw', drawn: null, last: null, passed: false, ask: null,
      afterKong: false, claimed: false, moves: 0, result: null, news: '',
    });
    for (let p = 0; p < 4; p++) for (let i = 0; i < 13; i++) take(g, p, false);
    for (let p = 0; p < 4; p++) g.hands[p] = M.sort(g.hands[p]);
    g.news = `${who(g.dealer)} ${g.dealer ? 'is' : 'are'} East and start${g.dealer ? 's' : ''}.`;
  }

  const NAMES = ['You', 'Mei', 'Jun', 'Bo'];
  const who = p => NAMES[p];
  const seat = (g, p) => (p - g.dealer + 4) % 4;

  // Take one tile, setting flowers aside and replacing them from the back of the wall.
  function take(g, p, fromBack) {
    let t = fromBack ? g.wall.shift() : g.wall.pop();
    while (t !== undefined && t >= 34) { g.flowers[p].push(t); t = g.wall.shift(); }
    if (t !== undefined) g.hands[p].push(t);
    return t;
  }
  function remove(hand, t, n = 1) {
    while (n--) {
      const i = hand.indexOf(t);
      if (i < 0) throw new Error('Tile not in hand: ' + t);
      hand.splice(i, 1);
    }
  }
  function context(g, p) {
    const s = seat(g, p);
    let bonus = 0;
    if (g.opts.flowers) bonus = g.flowers[p].length ? g.flowers[p].filter(t => t === 34 + s || t === 38 + s).length : 1;
    return { seat: s, round: g.round, min: g.opts.min, bonus };
  }
  // Tiles everybody can see, apart from player p's own concealed tiles.
  function seen(g) {
    const c = Array(34).fill(0);
    g.ponds.flat().forEach(t => c[t]++);
    g.melds.flat().forEach(s => M.setTiles(s).forEach(t => c[t]++));
    return c;
  }

  // Score a possible win. Returns null if the shape is not complete.
  function tryWin(g, p, tile, self) {
    const hand = self ? g.hands[p] : g.hands[p].concat(tile);
    if (!M.isWin(M.counts(hand), g.melds[p].length)) return null;
    let first;
    if (g.moves === 0 && self && p === g.dealer && !g.melds[p].length) first = 'heaven';
    if (g.moves === 1 && !self && g.last && g.last.from === g.dealer && !g.last.rob) first = 'earth';
    return M.score({
      hand, melds: g.melds[p], winTile: tile, selfDraw: self, seat: seat(g, p), round: g.round,
      flowers: g.flowers[p], useFlowers: g.opts.flowers, afterKong: self && g.afterKong,
      robKong: !self && !!g.last.rob, lastTile: !g.wall.length, first,
    });
  }
  const enough = (g, s) => !!s && s.faan >= g.opts.min;

  // What player p may do on their own turn, holding a full hand.
  function turnOptions(g, p) {
    if (g.claimed) return { win: null, kongs: [] };
    const win = tryWin(g, p, g.drawn, true);
    const c = M.counts(g.hands[p]);
    const kongs = [];
    if (g.wall.length) for (let t = 0; t < 34; t++) {
      if (c[t] === 4) kongs.push({ t, concealed: true });
      else if (c[t] && g.melds[p].some(s => s.type === 'pung' && s.t === t)) kongs.push({ t, concealed: false });
    }
    return { win: enough(g, win) ? win : null, short: win && !enough(g, win) ? win : null, kongs };
  }

  // What player p may do with the tile just discarded.
  function claimOptions(g, p) {
    const { t, from, rob } = g.last;
    const none = { win: null, short: null, kong: false, pung: false, chows: [] };
    if (p === from) return none;
    const win = tryWin(g, p, t, false);
    const out = { ...none, win: enough(g, win) ? win : null, short: win && !enough(g, win) ? win : null };
    if (rob || !g.wall.length) return out;
    const c = M.counts(g.hands[p]);
    out.pung = c[t] >= 2;
    out.kong = c[t] === 3;
    if (p === (from + 1) % 4 && t < 27) {
      const n = t % 9;
      if (n >= 2 && c[t - 2] && c[t - 1]) out.chows.push([t - 2, t - 1]);
      if (n >= 1 && n <= 7 && c[t - 1] && c[t + 1]) out.chows.push([t - 1, t + 1]);
      if (n <= 6 && c[t + 1] && c[t + 2]) out.chows.push([t + 1, t + 2]);
    }
    return out;
  }
  const canClaim = o => !!(o.win || o.kong || o.pung || o.chows.length);

  // ---- Actions ----
  function discard(g, p, t) {
    remove(g.hands[p], t);
    g.hands[p] = M.sort(g.hands[p]);
    g.ponds[p].push(t);
    g.last = { t, from: p };
    g.drawn = null; g.claimed = false; g.afterKong = false; g.passed = false;
    g.moves++;
    g.phase = 'claim';
    g.news = `${who(p)} discarded ${M.name(t)}.`;
  }
  function kong(g, p, k) {
    if (k.concealed) {
      remove(g.hands[p], k.t, 4);
      g.melds[p].push({ type: 'kong', t: k.t, concealed: true });
      g.moves++;
      g.news = `${who(p)} declared a concealed kong.`;
      replace(g, p);
    } else {
      remove(g.hands[p], k.t);
      g.melds[p].find(s => s.type === 'pung' && s.t === k.t).type = 'kong';
      g.last = { t: k.t, from: p, rob: true };
      g.passed = false; g.moves++;
      g.phase = 'claim';
      g.news = `${who(p)} added a tile to make a kong of ${M.name(k.t)}.`;
    }
  }
  function replace(g, p) {
    g.hands[p] = M.sort(g.hands[p]);
    const t = take(g, p, true);
    if (t === undefined) return finish(g, null);
    g.turn = p; g.drawn = t; g.afterKong = true; g.claimed = false; g.phase = 'act';
  }
  function claim(g, p, a) {
    const { t, from, rob } = g.last;
    if (a.type === 'win') {
      const s = tryWin(g, p, t, false);
      if (rob) g.melds[from].find(m => m.type === 'kong' && m.t === t && !m.concealed).type = 'pung';
      else g.ponds[from].pop();
      g.hands[p].push(t);
      return finish(g, { winner: p, from, tile: t, score: s });
    }
    g.ponds[from].pop();
    g.passed = false; g.ask = null; g.turn = p; g.drawn = null; g.moves++;
    if (a.type === 'kong') {
      remove(g.hands[p], t, 3);
      g.melds[p].push({ type: 'kong', t, from });
      g.news = `${who(p)} claimed ${M.name(t)} for a kong.`;
      return replace(g, p);
    }
    if (a.type === 'pung') {
      remove(g.hands[p], t, 2);
      g.melds[p].push({ type: 'pung', t, from });
      g.news = `${who(p)} claimed ${M.name(t)} for a pung.`;
    } else {
      a.use.forEach(x => remove(g.hands[p], x));
      g.melds[p].push({ type: 'chow', t: Math.min(t, ...a.use), from });
      g.news = `${who(p)} claimed ${M.name(t)} for a chow.`;
    }
    g.claimed = true;
    g.phase = 'act';
  }
  function selfWin(g, p) {
    finish(g, { winner: p, from: null, tile: g.drawn, score: tryWin(g, p, g.drawn, true) });
  }
  function finish(g, r) {
    g.phase = 'over'; g.ask = null;
    if (!r) { g.result = { winner: null, pay: [0, 0, 0, 0] }; g.news = 'The wall is empty. Nobody wins this hand.'; return; }
    r.pay = M.payments(r.score.faan, r.winner, r.from);
    r.pay.forEach((n, i) => { g.scores[i] += n; });
    g.result = r;
    g.news = r.from === null ? `${who(r.winner)} won by self-draw!` : `${who(r.winner)} won on ${r.from ? who(r.from) + "'s" : 'your'} discard!`;
  }
  function pass(g) { g.passed = true; g.ask = null; g.phase = 'claim'; }

  // Winner or draw keeps the dealer; otherwise East moves to the right.
  function next(g, random = Math.random) {
    const w = g.result.winner;
    g.handNo++;
    if (w !== null && w !== g.dealer) {
      g.dealer = (g.dealer + 1) % 4;
      if (g.dealer === 0) g.round = (g.round + 1) % 4;
    }
    deal(g, random);
  }

  // ---- Computer players ----
  function danger(g, p, t) {
    // Higher = riskier to throw. Looks at opponents with three or more open sets.
    const vis = seen(g)[t];
    let risk = 0;
    for (let q = 0; q < 4; q++) if (q !== p && g.melds[q].length >= 3) {
      if (g.ponds[q].includes(t)) continue;
      const suits = new Set(g.melds[q].filter(s => s.t < 27).map(s => M.suit(s.t)));
      let r = t >= 27 ? 3 - vis : 2 + (M.isEnd(t) ? 0 : 1);
      if (suits.size === 1 && t < 27 && !suits.has(M.suit(t))) r -= 2;
      risk += Math.max(0, r);
    }
    return risk;
  }
  function pickDiscard(g, p) {
    const c = M.counts(g.hands[p]), ctx = context(g, p);
    const { plan } = M.bestPlan(c, g.melds[p], ctx);
    const rows = M.rankDiscards(c, g.melds[p], seen(g), plan);
    rows.forEach(r => { r.danger = danger(g, p, r.t); });
    const threat = [0, 1, 2, 3].some(q => q !== p && g.melds[q].length >= 3);
    if (threat && rows[0].steps >= 2) {
      const safe = rows.slice().sort((a, b) => a.danger - b.danger || a.steps - b.steps);
      return { t: safe[0].t, row: safe[0], rows, plan, defend: true };
    }
    // With a one-suit plan, clear the other suits first.
    if (typeof plan === 'number') {
      const off = rows.filter(r => r.t < 27 && M.suit(r.t) !== plan);
      if (off.length && off[0].steps <= rows[0].steps) return { t: off[0].t, row: off[0], rows, plan };
    }
    return { t: rows[0].t, row: rows[0], rows, plan };
  }
  function costAfter(g, p, used, set) {
    const c = M.counts(g.hands[p]);
    used.forEach(t => c[t]--);
    const melds = g.melds[p].concat(set), ctx = context(g, p);
    let low = Infinity;
    for (let t = 0; t < 34; t++) if (c[t]) { c[t]--; low = Math.min(low, M.bestPlan(c, melds, ctx).cost); c[t]++; }
    return low;
  }
  // The best call for player p on the last discard, or null to pass. The coach uses this too.
  function advise(g, p) {
    const o = claimOptions(g, p);
    if (o.win) return { type: 'win' };
    if (!canClaim(o)) return null;
    const t = g.last.t;
    const now = M.bestPlan(M.counts(g.hands[p]), g.melds[p], context(g, p)).cost;
    let best = null, low = now - 0.5;
    if (o.pung) {
      const v = costAfter(g, p, [t, t], { type: 'pung', t });
      const worth = t >= 31 || t === 27 + g.round || t === 27 + seat(g, p);
      if (v < low || (worth && v <= now)) { best = { type: o.kong ? 'kong' : 'pung' }; low = v; }
    }
    if (!best) for (const use of o.chows) {
      const v = costAfter(g, p, use, { type: 'chow', t: Math.min(t, ...use) });
      if (v < low) { best = { type: 'chow', use }; low = v; }
    }
    return best;
  }
  function botClaim(g, p, random) {
    const a = advise(g, p);
    // Easy opponents often miss a call, but never a win.
    return a && a.type !== 'win' && g.opts.level === 'easy' && random() < 0.55 ? null : a;
  }
  function botAct(g, p, random) {
    const o = turnOptions(g, p);
    if (o.win) return selfWin(g, p);
    for (const k of o.kongs) {
      const c = M.counts(g.hands[p]);
      const before = M.steps(c, g.melds[p].length);
      c[k.t] -= k.concealed ? 4 : 1;
      if (M.steps(c, g.melds[p].length + (k.concealed ? 1 : 0)) <= before) return kong(g, p, k);
    }
    const pick = pickDiscard(g, p);
    let t = pick.t;
    if (g.opts.level === 'easy' && random() < 0.3) t = pick.rows[Math.floor(random() * Math.min(4, pick.rows.length))].t;
    discard(g, p, t);
  }

  // Do the next automatic thing. Returns false when it is waiting for you or the hand is over.
  function step(g, { auto = false, random = Math.random } = {}) {
    if (g.phase === 'over' || g.phase === 'ask') return false;
    if (g.phase === 'draw') {
      if (!g.wall.length) { finish(g, null); return true; }
      const t = take(g, g.turn, false);
      if (t === undefined) { finish(g, null); return true; }
      g.drawn = t; g.claimed = false; g.phase = 'act';
      return true;
    }
    if (g.phase === 'act') {
      if (g.turn === 0 && !auto) return false;
      botAct(g, g.turn, random);
      return true;
    }
    // phase 'claim': win beats pung/kong beats chow; ties go to the next player in turn.
    const from = g.last.from;
    const bots = [1, 2, 3].map(d => (from + d) % 4).filter(p => auto || p !== 0);
    const wants = bots.map(p => ({ p, a: botClaim(g, p, random) })).filter(x => x.a);
    const rank = a => (a.type === 'win' ? 0 : a.type === 'chow' ? 2 : 1);
    wants.sort((x, y) => rank(x.a) - rank(y.a));
    const top = wants[0];
    if (!auto && from !== 0 && !g.passed) {
      const o = claimOptions(g, 0);
      const turnsAway = p => (p - from + 4) % 4;
      const blocked = top && (rank(top.a) === 0
        ? !o.win || turnsAway(top.p) < turnsAway(0)
        : rank(top.a) === 1 && !o.win && !o.pung);
      if (canClaim(o) && !blocked) { g.ask = o; g.phase = 'ask'; return false; }
    }
    if (top) { claim(g, top.p, top.a); return true; }
    if (g.last.rob) { replace(g, from); return true; }
    g.turn = (from + 1) % 4; g.phase = 'draw'; g.passed = false;
    return true;
  }

  return {
    NAMES, create, deal, next, step, discard, kong, claim, pass, selfWin,
    turnOptions, claimOptions, advise, pickDiscard, seat, seen, context, who,
  };
})();

if (typeof module !== 'undefined') module.exports = Match;
