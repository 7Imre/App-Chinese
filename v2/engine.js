/* Moteur de contenu : relie mots, phrases et leçons.
   Partagé par l'appli et par le script de vérification du contenu. */
const ENGINE = (() => {
  const MARKS = { 1: 'āēīōūǖ', 2: 'áéíóúǘ', 3: 'ǎěǐǒǔǚ', 4: 'àèìòùǜ' };
  const toneOf = s => { for (const t of [1, 2, 3, 4]) for (const ch of MARKS[t]) if (s.includes(ch)) return t; return 5; };
  const PUNCT = /^[，。！？、：；,.!?]$/;
  const isCJK = c => /[㐀-鿿]/.test(c);

  const WORDS = {};
  const WORD_LIST = VOCAB.map(([z, p, f, s], i) => (WORDS[z] = { id: z, z, sy: p.trim().split(/\s+/), f, s, i }));

  function parse(str) {
    const raw = str.trim().split(/\s+/);
    const toks = raw.map(t => {
      if (PUNCT.test(t)) return { z: t, punct: true, sy: [] };
      if (/^[A-Za-z]+$/.test(t)) return { z: t, lat: true, sy: [t] };
      const [z, ov] = t.split('|');
      const base = WORDS[z];
      return { z, w: base ? z : null, ov: !!ov, sy: ov ? ov.split('_') : base ? base.sy.slice() : null };
    });
    // Règles de prononciation de 一 et 不
    toks.forEach((t, i) => {
      if (t.ov || t.punct || (t.z !== '一' && t.z !== '不')) return;
      const nx = toks.slice(i + 1).find(x => !x.punct);
      const direct = toks[i + 1] && !toks[i + 1].punct ? toks[i + 1] : null;
      if (t.z === '一') {
        if (!direct) { t.sy = ['yī']; return; }
        const nt = direct.sy && direct.sy.length ? toneOf(direct.sy[0]) : 0;
        t.sy = [(direct.z === '个' || nt === 4) ? 'yí' : 'yì'];
      } else {
        const nt = nx && nx.sy && nx.sy.length ? toneOf(nx.sy[0]) : 0;
        t.sy = [nt === 4 ? 'bú' : 'bù'];
      }
    });
    return toks;
  }

  function sentence(id, s, str, f) {
    const toks = parse(str);
    return {
      id, s, f, toks,
      zh: toks.map(t => t.z).join(''),
      py: toks.filter(t => !t.punct).map(t => t.sy.join(' ')).join(' '),
      words: [...new Set(toks.filter(t => t.w).map(t => t.w))],
      content: toks.filter(t => !t.punct)
    };
  }
  const SENTS = {};
  const SENT_LIST = PHRASES.map(([id, s, str, f]) => (SENTS[id] = sentence(id, s, str, f)));
  const BY_WORD = {};
  SENT_LIST.forEach(st => st.words.forEach(w => (BY_WORD[w] = BY_WORD[w] || []).push(st.id)));

  // Leçons : 4 mots consécutifs d'une même situation
  const LESSONS = [];
  SITUATIONS.forEach(sit => {
    const ws = WORD_LIST.filter(w => w.s === sit.id);
    for (let i = 0; i < ws.length; i += 4) LESSONS.push({ id: `${sit.id}-L${LESSONS.filter(l => l.s === sit.id).length + 1}`, s: sit.id, words: ws.slice(i, i + 4).map(w => w.id) });
  });
  const LESSON_OF = {};
  LESSONS.forEach((l, i) => l.words.forEach(w => (LESSON_OF[w] = i)));

  function dialogueLine(str, f) { return Object.assign(sentence('', '', str, f), {}); }

  return { toneOf, isCJK, WORDS, WORD_LIST, SENTS, SENT_LIST, BY_WORD, LESSONS, LESSON_OF, parse, sentence, dialogueLine };
})();
if (typeof module !== 'undefined') module.exports = ENGINE;
