// Practice drills and small interactive widgets.
// Put <div data-widget="name"></div> anywhere in index.html to use one.
const Widgets = (() => {
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const names = l => l.map(MJ.name).join(', ').replace(/, ([^,]*)$/, ' and $1');
  const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  // A question with one right answer, then "Next question", forever.
  function drill(el, make) {
    let right = 0, total = 0;
    const ask = () => {
      const q = make();
      el.innerHTML = `<p class="ask">${q.ask}</p>${q.show || ''}
        <div class="choices">${q.choices.map((c, i) => `<button type="button" class="choice" data-i="${i}">${c}</button>`).join('')}</div>
        <div class="say" aria-live="polite"></div>
        <div class="foot"><span class="tally">${total ? `${right} of ${total} right` : 'Pick an answer'}</span><button type="button" class="btn next" hidden>Next question</button></div>`;
      const btns = [...el.querySelectorAll('.choice')];
      btns.forEach((b, i) => b.onclick = () => {
        total++;
        const ok = i === q.answer;
        if (ok) right++;
        btns.forEach((x, j) => { x.disabled = true; x.classList.toggle('good', j === q.answer); x.classList.toggle('bad', j === i && !ok); });
        el.querySelector('.say').innerHTML = `<p><strong>${ok ? 'Right.' : 'Not quite.'}</strong> ${q.why}</p>${q.after || ''}`;
        el.querySelector('.tally').textContent = `${right} of ${total} right`;
        const n = el.querySelector('.next');
        n.hidden = false; n.onclick = ask; n.focus({ preventScroll: true });
      });
    };
    ask();
  }

  // ---- Random material ----
  function randomSets(n, kind = {}) {
    // Build n sets and a pair that a real wall could hold.
    for (;;) {
      const c = Array(34).fill(0), sets = [];
      const suits = kind.suits || [0, 1, 2];
      for (let i = 0; i < n; i++) {
        const honor = kind.honors && Math.random() < kind.honors;
        if (honor) sets.push({ type: 'pung', t: 27 + rnd(7) });
        else if (Math.random() < (kind.pung ?? 0.3)) sets.push({ type: 'pung', t: pick(suits) * 9 + rnd(9) });
        else sets.push({ type: 'chow', t: pick(suits) * 9 + rnd(7) });
      }
      const pair = kind.honors && Math.random() < 0.4 ? 27 + rnd(7) : pick(suits) * 9 + rnd(9);
      sets.flatMap(MJ.setTiles).concat(pair, pair).forEach(t => c[t]++);
      if (c.every(x => x <= 4)) return { sets, pair, tiles: MJ.sort(sets.flatMap(MJ.setTiles).concat(pair, pair)), c };
    }
  }

  const W = { makeDrill: drill };

  // ---- Lesson 1: jumbled hand, then sorted ----
  W.sort = el => {
    const sets = [[1, 2, 3], [13, 14, 15], [24, 24, 24], [31, 31, 31], [20, 20]];
    const mixed = [24, 2, 31, 14, 20, 1, 31, 15, 24, 3, 20, 13, 31, 24];
    const draw = on => {
      el.innerHTML = `${on ? Tiles.groups(sets, ['Chow', 'Chow', 'Pung', 'Pung', 'Pair']) : Tiles.row(mixed, 'wrap')}
        <p class="note">${on ? 'Four sets and one pair. This hand wins.' : 'These 14 tiles look like a mess. Look for three in a row, three the same, and one pair.'}</p>
        <button type="button" class="btn">${on ? 'Mix them up again' : 'Sort the hand'}</button>`;
      el.querySelector('button').onclick = () => draw(!on);
    };
    draw(false);
  };

  // ---- Lesson 2: look at every tile ----
  const FAMILY = [
    ['Dots', [9, 18], 'Count the circles. That is the number.'],
    ['Bamboo', [18, 27], 'Count the sticks. The 1 is special: it is a bird.'],
    ['Characters', [0, 9], 'The top sign is the number. The red sign below means “ten thousand” and is always the same.'],
    ['Winds', [27, 31], 'East, South, West, North. They have no number, so they never make a run.'],
    ['Dragons', [31, 34], 'Red, green and white. The white dragon is an empty frame.'],
    ['Flowers and seasons', [34, 42], 'Bonus tiles, one of each. They are never part of your hand. Many beginners leave them out.'],
  ];
  const HOOK = {
    0: 'One line = 1.', 1: 'Two lines = 2.', 2: 'Three lines = 3.', 3: 'Looks like a window with curtains = 4.', 4: 'Looks a bit like a 5 with a flat hat = 5.',
    5: 'A hat above two legs = 6.', 6: 'An upside-down 7 = 7.', 7: 'Two strokes leaning apart = 8.', 8: 'A hook with a long tail = 9.',
    18: 'The bird is the 1 of bamboo. Beginners often mistake it for a bonus tile.', 9: 'One big wheel = 1.',
    27: 'East. The dealer is always East.', 31: 'Its sign means “centre”. Easy to spot: the only big red sign.', 32: 'Its sign means “get rich”.', 33: 'Some sets leave this tile completely blank.',
  };
  W.explorer = el => {
    let fam = 0, sel = 9;
    const draw = () => {
      const [title, [a, b], tip] = FAMILY[fam];
      el.innerHTML = `<div class="tabs">${FAMILY.map((f, i) => `<button type="button" aria-pressed="${i === fam}" data-f="${i}"><mj-w>${f[0]}</mj-w></button>`).join('')}</div>
        <p class="note">${tip}</p>
        <div class="tiles wrap pickrow">${Array.from({ length: b - a }, (_, i) => Tiles.button(a + i, `data-t="${a + i}" aria-pressed="${a + i === sel}"`)).join('')}</div>
        <div class="big">${Tiles.html(sel)}<div><strong><mj-w>${cap(MJ.name(sel))}</mj-w></strong><p>${HOOK[sel] || (sel < 27 ? `The number ${MJ.num(sel)} in ${title.toLowerCase()}.` : sel >= 34 ? `Bonus tile number ${(sel - 34) % 4 + 1}. It belongs to the ${MJ.WINDS[(sel - 34) % 4]} seat.` : 'There are four copies, like almost every tile.')}</p></div></div>`;
      el.querySelectorAll('[data-f]').forEach(x => x.onclick = () => { fam = +x.dataset.f; sel = FAMILY[fam][1][0]; draw(); });
      el.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { sel = +x.dataset.t; draw(); el.querySelector(`[data-t="${sel}"]`).focus(); });
    };
    draw();
  };
  W.name = el => drill(el, () => {
    const t = rnd(34);
    const near = t < 27 ? shuffle([...Array(27).keys()].filter(x => x !== t && (x % 9 === t % 9 || MJ.suit(x) === MJ.suit(t)))) : shuffle([27, 28, 29, 30, 31, 32, 33].filter(x => x !== t));
    const list = shuffle([t, ...near.slice(0, 3)]);
    return { ask: 'Which tile is this?', show: `<div class="stage one">${Tiles.html(t)}</div>`, choices: list.map(x => cap(MJ.name(x))), answer: list.indexOf(t), why: `This is the <mj-w>${MJ.name(t)}</mj-w>. ${HOOK[t] || ''}` };
  });

  // ---- Lesson 3: build a set / judge a set ----
  function judge(l) {
    l = MJ.sort(l);
    const same = l.every(t => t === l[0]);
    if (l.length < 2) return ['', 'Pick two, three or four tiles.'];
    if (l.length === 2) return same ? ['Pair', 'Two the same. You need exactly one pair in a hand.'] : ['Not a pair', 'A pair is two of the very same tile.'];
    if (same) return l.length === 3 ? ['Pung', 'Three of the same tile.'] : ['Kong', 'Four of the same tile. It counts as one set.'];
    if (l.length === 4) return ['Not a set', 'Four tiles only work when all four are the same.'];
    if (l.some(MJ.isHonor)) return ['Not a set', 'Winds and dragons have no numbers, so they can only make pungs, kongs and pairs.'];
    if (new Set(l.map(MJ.suit)).size > 1) return ['Not a set', 'A run must stay in one suit.'];
    if (l[1] === l[0] + 1 && l[2] === l[1] + 1) return ['Chow', 'Three numbers in a row, in one suit.'];
    return ['Not a set', 'The numbers must follow each other with no gap, like 4-5-6. A 9 does not go round to 1.'];
  }
  W.setcheck = el => {
    let sel = [12, 13, 14];
    const stock = [...Array(9).keys()].map(i => i + 9).concat([18, 19, 20, 21, 27, 31, 32]);
    const draw = () => {
      const [head, why] = judge(sel);
      el.innerHTML = `<p class="note">Tap tiles to add them. Tap one in the tray to take it back.</p>
        <div class="tiles wrap pickrow">${stock.map(t => Tiles.button(t, `data-add="${t}"`)).join('')}</div>
        <div class="stage tray">${sel.length ? sel.map((t, i) => Tiles.button(t, `data-out="${i}"`)).join('') : '<span>Empty tray</span>'}</div>
        <p class="verdict" aria-live="polite"><strong><mj-w>${head}</mj-w></strong> ${why}</p>`;
      el.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { if (sel.length > 3) sel = []; sel.push(+b.dataset.add); sel = MJ.sort(sel); draw(); });
      el.querySelectorAll('[data-out]').forEach(b => b.onclick = () => { sel.splice(+b.dataset.out, 1); draw(); });
    };
    draw();
  };
  W.sets = el => drill(el, () => {
    const s = rnd(3) * 9, n = rnd(7), h = 27 + rnd(7);
    const l = pick([
      () => [s + n, s + n + 1, s + n + 2], () => [s + n, s + n, s + n], () => [h, h, h], () => [s + n, s + n, s + n, s + n],
      () => [s + rnd(6), 0, 0].map((x, i, a) => a[0] + [0, 1, 3][i]), () => [n, n + 10, n + 20], () => [27, 28, 29], () => [31, 32, 33], () => [s + 7, s + 8, s],
    ])();
    const [head, why] = judge(l);
    const opts = ['Chow', 'Pung', 'Kong', 'Not a set'];
    return { ask: 'What is this?', show: `<div class="stage">${Tiles.row(shuffle(l))}</div>`, choices: opts.map(x => `<mj-w>${x}</mj-w>`), answer: opts.indexOf(head), why };
  });

  // ---- Lesson 4: set up the table, step by step ----
  const SETUP = [
    ['Sit down', 'Four players, one on each side. Roll dice: the highest total is <strong>East</strong>, the first <mj-w>dealer</mj-w>. South sits to East’s right, then West, then North. (This order is not the same as on a map. That is normal.)'],
    ['Build the wall', 'Turn all tiles face down and <mj-w>mix</mj-w> them. Each player builds a row 2 tiles high and 18 long. (Playing without flowers? Then 17 long.) Push the rows together into a square.'],
    ['Break the wall', 'East rolls three dice and counts the sides to the right, starting with East as 1. On that side, count the same number of stacks from the right end. The <mj-w>wall</mj-w> opens there. In this picture the roll was 9.'],
    ['Deal', 'Starting from the opening, players take 4 tiles at a time, three times round. Then one more each. East takes one extra. So East has <strong>14</strong> tiles and the others have <strong>13</strong>.'],
    ['Begin', 'If you play with flowers, everybody puts them face up and takes new tiles from the back end of the wall. Stand your tiles so only you can see them. East throws the first tile, and the game starts.'],
  ];
  W.setup = el => {
    let k = 0;
    const draw = () => {
      let s = '';
      if (k > 0) for (let i = 0; i < 72; i++) {
        const side = Math.floor(i / 18), j = i % 18, u = 70 + j * 11.2 + 29;
        // Clockwise from the right end of the bottom wall.
        const [x, y, w, h] = side === 0 ? [360 - u - 10.4 + 0, 300, 10.4, 18] : side === 1 ? [82, 360 - u - 10.4, 18, 10.4] : side === 2 ? [u - 0, 82, 10.4, 18] : [300, u, 18, 10.4];
        const dealt = i >= 9 && i < 36;
        const cls = k === 2 && i < 9 ? 'hot' : k >= 3 && dealt ? 'gone' : '';
        s += `<rect x="${x + (side === 0 || side === 2 ? 20 : 0)}" y="${y + (side === 1 || side === 3 ? 20 : 0)}" width="${w}" height="${h}" rx="2" class="stack ${cls}"/>`;
      }
      const seat = (x, y, a, b) => `<text x="${x}" y="${y}" text-anchor="middle" class="seat">${a}</text><text x="${x}" y="${y + 17}" text-anchor="middle" class="who">${b}</text>`;
      const n = k < 3 ? ['', '', '', ''] : ['14 tiles', '13 tiles', '13 tiles', '13 tiles'];
      el.innerHTML = `<div class="setup"><svg viewBox="0 0 400 400" role="img" aria-label="Table seen from above. ${SETUP[k][0]}">
        <rect width="400" height="400" rx="26" class="felt"/>${s}
        ${seat(200, 352, 'East (you)', n[0] || 'dealer')}${seat(356, 196, 'South', n[1] || 'plays 2nd')}${seat(200, 40, 'West', n[2] || 'plays 3rd')}${seat(44, 196, 'North', n[3] || 'plays 4th')}
        ${k === 0 || k === 4 ? '<path d="M250 250A70 70 0 0 0 250 152M150 152A70 70 0 0 0 150 250" class="turnline" transform="rotate(0 200 200)"/><path d="M243 160l8-10 6 12zM157 242l-8 10-6-12z" class="turnhead"/><text x="200" y="196" text-anchor="middle" class="who">Turns go</text><text x="200" y="214" text-anchor="middle" class="who">to the right</text>' : ''}
        ${k === 2 ? '<text x="200" y="196" text-anchor="middle" class="seat">Roll: 9</text><text x="200" y="216" text-anchor="middle" class="who">East counts 9 stacks</text>' : ''}</svg>
        <div><h3>${SETUP[k][0]}</h3><p>${SETUP[k][1]}</p><div class="row"><button type="button" class="btn quiet" data-d="-1" ${k ? '' : 'disabled'}>Back</button><button type="button" class="btn" data-d="1" ${k < 4 ? '' : 'disabled'}>Next step</button><span class="tally">Step ${k + 1} of 5</span></div></div></div>`;
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { k += +b.dataset.d; draw(); });
    };
    draw();
  };

  // ---- Lesson 5: draw and throw alone ----
  W.solo = el => {
    let size = 1, wall, hand, drawn, turns, over, tip;
    const open = () => 4 - size;
    const start = () => {
      const suits = size === 4 ? [9, 18] : [9];
      wall = shuffle(suits.flatMap(b => [...Array(36).keys()].map(i => b + (i % 9))));
      do { wall = shuffle(wall); hand = MJ.sort(wall.slice(0, size * 3 + 1)); } while (MJ.steps(MJ.counts(hand), open()) < (size === 1 ? 1 : 2) && size < 4);
      wall = wall.slice(size * 3 + 1);
      turns = 0; over = false; draw();
    };
    const draw = () => { drawn = wall.pop(); turns++; tip = null; over = MJ.isWin(MJ.counts(hand.concat(drawn)), open()); show(); };
    const show = () => {
      const c = MJ.counts(hand.concat(drawn));
      const win = over && MJ.splits(c)[0];
      const need = size === 1 ? 'one set and one pair' : `${['', '', 'two', '', 'four'][size]} sets and one pair`;
      el.innerHTML = `<div class="tabs">${[[1, '1 set + pair'], [2, '2 sets + pair'], [4, 'Full hand']].map(([n, l]) => `<button type="button" data-n="${n}" aria-pressed="${n === size}">${l}</button>`).join('')}</div>
        ${win ? `<div class="stage">${Tiles.split(win)}</div><p class="verdict"><strong>You did it</strong> in ${many(turns, 'draw')}. That is ${need}.</p>`
        : `<p class="note">Goal: ${need}. This wall has only ${size === 4 ? 'dots and bamboo' : 'dots'}. You just drew the tile on the right. <strong>Tap the tile you want to throw away.</strong></p>
        <div class="stage hand">${hand.map(t => Tiles.button(t, `data-t="${t}"`, tip === t ? 'tip' : '')).join('')}${Tiles.button(drawn, `data-t="${drawn}"`, 'drawn' + (tip === drawn ? ' tip' : ''))}</div>`}
        <div class="foot"><span class="tally">${wall.length} tiles left in the wall</span>${win ? '<button type="button" class="btn" data-a="new">Play again</button>' : '<button type="button" class="btn quiet" data-a="tip">Show me a good throw</button>'}</div>`;
      el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { size = +b.dataset.n; start(); });
      el.querySelectorAll('.hand [data-t]').forEach(b => b.onclick = () => {
        const all = hand.concat(drawn);
        all.splice(all.indexOf(+b.dataset.t), 1);
        hand = MJ.sort(all);
        if (wall.length) draw(); else start();
      });
      const a = el.querySelector('[data-a]');
      a.onclick = a.dataset.a === 'new' ? start : () => { tip = MJ.rankDiscards(c, Array(open()).fill({ type: 'pung', t: 27 }))[0].t; show(); };
    };
    start();
  };

  // ---- Lesson 6: may I take that tile? ----
  W.claims = el => drill(el, () => {
    const kind = pick(['none', 'chow', 'chow', 'pung', 'both', 'kong', 'wrongseat']);
    const opts = ['Nothing', 'Chow', 'Pung', 'Chow or pung', 'Pung or kong'].map(x => x.replace(/chow|pung|kong/gi, '<mj-w>$&</mj-w>'));
    for (;;) {
      const t = kind === 'pung' && Math.random() < 0.4 || kind === 'kong' ? rnd(34) : rnd(27);
      let from = kind === 'chow' || kind === 'both' ? 3 : kind === 'wrongseat' ? pick([1, 2]) : pick([1, 2, 3]);
      const hand = [];
      const n = t % 9;
      if (['chow', 'both', 'wrongseat'].includes(kind)) {
        const w = pick([[-2, -1], [-1, 1], [1, 2]].filter(([a, b]) => n + a >= 0 && n + b <= 8));
        hand.push(t + w[0], t + w[1]);
      }
      if (kind === 'pung' || kind === 'both') hand.push(t, t);
      if (kind === 'kong') hand.push(t, t, t);
      while (hand.length < 7) { const x = rnd(34); if (hand.filter(y => y === x).length < 2 && x !== t) hand.push(x); }
      const c = MJ.counts(hand);
      const chow = t < 27 && ((n > 1 && c[t - 1] && c[t - 2]) || (n > 0 && n < 8 && c[t - 1] && c[t + 1]) || (n < 7 && c[t + 1] && c[t + 2]));
      const mayChow = chow && from === 3;
      const a = c[t] === 3 ? (mayChow ? -1 : 4) : c[t] === 2 ? (mayChow ? 3 : 2) : mayChow ? 1 : 0;
      if (a < 0 || (kind === 'none' && (a || chow)) || (kind === 'chow' && a !== 1)) continue;
      const whom = ['', 'The player on your right', 'The player across from you', 'The player on your left'][from];
      const why = chow && !mayChow && a === 0 ? 'You do hold two tiles for a run, but you may only chow from the player on your <strong>left</strong>.'
        : ['No two tiles in your hand fit with it.', 'You hold two tiles that make a run with it, and it came from your left.', 'You hold two of the same tile. You may pung from anybody.', 'You hold a pair of it, and also two tiles for a run. It came from your left, so both are allowed.', 'You hold three of them. You may take it for a kong, or use only two for a pung.'][a];
      return { ask: `${whom} throws this tile. What may you call?`, show: `<div class="stage">${Tiles.groups([[t], MJ.sort(hand)], ['Thrown', 'Part of your hand'])}</div>`, choices: opts, answer: a, why };
    }
  });

  // ---- Lesson 7: is it a winning hand? ----
  W.win = el => drill(el, () => {
    const h = randomSets(4, { suits: pick([[0, 1, 2], [0, 1], [1, 2]]), honors: 0.2 });
    let tiles = h.tiles;
    if (Math.random() < 0.5) {
      do { tiles = h.tiles.slice(); const i = rnd(14), t = tiles[i]; tiles[i] = t < 27 ? MJ.suit(t) * 9 + rnd(9) : 27 + rnd(7); tiles = MJ.sort(tiles); }
      while (MJ.isWin(MJ.counts(tiles)) || MJ.counts(tiles).some(x => x > 4));
    }
    const c = MJ.counts(tiles), ok = MJ.isWin(c), best = MJ.rankDiscards(c)[0];
    return {
      ask: 'Is this a complete hand (4 sets + 1 pair)?', show: `<div class="stage">${Tiles.row(tiles, 'wrap')}</div>`, choices: ['Yes, it wins', 'No, not yet'], answer: ok ? 0 : 1,
      why: ok ? 'Here is how it splits:' : best.helps.length ? `It is one tile away. Swap the ${MJ.name(best.t)} for the ${MJ.name(best.helps[0].t)} and it wins.` : 'It does not split into four sets and a pair.',
      after: ok ? Tiles.split(MJ.splits(c)[0]) : '',
    };
  });

  // ---- Lesson 8: count the faan ----
  W.faan = el => drill(el, () => {
    const s = rnd(3);
    for (;;) {
      const h = randomSets(4, pick([
        { pung: 0 }, { pung: 0 }, { pung: 1, honors: 0.3 }, { suits: [s], honors: 0.35 }, { suits: [s], pung: 0.2 }, { honors: 0.4 }, { honors: 0.4 }, { suits: [s], pung: 0 },
      ]));
      const seat = rnd(4), round = rnd(2), selfDraw = Math.random() < 0.4, concealed = Math.random() < 0.35;
      const r = MJ.score({ hand: h.tiles, winTile: h.tiles[0], seat, round, selfDraw, concealed });
      if (r.limit || r.faan > 11) continue;
      const near = shuffle([r.faan - 2, r.faan - 1, r.faan + 1, r.faan + 2, r.faan + 3].filter(x => x >= 0)).slice(0, 3);
      const list = [r.faan, ...near].sort((a, b) => a - b);
      return {
        ask: `How many faan? You are <strong>${MJ.WINDS[seat]}</strong>, the round is <strong>${MJ.WINDS[round]}</strong>. You won ${selfDraw ? 'by <strong>self-draw</strong>' : 'on a discard'}, and you ${concealed ? 'claimed <strong>no sets</strong> before that' : 'had claimed some sets before'}.`,
        show: `<div class="stage">${Tiles.split(r.split)}</div>`, choices: list.map(n => `${n} faan`), answer: list.indexOf(r.faan),
        why: r.items.length ? `${r.items.map(([a, b]) => `<mj-w>${a}</mj-w> ${b}`).join(' + ')} = <strong>${r.faan} faan</strong>.` : 'Nothing special here: a <mj-w>chicken hand</mj-w>, worth 0 faan.',
      };
    }
  });

  // ---- Lesson 9: who pays ----
  W.pay = el => {
    let f = 3, self = false;
    const draw = () => {
      const p = MJ.payments(f, 0, self ? null : 1), top = Math.max(...p);
      el.innerHTML = `<div class="tabs"><button type="button" data-s="0" aria-pressed="${!self}"><mj-w k="win on a discard">Won on a discard</mj-w></button><button type="button" data-s="1" aria-pressed="${self}"><mj-w k="self-draw">Won by self-draw</mj-w></button></div>
        <label class="range" for="payfaan">Your hand: <strong>${f} faan</strong><input id="payfaan" type="range" min="0" max="13" value="${f}"></label>
        <div class="bars">${['You', 'Mei' + (self ? '' : ' (threw it)'), 'Jun', 'Bo'].map((n, i) => `<div><span>${n}</span><i class="${p[i] < 0 ? 'neg' : ''}" style="width:${Math.abs(p[i]) / top * 55}%"></i><b>${p[i] > 0 ? '+' : p[i] < 0 ? '−' : ''}${Math.abs(p[i])}</b></div>`).join('')}</div>`;
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { self = b.dataset.s === '1'; draw(); });
      el.querySelector('input').oninput = e => { f = +e.target.value; draw(); el.querySelector('input').focus(); };
    };
    draw();
  };

  // ---- Lesson 10: find the winning tiles ----
  W.waits = el => {
    let level = 1, right = 0, total = 0;
    const next = () => {
      let hand, open, w;
      for (;;) {
        const n = [1, 2, 4][level - 1], s = rnd(3);
        const h = randomSets(n, level < 3 ? { suits: [s], pung: 0.25 } : { honors: 0.1, pung: 0.2 });
        hand = h.tiles.slice(); hand.splice(rnd(hand.length), 1);
        open = 4 - n; w = MJ.waits(MJ.counts(hand), open);
        if (w.length && (w.length > 1 || Math.random() < 0.5)) break;
      }
      const pool = [...new Set(hand.flatMap(t => (t < 27 ? [...Array(9).keys()].map(i => MJ.suit(t) * 9 + i) : [t])))].sort((a, b) => a - b);
      const sel = new Set();
      el.innerHTML = `<div class="tabs">${['4 tiles', '7 tiles', '13 tiles'].map((l, i) => `<button type="button" data-l="${i + 1}" aria-pressed="${i + 1 === level}">${l}</button>`).join('')}</div>
        <p class="ask">${open ? `Your other ${many(open, 'set')} ${open === 1 ? 'is' : 'are'} done. ` : ''}Which tiles complete this hand? Choose all of them.</p>
        <div class="stage">${Tiles.row(hand, 'wrap')}</div>
        <div class="tiles wrap pickrow">${pool.map(t => Tiles.button(t, `data-t="${t}" aria-pressed="false"`)).join('')}</div>
        <div class="say" aria-live="polite"></div>
        <div class="foot"><span class="tally">${total ? `${right} of ${total} right` : 'There may be one, two or more'}</span><button type="button" class="btn go">Check</button></div>`;
      el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { level = +b.dataset.l; next(); });
      const btns = [...el.querySelectorAll('.pickrow [data-t]')];
      btns.forEach(b => b.onclick = () => { const t = +b.dataset.t; if (sel.has(t)) sel.delete(t); else sel.add(t); b.setAttribute('aria-pressed', sel.has(t)); });
      const go = el.querySelector('.go');
      go.onclick = () => {
        total++;
        const ok = sel.size === w.length && w.every(t => sel.has(t));
        if (ok) right++;
        btns.forEach(b => { const t = +b.dataset.t; b.disabled = true; b.classList.toggle('good', w.includes(t)); b.classList.toggle('bad', sel.has(t) && !w.includes(t)); });
        const c = MJ.counts(hand), left = w.reduce((n, t) => n + 4 - c[t], 0);
        el.querySelector('.say').innerHTML = `<p><strong>${ok ? 'Right.' : 'Not quite.'}</strong> You win on ${names(w)}. At most ${many(left, 'tile')} can finish this hand.</p>${w.slice(0, 3).map(t => { c[t]++; const sp = MJ.splits(c)[0]; c[t]--; return `<div class="how"><span>With the ${MJ.name(t)}:</span>${Tiles.split(sp)}</div>`; }).join('')}`;
        el.querySelector('.tally').textContent = `${right} of ${total} right`;
        go.textContent = 'Next hand'; go.onclick = next;
      };
    };
    next();
  };

  // ---- Lesson 11: what to throw ----
  W.discard = el => {
    let right = 0, total = 0;
    const next = () => {
      let hand, rows;
      for (;;) {
        const h = randomSets(4, { pung: 0.2 });
        hand = h.tiles.slice();
        for (let i = 0; i < 3; i++) hand[rnd(14)] = rnd(34);
        hand = MJ.sort(hand);
        const c = MJ.counts(hand);
        if (c.some(x => x > 4)) continue;
        rows = MJ.rankDiscards(c);
        if (rows[0].steps >= 0 && rows[0].steps <= 2 && rows.length > 6 && rows[0].left >= rows[3].left + (rows[3].steps > rows[0].steps ? 0 : 3)) break;
      }
      const best = rows[0];
      el.innerHTML = `<p class="ask">Which tile would you throw? Aim for the fastest hand.</p><div class="stage hand">${hand.map(t => Tiles.button(t, `data-t="${t}"`)).join('')}</div>
        <div class="say" aria-live="polite"></div><div class="foot"><span class="tally">${total ? `${right} of ${total} good` : 'Tap a tile'}</span><button type="button" class="btn next" hidden>Next hand</button></div>`;
      const btns = [...el.querySelectorAll('.hand [data-t]')];
      btns.forEach(b => b.onclick = () => {
        const t = +b.dataset.t, mine = rows.find(r => r.t === t);
        const ok = mine.steps === best.steps && mine.left >= best.left * 0.85;
        total++; if (ok) right++;
        btns.forEach(x => { x.disabled = true; x.classList.toggle('good', +x.dataset.t === best.t); x.classList.toggle('bad', x === b && !ok); });
        const far = n => (n === 0 ? 'ready to win' : `${many(n, 'tile')} from ready`);
        const list = rows.slice(0, 4); if (!list.includes(mine)) list.push(mine);
        const top = Math.max(...list.map(r => r.left), 1);
        el.querySelector('.say').innerHTML = `<p><strong>${ok ? (t === best.t ? 'Best throw.' : 'Also a good throw.') : 'There is a better one.'}</strong> Throwing the ${MJ.name(best.t)} leaves you ${far(best.steps)}, with ${many(best.left, 'tile')} that help.</p>
          <div class="bars tile">${list.map(r => `<div class="${r === mine ? 'me' : ''}">${Tiles.html(r.t)}<i style="width:${r.left / top * 45}%"></i><b>${r.left} help, ${far(r.steps)}</b></div>`).join('')}</div>`;
        el.querySelector('.tally').textContent = `${right} of ${total} good`;
        const n = el.querySelector('.next'); n.hidden = false; n.onclick = next;
      });
    };
    next();
  };

  // ---- Lesson 12: choose a plan ----
  const PLAN_NAMES = ['Mixed one suit', 'All pungs', 'Common hand (all chows)', 'Honor pungs, then anything fast'];
  const PLAN_HANDS = [
    ['1234679p11z6z5m28s', 0, 'Seven dots, plus an East pair. Drop the other two suits and keep dots and honors: 3 faan.'],
    ['23578s2255z66z4m9p', 0, 'Five bamboo and three honor pairs. Bamboo plus honors gives 3 faan, and a dragon pung adds more.'],
    ['1246889m33z7z3p5s2z', 0, 'Seven characters and some honors. Go for characters plus honors.'],
    ['4499m2277p88s33z5s', 1, 'Six pairs already. You can pung from any player, so all pungs comes fast.'],
    ['222m66m99p555s11z3p', 1, 'Two pungs and three pairs. All pungs is close.'],
    ['1188m44p3366s22z9p', 1, 'Six pairs spread over all suits. Take pungs from anybody.'],
    ['234m56m345p78s99s1z', 2, 'Many runs, no honors worth keeping. Stay concealed: common hand 1 + concealed 1 + self-draw 1 = 3.'],
    ['678m23p567p34s44s5z', 2, 'Almost all your tiles connect in runs. Keep the hand closed and hope to draw the winner yourself.'],
    ['12367p456s78m22m7z', 2, 'Runs everywhere. A common hand, kept concealed, reaches 3 faan with a self-draw.'],
    ['55z66z234m78p35s19m', 3, 'Two dragon pairs. Two dragon pungs give 2 faan, and one more is easy to find (self-draw, a wind, or small dragons for 5).'],
    ['777z66z345p12m67s9m', 3, 'A white dragon pung is already 1 faan. One more dragon pung and a self-draw makes 3.'],
  ];
  W.plan = el => drill(el, () => {
    const [h, a, why] = pick(PLAN_HANDS);
    return { ask: 'The table needs 3 faan. Which plan fits this starting hand best?', show: `<div class="stage">${Tiles.row(MJ.sort(MJ.parse(h)), 'wrap')}</div>`, choices: PLAN_NAMES.map(x => `<mj-w>${x}</mj-w>`), answer: a, why };
  });

  // ---- Lesson 13: find the safe tile ----
  W.safe = el => drill(el, () => {
    const x = rnd(3), others = [0, 1, 2].filter(s => s !== x);
    const run = rnd(5), tri = pick([0, 1, 2, 3, 4, 5, 6, 7, 8].filter(n => n < run || n > run + 2));
    const melds = [[x * 9 + run, x * 9 + run + 1, x * 9 + run + 2], [x * 9 + tri, x * 9 + tri, x * 9 + tri]];
    const pond = shuffle(others.flatMap(s => shuffle([...Array(9).keys()]).slice(0, 4).map(n => s * 9 + n))).slice(0, 7);
    const honorsOut = shuffle([27, 28, 29, 30, 31, 32, 33]);
    pond.splice(1, 0, honorsOut[0]);
    const just = pond[pond.length - 1];
    const mid = pick([2, 3, 4, 5, 6].filter(n => n !== tri && (n < run || n > run + 2)).concat(run + 1)) + x * 9;
    const fresh = honorsOut[1];
    const plain = pick(others.flatMap(s => [2, 3, 4, 5, 6].map(n => s * 9 + n)).filter(t => !pond.includes(t)));
    const list = shuffle([just, mid, fresh, plain]);
    const worst = Math.random() < 0.35;
    const suit = MJ.SUITS[x];
    return {
      ask: `It is late. Jun has two open sets and throws no ${suit}. Which tile is the <strong>${worst ? 'most dangerous' : 'safest'}</strong> to throw?`,
      show: `<div class="stage">${Tiles.groups([...melds, pond], ['Jun’s open sets', '', 'Jun’s discards, newest on the right'])}</div>`,
      choices: list.map(t => Tiles.html(t) + `<span class="sr">${MJ.name(t)}</span>`), answer: list.indexOf(worst ? mid : just),
      why: worst ? `Jun collects ${suit}. A middle ${MJ.SUITS[x].replace(/s$/, '')} tile is exactly what that hand wants.`
        : `Jun has just thrown the ${MJ.name(just)}, so Jun was not waiting for it a moment ago. The ${MJ.name(mid)} is Jun’s suit, and nobody has seen the ${MJ.name(fresh)} yet, so it could complete a pung.`,
    };
  });

  // ---- Lesson 15: count what is left ----
  W.count = el => drill(el, () => {
    const s = rnd(3) * 9, n = 1 + rnd(5), w = [s + n - 1, s + n + 2];
    const c = Array(34).fill(0);
    c[s + n]++; c[s + n + 1]++;
    const pond = [];
    const hits = rnd(6);
    while (pond.filter(t => w.includes(t)).length < hits) { const t = pick(w); if (c[t] < 4) { c[t]++; pond.push(t); } }
    while (pond.length < 16) { const t = rnd(34); if (!w.includes(t) && c[t] < 4) { c[t]++; pond.push(t); } }
    const left = 8 - hits;
    const list = shuffle([left, ...shuffle([left - 2, left - 1, left + 1, left + 2].filter(v => v >= 0 && v <= 8)).slice(0, 3)]).sort((a, b) => a - b);
    return {
      ask: `You hold these two tiles and wait for the ${names(w)}. How many can still come?`,
      show: `<div class="stage">${Tiles.groups([[s + n, s + n + 1], shuffle(pond)], ['Your wait', 'Every tile thrown so far'])}</div>`,
      choices: list.map(String), answer: list.indexOf(left), why: `There are 4 + 4 = 8 of them in the game. ${hits ? `${hits} already on the table` : 'None on the table'}, so <strong>${left}</strong> can still come.`,
    };
  });

  // ---- Faan list, used in lesson 8, the limit-hand lesson and the cheat sheet ----
  const FAAN = {
    hands: [
      ['Common hand', 1, '123m 567m 234p 678s 99p', 'Four chows. Any pair.'],
      ['All pungs', 3, '222m 666p 888p 333s 11z', 'Four pungs or kongs. No chows.'],
      ['Mixed one suit', 3, '123p 456p 888p 111z 66z', 'One suit plus winds or dragons.'],
      ['Full one suit', 7, '123s 345s 777s 678s 99s', 'One suit only. No honors.'],
      ['Mixed orphans', 1, '111m 999p 111s 333z 99s', 'All pungs, using only 1s, 9s and honors. Adds to the 3 for all pungs.'],
      ['Small dragons', 5, '555z 666z 77z 123m 678p', 'Two dragon pungs and a pair of the third.'],
      ['Great dragons', 8, '555z 666z 777z 234s 55p', 'Pungs of all three dragons.'],
      ['Small winds', 6, '111z 222z 333z 44z 123p', 'Three wind pungs and a pair of the fourth.'],
    ],
    extras: [
      ['Dragon pung', 1, '555z', 'One faan for each dragon pung.'],
      ['Seat wind pung', 1, '222z', 'A pung of your own wind. (Example: you are South.)'],
      ['Round wind pung', 1, '111z', 'A pung of the round’s wind. If it is also your seat wind, you get 2.'],
      ['Self-draw', 1, '', 'You draw the winning tile yourself.'],
      ['Concealed hand', 1, '', 'You claimed no sets before winning.'],
      ['Last tile', 1, '', 'You win on the last tile of the wall, or the last discard.'],
      ['Robbing the kong', 1, '', 'You win on the tile somebody adds to an open pung.'],
      ['Kong replacement', 2, '', 'You win on the extra tile after a kong. Self-draw is included.'],
      ['No flowers', 1, '', 'Only when you play with flowers and got none.'],
      ['Your own flower or season', 1, '1f 1g', 'Number 1 is East, 2 South, 3 West, 4 North. One faan each.'],
      ['All four flowers, or all four seasons', 2, '', 'In place of the 1 for your own.'],
    ],
    limits: [
      ['All honors', 10, '111z 333z 555z 666z 22z', 'Only winds and dragons.'],
      ['All terminals', 10, '111m 999m 111p 999s 11s', 'Only 1s and 9s.'],
      ['Four concealed pungs', 10, '222m 555p 777p 444s 88s', 'You claimed nothing. The last tile is a self-draw, or completes the pair.'],
      ['Nine gates', 10, '1112345678999p', 'Concealed 1-1-1-2-3-4-5-6-7-8-9-9-9 in one suit. Any tile of that suit then wins.'],
      ['Great winds', 13, '111z 222z 333z 444z 55p', 'Pungs of all four winds.'],
      ['All kongs', 13, '2222m 5555p 8888s 1111z 33p', 'Four kongs and a pair.'],
      ['Thirteen orphans', 13, '19m 19p 19s 1234567z 1z', 'One of each 1, 9, wind and dragon, plus one copy. The one special hand that has no sets.'],
      ['<mj-w>Heavenly hand</mj-w> or <mj-w>earthly hand</mj-w>', 13, '', 'East wins with the first 14 tiles, or another player wins on East’s first discard.'],
    ],
  };
  const list = rows => `<div class="faans">${rows.map(([n, f, t, d]) => `<div><b class="num">${f}</b><div><strong>${n.includes('<') ? n : `<mj-w>${n}</mj-w>`}</strong><p>${d}</p></div>${t ? `<mj-t>${t}</mj-t>` : ''}</div>`).join('')}</div>`;
  W['faan-hands'] = el => { el.innerHTML = list(FAAN.hands); };
  W['faan-extras'] = el => { el.innerHTML = list(FAAN.extras); };
  W['faan-limits'] = el => { el.innerHTML = list(FAAN.limits); };

  // ---- Calculator ----
  W.calc = el => {
    let s = { hand: MJ.parse('123p456p888p55z66z5z'), seat: 0, round: 0, self: true, closed: false, flowers: 'off' };
    try { s = { ...s, ...JSON.parse(localStorage.getItem('mj.calc') || '{}') }; } catch { /* private mode */ }
    const seg = (key, label, opts) => `<div class="field"><span>${label}</span><div class="tabs">${opts.map(([v, l]) => `<button type="button" data-k="${key}" data-v="${v}" aria-pressed="${String(s[key]) === String(v)}">${l}</button>`).join('')}</div></div>`;
    const draw = () => {
      try { localStorage.setItem('mj.calc', JSON.stringify(s)); } catch { /* private mode */ }
      const c = MJ.counts(s.hand), full = s.hand.length === 14;
      const fl = { off: [], none: [], one: [34 + +s.seat], two: [34 + +s.seat, 38 + +s.seat], other: [34 + (+s.seat + 1) % 4] }[s.flowers];
      const r = full ? MJ.score({ hand: s.hand, winTile: s.hand[13], seat: +s.seat, round: +s.round, selfDraw: s.self, concealed: s.closed, useFlowers: s.flowers !== 'off', flowers: fl }) : null;
      const w = s.hand.length === 13 ? MJ.waits(c) : [];
      const pay = r && MJ.payments(r.faan, 0, s.self ? null : 1);
      el.innerHTML = `<div class="calc"><div>
        <p class="note">Tap 14 tiles. Add the <strong>winning tile last</strong>. Tap a tile in the hand to remove it. For a kong, add three of the four.</p>
        ${[[9, 18], [18, 27], [0, 9], [27, 34]].map(([a, b]) => `<div class="tiles pickrow nine">${Array.from({ length: b - a }, (_, i) => Tiles.button(a + i, `data-add="${a + i}" ${c[a + i] > 3 || full ? 'disabled' : ''}`)).join('')}</div>`).join('')}
        ${seg('seat', 'Your seat', MJ.WINDS.map((x, i) => [i, x]))}${seg('round', 'Round', MJ.WINDS.map((x, i) => [i, x]))}
        ${seg('self', 'Won by', [[true, '<mj-w>Self-draw</mj-w>'], [false, '<mj-w k="win on a discard">Discard</mj-w>']])}${seg('closed', 'Claimed sets', [[true, 'None'], [false, 'One or more']])}
        ${seg('flowers', 'Flowers', [['off', 'Not used'], ['none', 'Got none'], ['other', 'Not mine'], ['one', '1 of mine'], ['two', '2 of mine']])}
        </div><div class="result"><div class="stage hand">${s.hand.length ? s.hand.map((t, i) => Tiles.button(t, `data-out="${i}"`, i === 13 ? 'drawn' : '')).join('') : '<span>No tiles yet</span>'}</div>
        <div class="row"><span class="tally">${s.hand.length} of 14 tiles</span><button type="button" class="btn quiet" data-a="undo" ${s.hand.length ? '' : 'disabled'}>Undo</button><button type="button" class="btn quiet" data-a="clear" ${s.hand.length ? '' : 'disabled'}>Clear</button></div>
        <div aria-live="polite">${r ? `<p class="total"><b>${r.faan}</b> faan</p><ul class="sum">${r.items.map(([a, b]) => `<li><span><mj-w>${a}</mj-w></span><b>${b}</b></li>`).join('') || '<li><span><mj-w>Chicken hand</mj-w>: nothing scores</span><b>0</b></li>'}</ul>
          <p>${s.self ? `Each other player pays you ${pay[0] / 3}. You collect <strong>${pay[0]}</strong>.` : `The player who threw the tile pays you <strong>${pay[0]}</strong>.`}${r.faan < 3 ? ' Many tables ask for at least 3 faan, so this hand could not win there.' : ''}</p>`
        : full ? '<p class="total">Not a win</p><p>These tiles do not make four sets and a pair.</p>'
        : w.length ? `<p><mj-w>Ready</mj-w>. You win on:</p>${Tiles.row(w)}` : '<p>Add tiles to see the score.</p>'}</div></div></div>`;
      el.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { s.hand.push(+b.dataset.add); if (s.hand.length === 13) s.hand = MJ.sort(s.hand); draw(); });
      el.querySelectorAll('[data-out]').forEach(b => b.onclick = () => { s.hand.splice(+b.dataset.out, 1); draw(); });
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const v = b.dataset.v; s[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : v; draw(); });
      el.querySelector('[data-a=undo]').onclick = () => { s.hand.pop(); draw(); };
      el.querySelector('[data-a=clear]').onclick = () => { s.hand = []; draw(); };
    };
    draw();
  };

  // ---- Practice page: one drill at a time ----
  const MENU = [
    ['name', 'Name the tile'], ['sets', 'Spot the set'], ['claims', 'May I take it?'], ['win', 'Is it a win?'], ['solo', 'Draw and throw'],
    ['faan', 'Count the faan'], ['waits', 'Find the winning tiles'], ['discard', 'What to throw'], ['plan', 'Choose a plan'], ['safe', 'Safe or dangerous'], ['count', 'Count what is left'], ['vocab', 'Mandarin words'],
  ];
  W.practice = el => {
    let on = 'name';
    try { on = localStorage.getItem('mj.drill') || on; } catch { /* private mode */ }
    if (!MENU.some(m => m[0] === on)) on = 'name';
    el.innerHTML = `<div class="menu">${MENU.map(([k, l]) => `<button type="button" data-m="${k}">${l}</button>`).join('')}</div><div class="panel"></div>`;
    const show = k => {
      on = k;
      try { localStorage.setItem('mj.drill', k); } catch { /* private mode */ }
      el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === k));
      W[k](el.querySelector('.panel'));
    };
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => show(b.dataset.m));
    show(on);
  };

  return W;
})();
