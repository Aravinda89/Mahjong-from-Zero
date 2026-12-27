// Word cards, the tile namer and the word drill. The words themselves are in terms.js.
{
  // Listen buttons appear only if this device has a Mandarin voice.
  let voice = null;
  const findVoice = () => {
    if (typeof speechSynthesis === 'undefined') return;
    const list = speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang) && !/HK|yue/i.test(v.lang));
    voice = list.find(v => /CN/i.test(v.lang)) || list[0] || null;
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

  const { zh, py } = Terms;
  const ear = (text, what) => `<button type="button" class="ear" data-say="${text}" aria-label="Listen to ${what}">Listen</button>`;
  const listen = el => el.querySelectorAll('[data-say]').forEach(b => { b.onclick = () => speak(b.dataset.say); });
  const more = w => [w.lit ? `Word for word: “${w.lit}”.` : '', w.note, w.trad ? `Traditional: ${zh(w.trad)}` : ''].filter(Boolean).join(' ');
  const cards = list => `<div class="words">${list.map(w =>
    `<div class="word"><div class="sign">${w.tile ? Tiles.html(MJ.parse(w.tile)[0]) : ''}${zh(w.zh)}</div><div><strong>${w.mean}</strong><p>${py(w.py)} <span class="like">say “${w.say}”</span></p>${more(w) ? `<p class="more">${more(w)}</p>` : ''}</div>${ear(w.zh, w.py)}</div>`).join('')}</div>`;

  // All words, or only the ones named in data-list="Chow|Pung"
  Widgets.words = el => {
    el.innerHTML = el.dataset.list
      ? cards(el.dataset.list.split('|').map(Terms.get))
      : WORDS.map(g => `<h2>${g.title}</h2>${g.note ? `<p>${g.note}</p>` : ''}${cards(g.list)}`).join('');
    listen(el);
  };

  // Tap a tile, get its name
  Widgets.tilename = el => {
    let sel = 20;
    const draw = () => {
      const w = Terms.get(MJ.name(sel)), [n, s] = MJ.name(sel).split(' of ');
      el.innerHTML = `${[[9, 18], [18, 27], [0, 9]].map(([a, b]) => `<div class="tiles pickrow nine">${Array.from({ length: b - a }, (_, i) => Tiles.button(a + i, `data-t="${a + i}" aria-pressed="${a + i === sel}"`)).join('')}</div>`).join('')}
        <div class="big" aria-live="polite">${Tiles.html(sel)}<div><strong>${zh(w.zh)} ${py(w.py)}</strong><p>Say “${w.say}”. It means ${n} + ${s}: the ${MJ.name(sel)}.</p>${ear(w.zh, w.py)}</div></div>`;
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { sel = +b.dataset.t; draw(); el.querySelector(`[data-t="${sel}"]`).focus({ preventScroll: true }); });
      listen(el);
    };
    draw();
  };

  // Drill: characters and pinyin to meaning, or the other way round
  const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  Widgets.vocab = el => {
    let last = null;
    Widgets.makeDrill(el, () => {
      const g = WORDS[Math.floor(Math.random() * WORDS.length)];
      const w = mix(g.list.filter(x => x !== last))[0];
      last = w;
      const list = mix([w, ...mix(g.list.filter(x => x !== w)).slice(0, 3)]);
      const back = Math.random() < 0.4;
      const why = `${zh(w.zh)} ${py(w.py)} means “${w.mean}”. Say “${w.say}”. ${more(w)}`;
      return back
        ? { ask: `How do you say “${w.mean}”?`, choices: list.map(x => `${zh(x.zh)} ${py(x.py)}`), answer: list.indexOf(w), why }
        : { ask: 'What does this mean?', show: `<div class="stage flash">${zh(w.zh)}<span>${py(w.py)}</span></div>`, choices: list.map(x => x.mean), answer: list.indexOf(w), why };
    });
  };
}
