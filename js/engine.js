// Mahjong rules engine: tiles, winning shapes, waits, discard advice and Hong Kong scoring.
// No page code in here, so it can be tested with Node (see tests/).
//
// Tiles are numbers:
//   0-8 characters 1-9 | 9-17 dots 1-9 | 18-26 bamboo 1-9
//   27-30 East South West North | 31 red 32 green 33 white dragon
//   34-37 flowers 1-4 | 38-41 seasons 1-4
// In text they are written "123m" (characters), "456p" (dots), "789s" (bamboo),
// "1234z" (winds E S W N), "567z" (red, green, white), "1f" flower, "1g" season.

const MJ = (() => {
  const BASE = { m: 0, p: 9, s: 18, z: 27, f: 34, g: 38 };
  const WINDS = ['East', 'South', 'West', 'North'];
  const DRAGONS = ['Red dragon', 'Green dragon', 'White dragon'];
  const FLOWERS = ['Plum', 'Orchid', 'Chrysanthemum', 'Bamboo plant'];
  const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
  const SUITS = ['characters', 'dots', 'bamboo'];

  function parse(text) {
    const out = [];
    for (const [, digits, s] of text.matchAll(/(\d+)([mpszfg])/g))
      for (const d of digits) out.push(BASE[s] + Number(d) - 1);
    return out;
  }
  const suit = t => (t < 27 ? Math.floor(t / 9) : 3);
  const num = t => (t < 27 ? (t % 9) + 1 : 0);
  const isHonor = t => t >= 27 && t < 34;
  const isEnd = t => t < 27 && (t % 9 === 0 || t % 9 === 8);
  function name(t) {
    if (t < 27) return `${num(t)} of ${SUITS[suit(t)]}`;
    if (t < 31) return `${WINDS[t - 27]} wind`;
    if (t < 34) return DRAGONS[t - 31];
    if (t < 38) return `${FLOWERS[t - 34]} flower`;
    return `${SEASONS[t - 38]} season`;
  }
  function counts(tiles) {
    const c = Array(34).fill(0);
    for (const t of tiles) if (t < 34) c[t]++;
    return c;
  }
  const sort = tiles => tiles.slice().sort((a, b) => a - b);

  // ---- How far is a hand from ready? ("steps": 0 = ready, -1 = complete) ----
  // For one suit, best[m + 5*p] = most half-sets possible with m sets and p pairs (0 or 1).
  const memo = new Map();
  function suitBest(c, from, len, honor) {
    let key = honor ? 'h' : '';
    for (let i = 0; i < len; i++) key += c[from + i];
    const hit = memo.get(key);
    if (hit) return hit;
    const a = c.slice(from, from + len);
    const best = Array(10).fill(-1);
    (function rec(i, m, d, p) {
      while (i < len && !a[i]) i++;
      if (i === len) {
        if (d > best[m + 5 * p]) best[m + 5 * p] = d;
        return;
      }
      if (m + d < 4) {
        if (a[i] >= 3) { a[i] -= 3; rec(i, m + 1, d, p); a[i] += 3; }
        if (!honor && i + 2 < len && a[i + 1] && a[i + 2]) {
          a[i]--; a[i + 1]--; a[i + 2]--;
          rec(i, m + 1, d, p);
          a[i]++; a[i + 1]++; a[i + 2]++;
        }
        if (a[i] >= 2) { a[i] -= 2; rec(i, m, d + 1, p); a[i] += 2; }
        if (!honor && i + 1 < len && a[i + 1]) { a[i]--; a[i + 1]--; rec(i, m, d + 1, p); a[i]++; a[i + 1]++; }
        if (!honor && i + 2 < len && a[i + 2]) { a[i]--; a[i + 2]--; rec(i, m, d + 1, p); a[i]++; a[i + 2]++; }
      }
      if (!p && a[i] >= 2) { a[i] -= 2; rec(i, m, d, 1); a[i] += 2; }
      a[i]--; rec(i, m, d, p); a[i]++;
    })(0, 0, 0, 0);
    memo.set(key, best);
    return best;
  }
  function join(A, B) {
    const out = Array(10).fill(-1);
    for (let i = 0; i < 10; i++) if (A[i] >= 0)
      for (let j = 0; j < 10; j++) if (B[j] >= 0) {
        const m = (i % 5) + (j % 5), p = (i > 4) + (j > 4);
        if (m > 4 || p > 1) continue;
        const d = Math.min(4, A[i] + B[j]);
        if (d > out[m + 5 * p]) out[m + 5 * p] = d;
      }
    return out;
  }
  function stepsNormal(c, open = 0) {
    let b = suitBest(c, 0, 9);
    b = join(b, suitBest(c, 9, 9));
    b = join(b, suitBest(c, 18, 9));
    b = join(b, suitBest(c, 27, 7, true));
    let low = 8;
    for (let i = 0; i < 10; i++) if (b[i] >= 0) {
      const m = Math.min(4, (i % 5) + open);
      low = Math.min(low, 8 - 2 * m - Math.min(b[i], 4 - m) - (i > 4));
    }
    return low;
  }
  function stepsOrphans(c) {
    let kinds = 0, pair = 0;
    for (let t = 0; t < 34; t++) if ((isHonor(t) || isEnd(t)) && c[t]) { kinds++; if (c[t] > 1) pair = 1; }
    return 13 - kinds - pair;
  }
  const steps = (c, open = 0) => (open ? stepsNormal(c, open) : Math.min(stepsNormal(c), stepsOrphans(c)));

  // ---- Winning shapes ----
  // Every way to split the tiles into sets plus one pair.
  function splits(c) {
    const out = [], a = c.slice(), sets = [];
    function rec(i, pair) {
      while (i < 34 && !a[i]) i++;
      if (i === 34) { out.push({ pair, sets: sets.slice() }); return; }
      if (a[i] >= 3) {
        a[i] -= 3; sets.push({ type: 'pung', t: i }); rec(i, pair); sets.pop(); a[i] += 3;
      }
      if (i < 27 && i % 9 < 7 && a[i + 1] && a[i + 2]) {
        a[i]--; a[i + 1]--; a[i + 2]--;
        sets.push({ type: 'chow', t: i }); rec(i, pair); sets.pop();
        a[i]++; a[i + 1]++; a[i + 2]++;
      }
    }
    for (let p = 0; p < 34; p++) if (a[p] >= 2) { a[p] -= 2; rec(0, p); a[p] += 2; }
    return out;
  }
  const total = c => c.reduce((x, y) => x + y, 0);
  function isWin(c, open = 0) {
    return total(c) === 14 - 3 * open && steps(c, open) === -1;
  }
  function waits(c, open = 0) {
    const out = [];
    for (let t = 0; t < 34; t++) if (c[t] < 4) {
      c[t]++;
      if (isWin(c, open)) out.push(t);
      c[t]--;
    }
    return out;
  }

  // ---- Plans: used by the coach and the computer players ----
  // 'any' = fastest hand, 'pungs' = all pungs, 0/1/2 = one suit plus honors.
  const setTiles = s => (s.type === 'chow' ? [s.t, s.t + 1, s.t + 2] : Array(s.type === 'kong' ? 4 : 3).fill(s.t));
  function planSteps(c, melds, plan) {
    if (plan === 'any') return steps(c, melds.length);
    if (plan === 'pungs') {
      if (melds.some(s => s.type === 'chow')) return 99;
      let m = melds.length, pairs = 0;
      for (const n of c) if (n >= 3) m++; else if (n === 2) pairs++;
      m = Math.min(4, m);
      const p = pairs ? 1 : 0;
      return 8 - 2 * m - Math.min(pairs - p, 4 - m) - p;
    }
    if (melds.some(s => suit(s.t) !== 3 && suit(s.t) !== plan)) return 99;
    return stepsNormal(c.map((n, t) => (suit(t) === 3 || suit(t) === plan ? n : 0)), melds.length);
  }
  // Faan a hand can count on, roughly, if it follows the plan.
  function planFaan(c, melds, plan, ctx) {
    let f = plan === 'any' ? 0 : 3;
    const val = t => (t >= 31 ? 1 : (t === 27 + ctx.seat) + (t === 27 + ctx.round));
    for (let t = 27; t < 34; t++) if (c[t] >= 3 || melds.some(s => s.t === t)) f += val(t);
    if (!melds.some(s => !s.concealed)) f += 1;
    if (plan === 'any' && !melds.some(s => s.type !== 'chow')) f += 1;
    return f + (ctx.bonus || 0);
  }
  function planCost(c, melds, plan, ctx) {
    const s = planSteps(c, melds, plan);
    if (s > 20) return 99;
    return s + Math.max(0, (ctx.min || 0) - planFaan(c, melds, plan, ctx)) * 1.1;
  }
  const PLANS = ['any', 0, 1, 2, 'pungs'];
  function bestPlan(c, melds, ctx) {
    let best = 'any', low = Infinity;
    for (const p of PLANS) {
      const v = planCost(c, melds, p, ctx);
      if (v < low - 1e-9) { low = v; best = p; }
    }
    return { plan: best, cost: low };
  }

  // Rank every discard: fewest steps to ready first, then most tiles that help.
  // seen[t] = copies of t visible on the table outside this hand.
  function rankDiscards(c, melds = [], seen = Array(34).fill(0), plan = 'any') {
    const rows = [];
    for (let d = 0; d < 34; d++) if (c[d]) {
      c[d]--;
      const s = planSteps(c, melds, plan);
      const helps = [];
      let left = 0;
      for (let t = 0; t < 34; t++) if (c[t] < 4) {
        c[t]++;
        const better = planSteps(c, melds, plan) < s;
        c[t]--;
        if (better) {
          const n = Math.max(0, 4 - c[t] - seen[t] - (t === d ? 1 : 0));
          if (n) { helps.push({ t, n }); left += n; }
        }
      }
      c[d]++;
      // Tie-break: loose honors and ends go before middle tiles.
      const keep = d >= 27 ? 0 : Math.min(d % 9, 8 - (d % 9)) + 1;
      rows.push({ t: d, steps: s, left, helps, keep });
    }
    return rows.sort((a, b) => a.steps - b.steps || b.left - a.left || a.keep - b.keep);
  }

  // ---- Hong Kong scoring ----
  // hand: concealed tiles including the winning one. melds: [{type,t,concealed}]
  function score(o) {
    const melds = o.melds || [];
    const seat = o.seat || 0, round = o.round || 0;
    const closed = o.concealed !== undefined ? o.concealed : !melds.some(s => !s.concealed);
    const c = counts(o.hand);
    if (!isWin(c, melds.length)) return null;

    const extra = [];
    if (o.afterKong) extra.push(['Win on a kong replacement', 2]);
    else if (o.selfDraw) extra.push(['Self-draw', 1]);
    if (o.robKong) extra.push(['Robbing the kong', 1]);
    if (o.lastTile) extra.push(['Last tile', 1]);
    const bonus = [];
    if (o.useFlowers) {
      const fl = o.flowers || [];
      if (!fl.length) bonus.push(['No flowers', 1]);
      if (fl.filter(t => t < 38).length === 4) bonus.push(['All four flowers', 2]);
      else if (fl.includes(34 + seat)) bonus.push(['Your own flower', 1]);
      if (fl.filter(t => t >= 38).length === 4) bonus.push(['All four seasons', 2]);
      else if (fl.includes(38 + seat)) bonus.push(['Your own season', 1]);
    }

    const flat = (label, faan, split) => ({ items: [[label, faan]], faan, limit: true, split });
    const options = [];
    if (o.first === 'heaven') options.push(flat('Heavenly hand', 13));
    if (o.first === 'earth') options.push(flat('Earthly hand', 13));
    if (!melds.length && stepsOrphans(c) === -1) options.push(flat('Thirteen orphans', 13));

    for (const sp of splits(c)) {
      const sets = melds.concat(sp.sets);
      const all = [sp.pair, sp.pair, ...sets.flatMap(setTiles)];
      const pungs = sets.filter(s => s.type !== 'chow');
      const has = t => pungs.some(s => s.t === t);
      const suits = new Set(all.filter(t => t < 27).map(suit));
      const honors = all.some(isHonor);
      const winds = [27, 28, 29, 30].filter(has).length;
      const dragons = [31, 32, 33].filter(has).length;
      const items = [];

      // Limit hands: a flat value, nothing added.
      if (sets.every(s => s.type === 'kong')) options.push(flat('All kongs', 13, sp));
      if (winds === 4) options.push(flat('Great winds', 13, sp));
      if (all.every(isHonor)) options.push(flat('All honors', 10, sp));
      if (all.every(isEnd)) options.push(flat('All terminals', 10, sp));
      if (closed && pungs.length === 4 && (o.selfDraw || sp.pair === o.winTile))
        options.push(flat('Four concealed pungs', 10, sp));
      if (closed && !melds.length && suits.size === 1 && !honors && o.winTile !== undefined) {
        const from = suit(o.winTile) * 9;
        const before = c.slice(from, from + 9);
        before[o.winTile - from]--;
        if (before.join('') === '311111113') options.push(flat('Nine gates', 10, sp));
      }

      // Ordinary hands: everything that fits is added up.
      if (!pungs.length) items.push(['Common hand (all chows)', 1]);
      if (pungs.length === 4) items.push(['All pungs', 3]);
      const small = winds === 3 && sp.pair >= 27 && sp.pair <= 30;
      if (small) items.push(['Small winds', 6]);
      else if (suits.size === 1 && honors) items.push(['Mixed one suit', 3]);
      if (suits.size === 1 && !honors) items.push(['Full one suit', 7]);
      if (pungs.length === 4 && honors && suits.size && all.every(t => isHonor(t) || isEnd(t)))
        items.push(['Mixed orphans', 1]);
      if (dragons === 3) items.push(['Great dragons', 8]);
      else if (dragons === 2 && sp.pair >= 31) items.push(['Small dragons', 5]);
      else [31, 32, 33].forEach((t, i) => has(t) && items.push([`${DRAGONS[i]} pung`, 1]));
      if (has(27 + seat)) items.push([`Seat wind pung (${WINDS[seat]})`, 1]);
      if (has(27 + round)) items.push([`Round wind pung (${WINDS[round]})`, 1]);
      if (closed) items.push(['Concealed hand', 1]);
      items.push(...extra, ...bonus);
      options.push({ items, faan: Math.min(13, items.reduce((n, i) => n + i[1], 0)), limit: false, split: sp });
    }
    return options.sort((a, b) => b.faan - a.faan)[0];
  }

  // Points for each faan (the common "half-spicy" table).
  const POINTS = [1, 2, 4, 8, 16, 24, 32, 48, 64, 96, 128, 192, 256, 384];
  // What each of the four players gains or loses. from = discarder, or null for self-draw.
  function payments(faan, winner, from) {
    const pts = POINTS[Math.min(13, faan)];
    const pay = [0, 0, 0, 0];
    if (from === null || from === undefined) {
      for (let p = 0; p < 4; p++) if (p !== winner) { pay[p] = -pts / 2; pay[winner] += pts / 2; }
    } else { pay[from] = -pts; pay[winner] = pts; }
    return pay;
  }

  return {
    WINDS, DRAGONS, FLOWERS, SEASONS, SUITS, POINTS, PLANS,
    parse, suit, num, name, isHonor, isEnd, counts, sort, steps, planSteps, planCost, bestPlan,
    splits, isWin, waits, rankDiscards, score, payments, setTiles,
  };
})();

if (typeof module !== 'undefined') module.exports = MJ;
