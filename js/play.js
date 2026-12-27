// The table you play at: shows the game from match.js and passes your moves to it.
Widgets.play = el => {
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const set = { min: 0, flowers: false, level: 'easy', coach: true, speed: 'calm', ...load('mj.table', {}) };
  let g = load('mj.game', null), sel = null, timer = 0;
  if (!g || !g.hands || !g.ponds || !g.opts) g = Match.create(set);
  const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const T = Tiles;

  const visible = () => el.offsetParent !== null;
  function tick() {
    clearTimeout(timer);
    draw();
    save('mj.game', g);
    const waiting = g.phase === 'over' || g.phase === 'ask' || (g.phase === 'act' && g.turn === 0);
    if (waiting) return;
    const base = { draw: 250, act: 750, claim: 350 }[g.phase];
    timer = setTimeout(() => {
      if (!visible()) return;
      Match.step(g);
      tick();
    }, set.speed === 'fast' ? base / 3 : base);
  }
  addEventListener('hashchange', () => setTimeout(() => { if (visible()) tick(); }, 0));

  const act = fn => { sel = null; fn(); tick(); };
  const meld = s => `<span class="meld" role="img" aria-label="${s.concealed ? 'Concealed kong' : T.setLabel(s)}: ${MJ.name(s.t)}${s.type === 'chow' ? ' and up' : ''}">${s.concealed ? T.back() + T.html(s.t) + T.html(s.t) + T.back() : MJ.setTiles(s).map(t => T.html(t)).join('')}</span>`;

  function rival(p) {
    const turn = g.turn === p && g.phase !== 'over';
    const place = ['', 'right', 'across', 'left'][p];
    const n = g.hands[p].length;
    return `<div class="rival ${turn ? 'turn' : ''}"><div class="tag"><b>${Match.NAMES[p]}</b> <span>${place}</span><em>${MJ.WINDS[Match.seat(g, p)]}</em><i>${g.scores[p]}</i></div>
      <div class="held">${g.phase === 'over' ? MJ.sort(g.hands[p]).map(t => T.html(t)).join('') : `<span class="sr">${many(n, 'hidden tile')}</span>${T.back().repeat(n)}`}</div>
      ${g.melds[p].length || g.flowers[p].length ? `<div class="melds">${g.melds[p].map(meld).join('')}${g.flowers[p].map(t => T.html(t)).join('')}</div>` : ''}
      <div class="pond" aria-label="${Match.NAMES[p]}'s discards">${g.ponds[p].map((t, i) => T.html(t, g.last && !g.last.rob && g.last.from === p && i === g.ponds[p].length - 1 ? 'new' : '')).join('')}</div></div>`;
  }

  const PLAN = p => ({ any: 'the fastest hand', pungs: 'all pungs (3 faan)' })[p] || `mixed one suit: ${MJ.SUITS[p]} and honors (3 faan)`;
  const far = n => (n <= 0 ? 'ready' : `${many(n, 'tile')} away from ready`);

  function coach(o) {
    // Returns [text, tile to mark]
    if (g.phase === 'over') return null;
    if (g.phase === 'ask') {
      const a = Match.advise(g, 0);
      if (a && a.type === 'win') return ['This tile finishes your hand. Say <mj-w k="win">“win”</mj-w>!'];
      if (g.ask.short) return [`Your shape is complete, but it has only ${g.ask.short.faan} faan and this table needs ${g.opts.min}.`];
      if (!a) return ['I would <mj-w>pass</mj-w>. Taking this tile does not bring you closer.'];
      return [`I would call <mj-w>${a.type}</mj-w>. It brings you closer to a win. Remember: the set is then open for everyone to see.`];
    }
    if (g.phase === 'act' && g.turn === 0) {
      if (o.win) return ['You have four sets and a pair. Press “Win”!'];
      const p = Match.pickDiscard(g, 0), r = p.row;
      let s = o.short ? `Your shape is complete, but it has only ${o.short.faan} faan and this table needs ${g.opts.min}. Keep building. ` : '';
      if (p.defend) return [s + `Careful: somebody has three open sets and may win soon. The <mj-w>${MJ.name(r.t)}</mj-w> looks safest.`, r.t];
      s += r.steps === 0 ? `Throw the <mj-w>${MJ.name(r.t)}</mj-w> and you are <mj-w>ready</mj-w>. You then win on: ${r.helps.map(h => MJ.name(h.t)).join(', ')} (${r.left} left).`
        : `Throw the <mj-w>${MJ.name(r.t)}</mj-w>. You will be ${far(r.steps)}, and ${many(r.left, 'tile')} can help you.`;
      if (g.opts.min > 1) s += ` Plan: ${PLAN(p.plan)}.`;
      return [s, r.t];
    }
    const c = MJ.counts(g.hands[0]);
    const w = MJ.waits(c, g.melds[0].length);
    if (w.length) return [`You are <mj-w>ready</mj-w>. You win on: ${w.map(MJ.name).join(', ')}.`];
    return [`You are ${far(MJ.steps(c, g.melds[0].length))}. Watch what the others throw.`];
  }

  function over() {
    const r = g.result;
    if (r.winner === null) return `<div class="over"><h3><mj-w>Nobody wins</mj-w></h3><p>The wall is empty. The same dealer plays again.</p><button type="button" class="btn" data-a="next">Next hand</button></div>`;
    const sp = r.score.split, m = g.melds[r.winner];
    const hand = sp ? T.split(sp) : T.row(MJ.sort(g.hands[r.winner]), 'wrap');
    const stays = r.winner === g.dealer;
    return `<div class="over"><h3>${r.winner === 0 ? 'You win!' : `${Match.NAMES[r.winner]} wins`}</h3>
      <p>${r.from === null ? '<mj-w>Self-draw</mj-w>' : `${r.from === 0 ? 'You' : Match.NAMES[r.from]} threw the winning tile`}: <mj-w>${MJ.name(r.tile)}</mj-w>.${m.length ? ` ${many(m.length, 'set')} ${m.length === 1 ? 'was' : 'were'} open or a kong.` : ''}</p>${hand}
      <ul class="sum">${r.score.items.map(([a, b]) => `<li><span><mj-w>${a}</mj-w></span><b>${b}</b></li>`).join('') || '<li><span><mj-w>Chicken hand</mj-w>: a complete hand with nothing special</span><b>0</b></li>'}<li class="all"><span>Total</span><b>${r.score.faan} faan</b></li></ul>
      <p>${r.pay.map((n, p) => (n ? `${Match.NAMES[p]} ${n > 0 ? '+' : '−'}${Math.abs(n)}` : '')).filter(Boolean).join(', ')}. ${stays ? 'The dealer won, so the dealer stays.' : 'The dealer changes: East moves one seat to the right.'}</p>
      <button type="button" class="btn" data-a="next">Next hand</button></div>`;
  }

  function draw() {
    const mine = g.phase === 'act' && g.turn === 0;
    const o = mine ? Match.turnOptions(g, 0) : null;
    const tip = set.coach ? coach(o) : null;
    const mark = tip && tip[1];
    let hand = g.hands[0].slice(), drawn = null;
    if (mine && g.drawn !== null) { hand.splice(hand.lastIndexOf(g.drawn), 1); drawn = g.drawn; }
    hand = MJ.sort(hand);
    const tile = (t, i, cls = '') => T.button(t, `data-h="${i}" data-t="${t}" ${mine ? '' : 'disabled'} aria-pressed="${sel === i}"`, `${cls} ${mine && t === mark ? 'tip' : ''} ${sel === i ? 'up' : ''}`);
    const a = [];
    if (mine) {
      if (o.win) a.push('<button type="button" class="btn win" data-a="self"><mj-w>Win</mj-w></button>');
      o.kongs.forEach((k, i) => a.push(`<button type="button" class="btn quiet" data-a="kong${i}"><mj-w>Kong</mj-w> ${MJ.name(k.t)}</button>`));
      a.push(`<button type="button" class="btn" data-a="throw" ${sel === null ? 'disabled' : ''}><mj-w k="throw">${sel === null ? 'Tap a tile to throw' : 'Throw this tile'}</mj-w></button>`);
    }
    if (g.phase === 'ask') {
      if (g.ask.win) a.push('<button type="button" class="btn win" data-a="win"><mj-w>Win</mj-w></button>');
      if (g.ask.kong) a.push('<button type="button" class="btn" data-a="k"><mj-w>Kong</mj-w></button>');
      if (g.ask.pung) a.push('<button type="button" class="btn" data-a="p"><mj-w>Pung</mj-w></button>');
      g.ask.chows.forEach((u, i) => a.push(`<button type="button" class="btn" data-a="c${i}"><mj-w>Chow</mj-w> ${MJ.sort([...u, g.last.t]).map(MJ.num).join('-')}</button>`));
      a.push('<button type="button" class="btn quiet" data-a="pass"><mj-w>Pass</mj-w></button>');
    }
    const keep = document.activeElement && el.contains(document.activeElement) ? document.activeElement.dataset : null;
    el.innerHTML = `<div class="felt table"><div class="rivals">${[3, 2, 1].map(rival).join('')}</div>
      <div class="middle"><p aria-live="polite">${g.phase === 'ask' ? `${Terms.mark(g.news)} Do you want it?` : mine && g.moves + 1 > 1 && !g.claimed ? `Your turn. You drew the <mj-w>${MJ.name(g.drawn)}</mj-w>.` : mine && g.claimed ? 'Set made. Now throw a tile.' : mine ? 'You are East, the <mj-w>dealer</mj-w>. Throw the first tile.' : Terms.mark(g.news)}</p>
        <span>${MJ.WINDS[g.round]} round, hand ${g.handNo}. <b>${g.wall.length}</b> tiles left.</span></div>
      <div class="mine ${mine || g.phase === 'ask' ? 'turn' : ''}"><div class="tag"><b>You</b><em>${MJ.WINDS[Match.seat(g, 0)]}</em><i>${g.scores[0]}</i></div>
        <div class="pond" aria-label="Your discards">${g.ponds[0].map((t, i) => T.html(t, g.last && g.last.from === 0 && !g.last.rob && i === g.ponds[0].length - 1 ? 'new' : '')).join('')}</div>
        ${g.melds[0].length || g.flowers[0].length ? `<div class="melds">${g.melds[0].map(meld).join('')}${g.flowers[0].map(t => T.html(t)).join('')}</div>` : ''}
        ${g.phase === 'over' ? over() : `<div class="hand">${hand.map((t, i) => tile(t, i)).join('')}${drawn !== null ? tile(drawn, 99, 'drawn') : ''}</div><div class="acts">${a.join('')}${set.coach && tip ? `<p class="coach"><strong>Coach</strong> ${tip[0]}</p>` : ''}</div>`}</div></div>
      <div class="options">
        ${opt('coach', 'Coach', [[true, 'On'], [false, 'Off']])}${opt('speed', 'Speed', [['calm', 'Calm'], ['fast', 'Fast']])}
        ${opt('min', 'Needed to win', [[0, 'Any hand'], [1, '1 faan'], [3, '3 faan']])}${opt('level', 'Opponents', [['easy', 'Easy'], ['normal', 'Normal']])}${opt('flowers', 'Flowers', [[false, 'Off'], [true, 'On']])}
        <div class="field"><span>Scores and seats</span><button type="button" class="btn quiet" data-a="new">Start a new game</button></div>
        <p class="note">${['min', 'level', 'flowers'].some(k => g.opts[k] !== set[k]) ? '<strong>Your new settings begin with a new game.</strong>' : 'Start with “Any hand” and “Easy”. When you win often, change to 3 faan, the usual Hong Kong rule.'}</p></div>`;
    if (keep) {
      const q = keep.h !== undefined ? `[data-h="${keep.h}"]` : keep.a ? `[data-a="${keep.a}"]` : keep.k ? `[data-k="${keep.k}"][data-v="${keep.v}"]` : null;
      const back = q && el.querySelector(q);
      if (back && !back.disabled) back.focus({ preventScroll: true });
    }
    bind(o);
  }
  const opt = (k, label, list) => `<div class="field"><span>${label}</span><div class="tabs">${list.map(([v, l]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(set[k]) === String(v)}">${l}</button>`).join('')}</div></div>`;

  function bind(o) {
    const throwIt = () => { const b = el.querySelector(`[data-h="${sel}"]`); if (b) act(() => Match.discard(g, 0, +b.dataset.t)); };
    el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const i = +b.dataset.h; if (sel === i) throwIt(); else { sel = i; draw(); } });
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const v = b.dataset.v;
      set[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : /^\d$/.test(v) ? +v : v;
      save('mj.table', set); draw();
    });
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const a = b.dataset.a;
      if (a === 'throw') throwIt();
      else if (a === 'self') act(() => Match.selfWin(g, 0));
      else if (a.startsWith('kong')) act(() => Match.kong(g, 0, o.kongs[+a[4]]));
      else if (a === 'win') act(() => Match.claim(g, 0, { type: 'win' }));
      else if (a === 'k') act(() => Match.claim(g, 0, { type: 'kong' }));
      else if (a === 'p') act(() => Match.claim(g, 0, { type: 'pung' }));
      else if (a[0] === 'c') act(() => Match.claim(g, 0, { type: 'chow', use: g.ask.chows[+a[1]] }));
      else if (a === 'pass') act(() => Match.pass(g));
      else if (a === 'next') act(() => Match.next(g));
      else if (a === 'new') act(() => { g = Match.create({ min: set.min, flowers: set.flowers, level: set.level }); });
    });
  }
  tick();
};
