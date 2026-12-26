// Common Mandarin words for the mahjong table.
// Each word: [characters, pinyin, say it like, meaning, note, traditional form if different, tile to show]
const WORDS = [
  { title: 'What people call out', note: 'These are the words you will hear most.', list: [
    ['吃', 'chī', 'chrr', 'Chow: I take it for a run', 'The word means “eat”.'],
    ['碰', 'pèng', 'pung', 'Pung: I take it for three the same', 'The word means “bump”.'],
    ['杠', 'gàng', 'gahng', 'Kong: four the same', 'The word means “bar”.', '槓'],
    ['胡', 'hú', 'hoo', 'I win with this tile!', 'Also written 和, with the same sound.'],
    ['自摸', 'zì mō', 'dzuh maw', 'Self-draw: I drew the winning tile', 'Word for word: “touched it myself”.'],
    ['听牌', 'tīng pái', 'ting pie', 'Ready: one tile from winning', 'Word for word: “listening for a tile”.', '聽牌'],
    ['过', 'guò', 'gwaw', 'Pass', '', '過'],
    ['不要', 'bú yào', 'boo yow', 'I don’t want it', ''],
  ] },
  { title: 'What you do', note: '', list: [
    ['打麻将', 'dǎ má jiàng', 'dah mah jyahng', 'To play mahjong', '', '打麻將'],
    ['洗牌', 'xǐ pái', 'shee pie', 'To mix the tiles', 'Word for word: “wash the tiles”.'],
    ['摸牌', 'mō pái', 'maw pie', 'To draw a tile', ''],
    ['出牌', 'chū pái', 'choo pie', 'To throw a tile', ''],
    ['轮到你了', 'lún dào nǐ le', 'lwun dow nee luh', 'It is your turn', '', '輪到你了'],
    ['等一下', 'děng yí xià', 'dung ee shyah', 'Wait a moment', ''],
  ] },
  { title: 'The game', note: '', list: [
    ['牌', 'pái', 'pie', 'A tile', 'Also used for playing cards.'],
    ['庄家', 'zhuāng jiā', 'jwahng jyah', 'The dealer (East)', '', '莊家'],
    ['顺子', 'shùn zi', 'shwun dzuh', 'A run of three (chow)', '', '順子'],
    ['刻子', 'kè zi', 'kuh dzuh', 'Three the same (pung)', ''],
    ['对子', 'duì zi', 'dway dzuh', 'A pair', '', '對子'],
    ['番', 'fān', 'fahn', 'Faan: the points of a hand', ''],
    ['流局', 'liú jú', 'lyo jyoo', 'Nobody wins this hand', ''],
  ] },
  { title: 'The tiles', note: 'For a number tile, say the number first, then the suit.', list: [
    ['筒', 'tǒng', 'tong', 'Dots', 'Also called 饼 (<span class="py">bǐng</span>), “cakes”.', '', '1p'],
    ['条', 'tiáo', 'tyow', 'Bamboo', 'Also called 索 (<span class="py">suǒ</span>).', '條', '2s'],
    ['万', 'wàn', 'wahn', 'Characters', 'The word means “ten thousand”.', '萬', '1m'],
    ['东风', 'dōng fēng', 'dong fung', 'East wind', '', '東風', '1z'],
    ['南风', 'nán fēng', 'nahn fung', 'South wind', '', '南風', '2z'],
    ['西风', 'xī fēng', 'shee fung', 'West wind', '', '西風', '3z'],
    ['北风', 'běi fēng', 'bay fung', 'North wind', '', '北風', '4z'],
    ['红中', 'hóng zhōng', 'hong jong', 'Red dragon', 'Word for word: “red centre”.', '紅中', '5z'],
    ['发财', 'fā cái', 'fah tsai', 'Green dragon', 'The words mean “get rich”.', '發財', '6z'],
    ['白板', 'bái bǎn', 'bye bahn', 'White dragon', 'Word for word: “white board”.', '', '7z'],
    ['花牌', 'huā pái', 'hwah pie', 'Flower tile', '', '', '1f'],
  ] },
  { title: 'Numbers', note: 'With these and the three suits, you can name 27 of the 34 tiles.', list: [
    ['一', 'yī', 'ee', 'One', ''], ['二', 'èr', 'ar', 'Two', ''], ['三', 'sān', 'sahn', 'Three', ''],
    ['四', 'sì', 'suh', 'Four', ''], ['五', 'wǔ', 'woo', 'Five', ''], ['六', 'liù', 'lyo', 'Six', ''],
    ['七', 'qī', 'chee', 'Seven', ''], ['八', 'bā', 'bah', 'Eight', 'A lucky number.'], ['九', 'jiǔ', 'jyo', 'Nine', ''],
  ] },
  { title: 'Winning hands', note: '', list: [
    ['平胡', 'píng hú', 'ping hoo', 'Common hand (all chows)', ''],
    ['碰碰胡', 'pèng pèng hú', 'pung pung hoo', 'All pungs', ''],
    ['混一色', 'hùn yī sè', 'hwun ee suh', 'Mixed one suit', 'Word for word: “mixed one colour”.'],
    ['清一色', 'qīng yī sè', 'ching ee suh', 'Full one suit', 'Word for word: “pure one colour”.'],
    ['十三幺', 'shí sān yāo', 'shr sahn yow', 'Thirteen orphans', ''],
  ] },
  { title: 'Being friendly', note: 'A few polite words make every table warmer.', list: [
    ['你好', 'nǐ hǎo', 'nee how', 'Hello', ''],
    ['谢谢', 'xiè xie', 'shyeh shyeh', 'Thank you', '', '謝謝'],
    ['不客气', 'bú kè qi', 'boo kuh chee', 'You are welcome', '', '不客氣'],
    ['请', 'qǐng', 'ching', 'Please (go ahead)', '', '請'],
    ['对不起', 'duì bu qǐ', 'dway boo chee', 'Sorry', '', '對不起'],
    ['没关系', 'méi guān xi', 'may gwahn shee', 'No problem', '', '沒關係'],
    ['好', 'hǎo', 'how', 'Good, OK', ''],
    ['恭喜', 'gōng xǐ', 'gong shee', 'Congratulations', ''],
    ['运气真好', 'yùn qi zhēn hǎo', 'yoon chee jun how', 'What good luck!', '', '運氣真好'],
    ['再来一局', 'zài lái yì jú', 'dzai lie ee jyoo', 'One more round!', '', '再來一局'],
    ['再见', 'zài jiàn', 'dzai jyen', 'Goodbye', '', '再見'],
  ] },
];

if (typeof Widgets !== 'undefined') {
  // Listen buttons appear only if this device has a Mandarin voice.
  let voice = null;
  const findVoice = () => {
    if (typeof speechSynthesis === 'undefined') return;
    const zh = speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang) && !/HK|yue/i.test(v.lang));
    voice = zh.find(v => /CN/i.test(v.lang)) || zh[0] || null;
    document.body.classList.toggle('canspeak', !!voice);
  };
  const speak = text => {
    if (!voice) return;
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = 0.8;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };
  findVoice();
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.addEventListener?.('voiceschanged', findVoice);

  const zh = t => `<span class="zh" lang="zh-Hans">${t}</span>`;
  const py = t => `<span class="py" lang="zh-Latn">${t}</span>`;
  const ear = (text, what) => `<button type="button" class="ear" data-say="${text}" aria-label="Listen to ${what}">Listen</button>`;
  const listen = el => el.querySelectorAll('[data-say]').forEach(b => { b.onclick = () => speak(b.dataset.say); });

  Widgets.words = el => {
    el.innerHTML = WORDS.map(g => `<h2>${g.title}</h2>${g.note ? `<p>${g.note}</p>` : ''}<div class="words">${g.list.map(([c, p, say, mean, note, trad, tile]) =>
      `<div class="word"><div class="sign">${tile ? Tiles.html(MJ.parse(tile)[0]) : ''}${zh(c)}</div><div><strong>${mean}</strong><p>${py(p)} <span class="like">say “${say}”</span></p>${note || trad ? `<p class="more">${[note, trad ? `Traditional: ${zh(trad)}` : ''].filter(Boolean).join(' ')}</p>` : ''}</div>${ear(c, p)}</div>`).join('')}</div>`).join('');
    listen(el);
  };

  // Tap a tile, get its name
  Widgets.tilename = el => {
    const numbers = WORDS.find(g => g.title === 'Numbers').list, tiles = WORDS.find(g => g.title === 'The tiles').list;
    const suits = [tiles[2], tiles[0], tiles[1]];
    let sel = 20;
    const draw = () => {
      const n = numbers[sel % 9], s = suits[MJ.suit(sel)];
      el.innerHTML = `${[[9, 18], [18, 27], [0, 9]].map(([a, b]) => `<div class="tiles pickrow nine">${Array.from({ length: b - a }, (_, i) => Tiles.button(a + i, `data-t="${a + i}" aria-pressed="${a + i === sel}"`)).join('')}</div>`).join('')}
        <div class="big" aria-live="polite">${Tiles.html(sel)}<div><strong>${zh(n[0] + s[0])} ${py(`${n[1]} ${s[1]}`)}</strong><p>Say “${n[2]} ${s[2]}”. It means ${n[3].toLowerCase()} + ${s[3].toLowerCase()}: the ${MJ.name(sel)}.</p>${ear(n[0] + s[0], `${n[1]} ${s[1]}`)}</div></div>`;
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { sel = +b.dataset.t; draw(); el.querySelector(`[data-t="${sel}"]`).focus({ preventScroll: true }); });
      listen(el);
    };
    draw();
  };

  // Drill: characters and pinyin to meaning, or the other way round
  const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  Widgets.vocab = el => {
    let last = '';
    Widgets.makeDrill(el, () => {
      const g = WORDS[Math.floor(Math.random() * WORDS.length)];
      const w = mix(g.list.filter(x => x[0] !== last))[0];
      last = w[0];
      const list = mix([w, ...mix(g.list.filter(x => x !== w)).slice(0, 3)]);
      const back = Math.random() < 0.4;
      const why = `${zh(w[0])} ${py(w[1])} means “${w[3]}”. Say “${w[2]}”. ${w[4]}`;
      return back
        ? { ask: `How do you say “${w[3]}”?`, choices: list.map(x => `${zh(x[0])} ${py(x[1])}`), answer: list.indexOf(w), why }
        : { ask: 'What does this mean?', show: `<div class="stage flash">${zh(w[0])}<span>${py(w[1])}</span></div>`, choices: list.map(x => x[3]), answer: list.indexOf(w), why };
    });
  };
}

if (typeof module !== 'undefined') module.exports = WORDS;
