// Draws all 42 tile faces as SVG, and adds the <mj-t> tag used in the lessons:
//   <mj-t>123m 555p 11z</mj-t>                       spaces make groups
//   <mj-t labels="Chow|Pung|Pair">123m 555p 11z</mj-t>  a label under each group
const Tiles = (() => {
  const BLUE = '#1c3f94', RED = '#c4202e', GREEN = '#0f7350';
  const COL = { b: BLUE, r: RED, g: GREEN };

  const dot = (x, y, r, k) => {
    const c = COL[k];
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.68}" fill="#fffdf4"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="${c}"/>`;
  };
  const bigDot = () => {
    let petals = '';
    for (let a = 0; a < 360; a += 45) petals += `<ellipse cx="30" cy="29" rx="3.6" ry="7" fill="${GREEN}" transform="rotate(${a} 30 42)"/>`;
    return `<circle cx="30" cy="42" r="23" fill="${BLUE}"/><circle cx="30" cy="42" r="20" fill="#fffdf4"/>${petals}<circle cx="30" cy="42" r="6.5" fill="${RED}"/>`;
  };
  const DOTS = {
    2: [[30, 24, 'g'], [30, 60, 'b']],
    3: [[15, 22, 'b'], [30, 42, 'r'], [45, 62, 'g']],
    4: [[18, 25, 'b'], [42, 25, 'g'], [18, 59, 'g'], [42, 59, 'b']],
    5: [[16, 22, 'b'], [44, 22, 'g'], [30, 42, 'r'], [16, 62, 'g'], [44, 62, 'b']],
    6: [[19, 20, 'g'], [41, 20, 'g'], [19, 44, 'r'], [41, 44, 'r'], [19, 64, 'r'], [41, 64, 'r']],
    7: [[13, 17, 'g'], [30, 24, 'g'], [47, 31, 'g'], [19, 48, 'r'], [41, 48, 'r'], [19, 66, 'r'], [41, 66, 'r']],
    8: [[19, 16, 'b'], [41, 16, 'b'], [19, 33, 'b'], [41, 33, 'b'], [19, 50, 'b'], [41, 50, 'b'], [19, 67, 'b'], [41, 67, 'b']],
    9: [[12, 20, 'g'], [30, 20, 'g'], [48, 20, 'g'], [12, 42, 'r'], [30, 42, 'r'], [48, 42, 'r'], [12, 64, 'b'], [30, 64, 'b'], [48, 64, 'b']],
  };
  const DOT_R = { 2: 12, 3: 10, 4: 11, 5: 9.5, 6: 9, 7: 7.8, 8: 7.8, 9: 8 };

  const stick = (x, y, h, k, turn = 0) => {
    const c = COL[k];
    return `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-3.6" y="${-h / 2}" width="7.2" height="${h}" rx="3.2" fill="${c}"/><rect x="-5" y="-2" width="10" height="4" rx="2" fill="${c}"/><path d="M-1 ${-h / 2 + 4}V-4M-1 4V${h / 2 - 4}" stroke="#fffdf4" stroke-width="1.5" stroke-linecap="round"/></g>`;
  };
  const STICKS = {
    2: [[30, 24, 'g'], [30, 60, 'g']],
    3: [[30, 24, 'g'], [18, 60, 'g'], [42, 60, 'g']],
    4: [[18, 24, 'g'], [42, 24, 'g'], [18, 60, 'g'], [42, 60, 'g']],
    5: [[14, 24, 'g'], [46, 24, 'g'], [30, 42, 'r'], [14, 60, 'g'], [46, 60, 'g']],
    6: [[14, 24, 'g'], [30, 24, 'g'], [46, 24, 'g'], [14, 60, 'g'], [30, 60, 'g'], [46, 60, 'g']],
    7: [[30, 17, 'r'], [14, 41, 'g'], [30, 41, 'g'], [46, 41, 'g'], [14, 65, 'g'], [30, 65, 'g'], [46, 65, 'g']],
    8: [[11, 24, 'g'], [23.5, 25, 'g', 28], [36.5, 25, 'g', -28], [49, 24, 'g'], [11, 60, 'g'], [23.5, 59, 'g', -28], [36.5, 59, 'g', 28], [49, 60, 'g']],
    9: [[14, 18, 'g'], [30, 18, 'r'], [46, 18, 'g'], [14, 42, 'g'], [30, 42, 'r'], [46, 42, 'g'], [14, 66, 'g'], [30, 66, 'r'], [46, 66, 'g']],
  };
  const STICK_H = { 7: 21, 9: 21 };

  const bird = `<path d="M30 70V58M24 70h12" stroke="${RED}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M22 44C10 48 7 60 9 70c6-3 14-9 19-18z" fill="${GREEN}"/><path d="M24 48c-6 5-8 12-8 19 6-3 11-9 13-16z" fill="${BLUE}"/>
    <path d="M20 40c0-9 7-14 14-14 9 0 14 7 13 15-1 11-9 18-18 17-6-1-9-9-9-18z" fill="${GREEN}"/>
    <path d="M27 38c6-3 13 0 14 7-6 6-13 5-16 1z" fill="#fffdf4"/><path d="M29 40c4-2 8 0 9 5-4 3-8 3-10 0z" fill="${RED}"/>
    <circle cx="38" cy="22" r="8.5" fill="${GREEN}"/><path d="M45 20l9 3-9 3z" fill="${RED}"/><circle cx="40" cy="20" r="2.6" fill="#fffdf4"/><circle cx="40.6" cy="20" r="1.3" fill="#14211d"/>
    <path d="M35 15c-2-4-5-5-8-5M38 14c0-4-2-6-4-7" stroke="${RED}" stroke-width="2" stroke-linecap="round" fill="none"/>`;

  const word = (s, x, y, size, c) => `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle" class="zh">${s}</text>`;
  const corner = (s, c = '#14211d') => `<text x="5" y="13" font-size="12.5" fill="${c}" class="ix">${s}</text>`;
  const blossom = (x, y, r, c) => {
    let s = '';
    for (let a = 0; a < 360; a += 72) s += `<circle cx="${x}" cy="${y - r}" r="${r * 0.78}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`;
    return s + `<circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="#f2b632"/>`;
  };

  // Leaves room above the picture for the small helper number.
  const low = s => `<g transform="translate(4.5 11.5) scale(.85)">${s}</g>`;

  function face(t) {
    const n = MJ.num(t);
    if (t < 9) return corner(n) + word('一二三四五六七八九'[t], 32, 38, 30, BLUE) + word('萬', 30, 72, 31, RED);
    if (t < 18) return corner(n) + (n === 1 ? bigDot() : low(DOTS[n].map(([x, y, k]) => dot(x, y, DOT_R[n], k)).join('')));
    if (t < 27) return corner(n) + (n === 1 ? bird : low(STICKS[n].map(([x, y, k, a]) => stick(x, y, STICK_H[n] || 30, k, a)).join('')));
    if (t < 31) return corner('ESWN'[t - 27]) + word('東南西北'[t - 27], 30, 58, 46, BLUE);
    if (t === 31) return word('中', 30, 58, 48, RED);
    if (t === 32) return word('發', 30, 58, 46, GREEN);
    if (t === 33) return `<rect x="10" y="13" width="40" height="54" rx="3" fill="none" stroke="${BLUE}" stroke-width="4"/><rect x="17" y="20" width="26" height="40" rx="2" fill="none" stroke="${BLUE}" stroke-width="1.8"/>`;
    const i = (t - 34) % 4, fl = t < 38;
    const c = fl ? ['#d8436b', '#8a4fb0', '#d9902a', GREEN][i] : ['#e07a9b', '#c4202e', '#c9702a', '#4a86c5'][i];
    return corner(i + 1, fl ? RED : BLUE) + word((fl ? '梅蘭菊竹' : '春夏秋冬')[i], 40, 30, 22, fl ? RED : BLUE)
      + `<path d="M12 74C20 66 26 62 31 54" stroke="${GREEN}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M19 68c-6 0-10-4-11-9 6-1 11 3 11 9z" fill="${GREEN}"/>` + blossom(34, 52, 8.5, c);
  }

  // One hidden copy of each face; every tile on the page points at it.
  const box = document.createElement('div');
  box.className = 'sprite';
  box.innerHTML = `<svg width="0" height="0" aria-hidden="true">${Array.from({ length: 42 }, (_, t) => `<symbol id="t${t}" viewBox="0 0 60 80">${face(t)}</symbol>`).join('')}</svg>`;
  document.body.prepend(box);

  const pic = t => `<svg viewBox="0 0 60 80" aria-hidden="true"><use href="#t${t}"/></svg>`;
  const html = (t, cls = '') => `<span class="t ${cls}">${pic(t)}</span>`;
  const back = (cls = '') => `<span class="t back ${cls}"></span>`;
  const button = (t, attrs = '', cls = '') => `<button type="button" class="t ${cls}" aria-label="${MJ.name(t)}" ${attrs}>${pic(t)}</button>`;
  const row = (tiles, cls = '') => `<span class="tiles ${cls}" role="img" aria-label="${tiles.map(MJ.name).join(', ')}">${tiles.map(t => html(t)).join('')}</span>`;
  const groups = (list, labels = []) => `<span class="groups">${list.map((g, i) =>
    `<span class="group">${row(g)}${labels[i] ? `<span class="label">${labels[i]}</span>` : ''}</span>`).join('')}</span>`;
  const setLabel = s => ({ chow: 'Chow', pung: 'Pung', kong: 'Kong' })[s.type];
  const split = sp => groups([...sp.sets.map(MJ.setTiles), [sp.pair, sp.pair]], [...sp.sets.map(setLabel), 'Pair']);

  customElements.define('mj-t', class extends HTMLElement {
    connectedCallback() {
      if (this.done) return;
      this.done = true;
      const list = this.textContent.trim().split(/\s+/).map(MJ.parse);
      this.innerHTML = groups(list, (this.getAttribute('labels') || '').split('|'));
    }
  });

  return { html, back, button, row, groups, split, setLabel };
})();
