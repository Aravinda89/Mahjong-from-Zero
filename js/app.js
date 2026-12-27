// Pages, menu, progress and the end-of-lesson questions.
{
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const views = $$('[data-view]');
  const lessons = views.filter(v => v.dataset.level);
  const LEVELS = ['', 'Beginner', 'Intermediate', 'Advanced'];
  let done = new Set(read('mj.done', []));

  // Lesson headings, quizzes and next/back links
  lessons.forEach((v, i) => {
    const id = v.dataset.view, prev = lessons[i - 1], next = lessons[i + 1];
    v.insertAdjacentHTML('afterbegin', `<header class="felt head"><div class="wrap"><div><h1>${v.dataset.title}</h1><p>${v.dataset.sum}</p><p class="where">${LEVELS[v.dataset.level]}, lesson ${i + 1} of ${lessons.length}</p></div>${Tiles.html(MJ.parse(v.dataset.icon)[0])}</div></header>`);
    const box = document.createElement('div');
    box.className = 'wrap end';
    box.innerHTML = `<h2>Mahjong words in this lesson</h2><div data-widget="words" data-list="${v.dataset.words}"></div><h2>Check yourself</h2><div class="quiz">${QUIZ[id].map(([q, a], n) => `<fieldset data-n="${n}"><legend>${q}</legend><div class="choices">${a.map((x, j) => `<button type="button" class="choice" data-j="${j}">${x}</button>`).join('')}</div><p class="say" aria-live="polite"></p></fieldset>`).join('')}</div>
      <nav class="steps" aria-label="Lessons">${prev ? `<a href="#${prev.dataset.view}" class="btn quiet">Back: ${prev.dataset.title}</a>` : '<a href="#home" class="btn quiet">Back to the course</a>'}
      <a href="#${next ? next.dataset.view : 'play'}" class="btn finish">${next ? `Next: ${next.dataset.title}` : 'Finish and play'}</a></nav>`;
    v.append(box);
    $$('fieldset', box).forEach(f => {
      const [, , right, why] = QUIZ[id][f.dataset.n];
      $$('button', f).forEach(b => b.onclick = () => {
        const ok = +b.dataset.j === right;
        b.classList.add(ok ? 'good' : 'bad');
        if (ok) $$('button', f).forEach(x => { x.disabled = true; }); else b.disabled = true;
        $('.say', f).innerHTML = ok ? `<strong>Right.</strong> ${why}` : '<strong>Not quite.</strong> Try another answer.';
        if (ok) { f.dataset.ok = 1; if ($$('fieldset[data-ok]', box).length === QUIZ[id].length) mark(id); }
      });
    });
    $('.finish', box).addEventListener('click', () => mark(id));
  });
  function mark(id) { done.add(id); write('mj.done', [...done]); course(); }

  function course() {
    const first = lessons.find(v => !done.has(v.dataset.view)) || lessons[0];
    const all = done.size >= lessons.length;
    $('#start').href = `#${first.dataset.view}`;
    $('#start').textContent = all ? 'Start again from lesson 1' : done.size ? `Go on: ${first.dataset.title}` : 'Start lesson 1';
    $('#progress').textContent = `${lessons.filter(v => done.has(v.dataset.view)).length} of ${lessons.length} lessons done`;
    $('#course').innerHTML = [1, 2, 3].map(l => `<div><h2>${LEVELS[l]}</h2><p>${['', 'Tiles, sets, turns, and your first win.', 'Scoring, waits, and choosing what to throw.', 'Safe play, big hands, and other styles.'][l]}</p><ol start="${lessons.findIndex(v => +v.dataset.level === l) + 1}">${lessons.filter(v => +v.dataset.level === l).map(v => `<li><a href="#${v.dataset.view}" class="${done.has(v.dataset.view) ? 'done' : ''} ${v === first && !all ? 'now' : ''}">${Tiles.html(MJ.parse(v.dataset.icon)[0])}<span><strong>${v.dataset.title}</strong><small>${v.dataset.sum}</small></span>${done.has(v.dataset.view) ? '<em>Done</em>' : ''}</a></li>`).join('')}</ol></div>`).join('');
  }
  $('#reset').onclick = () => { done = new Set(); write('mj.done', []); course(); };

  $('#fan').innerHTML = MJ.parse('6z1s5z').map(t => Tiles.html(t)).join('');

  // Small tables built from the engine, so the numbers can never disagree with the game
  $$('[data-points]').forEach(el => {
    el.innerHTML = `<div class="points">${MJ.POINTS.map((p, f) => `<div class="${f === 3 ? 'key' : ''}"><span>${f} faan</span><b>${p}</b></div>`).join('')}</div>`;
  });

  // Helper numbers in the tile corners
  const help = $('#helpers');
  const setHelp = on => { document.body.classList.toggle('nohelp', !on); help.setAttribute('aria-pressed', on); help.textContent = on ? 'Hide the small helper numbers on tiles' : 'Show the small helper numbers on tiles'; write('mj.help', on); };
  help.onclick = () => setHelp(document.body.classList.contains('nohelp'));
  setHelp(read('mj.help', true));

  // One page at a time, chosen by the #name in the address
  const mounted = new Set();
  function route() {
    const id = location.hash.slice(1);
    const v = views.find(x => x.dataset.view === id) || views[0];
    views.forEach(x => { x.hidden = x !== v; });
    $$('[data-widget]', v).forEach(w => { if (!mounted.has(w)) { mounted.add(w); Widgets[w.dataset.widget](w); } });
    const top = v.dataset.level ? 'home' : v.dataset.view;
    $$('#menu a').forEach(a => { if (a.hash === `#${top}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    scrollTo(0, 0);
  }
  course();
  addEventListener('hashchange', route);
  route();
}
