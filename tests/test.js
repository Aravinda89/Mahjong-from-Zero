// Run everything:  node tests/test.js          (parts run side by side)
// Run one part:    node tests/test.js rules    (or games0.0 ... games4.5, human.0 ... human.3)
// Five table types x 6 shards x 50 hands, plus 4 x 100 hands with a human seat.
const PARTS = [...[3, 4, 0, 2, 1].flatMap(t => [0, 1, 2, 3, 4, 5].map(n => `games${t}.${n}`)), 'human.0', 'human.1', 'human.2', 'human.3', 'rules'];
const part = process.argv[2];
if (!part) {
  const { spawn } = require('child_process');
  const room = Math.max(1, Math.floor(require('os').cpus().length * 0.6));
  const queue = PARTS.slice();
  let bad = 0;
  const start = () => {
    const name = queue.shift();
    if (!name) return;
    const kid = spawn(process.execPath, [__filename, name]);
    let text = '';
    kid.stdout.on('data', d => { text += d; });
    kid.stderr.on('data', d => { text += d; });
    kid.on('close', code => {
      console.log(`[${name}] ${text.trim()}`);
      if (code) { bad++; process.exitCode = 1; }
      start();
      if (name === PARTS.at(-1) && bad) console.log('Some parts failed.');
    });
  };
  for (let i = 0; i < Math.min(room, PARTS.length); i++) start();
  return;
}
const M = require('../js/engine.js');
const Match = require('../js/match.js');
let pass = 0, fail = 0;
function is(label, got, want) {
  if (JSON.stringify(got) === JSON.stringify(want)) pass++;
  else { fail++; console.log(`FAIL ${label}\n  got  ${JSON.stringify(got)}\n  want ${JSON.stringify(want)}`); }
}
const c = s => M.counts(M.parse(s));
const names = l => l.map(M.name);

if (part === 'rules') {
// --- Winning shapes ---
is('plain win', M.isWin(c('123m456p789s11122z')), true);
is('13 tiles is not a win', M.isWin(c('123m456p789s1112z')), false);
is('no wrap-around 891', M.isWin(c('891m456p789s11122z')), false);
is('honors make no chow', M.isWin(c('123m456p789s12355z')), false);
is('thirteen orphans', M.isWin(c('19m19p19s12345677z')), true);
is('seven pairs is not a win here', M.isWin(c('1133m5577p2299s11z')), false);
is('with two open sets', M.isWin(c('123m45677p'.replace('45677', '45644')), 2), true);

// --- Waits ---
is('two-sided', names(M.waits(c('45p11z'), 3)), ['3 of dots', '6 of dots']);
is('closed', names(M.waits(c('46p11z'), 3)), ['5 of dots']);
is('edge', names(M.waits(c('12p11z'), 3)), ['3 of dots']);
is('single', names(M.waits(c('5p'), 4)), ['5 of dots']);
is('two pairs', names(M.waits(c('55p11z'), 3)), ['5 of dots', 'East wind']);
is('three-way 23456', names(M.waits(c('2345678p'), 2)), ['2 of dots', '5 of dots', '8 of dots']);
is('nine gates waits on nine', M.waits(c('1112345678999s')).length, 9);
is('orphans 13-way', M.waits(c('19m19p19s1234567z')).length, 13);
is('3334', names(M.waits(c('3334s'), 3)), ['2 of bamboo', '4 of bamboo', '5 of bamboo']);

// --- Steps to ready: compare the quick method with brute force ---
is('ready is 0', M.steps(c('123m456p789s1112z')), 0);
is('complete is -1', M.steps(c('123m456p789s11122z')), -1);
{
  // A 13-tile hand is 0 steps away exactly when some tile completes it.
  let bad = 0, ready = 0;
  const wall = [];
  for (let t = 0; t < 34; t++) wall.push(t, t, t, t);
  for (let n = 0; n < 4000; n++) {
    const pool = n % 2 ? wall : wall.filter(t => t < 9 || t >= 31);
    for (let i = 0; i < 13; i++) { const j = i + Math.floor(Math.random() * (pool.length - i)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const h = M.counts(pool.slice(0, 13));
    let any = false;
    for (let t = 0; t < 34; t++) if (h[t] < 4) { h[t]++; if (M.splits(h).length || h.every((x, i) => (M.isHonor(i) || M.isEnd(i)) === !!x)) any = true; h[t]--; }
    if (any) ready++;
    // steps 0 while holding all four copies of the only wait is allowed, so test one direction strictly
    if (any && M.steps(h) !== 0) bad++;
    if (!any && M.steps(h) < 0) bad++;
  }
  is('steps agrees with brute force', bad, 0);
  console.log(`  (${ready} ready hands among 4000 random ones)`);
}

// --- Scoring ---
const sc = (hand, o = {}) => {
  const tiles = M.parse(hand);
  const r = M.score({ hand: tiles, winTile: tiles[tiles.length - 1], seat: 1, round: 0, concealed: false, ...o });
  return r && r.faan;
};
is('chicken hand', sc('123m456p777s99s234m'), 0);
is('common hand', sc('123m456p789s234m55p'), 1);
is('common + concealed + self-draw', sc('123m456p789s234m55p', { concealed: true, selfDraw: true }), 3);
is('all pungs', sc('111m444p777s999s33z'), 3);
is('mixed one suit', sc('123m456m789m333z44z'), 3);
is('full one suit', sc('123m456m789m222m55m'), 7);
is('full one suit all chows', sc('123m456m789m234m55m'), 8);
is('red dragon pung', sc('123m456p777s555z99s'), 1);
is('seat wind (South)', sc('123m456p777s222z99s'), 1);
is('round wind (East)', sc('123m456p777s111z99s'), 1);
is('double wind', sc('123m456p777s111z99s', { seat: 0 }), 2);
is('someone else\'s wind is nothing', sc('123m456p777s333z99s'), 0);
is('small dragons', sc('123m456p555z666z77z'), 5);
is('small dragons + mixed one suit', sc('123m456m555z666z77z'), 8);
is('great dragons', sc('123m55p555z666z777z'), 8);
is('small winds, seat + round', sc('123m111z222z333z44z'), 8);
is('great winds', sc('55m111z222z333z444z'), 13);
is('all honors', sc('111z222z555z666z33z'), 10);
is('all terminals', sc('111m999m111p999p11s'), 10);
is('mixed orphans', sc('111m999m111p333z99p'), 4);
is('thirteen orphans', sc('19m19p19s12345677z', { concealed: true }), 13);
is('nine gates', sc('11123456789995s'.replace('5s', '5s'), { concealed: true }), 10);
is('four concealed pungs, self-draw', sc('111m444p777s33z999s', { concealed: true, selfDraw: true }), 10);
is('four concealed pungs, discard on pair', sc('111m444p777s999s33z', { concealed: true }), 10);
is('discard completes a pung: only all pungs + concealed', sc('111m444p777s33z999s', { concealed: true }), 4);
is('flowers: none drawn', sc('123m456p777s99s234m', { useFlowers: true, flowers: [] }), 1);
is('flowers: own flower and season', sc('123m456p777s99s234m', { useFlowers: true, flowers: [35, 39] }), 2);
is('flowers: someone else\'s', sc('123m456p777s99s234m', { useFlowers: true, flowers: [34] }), 0);
is('kong replacement includes self-draw', sc('123m456p777s99s234m', { selfDraw: true, afterKong: true }), 2);
is('best split is chosen: 111222333', sc('111222333m44p'.replace('44p', '444p') + '55z'), 3);
is('not a win', M.score({ hand: M.parse('123m456p789s1112z9m') }), null);
is('all kongs', M.score({ hand: M.parse('55p'), melds: [0, 5, 20, 27].map(t => ({ type: 'kong', t })) }).faan, 13);

// --- Mandarin words ---
{
  const { stamped, read } = require('./stamp.js');
  const { WORDS, Terms } = require('../js/terms.js');
  const words = WORDS.flatMap(g => g.list);
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  is('no word twice', new Set(words.map(w => w.zh)).size, words.length);
  is('no meaning twice', new Set(words.map(w => w.mean)).size, words.length);
  is('no English name twice', new Set(words.flatMap(w => w.names)).size, words.flatMap(w => w.names).length);
  is('enough words in each group for four answers', WORDS.every(g => g.list.length > 3), true);
  for (const { zh, py, say, mean, trad, tile } of words) {
    is('one pinyin syllable for each character: ' + zh, py.split(' ').length, [...zh].length);
    is('one hint for each syllable: ' + zh, say.split(' ').length, [...zh].length);
    is('plain letters under the tone marks: ' + zh, /^[a-z ]+$/.test(plain(py)), true);
    if (trad) is('traditional form has the same length: ' + zh, [...trad].length, [...zh].length);
    if (tile) is('shows a tile: ' + zh, M.parse(tile).length, 1);
    is('has a meaning: ' + zh, mean.length > 0, true);
  }
  // Every English word that asks for its Chinese must be in the list.
  const html = read('index.html'), code = read('js/drills.js') + read('js/play.js');
  const asked = new Set();
  for (const [, k, text] of (html + code).matchAll(/<mj-w(?: k=\\?"([^"\\]*)\\?")?>([^<]*)<\/mj-w>/g)) if (!(k || text).includes('$')) asked.add(k || text);
  for (const [, list] of html.matchAll(/data-(?:words|list)="([^"]+)"/g)) list.split('|').forEach(w => asked.add(w));
  is('words asked for', asked.size > 60, true);
  is('words with no Chinese', [...asked].filter(w => !Terms.get(w)).join(', '), '');
  is('every lesson has a word list', (html.match(/data-words="/g) || []).length, (html.match(/data-level="/g) || []).length);
  is('tiles with no Chinese name', [...Array(34).keys()].map(M.name).filter(n => !Terms.get(n)).join(', '), '');
  const labels = [...read('js/engine.js').matchAll(/(?:push\(\[|flat\()'([^']+)'/g)].map(m => m[1]);
  is('scoring names found', labels.length > 20, true);
  is('scoring names with no Chinese', labels.concat('Seat wind pung (East)', 'Round wind pung (South)', 'Red dragon pung').filter(n => !Terms.get(n)).join(', '), '');
  const listed = [...code.matchAll(/^      \['([A-Z][^'<]+)', \d+, '/gm)].map(m => m[1]);
  is('hands in the faan list', listed.length > 20, true);
  is('faan list names with no Chinese', listed.filter(n => !Terms.get(n)).join(', '), '');
  is('news line', Terms.mark('Jun claimed 5 of dots for a pung.'), 'Jun claimed <mj-w>5 of dots</mj-w> for a <mj-w>pung</mj-w>.');
  // The web fonts are cut down to the characters we use, so every one must be in the list.
  const have = new Set([...html.matchAll(/&text=([^"]+)"/g)].map(m => m[1]).join(''));
  const used = new Set((html.replace(/<link[^>]+>/g, '') + read('js/terms.js') + read('js/tiles.js')).match(/[\u4e00-\u9fff]/g));
  is('characters missing from the fonts', [...used].filter(x => !have.has(x)).join(''), '');
  is('file versions are up to date (if not, run: node tests/stamp.js)', stamped() === html, true);
}

// --- Example hands typed into the lessons ---
{
  const src = require("fs").readFileSync(require("path").join(__dirname, "../js/drills.js"), "utf8");
  const plans = [...src.matchAll(/^    \['([0-9mpsz]+)', (\d),/gm)].map(m => M.parse(m[1]));
  is("plan hands found", plans.length, 11);
  plans.forEach((t, i) => is("plan hand " + i, [t.length, Math.max(...M.counts(t)) <= 4], [13, true]));
  for (const [, label, faan, text] of src.matchAll(/^      \['([^']+)', (\d+), '([0-9mpsz ]{13,})'/gm)) {
    if (label === "All kongs") continue;
    let t = M.parse(text), closed = /^(Nine|Four concealed|Thirteen)/.test(label);
    if (t.length === 13) t = t.concat(t[4]);
    const r = M.score({ hand: t, winTile: t[t.length - 1], seat: 3, round: 3, concealed: closed, selfDraw: closed });
    is("example: " + label, r && r.faan, Number(faan) + (label === "Mixed orphans" ? 3 : 0));
  }
}
is('pay on discard', M.payments(3, 0, 2), [8, 0, -8, 0]);
is('pay on self-draw', M.payments(3, 0, null), [12, -4, -4, -4]);

// --- Discard advice ---
is('throws the loose honor', M.name(M.rankDiscards(c('123m456p78s22555p7z'))[0].t), 'White dragon');
{
  const r = M.rankDiscards(c('123m456p789s45p11z7z'));
  is('ready after dropping the white dragon', [M.name(r[0].t), r[0].steps, r[0].left], ['White dragon', 0, 7]);
}

}

// --- Whole games played by the computer: nothing may be lost or invented ---
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
function check(g) {
  const all = [...g.wall, ...g.hands.flat(), ...g.flowers.flat(), ...g.ponds.flat(), ...g.melds.flat().flatMap(M.setTiles)];
  const size = g.opts.flowers ? 144 : 136;
  if (all.length !== size) return `tile count ${all.length}`;
  const n = {}; all.forEach(t => { n[t] = (n[t] || 0) + 1; });
  for (const t in n) if (n[t] > (t >= 34 ? 1 : 4)) return `too many ${M.name(+t)}`;
  if (g.scores.reduce((a, b) => a + b, 0) !== 0) return 'scores do not sum to zero';
  return '';
}
const TABLES = [[0, false, 'easy'], [0, false, 'normal'], [1, true, 'normal'], [3, false, 'normal'], [3, true, 'normal']];
for (const [min, flowers, level] of part.startsWith('games') ? [TABLES[part[5]]] : []) {
  const random = rng(42 + min * 7 + flowers + 1000 * part.split('.')[1]);
  const g = Match.create({ min, flowers, level }, random);
  let wins = 0, draws = 0, faan = 0, moves = 0, trouble = '';
  const t0 = Date.now();
  for (let h = 0; h < 50 && !trouble; h++) {
    let guard = 0;
    while (Match.step(g, { auto: true, random })) { trouble = trouble || check(g); if (++guard > 2000) { trouble = 'stuck'; break; } }
    if (g.phase !== 'over') trouble = trouble || 'ended in ' + g.phase;
    if (g.result && g.result.winner !== null) { wins++; faan += g.result.score.faan; if (g.result.score.faan < min) trouble = 'win below minimum'; } else draws++;
    moves += g.moves;
    Match.next(g, random);
  }
  is(`50 games min=${min} flowers=${flowers} ${level}`, trouble, '');
  console.log(`  min ${min} flowers ${flowers} ${level}: ${wins} wins, ${draws} draws, ${(faan / wins).toFixed(1)} faan avg, ${(moves / 50).toFixed(0)} moves, ${((Date.now() - t0) / 50).toFixed(1)} ms/hand`);
}
// --- Games where a stand-in for "you" answers every prompt ---
if (part.startsWith('human')) {
  const random = rng(7 + 1000 * part.split('.')[1]);
  const g = Match.create({ min: 0, flowers: true, level: 'normal' }, random);
  const did = {};
  let trouble = '';
  for (let h = 0; h < 100 && !trouble; h++) {
    for (let guard = 0; g.phase !== 'over'; guard++) {
      if (guard > 2000) { trouble = 'stuck'; break; }
      if (Match.step(g, { random })) { trouble = trouble || check(g); continue; }
      if (g.phase === 'over') break;
      if (g.phase === 'ask') {
        const o = g.ask, r = random();
        const a = o.win ? { type: 'win' } : r < 0.4 ? null : o.kong ? { type: 'kong' } : o.pung ? { type: 'pung' } : { type: 'chow', use: o.chows[0] };
        did[a ? (g.last.rob ? 'rob' : a.type) : 'pass'] = (did[a ? (g.last.rob ? 'rob' : a.type) : 'pass'] || 0) + 1;
        if (a) Match.claim(g, 0, a); else Match.pass(g);
      } else {
        const o = Match.turnOptions(g, 0);
        if (o.win) { did.self = (did.self || 0) + 1; Match.selfWin(g, 0); }
        else if (o.kongs.length) { const k = o.kongs[0]; did[k.concealed ? 'ckong' : 'akong'] = (did[k.concealed ? 'ckong' : 'akong'] || 0) + 1; Match.kong(g, 0, k); }
        else Match.discard(g, 0, Match.pickDiscard(g, 0).t);
      }
      trouble = trouble || check(g);
    }
    Match.next(g, random);
  }
  is('100 games with a human seat', trouble, '');
  console.log('  human seat did:', JSON.stringify(did));
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
