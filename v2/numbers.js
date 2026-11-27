/* Nombres, prix, téléphone, dates et heures en chinois, avec le pinyin.
   Règles : 十一 (pas 一十) en tête de nombre ; 一十 au milieu (一百一十) ; 两 devant 百/千/万 en tête ;
   un seul 零 pour une suite de zéros ; 一 se prononce yì devant 百/千 et yí devant 万. */
const NUM = (() => {
  const D = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const DP = ['líng', 'yī', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ'];
  const UNITS = [['千', 'qiān'], ['百', 'bǎi'], ['十', 'shí']];

  function group(n, top) { // 1..9999 → [[caractère, pinyin], …]
    const digs = [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
    const out = []; let started = false, zero = false;
    digs.forEach((v, pos) => {
      if (v === 0) { if (started) zero = true; return; }
      if (zero) { out.push(['零', 'líng']); zero = false; }
      if (pos < 3) {
        if (pos === 2 && v === 1 && !started && top) out.push(['十', 'shí']);
        else {
          out.push(v === 2 && !started && top && pos <= 1 ? ['两', 'liǎng'] : [D[v], DP[v]]);
          out.push(UNITS[pos]);
        }
      } else out.push([D[v], DP[v]]);
      started = true;
    });
    return out;
  }
  function sandhi(cs) { // tons de 一 devant 百、千、万
    return cs.map((c, i) => {
      if (c[0] !== '一') return c;
      const nx = cs[i + 1] && cs[i + 1][0];
      if (nx === '百' || nx === '千') return ['一', 'yì'];
      if (nx === '万') return ['一', 'yí'];
      return c;
    });
  }
  function number(n) {
    n = Math.floor(n);
    if (n === 0) return [['零', 'líng']];
    let cs;
    if (n < 10000) cs = group(n, true);
    else {
      const w = Math.floor(n / 10000), r = n % 10000;
      cs = (w === 2 ? [['两', 'liǎng']] : group(w, true)).concat([['万', 'wàn']]);
      if (r) { if (r < 1000) cs.push(['零', 'líng']); cs = cs.concat(group(r, false)); }
    }
    return sandhi(cs);
  }
  const pack = (cs, fr) => ({ zh: cs.map(c => c[0]).join(''), sy: cs.map(c => c[1]), chars: cs, fr });
  const digitsRead = (s, one = 'yāo') => [...String(s)].map(d => d === '1' && one === 'yāo' ? ['幺', 'yāo'] : [D[+d], DP[+d]]);

  const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const WEEK = [['天', 'tiān', 'dimanche'], ['一', 'yī', 'lundi'], ['二', 'èr', 'mardi'], ['三', 'sān', 'mercredi'], ['四', 'sì', 'jeudi'], ['五', 'wǔ', 'vendredi'], ['六', 'liù', 'samedi']];
  const fmtN = n => n.toLocaleString('fr-FR');

  const make = {
    number: n => pack(number(n), fmtN(n)),
    price: n => pack((n === 2 ? [['两', 'liǎng']] : number(n)).concat([['块', 'kuài']]), `${fmtN(n)} yuans`),
    phone: s => pack(digitsRead(s), s.replace(/(\d{3})(\d{4})(\d{4})/, '$1 $2 $3')),
    year: y => pack(digitsRead(y, 'yī').map(c => c[0] === '幺' ? ['一', 'yī'] : c).concat([['年', 'nián']]), String(y)),
    date: (m, d) => pack(number(m).concat([['月', 'yuè']], number(d), [['号', 'hào']]), `${d === 1 ? '1er' : d} ${MONTHS[m - 1]}`),
    weekday: w => pack([['星', 'xīng'], ['期', 'qī'], [WEEK[w][0], WEEK[w][1]]], WEEK[w][2]),
    time: (h, m) => {
      const cs = (h === 2 ? [['两', 'liǎng']] : number(h)).concat([['点', 'diǎn']]);
      if (m === 30) cs.push(['半', 'bàn']);
      else if (m > 0) { if (m < 10) cs.push(['零', 'líng']); cs.push(...number(m), ['分', 'fēn']); }
      return pack(cs, `${h} h${m ? ' ' + String(m).padStart(2, '0') : ''}`);
    }
  };

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const LESSONS = [
    { id: 'n1', nom: '0 à 10', hanzi: '十', regles: ['Les chiffres de base : à connaître par cœur.', 'Pour compter des objets, « deux » se dit 两 liǎng : 两个, 两杯.'],
      ex: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => make.number(n)), gen: () => make.number(rnd(0, 10)) },
    { id: 'n2', nom: '11 à 99', hanzi: '九', regles: ['11 = 十一 (dix-un), 15 = 十五.', '20 = 二十 (deux-dix), 35 = 三十五 (trois-dix-cinq).'],
      ex: [11, 15, 20, 35, 48, 99].map(n => make.number(n)), gen: () => make.number(rnd(11, 99)) },
    { id: 'n3', nom: 'Les centaines', hanzi: '百', regles: ['百 bǎi = cent. 100 = 一百 yìbǎi, 200 = 两百.', 'Un zéro au milieu se dit 零 : 105 = 一百零五.', '110 = 一百一十 : on garde le 一 devant 十.'],
      ex: [100, 105, 110, 200, 350, 999].map(n => make.number(n)), gen: () => make.number(rnd(100, 999)) },
    { id: 'n4', nom: 'Milliers et 万', hanzi: '万', regles: ['千 qiān = mille, 万 wàn = dix mille.', 'On compte par groupes de 4 chiffres : 15 000 = 一万五千 (1 万 et 5 千).', 'Plusieurs zéros d\'affilée : un seul 零. 2 006 = 两千零六.'],
      ex: [1000, 2006, 3500, 10000, 15000, 48000].map(n => make.number(n)), gen: () => make.number(pick2([rnd(1000, 9999), rnd(10000, 99999), rnd(1, 9) * 1000, rnd(1, 9) * 10000 + rnd(1, 9) * 1000])) },
    { id: 'n5', nom: 'Les prix', hanzi: '钱', regles: ['À l\'oral, le yuan se dit 块 kuài (à l\'écrit 元 yuán).', '2 yuans = 两块. Pour demander : 多少钱？', 'Au total : 一共 + prix.'],
      ex: [2, 15, 30, 128, 350].map(n => make.price(n)), gen: () => make.price(pick2([rnd(1, 20), rnd(21, 99), rnd(1, 9) * 10, rnd(100, 500)])) },
    { id: 'n6', nom: 'Numéros de téléphone', hanzi: '幺', regles: ['On lit chiffre par chiffre.', 'Le 1 se dit 幺 yāo, pour ne pas le confondre avec 七 qī.', 'Les portables chinois ont 11 chiffres : 138 1234 5678.'],
      ex: ['13812345678'].map(s => make.phone(s)), gen: () => make.phone(pick2(['13', '15', '18']) + String(rnd(0, 9)) + String(rnd(10000000, 99999999))) },
    { id: 'n7', nom: 'Les dates', hanzi: '月', regles: ['Ordre : année, mois, jour (du plus grand au plus petit).', '年 nián = année (lue chiffre par chiffre), 月 yuè = mois, 号 hào = jour.', 'Jours : 星期一 lundi … 星期六 samedi, 星期天 dimanche.'],
      ex: [make.year(2026), make.date(11, 27), make.date(1, 1), make.weekday(1), make.weekday(0)], gen: () => pick2([make.date(rnd(1, 12), rnd(1, 28)), make.date(rnd(1, 12), rnd(1, 28)), make.weekday(rnd(0, 6)), make.year(pick2([1998, 2008, 2024, 2025, 2026, 2027, 2030]))]) },
    { id: 'n8', nom: 'L\'heure', hanzi: '点', regles: ['点 diǎn = heure, 分 fēn = minute, 半 bàn = et demie.', '2 h = 两点 (pas 二点).', '3 h 05 = 三点零五分.'],
      ex: [make.time(2, 0), make.time(3, 30), make.time(7, 15), make.time(9, 5)], gen: () => make.time(rnd(1, 12), pick2([0, 0, 30, 30, 15, 45, 5, 10, 20, 50])) }
  ];
  function pick2(a) { return a[Math.floor(Math.random() * a.length)]; }

  // Petit dictionnaire pour la bulle « toucher un mot »
  const DICT = { '零': ['líng', 'zéro'], '一': ['yī', 'un'], '二': ['èr', 'deux'], '两': ['liǎng', 'deux (pour compter)'], '三': ['sān', 'trois'], '四': ['sì', 'quatre'], '五': ['wǔ', 'cinq'], '六': ['liù', 'six'], '七': ['qī', 'sept'], '八': ['bā', 'huit'], '九': ['jiǔ', 'neuf'], '十': ['shí', 'dix'], '百': ['bǎi', 'cent'], '千': ['qiān', 'mille'], '万': ['wàn', 'dix mille'], '块': ['kuài', 'yuan (oral)'], '幺': ['yāo', 'un (au téléphone)'], '年': ['nián', 'année'], '月': ['yuè', 'mois'], '号': ['hào', 'jour du mois'], '星期': ['xīng qī', 'semaine'], '天': ['tiān', 'jour ; dimanche (星期天)'], '点': ['diǎn', 'heure'], '分': ['fēn', 'minute'], '半': ['bàn', 'et demie'] };

  return { number, make, LESSONS, DICT, MONTHS, rnd, fmtN };
})();
if (typeof module !== 'undefined') module.exports = NUM;
