// Mahjong words in English and Mandarin. Everything on the site that shows Chinese words reads them from here.
//
// In a page, write  <mj-w>Pung</mj-w>  and it becomes: Pung 碰 pèng “bump”.
// If the text is not the exact word, name the word: <mj-w k="ready">one tile from winning</mj-w>.
//
// Each line: [English names, characters, pinyin, say it like, what it means, word for word, note, traditional form if different, tile to show]
const WORDS = [
  { title: 'What people call out', note: 'These are the words you will hear most.', list: [
    ['chow|chows', '吃', 'chī', 'chrr', 'Chow: I take it for a run', 'eat'],
    ['pung|pungs', '碰', 'pèng', 'pung', 'Pung: I take it for three the same', 'bump'],
    ['kong|kongs', '杠', 'gàng', 'gahng', 'Kong: four the same', 'bar', '', '槓'],
    ['win', '胡', 'hú', 'hoo', 'I win with this tile!', '', 'Also written 和, with the same sound.'],
    ['self-draw', '自摸', 'zì mō', 'dzuh maw', 'Self-draw: I drew the winning tile', 'touched it myself'],
    ['ready', '听牌', 'tīng pái', 'ting pie', 'Ready: one tile from winning', 'listening for a tile', 'Some people say <span class="py">tìng pái</span>.', '聽牌'],
    ['pass', '过', 'guò', 'gwaw', 'Pass', '', '', '過'],
    ['', '不要', 'bú yào', 'boo yow', 'I don’t want it'],
  ] },
  { title: 'What you do', note: '', list: [
    ['', '打麻将', 'dǎ má jiàng', 'dah mah jyahng', 'To play mahjong', '', '', '打麻將'],
    ['mix', '洗牌', 'xǐ pái', 'shee pie', 'To mix the tiles', 'wash the tiles'],
    ['draw', '摸牌', 'mō pái', 'maw pie', 'To draw a tile', 'touch a tile'],
    ['throw|discard', '出牌', 'chū pái', 'choo pie', 'To throw a tile', 'put out a tile'],
    ['win on a discard', '放炮', 'fàng pào', 'fahng pow', 'To throw the tile another player wins on', 'fire the cannon', 'Also called 点炮 (<span class="py">diǎn pào</span>).'],
    ['false win', '诈胡', 'zhà hú', 'jah hoo', 'To call a win by mistake', 'fake win', '', '詐胡'],
    ['', '轮到你了', 'lún dào nǐ le', 'lwun dow nee luh', 'It is your turn', '', '', '輪到你了'],
    ['', '等一下', 'děng yí xià', 'dung ee shyah', 'Wait a moment'],
  ] },
  { title: 'The game', note: '', list: [
    ['mahjong', '麻将', 'má jiàng', 'mah jyahng', 'Mahjong', '', '', '麻將'],
    ['tile', '牌', 'pái', 'pie', 'A tile', '', 'Also used for playing cards.'],
    ['run', '顺子', 'shùn zi', 'shwun dzuh', 'Three in a row: a finished chow', '', '', '順子'],
    ['three the same', '刻子', 'kè zi', 'kuh dzuh', 'Three the same: a finished pung'],
    ['pair', '对子', 'duì zi', 'dway dzuh', 'A pair', '', '', '對子'],
    ['the eyes', '将', 'jiàng', 'jyahng', 'The one pair in a winning hand', 'general', 'Like the general in Chinese chess.', '將'],
    ['dealer', '庄家', 'zhuāng jiā', 'jwahng jyah', 'The dealer (East)', '', '', '莊家'],
    ['wall', '牌墙', 'pái qiáng', 'pie chyahng', 'The wall', 'tile wall', '', '牌牆'],
    ['dice', '骰子', 'tóu zi', 'toe dzuh', 'Dice'],
    ['seat wind|seat wind pung', '门风', 'mén fēng', 'mun fung', 'Your seat wind', 'door wind', '', '門風'],
    ['round wind|round wind pung', '圈风', 'quān fēng', 'chwen fung', 'The round wind', 'circle wind', '', '圈風'],
    ['faan', '番', 'fān', 'fahn', 'Faan: the value of a hand'],
    ['minimum', '起胡', 'qǐ hú', 'chee hoo', 'The minimum to win', 'start to win', '三番起胡 (<span class="py">sān fān qǐ hú</span>) means “at least 3 faan”.'],
    ['nobody wins', '流局', 'liú jú', 'lyo jyoo', 'Nobody wins this hand'],
  ] },
  { title: 'The tiles', note: 'For a number tile, say the number first, then the suit.', list: [
    ['dots', '筒', 'tǒng', 'tong', 'Dots', 'tube', 'Also called 饼 (<span class="py">bǐng</span>), “cakes”.', '', '1p'],
    ['bamboo', '条', 'tiáo', 'tyow', 'Bamboo', 'stick', 'Also called 索 (<span class="py">suǒ</span>).', '條', '2s'],
    ['characters', '万', 'wàn', 'wahn', 'Characters', 'ten thousand', '', '萬', '1m'],
    ['winds', '风牌', 'fēng pái', 'fung pie', 'The four winds', 'wind tiles', '', '風牌'],
    ['east|east wind', '东风', 'dōng fēng', 'dong fung', 'East wind', '', '', '東風', '1z'],
    ['south|south wind', '南风', 'nán fēng', 'nahn fung', 'South wind', '', '', '南風', '2z'],
    ['west|west wind', '西风', 'xī fēng', 'shee fung', 'West wind', '', '', '西風', '3z'],
    ['north|north wind', '北风', 'běi fēng', 'bay fung', 'North wind', '', '', '北風', '4z'],
    ['dragons', '箭牌', 'jiàn pái', 'jyen pie', 'The three dragons', 'arrow tiles'],
    ['red dragon|red dragon pung', '红中', 'hóng zhōng', 'hong jong', 'Red dragon', 'red centre', '', '紅中', '5z'],
    ['green dragon|green dragon pung', '发财', 'fā cái', 'fah tsai', 'Green dragon', 'get rich', '', '發財', '6z'],
    ['white dragon|white dragon pung', '白板', 'bái bǎn', 'bye bahn', 'White dragon', 'white board', '', '', '7z'],
    ['honors', '字牌', 'zì pái', 'dzuh pie', 'Honors: all winds and dragons', 'word tiles'],
    ['ends', '幺九', 'yāo jiǔ', 'yow jyo', 'Ends: the 1s and 9s', 'one and nine'],
    ['flowers|flowers and seasons', '花牌', 'huā pái', 'hwah pie', 'Flower tiles', '', '', '', '1f'],
  ] },
  { title: 'Numbers', note: 'With these and the three suits, you can name 27 of the 34 tiles.', list: [
    ['', '一', 'yī', 'ee', 'One'], ['', '二', 'èr', 'ar', 'Two'], ['', '三', 'sān', 'sahn', 'Three'],
    ['', '四', 'sì', 'suh', 'Four'], ['', '五', 'wǔ', 'woo', 'Five'], ['', '六', 'liù', 'lyo', 'Six'],
    ['', '七', 'qī', 'chee', 'Seven'], ['', '八', 'bā', 'bah', 'Eight', '', 'A lucky number.'], ['', '九', 'jiǔ', 'jyo', 'Nine'],
  ] },
  { title: 'Kinds of kong', note: '', list: [
    ['concealed kong', '暗杠', 'àn gàng', 'ahn gahng', 'Concealed kong: you drew all four', 'dark kong', '', '暗槓'],
    ['open kong', '明杠', 'míng gàng', 'ming gahng', 'Open kong: from a discard', 'bright kong', '', '明槓'],
    ['added kong', '加杠', 'jiā gàng', 'jyah gahng', 'Added kong: a fourth tile for an open pung', 'add kong', '', '加槓'],
    ['robbing the kong', '抢杠胡', 'qiǎng gàng hú', 'chyahng gahng hoo', 'Robbing the kong', 'rob the kong and win', '', '搶槓胡'],
    ['kong replacement|win on a kong replacement', '杠上开花', 'gàng shàng kāi huā', 'gahng shahng kye hwah', 'To win on the extra tile after a kong', 'a flower opens on the kong', '', '槓上開花'],
  ] },
  { title: 'Kinds of wait', note: '', list: [
    ['two-sided', '两面听', 'liǎng miàn tīng', 'lyahng myen ting', 'Two-sided wait', 'two faces', '', '兩面聽'],
    ['three-sided', '三面听', 'sān miàn tīng', 'sahn myen ting', 'Three-sided wait', 'three faces', '', '三面聽'],
    ['closed', '坎张', 'kǎn zhāng', 'kahn jahng', 'Closed wait: the middle is missing', 'pit tile', '', '坎張'],
    ['edge', '边张', 'biān zhāng', 'byen jahng', 'Edge wait: 1-2 or 8-9', 'edge tile', '', '邊張'],
    ['two pairs', '双碰', 'shuāng pèng', 'shwahng pung', 'Two-pair wait: either one becomes a pung', 'double bump', '', '雙碰'],
    ['single', '单钓', 'dān diào', 'dahn dyow', 'Single wait: for the pair', 'fishing alone', 'Also written 单吊.', '單釣'],
  ] },
  { title: 'Safe or dangerous', note: '', list: [
    ['fresh tile', '生张', 'shēng zhāng', 'shung jahng', 'A tile nobody has thrown yet', 'raw tile', '', '生張'],
    ['seen tile', '熟张', 'shú zhāng', 'shoo jahng', 'A tile already thrown before', 'cooked tile', '', '熟張'],
    ['safe tile', '安全牌', 'ān quán pái', 'ahn chwen pie', 'A safe tile'],
    ['dangerous tile', '危险牌', 'wēi xiǎn pái', 'way shyen pie', 'A dangerous tile', '', '', '危險牌'],
    ['attack', '进攻', 'jìn gōng', 'jin gong', 'To attack', '', '', '進攻'],
    ['defend', '防守', 'fáng shǒu', 'fahng shoh', 'To defend'],
  ] },
  { title: 'Winning hands', note: '', list: [
    ['common hand', '平胡', 'píng hú', 'ping hoo', 'Common hand: all chows', 'flat win', 'Also written 平和, with the same sound.'],
    ['all pungs', '碰碰胡', 'pèng pèng hú', 'pung pung hoo', 'All pungs', 'bump bump win'],
    ['mixed one suit', '混一色', 'hùn yī sè', 'hwun ee suh', 'Mixed one suit', 'mixed one colour'],
    ['full one suit', '清一色', 'qīng yī sè', 'ching ee suh', 'Full one suit', 'pure one colour'],
    ['mixed orphans', '混幺九', 'hùn yāo jiǔ', 'hwun yow jyo', 'Mixed orphans', 'mixed ones and nines'],
    ['small dragons', '小三元', 'xiǎo sān yuán', 'shyow sahn ywen', 'Small dragons', 'small three firsts', 'The “three firsts” were the winners of the old state exams.'],
    ['great dragons', '大三元', 'dà sān yuán', 'dah sahn ywen', 'Great dragons', 'great three firsts'],
    ['small winds', '小四喜', 'xiǎo sì xǐ', 'shyow suh shee', 'Small winds', 'small four joys'],
    ['chicken hand', '鸡胡', 'jī hú', 'jee hoo', 'Chicken hand: complete, but worth 0', 'chicken win', '', '雞胡'],
  ] },
  { title: 'Extra faan', note: '', list: [
    ['dragon pung', '箭刻', 'jiàn kè', 'jyen kuh', 'A pung of dragons', 'arrow pung'],
    ['concealed hand', '门前清', 'mén qián qīng', 'mun chyen ching', 'Concealed hand: no claimed sets', 'clear in front of the door', '', '門前清'],
    ['last tile', '海底捞月', 'hǎi dǐ lāo yuè', 'high dee laow yweh', 'To win on the last tile', 'lift the moon from the sea bed', '', '海底撈月'],
    ['no flowers', '无花', 'wú huā', 'woo hwah', 'No flowers', '', '', '無花'],
    ['your own flower|your own season|your own flower or season', '正花', 'zhèng huā', 'jung hwah', 'Your own flower or season', 'right flower'],
    ['all four flowers|all four seasons|all four flowers, or all four seasons', '一台花', 'yī tái huā', 'ee tie hwah', 'All four flowers, or all four seasons', 'one set of flowers'],
  ] },
  { title: 'The famous big hands', note: '', list: [
    ['all honors', '字一色', 'zì yī sè', 'dzuh ee suh', 'All honors', 'words in one colour'],
    ['all terminals', '清幺九', 'qīng yāo jiǔ', 'ching yow jyo', 'All terminals', 'pure ones and nines'],
    ['four concealed pungs', '四暗刻', 'sì àn kè', 'suh ahn kuh', 'Four concealed pungs', 'four dark pungs'],
    ['nine gates', '九莲宝灯', 'jiǔ lián bǎo dēng', 'jyo lyen baow dung', 'Nine gates', 'nine-lotus treasure lamp', '', '九蓮寶燈'],
    ['great winds', '大四喜', 'dà sì xǐ', 'dah suh shee', 'Great winds', 'great four joys'],
    ['all kongs', '四杠子', 'sì gàng zi', 'suh gahng dzuh', 'All kongs', 'four kongs', '', '四槓子'],
    ['thirteen orphans', '十三幺', 'shí sān yāo', 'shr sahn yow', 'Thirteen orphans', 'thirteen ones'],
    ['heavenly hand', '天胡', 'tiān hú', 'tyen hoo', 'Heavenly hand: East wins at once', 'win from heaven'],
    ['earthly hand', '地胡', 'dì hú', 'dee hoo', 'Earthly hand: a win on East’s first discard', 'win from earth'],
  ] },
  { title: 'Kinds of mahjong', note: '', list: [
    ['hong kong', '香港麻将', 'xiāng gǎng má jiàng', 'shyahng gahng mah jyahng', 'Hong Kong mahjong', '', '', '香港麻將'],
    ['japanese', '日本麻将', 'rì běn má jiàng', 'rr bun mah jyahng', 'Japanese mahjong', '', '', '日本麻將'],
    ['chinese official', '国标麻将', 'guó biāo má jiàng', 'gwaw byow mah jyahng', 'Chinese official mahjong', 'national standard', '', '國標麻將'],
    ['taiwanese', '台湾麻将', 'tái wān má jiàng', 'tie wahn mah jyahng', 'Taiwanese mahjong', '', '', '臺灣麻將'],
    ['sichuan', '四川麻将', 'sì chuān má jiàng', 'suh chwahn mah jyahng', 'Sichuan mahjong', '', '', '四川麻將'],
    ['american', '美国麻将', 'měi guó má jiàng', 'may gwaw mah jyahng', 'American mahjong', '', '', '美國麻將'],
  ] },
  { title: 'Being friendly', note: 'A few polite words make every table warmer.', list: [
    ['', '你好', 'nǐ hǎo', 'nee how', 'Hello'],
    ['', '谢谢', 'xiè xie', 'shyeh shyeh', 'Thank you', '', '', '謝謝'],
    ['', '不客气', 'bú kè qi', 'boo kuh chee', 'You are welcome', '', '', '不客氣'],
    ['', '请', 'qǐng', 'ching', 'Please (go ahead)', '', '', '請'],
    ['', '对不起', 'duì bu qǐ', 'dway boo chee', 'Sorry', '', '', '對不起'],
    ['', '没关系', 'méi guān xi', 'may gwahn shee', 'No problem', '', '', '沒關係'],
    ['', '好', 'hǎo', 'how', 'Good, OK'],
    ['', '恭喜', 'gōng xǐ', 'gong shee', 'Congratulations'],
    ['', '运气真好', 'yùn qi zhēn hǎo', 'yoon chee jun how', 'What good luck!', '', '', '運氣真好'],
    ['', '再来一局', 'zài lái yì jú', 'dzai lie ee jyoo', 'One more round!', '', '', '再來一局'],
    ['', '再见', 'zài jiàn', 'dzai jyen', 'Goodbye', '', '', '再見'],
  ] },
].map(g => ({ ...g, list: g.list.map(([names, zh, py, say, mean, lit = '', note = '', trad = '', tile = '']) => ({ names: names ? names.split('|') : [], zh, py, say, mean, lit, note, trad, tile })) }));

const Terms = (() => {
  const all = new Map();
  WORDS.forEach(g => g.list.forEach(w => w.names.forEach(n => all.set(n, w))));
  // Number tiles are number + suit: "5 of dots" is 五筒 wǔ tǒng.
  const numbers = WORDS.find(g => g.title === 'Numbers').list;
  ['characters', 'dots', 'bamboo'].forEach(s => numbers.forEach((n, i) => {
    const w = all.get(s);
    all.set(`${i + 1} of ${s}`, { zh: n.zh + w.zh, py: `${n.py} ${w.py}`, say: `${n.say} ${w.say}`, lit: '' });
  }));

  const key = text => text.trim().toLowerCase().replace(/\s*\([^)]*\)$/, '');
  const get = text => all.get(key(text));
  const zh = t => `<span class="zh" lang="zh-Hans">${t}</span>`;
  const py = t => `<span class="py" lang="zh-Latn">${t}</span>`;
  // Marks tile names and the first call in a sentence, for the news line of the game.
  const mark = text => text
    .replace(/\b(\d of (?:dots|bamboo|characters)|(?:East|South|West|North) wind|(?:Red|Green|White) dragon)\b/gi, '<mj-w>$1</mj-w>')
    .replace(/\b(concealed kong|kong|pung|chow|self-draw)\b/, '<mj-w>$1</mj-w>');

  if (typeof customElements !== 'undefined') {
    customElements.define('mj-w', class extends HTMLElement {
      connectedCallback() {
        if (this.done) return;
        this.done = true;
        const w = get(this.getAttribute('k') || this.textContent);
        if (w) this.insertAdjacentHTML('beforeend', ` <span class="cn"><span class="sg">${zh(w.zh)} ${py(w.py)}</span>${w.lit ? `<span class="lit"> “${w.lit}”</span>` : ''}</span>`);
      }
    });
  }
  return { get, zh, py, mark };
})();

if (typeof module !== 'undefined') module.exports = { WORDS, Terms };
