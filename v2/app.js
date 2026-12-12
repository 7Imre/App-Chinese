'use strict';
/* Xué 2 — on apprend des MOTS, qu'on retrouve dans plusieurs phrases et situations.
   Toute la progression est gardée sur l'appareil (localStorage). */

const KEY = 'xue-v1';
const VERSION = '2.3.0';
const MIN = 60e3, HOUR = 36e5, DAY = 864e5;
const LEVEL_XP = 300;
const app = document.getElementById('app');
const overlay = document.getElementById('overlay');
const { toneOf, WORDS, WORD_LIST, SENTS, SENT_LIST, BY_WORD, LESSONS } = ENGINE;

/* ---------------- Outils ---------------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dk = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a && a.length ? a[Math.floor(Math.random() * a.length)] : undefined;
const wait = ms => new Promise(r => setTimeout(r, ms));
const fmt = n => Number(n).toLocaleString('fr-FR');
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const uniq = a => [...new Set(a)];

const I = {
  close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  speaker: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  speakerSm: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
  turtle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15c0-4 3.5-7 8-7s8 3 8 7z"/><path d="M20 15h2M6 15l-1 3M18 15l1 3M9 8.5l1.5 6.5M15 8.5l-1.5 6.5"/></svg>',
  mic: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  stop: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
  play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>',
  playBig: '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  flame: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1.2 3.6 5 6 5 10.5a5 5 0 0 1-10 0c0-2.4 1.3-3.8 2.5-5 0 2.2 1 3.5 2.5 3.5 0-3.4-1.4-5.8 0-9z"/></svg>',
  star: '<svg width="14" height="14" viewBox="0 0 24 24" fill="#F5B93D" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/></svg>',
  lock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  grid: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
  chart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  infinity: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18.2 8.2a5 5 0 1 1 0 7.6L12 12l-6.2 3.8a5 5 0 1 1 0-7.6L12 12z"/></svg>',
  loop: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/></svg>',
  book: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7M8 11h5"/></svg>',
  starOn: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#F5B93D" stroke="#D18A00" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8l2.8 6 6.6.7-5 4.5 1.4 6.5L12 17.2l-5.8 3.3 1.4-6.5-5-4.5 6.6-.7z"/></svg>',
  starOff: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9AA3B5" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8l2.8 6 6.6.7-5 4.5 1.4 6.5L12 17.2l-5.8 3.3 1.4-6.5-5-4.5 6.6-.7z"/></svg>',
  cal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  download: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  upload: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
  next: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5v14l10-7z"/><rect x="16" y="5" width="3" height="14" rx="1"/></svg>'
};

/* ---------------- Affichage du chinois ---------------- */
/* Deux 3e tons de suite : le premier se prononce comme un 2e ton (你好 s'écrit nǐ hǎo et se dit ní hǎo).
   On garde le pinyin écrit, comme dans les dictionnaires, et on signale la syllabe qui change. */
function markSandhi(list, syl) {
  for (let i = 0; i < list.length - 1; i++) {
    const a = syl(list[i]), b = syl(list[i + 1]);
    if (a && b && toneOf(a) === 3 && toneOf(b) === 3) list[i].sandhi = true;
  }
  return list;
}
const SANDHI_TIP = 'se prononce comme un 2e ton, car un 3e ton suit';
function charsOf(toks) {
  const out = [];
  toks.forEach((t, g) => {
    if (t.punct) out.push({ hz: t.z, punct: true, g });
    else if (t.lat) out.push({ hz: t.z, py: '', lat: true, g });
    else [...t.z].forEach((c, i) => out.push({ hz: c, py: (t.sy || [])[i] || '', w: t.w, g }));
  });
  return markSandhi(out, c => (c.punct || c.lat ? null : c.py));
}
function tkHTML(c) {
  if (c.punct) return `<span class="tk punct"><span class="py">&nbsp;</span><span class="hz">${esc(c.hz)}</span></span>`;
  if (c.blank) return `<span class="tk blank"><span class="py">&nbsp;</span><span class="hz">${c.fill ? esc(c.fill) : '&nbsp;'}</span></span>`;
  return `<span class="tk${c.lat ? ' lat' : ''}${c.cls ? ' ' + c.cls : ''}"><span class="py t${c.lat ? 5 : toneOf(c.py)}${c.sandhi ? ' sandhi' : ''}"${c.sandhi ? ` title="${esc(c.py)} ${SANDHI_TIP}"` : ''}>${c.py ? esc(c.py) : '&nbsp;'}</span><span class="hz">${esc(c.hz)}</span></span>`;
}
function charsHTML(chars, size = 'lg', cls = '', peek = false) {
  // un mot ne se coupe jamais en fin de ligne, et la ponctuation reste collée au mot qui la précède
  const groups = [];
  chars.forEach(c => {
    const last = groups[groups.length - 1];
    if (last && (c.punct || (c.g !== undefined && last[0].g === c.g && !last[last.length - 1].punct))) last.push(c); else groups.push([c]);
  });
  const canPeek = peek && !(typeof isTest === 'function' && isTest());
  return `<div class="zh zh-${size} ${cls}" lang="zh-Hans">${groups.map(g => {
    const inner = g.map(tkHTML).join(''), w = g[0].w;
    if (canPeek && w && (WORDS[w] || NUM.DICT[w])) return `<span class="grp pk" data-act="peek" data-w="${esc(w)}" role="button" tabindex="0" aria-label="Voir le sens de ${esc(g.filter(c => !c.punct).map(c => c.hz).join(''))}">${inner}</span>`;
    return g.length > 1 ? `<span class="grp">${inner}</span>` : inner;
  }).join('')}</div>`;
}
const sentHTML = (st, size, cls, peek) => charsHTML(charsOf(st.toks), size || sizeFor(st), cls, peek);
const wordChars = w => markSandhi([...w.z].map((c, i) => ({ hz: c, py: w.sy[i] })), c => c.py);
const wordHTML = (w, size = 'xl', cls = '') => charsHTML(wordChars(w), size, cls);
function sizeFor(st) { const n = charsOf(st.toks).filter(c => !c.punct).length; return n <= 6 ? 'xl' : n <= 9 ? 'lg' : 'md'; }
const pyLine = sy => markSandhi(sy.map(s => ({ s })), x => x.s).map(x => `<span class="t${toneOf(x.s)}${x.sandhi ? ' sandhi' : ''}"${x.sandhi ? ` title="${esc(x.s)} ${SANDHI_TIP}"` : ''}>${esc(x.s)}</span>`).join(' ');
const TONE_A = { 1: 'ā', 2: 'á', 3: 'ǎ', 4: 'à', 5: 'a' };
const TONE_NAME = { 1: '1er ton', 2: '2e ton', 3: '3e ton', 4: '4e ton', 5: 'ton neutre' };
const SIT_BY_ID = Object.fromEntries(SITUATIONS.map(s => [s.id, s]));
const sitIndex = sid => SITUATIONS.findIndex(s => s.id === sid);
const contentZh = st => st.content.map(t => t.z).join('');
const frTokens = f => f.replace(/[«»"()]/g, ' ').split(/\s+/).map(t => t.replace(/[.,!?;:]+$/g, '')).filter(t => t && !/^[?!.,;:—-]$/.test(t));

/* ---------------- État ---------------- */
function fresh() {
  return { v: 2, name: 'Axel', created: dk(), onboard: false, placement: null, cards: {}, sits: {}, exam: null, xp: 0, days: {}, settings: { rate: 0.85, voice: '', frVoice: '', sounds: true, speak: true, micOffUntil: 0, theme: 'auto' }, favs: [], badges: {}, stories: {}, num: { best: {} }, stats: { spoken: 0, perfect: 0, bestCombo: 0 } };
}
function migrate(s) {
  if (s.v === 1) { // version 1 : on apprenait des phrases → on reprend leurs mots
    const cards = {};
    Object.entries(s.cards || {}).forEach(([pid, c]) => {
      const st = SENTS[pid]; if (!st) return;
      st.words.forEach(w => { const prev = cards[w]; if (!prev || prev.iv < c.iv) cards[w] = { iv: c.iv, ease: c.ease || 2.5, due: c.due, reps: c.reps || 0, lapses: 0, ok: c.ok || 0, ko: 0, seen: c.seen || Date.now() }; });
    });
    Object.values(s.days || {}).forEach(d => { d.miss = {}; });
    s.cards = cards; s.v = 2;
  }
  return s;
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && (s.v === 1 || s.v === 2)) { const m = migrate(s); return Object.assign(fresh(), m, { settings: Object.assign(fresh().settings, m.settings || {}) }); } } catch (e) { /* stockage indisponible */ }
  return fresh();
}
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Impossible d'enregistrer ta progression sur cet appareil."); } }
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignoré */ }
save();
/* Thème clair ou sombre : « auto » suit le réglage du téléphone */
const DARK_Q = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
function applyTheme() {
  const t = S.settings.theme || 'auto';
  const dark = t === 'dark' || (t === 'auto' && !!DARK_Q && DARK_Q.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
applyTheme();
if (DARK_Q) { const f = () => { if ((S.settings.theme || 'auto') === 'auto') applyTheme(); }; if (DARK_Q.addEventListener) DARK_Q.addEventListener('change', f); else if (DARK_Q.addListener) DARK_Q.addListener(f); }
function today() { const k = dk(); return S.days[k] || (S.days[k] = { s: 0, a: 0, c: 0, xp: 0, n: 0, t: 0, l: 0, miss: {} }); }

const level = () => 1 + Math.floor(S.xp / LEVEL_XP);
function addXP(n) { S.xp += n; today().xp += n; if (R && !R.finished) R.xp += n; }
function streak() {
  const d = new Date(); let n = 0;
  if (!((S.days[dk(d)] || {}).s > 0)) d.setDate(d.getDate() - 1);
  while ((S.days[dk(d)] || {}).s > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ---------------- Répétition espacée (sur les mots) ---------------- */
function nextIv(c, g) {
  const iv = c.iv;
  if (g === 0) return 0;
  if (g === 1) return iv < 1 ? 1 : Math.max(1, Math.round(iv * 1.2));
  if (g === 2) return iv < 1 ? 1 : iv < 3 ? 3 : Math.round(iv * c.ease);
  return iv < 1 ? 3 : Math.max(iv + 1, Math.round(iv * c.ease * 1.3));
}
function introduce(w, iv = 0) {
  if (S.cards[w]) return;
  S.cards[w] = { iv, ease: 2.5, due: iv ? startOfDay() + iv * DAY + 3 * HOUR : Date.now() + 10 * MIN, reps: 0, lapses: 0, ok: 0, ko: 0, seen: Date.now() };
}
function grade(w, g) {
  const c = S.cards[w]; if (!c) return;
  const iv = nextIv(c, g);
  c.reps++; c.last = Date.now();
  if (g === 0) { c.lapses++; c.ko++; c.ease = Math.max(1.3, c.ease - 0.2); c.due = Date.now() + 10 * MIN; markMiss(w); }
  else { c.ok++; if (g === 1) c.ease = Math.max(1.3, c.ease - 0.15); if (g === 3) c.ease = Math.min(3.2, c.ease + 0.15); c.due = startOfDay() + iv * DAY + 3 * HOUR; }
  c.iv = iv;
}
function markMiss(w) { if (!w) return; const m = today().miss; m[w] = (m[w] || 0) + 1; }

const learned = w => !!S.cards[w];
const mastered = w => !!S.cards[w] && S.cards[w].iv >= 4;
const learnedWords = () => Object.keys(S.cards).filter(w => WORDS[w]);
const dueWords = () => Object.entries(S.cards).filter(([w, c]) => WORDS[w] && c.due <= Date.now()).sort((a, b) => a[1].due - b[1].due).map(([w]) => w);
const sitWords = s => WORD_LIST.filter(w => w.s === s.id).map(w => w.id);
function unlocked(s) { const i = sitIndex(s.id); return i === 0 || !!(S.sits[SITUATIONS[i - 1].id] || {}).passed; }
const passed = s => !!(S.sits[s.id] || {}).passed;
const currentSit = () => SITUATIONS.find(s => unlocked(s) && !passed(s)) || null;
function sitCounts(s) { const ws = sitWords(s); return { total: ws.length, learned: ws.filter(learned).length, mastered: ws.filter(mastered).length }; }
const testReady = s => !!s && unlocked(s) && sitCounts(s).learned === sitCounts(s).total;
const allPassed = () => SITUATIONS.every(passed);
function nextLesson(s) { return s ? LESSONS.find(l => l.s === s.id && l.words.some(w => !learned(w))) : null; }
const usable = st => st.words.every(learned);
const usableSents = () => SENT_LIST.filter(usable);
function sentsFor(w, extra) { return (BY_WORD[w] || []).map(id => SENTS[id]).filter(st => st.words.every(x => learned(x) || (extra && extra.includes(x)))); }
const allWordsLearned = () => learnedWords();

/* ---------------- Voix ---------------- */
const TTS = {
  ok: 'speechSynthesis' in window, zh: null, fr: null, zhList: [], frList: [],
  load() {
    if (!this.ok) return;
    const vs = speechSynthesis.getVoices();
    const cn = vs.filter(v => /^(zh[-_](CN|Hans)|cmn)/i.test(v.lang));
    this.zhList = cn.length ? cn : vs.filter(v => /^zh/i.test(v.lang) && !/HK/i.test(v.lang));
    this.frList = vs.filter(v => /^fr/i.test(v.lang));
    this.zh = this.zhList.find(v => v.name === S.settings.voice) || this.zhList.find(v => /Tingting|Ting-Ting|Lili|Xiaoxiao|Yu-shu|普通话/i.test(v.name)) || this.zhList[0] || null;
    this.fr = this.frList.find(v => v.name === S.settings.frVoice) || this.frList.find(v => /fr[-_]FR/i.test(v.lang)) || this.frList[0] || null;
  },
  speak(text, { lang = 'zh', rate } = {}) {
    return new Promise(res => {
      if (!this.ok || !text) return res();
      const go = () => {
        try {
          const u = new SpeechSynthesisUtterance(text);
          const v = lang === 'zh' ? this.zh : this.fr;
          if (v) u.voice = v;
          u.lang = v ? v.lang : (lang === 'zh' ? 'zh-CN' : 'fr-FR');
          u.rate = rate ?? (lang === 'zh' ? S.settings.rate : 1);
          let done = false;
          const fin = () => { if (done) return; done = true; clearTimeout(tm); setSpeaking(false); res(); };
          u.onend = fin; u.onerror = fin;
          const tm = setTimeout(fin, 2000 + text.length * 500 / u.rate);
          setSpeaking(true);
          speechSynthesis.speak(u);
        } catch (e) { res(); }
      };
      if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(go, 80); } else go();
    });
  },
  stop() { try { speechSynthesis.cancel(); } catch (e) { /* ignoré */ } setSpeaking(false); }
};
if (TTS.ok) { TTS.load(); speechSynthesis.onvoiceschanged = () => TTS.load(); }
function setSpeaking(on) { document.querySelectorAll('.play[data-live]').forEach(b => b.classList.toggle('speaking', on)); }
const say = (text, slow) => TTS.speak(text, slow ? { rate: 0.6 } : {});
const sayWord = (w, slow) => say(WORDS[w].z, slow);
const saySent = (id, slow) => say(SENTS[id].zh, slow);

/* ---------------- Sons de réussite ---------------- */
const SFX = {
  ctx: null,
  play(kind) {
    if (!S.settings.sounds) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const c = this.ctx; if (c.state === 'suspended') c.resume();
      const notes = kind === 'ok' ? [[659, 0], [988, 0.09]] : kind === 'done' ? [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3]] : [[233, 0], [196, 0.13]];
      notes.forEach(([f, t]) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = kind === 'ko' ? 'triangle' : 'sine'; o.frequency.value = f;
        const t0 = c.currentTime + t;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
        o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.25);
      });
    } catch (e) { /* pas de son */ }
  }
};

/* ---------------- Fabrication des exercices ---------------- */
const SKILL = { typepy: 'Écriture', meaning: 'Vocabulaire', pickword: 'Vocabulaire', pairs: 'Vocabulaire', hearword: 'Écoute', hear: 'Écoute', cloze: 'Lecture', tofr: 'Lecture', tozh: 'Construction', dturn: 'Dialogue', speak: 'Prononciation', curve: 'Prononciation', tone: 'Tons' };
function wordOpts(w, n = 4, mode) {
  const W0 = WORDS[w];
  const pool = shuffle(learnedWords().filter(x => x !== w)).concat(shuffle(WORD_LIST.map(x => x.id).filter(x => x !== w)));
  const out = [w], fs = new Set([W0.f]), zs = new Set([W0.z]), pys = new Set([W0.sy.join(' ')]);
  for (const x of pool) {
    if (out.length >= n) break;
    const X = WORDS[x];
    if (fs.has(X.f) || zs.has(X.z) || (mode === 'sound' && pys.has(X.sy.join(' ')))) continue;
    fs.add(X.f); zs.add(X.z); pys.add(X.sy.join(' ')); out.push(x);
  }
  return shuffle(out);
}
const goodForTofr = st => !/[()]/.test(st.f) && frTokens(st.f).length <= 9 && st.content.length >= 2;
function tilesZh(st) {
  const own = new Set(st.content.map(t => t.z));
  const extra = shuffle(learnedWords().length > 6 ? learnedWords() : WORD_LIST.map(x => x.id)).filter(x => !own.has(x)).slice(0, 2);
  const tiles = st.content.map((t, i) => ({ k: 'c' + i, z: t.z, sy: t.lat ? [] : t.sy }));
  extra.forEach((x, i) => tiles.push({ k: 'x' + i, z: WORDS[x].z, sy: WORDS[x].sy }));
  return shuffle(tiles);
}
function tilesFr(st) {
  const exp = frTokens(st.f), low = new Set(exp.map(t => t.toLowerCase()));
  const extra = [];
  for (const o of shuffle(SENT_LIST)) { for (const t of frTokens(o.f)) { if (extra.length >= 3) break; if (!low.has(t.toLowerCase()) && !extra.some(e => e.toLowerCase() === t.toLowerCase())) extra.push(t); } if (extra.length >= 3) break; }
  return shuffle(exp.map((t, i) => ({ k: 'c' + i, t })).concat(extra.map((t, i) => ({ k: 'x' + i, t }))));
}
function mk(t, o) {
  const it = Object.assign({ t }, o);
  if (t === 'meaning' || t === 'pickword') it.opts = wordOpts(o.w);
  if (t === 'hearword') it.opts = wordOpts(o.w, 4, 'sound');
  if (t === 'cloze') { const st = SENTS[o.sid]; it.opts = wordOpts(o.w); it.idx = st.toks.findIndex(x => x.w === o.w); }
  if (t === 'tozh' || t === 'hear') { it.tiles = tilesZh(SENTS[o.sid]); it.picked = []; }
  if (t === 'tofr') { it.tiles = tilesFr(SENTS[o.sid]); it.picked = []; }
  it.skill = SKILL[t] || '';
  return it;
}
/* Exercice de révision d'un mot, adapté à sa solidité */
function wordItem(w, pool) {
  const c = S.cards[w] || { iv: 0 };
  const sts = shuffle(sentsFor(w));
  const st = sts[0], stF = sts.find(goodForTofr);
  let types;
  if (c.iv < 1) types = ['meaning', 'pickword', 'hearword'];
  else if (c.iv < 4) types = ['cloze', 'pickword', 'hearword', 'meaning', 'tofr', 'typepy'];
  else types = ['cloze', 'tozh', 'tofr', 'hear', 'cloze', 'typepy'];
  if (pool) types = types.filter(t => pool.includes(t)).length ? types.filter(t => pool.includes(t)) : pool;
  const okTypes = types.filter(t => (t === 'cloze' || t === 'tozh' || t === 'hear') ? !!st : t === 'tofr' ? !!stF : true);
  const t = pick(okTypes.length ? okTypes : ['meaning', 'pickword']);
  if (t === 'typepy') return mk('typepy', { w });
  if (t === 'cloze' || t === 'tozh' || t === 'hear') return mk(t, { w, sid: st.id });
  if (t === 'tofr') return mk(t, { w, sid: stF.id });
  return mk(t, { w });
}
function typepyItem() {
  const pool = learnedWords().filter(w => (S.cards[w] || {}).iv >= 1 && ![...WORDS[w].z].some(c => /[A-Za-z]/.test(c)));
  const w = pick(pool); return w ? mk('typepy', { w }) : null;
}
function sentenceItem(types = ['tozh', 'tofr', 'hear'], filter) {
  const pool = shuffle(usableSents().filter(st => st.content.length >= 2 && (!filter || filter(st))));
  const t = pick(types);
  const st = t === 'tofr' ? pool.find(goodForTofr) : pool[0];
  if (!st) return null;
  return mk(t, { sid: st.id, w: pick(st.words) });
}
function pairsItem(ws) {
  const list = uniq(ws).filter(w => WORDS[w]).slice(0, 5);
  const seenF = new Set(); const clean = list.filter(w => { const f = WORDS[w].f; if (seenF.has(f)) return false; seenF.add(f); return true; });
  if (clean.length < 3) return null;
  return { t: 'pairs', ws: clean, left: shuffle(clean), right: shuffle(clean), done: [], sel: null, wrong: null, errs: {}, skill: 'Vocabulaire' };
}
// Pas de mot « 3e ton + 3e ton » ici : on l'entendrait 2-3 alors qu'il s'écrit 3-3.
function toneCandidates() { return WORD_LIST.filter(w => learned(w.id) && w.sy.length === 2 && ![...w.z].some(c => /[A-Za-z]/.test(c)) && !(toneOf(w.sy[0]) === 3 && toneOf(w.sy[1]) === 3)); }
function toneItem() {
  const pool = toneCandidates(); if (!pool.length) return null;
  const w = pick(pool), correct = w.sy.map(toneOf).join('-');
  const set = new Set([correct]); let guard = 0;
  while (set.size < 4 && guard++ < 60) {
    const a = 1 + Math.floor(Math.random() * 4);
    const b = (toneOf(w.sy[1]) === 5 && Math.random() < 0.5) ? 5 : 1 + Math.floor(Math.random() * 4);
    set.add(a + '-' + b);
  }
  return { t: 'tone', w: w.id, correct, opts: shuffle([...set]), skill: 'Tons' };
}
function curveItem() {
  const pool = WORD_LIST.filter(w => learned(w.id) && w.sy.length <= 2 && w.sy.every(s => toneOf(s) !== 5) && !(w.sy.length === 2 && toneOf(w.sy[0]) === 3 && toneOf(w.sy[1]) === 3));
  const w = pick(pool); return w ? { t: 'curve', w: w.id, state: 'idle', skill: 'Prononciation' } : null;
}
function speakItem() {
  const pool = usableSents().filter(st => st.content.length >= 2 && charsOf(st.toks).filter(c => !c.punct && !c.lat).length <= 9);
  const st = pick(pool); return st ? { t: 'speak', sid: st.id, state: 'idle', mode: PRON.SR ? 'sr' : 'rec', skill: 'Prononciation' } : null;
}
const dialogItem = sid => ({ t: 'dialog', sid, turn: 0, log: [], fb: null, done: false });
function dturnItem(sid, ti) { const d = DIALOGUES[sid]; if (ti === undefined) ti = Math.floor(Math.random() * d.tours.length); return { t: 'dturn', sid, ti, opts: shuffle(d.tours[ti].choix.map((c, i) => i)), skill: 'Dialogue' }; }
const lineOf = (str, f) => ENGINE.sentence('', '', str, f);
const choiceLine = c => c.ref ? SENTS[c.ref] : lineOf(c.w, c.f);
const push = (q, it) => { if (it) q.push(it); };

function dailyQueue(opts = {}) {
  const q = [];
  const due = dueWords().slice(0, 10);
  if (due.length >= 6) { push(q, pairsItem(due.slice(0, 4))); due.slice(4).forEach(w => push(q, wordItem(w))); }
  else due.forEach(w => push(q, wordItem(w)));
  const cur = currentSit(), lesson = opts.noNew ? null : nextLesson(cur);
  const fresh = lesson ? lesson.words.filter(w => !learned(w)) : [];
  const tones = [toneItem(), toneItem()].filter(Boolean);
  if (tones[0]) q.splice(Math.min(q.length, 3), 0, tones[0]);
  if (fresh.length) {
    q.push({ t: 'lesson', lesson: lesson.id, words: fresh });
    fresh.forEach(w => q.push({ t: 'learn', w, lesson: fresh }));
    q.push({ t: 'lesson-check', words: fresh });
  }
  for (let i = 0; i < 2; i++) push(q, sentenceItem());
  if (!q.some(x => x.t === 'typepy')) push(q, typepyItem());
  if (tones[1]) q.push(tones[1]);
  if (PRON.enabled()) { push(q, speakItem()); if (PRON.mic && Math.random() < 0.6) push(q, curveItem()); }
  const passedSits = SITUATIONS.filter(passed);
  const ds = cur && sitCounts(cur).learned >= Math.ceil(sitCounts(cur).total / 2) ? cur : pick(passedSits);
  if (ds) q.push(dialogItem(ds.id));
  if ((S.num.best || {}).n1 !== undefined) push(q, numReviewItem());
  if (q.filter(x => x.t !== 'lesson').length < 6) learnedWords().length && shuffle(learnedWords()).slice(0, 6 - q.length).forEach(w => push(q, wordItem(w)));
  return q;
}
/* Après les fiches d'une leçon : paires puis une phrase par nouveau mot */
function expandLessonCheck(words) {
  const out = [];
  if (words.length >= 3) push(out, pairsItem(words));
  else words.forEach(w => out.push(mk('pickword', { w })));
  shuffle(words).forEach(w => {
    const st = shuffle(sentsFor(w))[0];
    if (st) out.push(mk(pick(['cloze', 'cloze', 'tozh']), { w, sid: st.id }));
    else out.push(mk('meaning', { w }));
  });
  return out;
}
function expressQueue(ws) {
  const list = ws && ws.length ? ws : learnedWords().sort((a, b) => (S.cards[b].lapses - S.cards[a].lapses) || (S.cards[a].iv - S.cards[b].iv)).slice(0, 6);
  const q = []; push(q, pairsItem(list.slice(0, 4)));
  list.forEach(w => push(q, wordItem(w, ['cloze', 'hearword', 'pickword', 'tozh'])));
  return q;
}
function lessonQueue(sid) {
  const s = sid ? SIT_BY_ID[sid] : currentSit();
  const l = nextLesson(s); if (!l) return [];
  const fresh = l.words.filter(w => !learned(w));
  return [{ t: 'lesson', lesson: l.id, words: fresh }].concat(fresh.map(w => ({ t: 'learn', w, lesson: fresh })), [{ t: 'lesson-check', words: fresh }]);
}
function sitPracticeQueue(sid) {
  const ws = shuffle(sitWords(SIT_BY_ID[sid]).filter(learned)).slice(0, 8);
  const q = []; push(q, pairsItem(ws.slice(0, 4)));
  ws.forEach(w => push(q, wordItem(w)));
  return q;
}
function speakQueue() { const q = []; for (let i = 0; i < 4; i++) push(q, speakItem()); for (let i = 0; i < 2; i++) push(q, curveItem()); return q; }
function testQueue(sid) {
  const s = SIT_BY_ID[sid], ws = shuffle(sitWords(s));
  const sts = shuffle(SENT_LIST.filter(st => st.s === sid && usable(st) && st.content.length >= 2));
  const q = [];
  ws.slice(0, 2).forEach(w => q.push(mk('meaning', { w })));
  ws.slice(2, 4).forEach(w => q.push(mk('pickword', { w })));
  ws.slice(4, 5).forEach(w => q.push(mk('hearword', { w })));
  const clozeW = ws.slice(5).filter(w => sts.some(st => st.words.includes(w))).slice(0, 2);
  clozeW.forEach(w => { const st = sts.find(x => x.words.includes(w)); q.push(mk('cloze', { w, sid: st.id })); });
  const rest = sts.filter(st => !q.some(it => it.sid === st.id));
  const tf = rest.find(goodForTofr); if (tf) q.push(mk('tofr', { sid: tf.id, w: tf.words[0] }));
  const tz = rest.find(st => st !== tf); if (tz) q.push(mk('tozh', { sid: tz.id, w: tz.words[0] }));
  q.push(dturnItem(sid));
  while (q.length < 10) q.push(mk('meaning', { w: pick(ws) }));
  return shuffle(q.slice(0, 10));
}
function examQueue() {
  const q = [];
  SITUATIONS.forEach(s => {
    const w = pick(sitWords(s)); q.push(mk(pick(['meaning', 'pickword', 'hearword']), { w }));
    const st = pick(SENT_LIST.filter(x => x.s === s.id && usable(x) && x.content.length >= 2));
    if (st) { const t = pick(['cloze', 'tozh', 'hear', goodForTofr(st) ? 'tofr' : 'cloze']); const ww = pick(st.words); q.push(mk(t, { sid: st.id, w: ww })); }
  });
  shuffle(SITUATIONS).slice(0, 4).forEach(s => q.push(dturnItem(s.id)));
  return shuffle(q);
}
function placementQueue() {
  const q = [], before = new Set();
  SITUATIONS.forEach(s => {
    sitWords(s).forEach(w => before.add(w));
    const w = pick(sitWords(s));
    q.push(Object.assign(mk('meaning', { w }), { psid: s.id }));
    const st = pick(SENT_LIST.filter(x => x.s === s.id && x.words.every(y => before.has(y)) && goodForTofr(x)));
    if (st) q.push(Object.assign(mk('tofr', { sid: st.id, w: st.words[0] }), { psid: s.id }));
  });
  return q;
}

/* ---------------- Prononciation ---------------- */
/* Sur iPhone, la reconnaissance vocale n'existe que dans Safari : dans l'app installée sur l'écran
   d'accueil, elle est annoncée mais ne marche pas (et peut faire planter la page). On passe alors
   en « Enregistre-toi et compare ». Si un plantage survient malgré tout, on la désactive. */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
const SR_FLAG = 'xue-sr-pending';
const PRON = {
  SR_RAW: window.SpeechRecognition || window.webkitSpeechRecognition || null,
  get SR() { return (IOS && STANDALONE) || (S.settings && S.settings.srBroken) ? null : this.SR_RAW; },
  mic: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
  recOK: typeof window.MediaRecorder !== 'undefined',
  enabled() { return S.settings.speak && Date.now() > (S.settings.micOffUntil || 0) && !!(this.SR || this.mic); }
};
const ZH_DIGITS = '零一二三四五六七八九';
function numToZh(n) {
  n = +n; if (isNaN(n) || n > 999) return String(n);
  if (n < 10) return ZH_DIGITS[n];
  if (n < 100) { const t = Math.floor(n / 10), u = n % 10; return (t > 1 ? ZH_DIGITS[t] : '') + '十' + (u ? ZH_DIGITS[u] : ''); }
  const h = Math.floor(n / 100), r = n % 100; return ZH_DIGITS[h] + '百' + (r ? (r < 10 ? '零' : '') + numToZh(r) : '');
}
const normZh = s => (s || '').replace(/\d+/g, m => numToZh(m)).replace(/[^㐀-鿿]/g, '');
function matchChars(target, heard) { // plus longue sous-suite commune : quels caractères ont été reconnus
  const a = [...target], b = [...heard], n = a.length, m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? 1 + L[i + 1][j + 1] : Math.max(L[i + 1][j], L[i][j + 1]);
  const ok = new Array(n).fill(false); let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { ok[i] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return ok;
}
function srFallback(it, note) {
  it.mode = 'rec'; it.state = 'idle'; it.sr = null;
  if (note) it.note = note;
  if (view === 'run' && cur() === it) render();
}
function srStart() {
  const it = cur(); if (!it || it.t !== 'speak') return;
  if (!PRON.SR) { srFallback(it); return; }
  TTS.stop();
  let rec;
  try { rec = new PRON.SR(); } catch (e) { srFallback(it); return; }
  try { rec.lang = 'zh-CN'; rec.interimResults = false; rec.maxAlternatives = 5; rec.continuous = false; } catch (e) { /* ignoré */ }
  let got = false, ended = false, watchdog = null;
  const done = () => { ended = true; clearTimeout(watchdog); try { localStorage.removeItem(SR_FLAG); } catch (e) { /* ignoré */ } };
  rec.onresult = e => {
    if (got) return; got = true; done();
    try {
      const r = e.results && e.results[0], alts = [];
      if (r) for (let i = 0; i < r.length; i++) { const a = r[i] || (r.item && r.item(i)); if (a && a.transcript) alts.push(a.transcript); }
      if (!alts.length) { it.state = 'idle'; it.note = "Je n'ai rien compris. Réessaie en parlant près du micro."; if (view === 'run') render(); return; }
      speechResult(it, alts);
    } catch (err) { srFallback(it, "La reconnaissance vocale a eu un souci : enregistre-toi et compare avec le modèle."); }
  };
  rec.onerror = e => {
    done();
    const er = e && e.error;
    if (['not-allowed', 'service-not-allowed', 'audio-capture', 'network', 'language-not-supported'].includes(er)) {
      srFallback(it, er === 'network' ? "La reconnaissance vocale a besoin d'Internet. En attendant, enregistre-toi et compare." : er === 'not-allowed' ? "Le micro est refusé. Autorise-le dans les réglages de l'iPhone, ou enregistre-toi plus tard." : "La reconnaissance vocale n'est pas disponible ici : enregistre-toi et compare avec le modèle.");
      return;
    }
    if (er === 'no-speech') it.note = "Je n'ai rien entendu. Réessaie en parlant près du micro.";
    it.state = 'idle'; if (view === 'run') render();
  };
  rec.onend = () => { done(); if (!got && it.state === 'listening') { it.state = 'idle'; if (view === 'run') render(); } };
  it.state = 'listening'; it.note = ''; it.sr = rec; render();
  // Laisse la synthèse vocale libérer le micro avant d'écouter (sinon iOS peut bloquer l'audio).
  setTimeout(() => {
    if (cur() !== it || it.state !== 'listening') return;
    try { localStorage.setItem(SR_FLAG, String(Date.now())); } catch (e) { /* ignoré */ }
    try { rec.start(); } catch (e) { done(); srFallback(it); return; }
    // Si rien ne revient au bout de 12 s, on arrête et on passe à l'enregistrement.
    watchdog = setTimeout(() => {
      if (ended || got) return;
      try { rec.abort(); } catch (e) { /* ignoré */ }
      done(); srFallback(it, "La reconnaissance vocale ne répond pas : enregistre-toi et compare avec le modèle.");
    }, 12000);
  }, 250);
}
function srStop() { const it = cur(); if (it && it.sr) try { it.sr.stop(); } catch (e) { /* ignoré */ } }
function speechResult(it, alts) {
  const st = SENTS[it.sid];
  const target = normZh(st.zh);
  let best = null;
  alts.forEach(a => { const ok = matchChars(target, normZh(a)); const sc = ok.filter(Boolean).length / Math.max(1, target.length); if (!best || sc > best.score) best = { score: sc, ok, heard: a }; });
  it.state = 'done'; it.result = best;
  const good = best.score >= 0.7;
  if (good) S.stats.spoken = (S.stats.spoken || 0) + 1;
  if (!it.recorded) { it.recorded = true; record(it, good); }
  render();
  SFX.play(good ? 'ok' : 'ko');
  sheet(good, `<div class="stack" style="gap:6px">${speakResultHTML(it)}<span class="note" style="margin:0">Tu as dit : « ${esc(best.heard || '…')} »</span></div>`, `<button type="button" class="btn btn-ghost btn-sm" data-act="sr-retry">${I.mic.replace('30', '18').replace('30', '18')}Réessayer</button>`, good ? `Bien prononcé · ${Math.round(best.score * 100)} %` : `À retravailler · ${Math.round(best.score * 100)} %`);
}
function speakResultHTML(it) {
  const st = SENTS[it.sid];
  const chars = charsOf(st.toks); let k = 0;
  const target = normZh(st.zh);
  chars.forEach(c => { if (!c.punct && !c.lat && /[㐀-鿿]/.test(c.hz)) { c.cls = it.result.ok[k] ? 'heard-ok' : 'heard-ko'; k++; } });
  return target ? charsHTML(chars, 'md', 'left') : '';
}
/* Enregistre-toi et compare */
const REC = { stream: null, mr: null, chunks: [], url: null, timer: null };
async function recStart() {
  const it = cur(); TTS.stop();
  if (!PRON.mic || !PRON.recOK) { it.note = "Cet appareil ne permet pas d'enregistrer ta voix ici. Écoute le modèle et répète à voix haute."; it.state = 'recorded-none'; render(); return; }
  try {
    REC.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    REC.chunks = [];
    REC.mr = new MediaRecorder(REC.stream);
    REC.mr.ondataavailable = e => { if (e.data && e.data.size) REC.chunks.push(e.data); };
    REC.mr.onstop = () => {
      if (REC.url) URL.revokeObjectURL(REC.url);
      REC.url = URL.createObjectURL(new Blob(REC.chunks, { type: REC.mr.mimeType || 'audio/mp4' }));
      REC.stream.getTracks().forEach(t => t.stop());
      it.state = 'recorded'; if (view === 'run') { render(); recPlay(); }
    };
    REC.mr.start(); it.state = 'recording'; render();
    clearTimeout(REC.timer); REC.timer = setTimeout(recStop, 6000);
  } catch (e) {
    try { if (REC.stream) REC.stream.getTracks().forEach(t => t.stop()); } catch (e2) { /* ignoré */ }
    it.note = "Impossible d'utiliser le micro. Vérifie l'autorisation dans les réglages de l'iPhone."; it.state = 'idle'; render();
  }
}
function recStop() { clearTimeout(REC.timer); try { if (REC.mr && REC.mr.state === 'recording') REC.mr.stop(); } catch (e) { /* ignoré */ } }
function recPlay() { if (!REC.url) return; try { const a = new Audio(REC.url); a.play().catch(() => {}); } catch (e) { /* ignoré */ } }

/* Courbe des tons */
function detectPitch(buf, sr) {
  const n = buf.length; let rms = 0;
  for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / n);
  if (rms < 0.008) return { f0: 0, rms };
  const minLag = Math.floor(sr / 420), maxLag = Math.min(n - 1, Math.floor(sr / 70));
  const cs = new Float32Array(maxLag + 1); let best = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let s = 0, e1 = 0, e2 = 0;
    for (let i = 0; i < n - lag; i += 2) { const a = buf[i], b = buf[i + lag]; s += a * b; e1 += a * a; e2 += b * b; }
    const c = s / Math.sqrt(e1 * e2 + 1e-12); cs[lag] = c; if (c > best) best = c;
  }
  if (best < 0.55) return { f0: 0, rms };
  let lag = minLag; // premier pic proche du maximum (évite les erreurs d'octave)
  for (let l = minLag + 1; l < maxLag; l++) { if (cs[l] >= best * 0.9 && cs[l] >= cs[l - 1] && cs[l] >= cs[l + 1]) { lag = l; break; } }
  return { f0: sr / lag, rms };
}
const CURVE = { stream: null, ac: null, timer: null };
async function curveStart() {
  const it = cur(); TTS.stop();
  try {
    CURVE.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const AC = window.AudioContext || window.webkitAudioContext;
    CURVE.ac = new AC(); if (CURVE.ac.state === 'suspended') await CURVE.ac.resume();
    const src = CURVE.ac.createMediaStreamSource(CURVE.stream);
    const an = CURVE.ac.createAnalyser(); an.fftSize = 2048; src.connect(an);
    const buf = new Float32Array(an.fftSize), frames = [], t0 = performance.now();
    let lastVoice = 0, started = false;
    it.state = 'recording'; render();
    CURVE.timer = setInterval(() => {
      an.getFloatTimeDomainData(buf);
      const t = performance.now() - t0, p = detectPitch(buf, CURVE.ac.sampleRate);
      frames.push({ t, f0: p.f0, rms: p.rms });
      if (p.f0) { started = true; lastVoice = t; }
      if (t > 3500 || (started && t - lastVoice > 550)) curveStop(frames);
    }, 25);
  } catch (e) { it.note = "Impossible d'utiliser le micro. Vérifie l'autorisation dans les réglages de Safari."; it.state = 'idle'; render(); }
}
function curveStop(frames) {
  clearInterval(CURVE.timer);
  try { CURVE.stream.getTracks().forEach(t => t.stop()); CURVE.ac.close(); } catch (e) { /* ignoré */ }
  const it = cur(); if (!it || it.t !== 'curve') return;
  it.analysis = analyseCurve(frames || [], WORDS[it.w].sy.map(toneOf));
  it.state = 'done';
  const ok = it.analysis.ok;
  if (!it.recorded && it.analysis.voiced) { it.recorded = true; record(it, ok); }
  render(); SFX.play(ok ? 'ok' : 'ko');
}
function analyseCurve(frames, tones) {
  const maxR = Math.max(0, ...frames.map(f => f.rms));
  const v = frames.filter(f => f.f0 > 0 && f.rms > Math.max(0.01, maxR * 0.18));
  if (v.length < 6) return { voiced: false, ok: false, segs: [], msg: "Je n'ai pas bien entendu ta voix. Parle un peu plus fort, près du micro." };
  const sorted = v.map(f => f.f0).sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)];
  let pts = v.map(f => ({ t: f.t, st: 12 * Math.log2(f.f0 / med) }));
  pts.forEach((p, i) => { if (i && Math.abs(p.st - pts[i - 1].st) > 9) p.st += p.st > pts[i - 1].st ? -12 : 12; }); // erreurs d'octave
  pts = pts.map((p, i) => { const w = pts.slice(Math.max(0, i - 2), i + 3).map(x => x.st).sort((a, b) => a - b); return { t: p.t, st: w[Math.floor(w.length / 2)] }; });
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t, n = tones.length;
  const segs = tones.map((tone, k) => {
    const a = t0 + (t1 - t0) * k / n, b = t0 + (t1 - t0) * (k + 1) / n;
    const sp = pts.filter(p => p.t >= a && p.t <= b);
    if (sp.length < 3) return { tone, pts: sp, verdict: null };
    const q = Math.max(1, Math.floor(sp.length / 4));
    const start = avg(sp.slice(0, q).map(p => p.st)), end = avg(sp.slice(-q).map(p => p.st));
    const mid = Math.min(...sp.slice(q, -q || undefined).map(p => p.st).concat([Math.min(start, end)]));
    const mean = avg(sp.map(p => p.st)), d = end - start;
    let got = 'flou';
    if (d <= -2.5) got = 4; else if (start - mid > 1.5 && end - mid > 1.5) got = 3; else if (d >= 2) got = 2; else if (Math.abs(d) < 1.8) got = mean < -2 ? 3 : 1;
    else if (d < 0 && mean < -1) got = 3;
    const verdict = tone === 5 ? true : got === tone || (tone === 3 && n > 1 && k < n - 1 && d < 0 && got !== 1);
    return { tone, got, verdict, pts: sp, a, b };
  });
  const judged = segs.filter(s => s.verdict !== null);
  return { voiced: true, ok: judged.length > 0 && judged.every(s => s.verdict), segs, t0, t1 };
}
function avg(a) { return a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0; }
const TONE_TEMPLATE = { 1: [5, 5], 2: [3, 5], 3: [2, 1, 4], 4: [5, 1], 5: [3, 3] };
const TONE_TIP = { 1: 'reste haut et plat', 2: 'monte franchement, comme une question', 3: 'descend bas, puis remonte', 4: 'descend franchement, comme un ordre', 5: 'léger et court' };
function curveSVG(it) {
  const tones = WORDS[it.w].sy.map(toneOf), n = tones.length, W = 320, H = 150, padX = 14;
  const slot = (W - padX * 2) / n, yL = lvl => H - 14 - (lvl - 1) * ((H - 28) / 4);
  let g = '';
  for (let l = 1; l <= 5; l++) g += `<line x1="${padX}" x2="${W - padX}" y1="${yL(l)}" y2="${yL(l)}" stroke="#E2E6EF" stroke-width="1"/>`;
  tones.forEach((t, k) => {
    const tp = (t === 3 && k < n - 1) ? [2, 1] : TONE_TEMPLATE[t];
    const x0 = padX + slot * k + 10, x1 = padX + slot * (k + 1) - 10;
    const d = tp.map((lv, i) => `${i ? 'L' : 'M'}${(x0 + (x1 - x0) * i / (tp.length - 1)).toFixed(1)},${yL(lv).toFixed(1)}`).join(' ');
    g += `<path d="${d}" fill="none" stroke="var(--t${t})" stroke-opacity=".28" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  if (it.analysis && it.analysis.voiced) {
    it.analysis.segs.forEach((s, k) => {
      if (!s.pts || s.pts.length < 2) return;
      const x0 = padX + slot * k + 10, x1 = padX + slot * (k + 1) - 10;
      const d = s.pts.map((p, i) => { const x = x0 + (x1 - x0) * (p.t - s.a) / Math.max(1, s.b - s.a); const lv = Math.max(0.6, Math.min(5.4, 3 + p.st / 3)); return `${i ? 'L' : 'M'}${x.toFixed(1)},${yL(lv).toFixed(1)}`; }).join(' ');
      g += `<path d="${d}" fill="none" stroke="#0F1E36" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Forme attendue des tons${it.analysis ? ' et courbe de ta voix' : ''}">${g}</svg>`;
}

/* ---------------- La professeure : Evie 老师 ---------------- */
function teacherSVG(mood = 'normal', size = 84) {
  const eyes = mood === 'happy'
    ? '<path d="M38.5 48.5 q3.5 -3.6 7 0 M54.5 48.5 q3.5 -3.6 7 0" fill="none" stroke="#2A1E1A" stroke-width="1.8" stroke-linecap="round"/>'
    : mood === 'sleepy'
      ? '<path d="M38.8 48.6 q3.2 1.6 6.4 0 M54.8 48.6 q3.2 1.6 6.4 0" fill="none" stroke="#2A1E1A" stroke-width="1.7" stroke-linecap="round"/>'
      : '<ellipse cx="42" cy="48" rx="2.7" ry="2.3" fill="#2A1E1A"/><ellipse cx="58" cy="48" rx="2.7" ry="2.3" fill="#2A1E1A"/><circle cx="42.9" cy="47.2" r=".8" fill="#fff"/><circle cx="58.9" cy="47.2" r=".8" fill="#fff"/><path d="M38.8 46.6 l-1.4 -1 M61.2 46.6 l1.4 -1" stroke="#2A1E1A" stroke-width="1" stroke-linecap="round"/>';
  const mouth = mood === 'happy'
    ? '<path d="M44.5 57.5 q5.5 6.5 11 0 z" fill="#C9606A"/>'
    : mood === 'sleepy'
      ? '<ellipse cx="50" cy="59" rx="2" ry="1.4" fill="#C9606A"/>'
      : '<path d="M45.5 58 q4.5 3.6 9 0" fill="none" stroke="#C9606A" stroke-width="2" stroke-linecap="round"/>';
  return `<svg class="teacher ${mood}" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="50" fill="#F7E6EE"/>
    <path d="M23 40 C21 22 35 11 50 11 C65 11 79 22 77 40 C79 54 84 64 80 75 C78 81 73 83 69 81 L31 81 C27 83 22 81 20 75 C16 64 21 54 23 40 Z" fill="#3B2A22"/>
    <path d="M24 70 c-3 4 0 9 4 9 M76 70 c3 4 0 9 -4 9 M21 58 c-3 5 1 8 -1 12 M79 58 c3 5 -1 8 1 12" fill="none" stroke="#4A352B" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M18 100 C18 87 29 81 40 80 L60 80 C71 81 82 87 82 100 Z" fill="#EFE6D6"/>
    <rect x="44" y="64" width="12" height="11" rx="3" fill="#EBC4AE"/>
    <path d="M39 71 h22 v9 c0 4 -22 4 -22 0 Z" fill="#F4ECDF"/>
    <path d="M40 74.5 h20 M40 77.5 h20" stroke="#DCCFB9" stroke-width="1.1" stroke-linecap="round"/>
    <ellipse cx="50" cy="47" rx="18" ry="21" fill="#F6DCCB"/>
    <ellipse cx="38.5" cy="55" rx="3.6" ry="2.1" fill="#F2A7A7" fill-opacity=".55"/><ellipse cx="61.5" cy="55" rx="3.6" ry="2.1" fill="#F2A7A7" fill-opacity=".55"/>
    <path d="M37.5 42.6 q4.5 -2.4 9 -.2 M53.5 42.4 q4.5 -2.2 9 .2" fill="none" stroke="#5A3E33" stroke-width="1.5" stroke-linecap="round"/>
    <g class="eyes">${eyes}</g>
    <path d="M50.4 50.5 q-1.6 3.8 .9 4.6" fill="none" stroke="#D9A58E" stroke-width="1.2" stroke-linecap="round"/>
    ${mouth}
    <path d="M31 41 C30 24 40 17 50 17 C60 17 70 24 69 41 C66 31 58 27 51.2 26 L50 22.5 L48.8 26 C42 27 34 31 31 41 Z" fill="#3B2A22"/>
    <path d="M33.5 33 C27 43 30.5 55 26.5 66 C31 61.5 33.5 55 34.5 47.5 C35.2 42 36.5 37.5 39 33.5 Z" fill="#3B2A22"/>
    <path d="M66.5 33 C73 43 69.5 55 73.5 66 C69 61.5 66.5 55 65.5 47.5 C64.8 42 63.5 37.5 61 33.5 Z" fill="#3B2A22"/>
    <path d="M30 46 c-3 5 1.5 8 -1 13 M70 46 c3 5 -1.5 8 1 13" fill="none" stroke="#4A352B" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M44 20.5 q-6 2.5 -9.5 8 M56 20.5 q6 2.5 9.5 8" fill="none" stroke="#5A4034" stroke-width="1" stroke-linecap="round" opacity=".7"/>
  </svg>`;
}
/* Ce que dit le professeur, selon où tu en es. Le premier message applicable passe en premier. */
function coachLines() {
  const t = today(), h = new Date().getHours(), st = streak(), due = dueWords().length;
  const nl = learnedWords().length, cur0 = currentSit();
  const activeDays = Object.keys(S.days).filter(k => k !== dk() && (S.days[k].s || S.days[k].a)).sort();
  const last = activeDays[activeDays.length - 1];
  const daysAway = last ? Math.round((startOfDay() - new Date(last + 'T00:00:00').getTime()) / DAY) : 0;
  const L = [];
  const add = (zh, fr, mood = 'normal') => L.push({ zh, fr, mood });
  if (!nl && !t.a) add('你好 ！ 我 是 Evie 老师 。', `Bonjour ${S.name || ''} ! C'est Evie, ta prof de chinois. On commence ta première leçon ?`, 'happy');
  if (daysAway >= 2 && !t.s) add('好久不见|hǎo_jiǔ_bú_jiàn ！', `Ça fait ${daysAway} jours ! Une petite session pour reprendre le rythme ?`);
  if (t.s >= 1 && [3, 7, 14, 21, 30, 50, 100].includes(st)) add('你 很 棒|bàng ！', `${st} jours d'affilée, tu es génial !`, 'happy');
  if (t.s >= 1) add('太 好 了 ！', `Objectif du jour atteint, bravo ! Si tu as encore un peu d'énergie, enchaîne.`, 'happy');
  if (cur0 && testReady(cur0)) add('加油|jiā_yóu ！', `Tu es prêt pour le test de « ${cur0.nom} ». Je crois en toi !`, 'happy');
  if (!t.s && st > 0 && h >= 18) add('别|bié 忘|wàng 了 ！', `N'oublie pas ta session : ta série de ${st} jour${st > 1 ? 's' : ''} est en jeu.`);
  if (due >= 5) add('我们 复习|fù_xí 吧 。', `Révisons : ${due} mots t'attendent avant de les oublier.`);
  if (nl >= 20 && (!S.lastBackup || Date.now() - S.lastBackup > 30 * DAY)) add('别|bié 忘|wàng 了 ！', "Pense à exporter ta sauvegarde, dans Réglages : tes progrès seront à l'abri si tu changes de téléphone.");
  if (h >= 23 || h < 5) add('很 晚|wǎn 了 ， 早点|zǎo_diǎn 睡|shuì 吧 。', "Il est tard. Une petite révision, puis au lit : le sommeil aide à retenir !", 'sleepy');
  else if (h < 11) add('早上 好 ！', "Bonjour ! Une session le matin, et c'est fait pour la journée.");
  else if (h >= 18) add('晚上 好 ！', 'Bonsoir ! Quelques minutes de chinois avant de te détendre ?');
  add('每天|měi_tiān 一点点|yì_diǎn_diǎn 。', "Un petit peu chaque jour : c'est ça, le secret.");
  add('慢慢|màn_màn 来|lái 。', 'Doucement, pas à pas. Tu progresses à chaque session.');
  if (nl >= 10) add('你 的 中文 很 好 ！', `Tu connais déjà ${nl} mots. Continue comme ça !`, 'happy');
  add('学习 中文 很 有意思|yǒu_yì_si ！', 'Apprendre le chinois, c\'est passionnant !');
  return L;
}
let coachIdx = 0, coachHeard = false;
function coachHTML() {
  const lines = coachLines(), c = lines[coachIdx % lines.length];
  return `<div class="coach">${teacherSVG(c.mood, 92)}<button type="button" class="coach-bubble" data-act="coach" aria-label="Écouter Evie, puis voir un autre message">${sentHTML(lineOf(c.zh, c.fr), 'sm', 'left')}<span class="coach-fr">${esc(c.fr)}</span><span class="coach-hint">${I.speakerSm}Evie 老师 · touche pour écouter</span></button></div>`;
}

/* ---------------- Déroulé d'une session ---------------- */
let R = null, view = 'home', curSid = null, L = null;
const cur = () => R && R.queue[R.i];
const RUN_LABEL = { daily: 'Session du jour', again: 'Session', free: 'Mode libre', express: 'Révision express', lesson: 'Nouvelle leçon', practice: 'Entraînement', dialogue: 'Dialogue', speak: 'Prononciation', test: 'Test de fin de situation', exam: 'Examen du palier 1', placement: 'Test de positionnement' };
const LEARNING_KINDS = ['daily', 'again', 'free', 'express', 'lesson', 'practice', 'dialogue', 'speak', 'num'];
const isTest = () => R && ['test', 'exam', 'placement'].includes(R.kind);

function startRun(kind, opts = {}) {
  TTS.stop();
  R = { kind, queue: [], i: 0, answers: 0, correct: 0, xp: 0, newWords: [], start: Date.now(), results: [], sid: opts.sid || null, endless: kind === 'free', recent: [], pending: [], fcount: 0, finished: false, combo: 0, bestCombo: 0 };
  if (kind === 'daily' || kind === 'again') R.queue = dailyQueue();
  else if (kind === 'express') R.queue = expressQueue(opts.ws);
  else if (kind === 'lesson') R.queue = lessonQueue(opts.sid);
  else if (kind === 'practice') R.queue = sitPracticeQueue(opts.sid);
  else if (kind === 'dialogue') R.queue = [dialogItem(opts.sid)];
  else if (kind === 'speak') R.queue = speakQueue();
  else if (kind === 'test') R.queue = testQueue(opts.sid);
  else if (kind === 'exam') R.queue = examQueue();
  else if (kind === 'placement') R.queue = placementQueue();
  else if (kind === 'num') R.queue = numQueue(opts.sid);
  else if (kind === 'free') ensureFree();
  R.queue = R.queue.filter(Boolean);
  if (!R.queue.length) { R = null; toast("Rien à faire ici pour l'instant."); go('home'); return; }
  view = 'run'; prepItem(); render(true); autoSpeak();
}
function freeNext() {
  R.fcount++;
  if (R.pending.length) return R.pending.shift();
  const due = dueWords().filter(w => !R.recent.includes(w));
  if (due.length) return wordItem(due[0]);
  const lesson = nextLesson(currentSit());
  if ((R.fcount % 4 === 0 || !learnedWords().length) && lesson) {
    const fresh = lesson.words.filter(w => !learned(w));
    R.pending.push(...fresh.map(w => ({ t: 'learn', w, lesson: fresh })), { t: 'lesson-check', words: fresh });
    return { t: 'lesson', lesson: lesson.id, words: fresh };
  }
  if (R.fcount % 5 === 0) { const t = toneItem(); if (t) return t; }
  if (R.fcount % 9 === 0 && PRON.enabled()) { const t = speakItem(); if (t) return t; }
  if (R.fcount % 6 === 0) { const t = pairsItem(shuffle(learnedWords()).slice(0, 4)); if (t) return t; }
  if (R.fcount % 14 === 0) { const ds = pick(SITUATIONS.filter(s => passed(s))); if (ds) return dialogItem(ds.id); }
  if (R.fcount % 2 === 0) { const t = sentenceItem(); if (t) return t; }
  const pool = learnedWords().filter(w => !R.recent.includes(w));
  if (pool.length) return wordItem(pick(pool));
  return null;
}
function ensureFree() {
  let guard = 0;
  while (R.queue.length <= R.i && guard++ < 8) {
    const it = freeNext(); if (!it) break;
    R.queue.push(it);
    if (it.w) { R.recent.push(it.w); if (R.recent.length > 5) R.recent.shift(); }
  }
}
/* Remplace les marqueurs de leçon par les vrais exercices au moment où on y arrive */
function prepItem() {
  let it = cur();
  while (it && it.t === 'lesson-check') { R.queue.splice(R.i, 1, ...expandLessonCheck(it.words)); it = cur(); }
}
function nextItem() {
  closeSheet(); TTS.stop();
  if (R.kind === 'placement') {
    const it = cur(), nx = R.queue[R.i + 1];
    if (it && (!nx || nx.psid !== it.psid)) {
      const res = R.results.filter(r => r.psid === it.psid);
      if (!res.length || res.some(r => !r.ok)) return finishRun();
    }
  }
  R.i++;
  if (R.endless) ensureFree();
  prepItem();
  if (R.i >= R.queue.length) return finishRun();
  render(true); autoSpeak();
}
function autoSpeak() {
  if (view !== 'run' || !R) return;
  const it = cur(); if (!it) return;
  if (it.t === 'learn' || it.t === 'hearword') sayWord(it.w);
  else if (it.t === 'hear') saySent(it.sid);
  else if (it.t === 'tone') sayWord(it.w);
  else if (it.t === 'dialog') { const last = it.log[it.log.length - 1]; if (last && last.who === 'pnj') say(last.line.zh); }
  else if (it.t === 'dturn') say(lineOf(...DIALOGUES[it.sid].tours[it.ti].pnj).zh);
  else if (it.t === 'nhear') say(it.item.zh);
}
function record(it, ok) {
  const d = today(); d.a++; if (ok) d.c++;
  if (R && !R.finished) { R.answers++; if (ok) { R.correct++; R.combo++; R.bestCombo = Math.max(R.bestCombo, R.combo); } else R.combo = 0; }
  addXP(ok ? 5 : 1);
  const words = it.t === 'pairs' ? [] : it.w ? [it.w] : [];
  if (isTest()) {
    R.results.push({ skill: it.skill || SKILL[it.t] || '', ok, w: it.w || null, sid: it.sid || null, psid: it.psid });
    if (!ok && R.kind !== 'placement') words.forEach(w => { if (learned(w)) grade(w, 0); else markMiss(w); });
  } else if (!['speak', 'curve', 'tone', 'dturn', 'dialog'].includes(it.t)) {
    words.forEach(w => { if (learned(w)) grade(w, ok ? 2 : 0); else if (!ok) markMiss(w); });
  }
  if (!ok && it.w && R) R.results.push({ miss: true, w: it.w });
  save();
}
function finishRun() {
  TTS.stop(); closeSheet();
  const k = R.kind; R.finished = true;
  if (R.answers >= 10 && R.correct === R.answers) S.stats.perfect = (S.stats.perfect || 0) + 1;
  S.stats.bestCombo = Math.max(S.stats.bestCombo || 0, R.bestCombo || 0);
  if (k === 'num') {
    const sc = R.answers ? R.correct / R.answers : 0; R.score = sc;
    S.num.best[R.sid] = Math.max(S.num.best[R.sid] || 0, sc);
    R.numPass = sc >= 0.8;
  }
  if (LEARNING_KINDS.includes(k)) {
    if (R.answers >= 3 || R.newWords.length) { today().s++; S.xp += 20; today().xp += 20; R.xp += 20; }
    today().t += Math.max(1, Math.round((Date.now() - R.start) / MIN));
    R.newBadges = checkBadges(); save(); view = 'end'; render(true); SFX.play('done'); return;
  }
  const res = R.results.filter(r => !r.miss);
  const ok = res.filter(r => r.ok).length, n = res.length;
  R.score = n ? ok / n : 0;
  if (k === 'test') {
    const st = S.sits[R.sid] || { attempts: 0, best: 0, passed: false };
    st.attempts = (st.attempts || 0) + 1; st.best = Math.max(st.best || 0, R.score); st.last = R.score;
    R.pass = ok >= Math.ceil(n * 0.8);
    if (R.pass && !st.passed) { st.passed = true; st.date = dk(); S.xp += 50; today().xp += 50; R.xp += 50; }
    S.sits[R.sid] = st; today().s++;
  } else if (k === 'exam') {
    R.pass = R.score >= 0.75;
    const skills = {}; res.forEach(r => { const s = skills[r.skill] || (skills[r.skill] = { ok: 0, n: 0 }); s.n++; if (r.ok) s.ok++; });
    const prev = S.exam || {};
    S.exam = { passed: prev.passed || R.pass, best: Math.max(prev.best || 0, R.score), last: R.score, skills, date: dk() };
    if (R.pass && !prev.passed) { S.xp += 100; today().xp += 100; R.xp += 100; }
    today().s++;
  } else if (k === 'placement') {
    const validated = [];
    for (const s of SITUATIONS) { const rs = res.filter(r => r.psid === s.id); if (rs.length && rs.every(r => r.ok)) validated.push(s); else break; }
    validated.forEach(s => { sitWords(s).forEach(w => introduce(w, 3)); S.sits[s.id] = Object.assign(S.sits[s.id] || {}, { passed: true, placed: true, date: dk() }); });
    R.validated = validated.map(s => s.id);
    S.placement = 'done'; S.onboard = true; S.xp += 20; today().xp += 20;
  }
  R.newBadges = checkBadges(); save(); view = 'result'; render(true); SFX.play(R.pass || (k === 'placement' && R.validated.length) ? 'done' : 'ko');
}
function quitRun() {
  if (R && R.kind === 'free') return finishRun();
  stopMics();
  confirmModal('Quitter ?', isTest() ? "Ce test ne sera pas compté. Tu pourras le repasser quand tu veux." : "Ce que tu as déjà fait est enregistré.", 'Quitter', () => {
    if (R && LEARNING_KINDS.includes(R.kind) && R.answers >= 5) return finishRun();
    TTS.stop(); closeSheet(); R = null; go(S.onboard ? 'home' : 'welcome');
  });
}
function stopMics() { try { srStop(); recStop(); if (CURVE.timer) curveStop(null); } catch (e) { /* ignoré */ } }

/* ---------------- Rendu ---------------- */
function go(v) { TTS.stop(); if (v !== 'listen' && L) { L.playing = false; L = null; } view = v; render(true); }
function render(top) {
  closeSheet();
  if (!S.onboard && view !== 'run' && view !== 'result') view = 'welcome';
  const V = { welcome: vWelcome, home: vHome, sits: vSits, sit: vSit, progress: vProgress, settings: vSettings, run: vRun, end: vEnd, result: vResult, listen: vListen, lex: vLex, num: vNum, stories: vStories, story: vStory };
  app.innerHTML = (V[view] || vHome)();
  document.body.style.background = view === 'listen' ? '#0F1E36' : '';
  closePeek();
  if (top) window.scrollTo(0, 0);
}
function nav(active) {
  const b = (v, ic, lbl) => `<button type="button" data-act="nav" data-v="${v}" ${active === v ? 'aria-current="page"' : ''}>${ic}${lbl}</button>`;
  return `<nav class="nav" aria-label="Navigation principale">${b('home', I.home, 'Accueil')}${b('sits', I.grid, 'Situations')}${b('lex', I.book, 'Lexique')}${b('progress', I.chart, 'Progrès')}</nav>`;
}
function sitStatus(s) {
  const c = sitCounts(s);
  if (passed(s)) return { txt: `${I.check} ${(S.sits[s.id] || {}).placed ? 'Déjà connue' : 'Validée'}`, pct: 100, cls: '' };
  if (!unlocked(s)) return { txt: `${I.lock} Verrouillée`, pct: 0, cls: 'locked' };
  if (testReady(s)) return { txt: 'Test prêt', pct: 100, cls: 'current' };
  return { txt: `${c.learned} / ${c.total} mots`, pct: pct(c.learned, c.total), cls: 'current' };
}
function ringSVG(p) {
  return `<svg width="88" height="88" viewBox="0 0 88 88" role="img" aria-label="${p} % du palier"><circle cx="44" cy="44" r="36" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="10"/><circle cx="44" cy="44" r="36" fill="none" stroke="#F5B93D" stroke-width="10" stroke-linecap="round" stroke-dasharray="226.2" stroke-dashoffset="${(226.2 * (1 - p / 100)).toFixed(1)}" transform="rotate(-90 44 44)"/></svg>`;
}
function tileHTML(s) {
  const st = sitStatus(s);
  return `<button type="button" class="tile c-${s.couleur} ${st.cls}" data-act="open-sit" data-id="${s.id}"><span class="wm" aria-hidden="true">${s.hanzi}</span><b>${esc(s.nom)}</b><span class="stack" style="gap:5px;position:relative"><small>${st.txt}</small>${st.cls === 'locked' ? '' : `<span class="bar"><i style="width:${st.pct}%"></i></span>`}</span></button>`;
}

function vWelcome() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone;
  return `<div class="welcome">
    <span class="wm" aria-hidden="true">学</span>
    <span class="big-seal" aria-hidden="true">学</span>
    <h1>Le chinois du quotidien, un mot à la fois.</h1>
    <p>Tu apprends des mots utiles et tu les retrouves dans plein de situations : te présenter, commander, payer, te déplacer. Une session par jour suffit, et tu peux enchaîner autant que tu veux.</p>
    ${ios ? `<p class="note" style="color:#C9D3E6">Pour l'installer comme une appli : bouton Partager de Safari, puis « Sur l'écran d'accueil ».</p>` : ''}
    <div class="grow"></div>
    <div class="stack">
      <button type="button" class="btn btn-primary" data-act="welcome-start">Je débute : c'est parti ${I.arrow}</button>
      <button type="button" class="btn btn-ghost" data-act="start" data-v="placement">J'ai déjà des bases · test de 5 min</button>
      <p class="note" style="color:#C9D3E6;text-align:center">Ta progression reste sur ce téléphone.</p>
    </div>
  </div>`;
}

/* Le chemin des sceaux : les 8 situations du palier, comme des tampons qu'on obtient un par un. */
function sealPath() {
  const cur0 = currentSit(), key = cur0 ? cur0.id : 'all';
  // Le coup de tampon ne joue qu'une fois, quand une nouvelle situation s'ouvre (ou à la toute première visite).
  const fresh = S.sealSeen !== key;
  if (fresh) { S.sealSeen = key; save(); }
  const prev = cur0 ? SITUATIONS[sitIndex(cur0.id) - 1] : SITUATIONS[SITUATIONS.length - 1];
  return `<ol class="seals${fresh ? ' fresh' : ''}" aria-label="Situations du palier 1">${SITUATIONS.map(s => {
    const st = (passed(s) ? 'done' : s === cur0 ? 'now' : unlocked(s) ? 'open' : 'later') + (fresh && (s === cur0 || (s === prev && passed(s))) ? ' stamp' : '');
    const c = sitCounts(s), p = pct(c.learned, c.total);
    const label = `${s.nom} : ${st === 'done' ? 'validée' : st === 'now' ? `en cours, ${c.learned} mots sur ${c.total}` : 'à venir'}`;
    return `<li class="seal-step ${st}"><button type="button" class="seal-btn" data-act="open-sit" data-id="${s.id}" aria-label="${esc(label)}"${st === 'now' ? ` style="--p:${p}"` : ''}><span lang="zh-Hans">${s.hanzi}</span></button></li>`;
  }).join('')}</ol>`;
}
function vHome() {
  const tot = WORD_LIST.length, mast = WORD_LIST.filter(w => mastered(w.id)).length;
  const cur0 = currentSit(), d = today(), done = d.s >= 1, st = streak();
  const due = dueWords().length, lesson = nextLesson(cur0), nNew = lesson ? lesson.words.filter(w => !learned(w)).length : 0;
  const nl = learnedWords().length, nSent = usableSents().length;
  const ready = cur0 && testReady(cur0);
  const cc = cur0 ? sitCounts(cur0) : null;
  const plan = [due ? `${due} mot${due > 1 ? 's' : ''} à revoir` : '', nNew ? `${nNew} nouveau${nNew > 1 ? 'x' : ''} mot${nNew > 1 ? 's' : ''}` : '', nSent ? 'des phrases' : '', PRON.enabled() && nSent ? 'de la prononciation' : ''].filter(Boolean);
  const planTxt = plan.length ? plan.join(', ').replace(/, ([^,]*)$/, ' et $1') + '.' : 'Ta toute première leçon : quatre mots pour te présenter.';
  const minutes = Math.max(5, Math.min(15, Math.round((Math.min(due, 10) + nNew * 2 + 6) * 0.45)));
  const practice = (cls, hz, title, sub, attrs, on = true) => `<button type="button" class="practice c-${cls}" ${attrs} ${on ? '' : 'disabled'}><span class="pk-ic" aria-hidden="true" lang="zh-Hans">${hz}</span><span class="pk-tx"><b>${title}</b><small>${sub}</small></span></button>`;
  return `<div class="screen">
  <header class="hero">
    <span class="wm" aria-hidden="true">学</span>
    <div class="row" style="position:relative;gap:10px">
      <div class="hello"><small lang="zh-Hans">你好，${esc(S.name || '')}</small><b>${done ? 'Objectif du jour atteint' : 'Prêt pour la suite ?'}</b></div>
      <span class="chip-gold" title="Jours d'affilée" aria-label="${st} jour${st > 1 ? 's' : ''} d'affilée">${I.flame}<span>${st} j</span></span>
      <button type="button" class="icon-btn hero-gear" data-act="nav" data-v="settings" aria-label="Réglages">${I.gear}</button>
    </div>
    ${coachHTML()}
    <div class="path">
      ${sealPath()}
      <p class="path-cap"><span>${cur0 ? `<b>${esc(cur0.nom)}</b> · ${cc.learned} / ${cc.total} mots vus` : '<b>Toutes les situations sont validées</b>'}</span><span class="tnum">Palier 1 : ${mast} / ${tot} mots maîtrisés · niveau ${level()}</span></p>
    </div>
  </header>
  <section class="float"><div class="card session-card">
    <div class="row between"><h2>${done ? 'Encore une session ?' : 'Ta session du jour'}</h2><span class="badge ${done ? 'ok' : 'gold'}">${done ? `${I.check} faite` : `environ ${minutes} min`}</span></div>
    <p class="session-plan">${esc(planTxt)}</p>
    <button type="button" class="btn btn-primary btn-xl" data-act="start" data-v="${done ? 'again' : 'daily'}">${I.play}${done ? 'Enchaîner une session' : 'Lancer la session'}</button>
    <div class="row session-more">
      <button type="button" class="btn btn-ghost btn-sm grow" data-act="start" data-v="free">${I.infinity}Mode libre</button>
      ${nl >= 4 ? `<button type="button" class="btn btn-ghost btn-sm grow" data-act="start" data-v="express">${I.loop}Mots fragiles</button>` : ''}
    </div>
  </div></section>
  ${ready ? `<section class="pad" style="margin-top:14px"><div class="card flat c-${cur0.couleur} test-card">
    <div class="row between"><h2>Test : ${esc(cur0.nom)}</h2><span class="badge gold">10 questions</span></div>
    <p>Tu as vu tous les mots de cette situation. Réussis 8 questions sur 10 pour ouvrir la suivante.</p>
    <button type="button" class="btn btn-gold" data-act="start" data-v="test" data-id="${cur0.id}">Passer le test</button></div></section>` : ''}
  ${allPassed() && !(S.exam && S.exam.passed) ? `<section class="pad" style="margin-top:14px"><div class="card flat gold-card">
    <div class="row between"><h2>Examen du palier 1</h2><span class="badge gold">20 questions</span></div>
    <p>Toutes les situations sont validées. L'examen mélange tout et te donne un score par compétence.</p>
    <button type="button" class="btn btn-gold" data-act="start" data-v="exam">Passer l'examen</button></div></section>` : ''}
  <section class="body">
    <h2 class="section-title">Pratiquer autrement</h2>
    <div class="practice-grid">
      ${practice('violet', '说', 'Prononciation', !PRON.enabled() ? 'Micro coupé' : nSent ? 'Parle et compare' : 'Après tes premiers mots', 'data-act="start" data-v="speak"', PRON.enabled() && nSent)}
      ${practice('bleu', '听', 'Écoute', nSent ? `${nSent} phrase${nSent > 1 ? 's' : ''}, mains libres` : 'Après tes premiers mots', 'data-act="listen-open"', !!nSent)}
      ${practice('corail', '读', 'Histoires', `${storiesOpen().length} / ${STORIES.length} à lire`, 'data-act="nav" data-v="stories"')}
      ${practice('ambre', '数', 'Nombres et dates', `${numDone()} / ${NUM.LESSONS.length} leçons`, 'data-act="nav" data-v="num"')}
    </div>
  </section>
  ${nav('home')}</div>`;
}

function vSits() {
  const examOpen = allPassed();
  return `<div class="screen">
  <header class="page-head"><span class="wm" aria-hidden="true">路</span><h1>Situations</h1><p>Palier 1 · Survie — ${SITUATIONS.filter(passed).length} / ${SITUATIONS.length} validées</p></header>
  <section class="body">
    ${SITUATIONS.map(s => { const st = sitStatus(s), c = sitCounts(s);
      return `<button type="button" class="sit-row c-${s.couleur}" data-act="open-sit" data-id="${s.id}"><span class="ic" aria-hidden="true">${s.hanzi}</span><span class="tx"><b>${esc(s.nom)}</b><small>${st.cls === 'locked' ? 'Verrouillée' : passed(s) ? `Validée · ${c.mastered} / ${c.total} mots maîtrisés` : `${c.learned} / ${c.total} mots vus`}</small>${st.cls === 'locked' ? '' : `<span class="bar"><i style="width:${passed(s) ? pct(c.mastered, c.total) : st.pct}%"></i></span>`}</span>${passed(s) ? `<span style="color:var(--c)">${I.check}</span>` : st.cls === 'locked' ? `<span class="muted">${I.lock}</span>` : ''}</button>`; }).join('')}
    <div class="card flat ${examOpen ? 'gold-card' : ''}" style="margin-top:6px">
      <div class="row between"><h2>Examen du palier 1</h2>${S.exam && S.exam.passed ? `<span class="badge ok">${I.check} Réussi</span>` : `<span class="badge gold">${examOpen ? 'Disponible' : 'Verrouillé'}</span>`}</div>
      <p class="muted" style="margin:0;font-size:13px">${examOpen ? '20 questions sur tout le palier, avec un score par compétence. Il faut 75 % pour le réussir.' : 'Se débloque quand les 8 situations sont validées.'}</p>
      ${S.exam ? `<p style="margin:0;font-size:13px;font-weight:700">Meilleur score : ${pct(S.exam.best, 1)} %</p>` : ''}
      ${examOpen ? `<button type="button" class="btn btn-gold" data-act="start" data-v="exam">${S.exam ? "Repasser l'examen" : "Passer l'examen"}</button>` : ''}
    </div>
  </section>${nav('sits')}</div>`;
}

function vSit() {
  const s = SIT_BY_ID[curSid] || SITUATIONS[0];
  const c = sitCounts(s), st = S.sits[s.id] || {}, open = unlocked(s), d = DIALOGUES[s.id];
  const prev = SITUATIONS[sitIndex(s.id) - 1];
  const lessons = LESSONS.filter(l => l.s === s.id);
  const nextL = nextLesson(s);
  const actions = [];
  if (open && nextL) actions.push(`<button type="button" class="btn btn-primary" data-act="start" data-v="lesson" data-id="${s.id}">${I.play}Leçon ${lessons.indexOf(nextL) + 1} · ${nextL.words.filter(w => !learned(w)).length} nouveaux mots</button>`);
  if (open && !nextL) actions.push(`<button type="button" class="btn btn-gold" data-act="start" data-v="test" data-id="${s.id}">${st.passed ? 'Repasser le test' : 'Passer le test · 10 questions'}</button>`);
  if (c.learned) actions.push(`<button type="button" class="btn btn-ghost" data-act="start" data-v="practice" data-id="${s.id}">${I.loop}Réviser cette situation</button>`);
  if (c.learned >= Math.ceil(c.total / 2)) actions.push(`<button type="button" class="btn btn-ghost" data-act="start" data-v="dialogue" data-id="${s.id}">Jouer le dialogue · ${esc(d.titre)}</button>`);
  const nSent = SENT_LIST.filter(x => x.s === s.id).length;
  return `<div class="screen c-${s.couleur}">
  <header class="band short"><span class="wm" aria-hidden="true">${s.hanzi}</span>
    <div class="topbar"><button type="button" class="icon-btn" data-act="nav" data-v="sits" aria-label="Retour aux situations">${I.back}</button><span class="grow"></span>${st.passed ? `<span class="badge ok">${I.check} ${st.placed ? 'Déjà connue' : 'Validée'}</span>` : ''}</div>
    <div class="kind"><span class="lbl">Situation ${sitIndex(s.id) + 1} / ${SITUATIONS.length}</span><h1>${esc(s.nom)}</h1><p class="tnum">${c.learned} / ${c.total} mots vus · ${c.mastered} maîtrisés · ${nSent} phrases${st.best ? ` · test : ${pct(st.best, 1)} %` : ''}</p></div>
    <span class="bar lg" style="position:relative;background:rgba(255,255,255,.75)"><i style="width:${pct(c.learned, c.total)}%"></i></span>
  </header>
  <section class="body">
    ${open ? actions.join('') : `<div class="card flat"><p style="margin:0;font-size:14px">${I.lock} Valide d'abord « ${esc(prev ? prev.nom : '')} » en réussissant son test pour débloquer cette situation.</p></div>`}
    ${lessons.map((l, i) => { const done = l.words.every(learned);
      return `<div class="card flat" style="padding:10px 16px 6px"><div class="row between"><b style="font-size:14px">Leçon ${i + 1}</b>${done ? `<span class="badge ok">${I.check} Vue</span>` : l === nextL ? '<span class="badge gold">Prochaine</span>' : `<span class="muted">${I.lock}</span>`}</div>
        ${l.words.map(w => { const W = WORDS[w]; return learned(w)
          ? `<div class="phrase-row"><div class="tx"><div class="row" style="gap:10px;align-items:baseline"><span style="font-family:var(--hanzi-sans);font-size:20px;font-weight:600" lang="zh-Hans">${esc(W.z)}</span><span style="font-size:13px;font-weight:800">${pyLine(W.sy)}</span></div><span class="fr">${esc(W.f)}${mastered(w) ? ' · maîtrisé' : ''}</span></div><button type="button" class="play sm" data-act="say-word" data-w="${esc(w)}" data-live="1" aria-label="Écouter ${esc(W.f)}">${I.speakerSm}</button></div>`
          : `<div class="lock-row">${I.lock}<span>Mot à découvrir</span></div>`; }).join('')}</div>`; }).join('')}
  </section>${nav('sits')}</div>`;
}

/* ----- Écran d'exercice ----- */
const LABELS = {
  nlearn: ['Nombres · la règle', ''], nhear: ['Écoute', "Qu'est-ce que tu entends ?"], nread: ['Lecture', 'Lis et réponds.'], nbuild: ['Construction', 'Écris-le en chinois.'],
  lesson: ['Nouvelle leçon', ''], learn: ['Nouveau mot', 'Écoute et répète à voix haute.'],
  meaning: ['Vocabulaire', 'Que veut dire ce mot ?'], pickword: ['Vocabulaire', 'Choisis le bon mot.'], hearword: ['Écoute', 'Quel mot entends-tu ?'],
  pairs: ['Associe les paires', 'Touche un mot, puis son sens.'], cloze: ['Phrase à trous', 'Complète la phrase.'],
  tozh: ['Traduis en chinois', 'Remets les mots dans le bon ordre.'], tofr: ['Traduis en français', 'Construis la phrase en français.'],
  hear: ['Écris ce que tu entends', 'Touche les mots dans l\'ordre.'], speak: ['Prononciation', 'Lis cette phrase à voix haute.'],
  curve: ['Courbe des tons', 'Dis le mot et regarde ta voix.'], tone: ['Oreille et tons', 'Quels tons entends-tu ?'],
  dialog: ['Mini-dialogue', ''], dturn: ['Dialogue', 'Que réponds-tu ?'],
  typepy: ['Écris le pinyin', 'Tape la prononciation du mot.']
};
const NUMSIT = { id: 'num', nom: 'Nombres et dates', hanzi: '数', couleur: 'ambre' };
function itemSit(it) {
  if (it.t && it.t[0] === 'n' && it.lid) return NUMSIT;
  if (it.sid && SENTS[it.sid]) return SIT_BY_ID[SENTS[it.sid].s];
  if (it.sid && SIT_BY_ID[it.sid]) return SIT_BY_ID[it.sid];
  if (it.w && WORDS[it.w]) return SIT_BY_ID[WORDS[it.w].s];
  if (it.words) return SIT_BY_ID[WORDS[it.words[0]].s];
  if (it.ws) return SIT_BY_ID[WORDS[it.ws[0]].s];
  return SITUATIONS[0];
}
function vRun() {
  const it = cur(), s = itemSit(it);
  const dark = R.kind === 'exam' || R.kind === 'placement';
  const total = R.endless ? null : R.queue.length;
  const prog = total ? pct(R.i, total) : (R.answers % 10) * 10;
  const [lbl, sub] = LABELS[it.t];
  const title = it.lid ? NUM.LESSONS.find(l => l.id === it.lid).nom : it.t === 'dialog' || it.t === 'dturn' ? DIALOGUES[it.sid].titre : it.t === 'tone' || it.t === 'curve' ? 'Écoute bien' : it.t === 'lesson' ? `${s.nom}` : s.nom;
  const subt = it.t === 'dialog' ? DIALOGUES[it.sid].contexte : it.t === 'lesson' ? `${it.words.length} nouveaux mots à découvrir` : sub;
  const prefix = isTest() ? (R.kind === 'placement' ? 'Positionnement · ' : 'Test · ') : '';
  const head = `<header class="band c-${s.couleur} ${dark ? 'dark' : ''} ${it.t === 'dialog' || it.t === 'pairs' ? 'short' : ''}"><span class="wm" aria-hidden="true">${it.t === 'tone' || it.t === 'curve' ? '声' : it.t === 'speak' ? '说' : s.hanzi}</span>
    <div class="topbar"><button type="button" class="icon-btn" data-act="quit" aria-label="${R.kind === 'free' ? 'Terminer' : 'Quitter'}">${I.close}</button>
      <span class="bar"><i style="width:${prog}%"></i></span>
      ${R.combo >= 3 ? `<span class="combo">${I.flame}×${R.combo}</span>` : ''}
      <span class="counter tnum">${total ? `${Math.min(R.i + 1, total)} / ${total}` : `${R.answers} rép.`}</span></div>
    <div class="kind"><span class="lbl">${prefix}${lbl}</span><h1>${esc(title)}</h1>${subt ? `<p>${esc(subt)}</p>` : ''}</div>
  </header>`;
  const body = ({ nlearn: exNLearn, nhear: exNChoice, nread: exNRead, nbuild: exNBuild, lesson: exLesson, learn: exLearn, meaning: exMeaning, pickword: exPick, hearword: exPick, pairs: exPairs, cloze: exCloze, tozh: exTiles, hear: exTiles, tofr: exTiles, speak: exSpeak, curve: exCurve, tone: exTone, dialog: exDialog, dturn: exDturn, typepy: exTypePy })[it.t](it);
  return `<div class="screen no-nav c-${s.couleur}">${head}${body}</div>`;
}
const answered = it => it.ans !== undefined;
function optState(it, i, ci) { if (!answered(it)) return ''; if (i === ci) return 'right'; if (i === it.ans) return 'wrong'; return 'dim'; }
const playBtns = (act, attr, big = true) => `<div class="row" style="gap:14px;justify-content:center"><button type="button" class="play${big ? '' : ' sm'}" data-act="${act}" ${attr} data-live="1" aria-label="Écouter">${I.speaker}</button><button type="button" class="btn btn-ghost btn-sm" data-act="${act}" ${attr} data-slow="1" aria-label="Écouter lentement">${I.turtle}Lentement</button></div>`;

function exLesson(it) {
  const n = it.words.length;
  return `<section class="ex-card"><span class="xp-pop">+${n * 10} XP</span>
    <div class="evie-mini">${teacherSVG('happy', 46)}<p>${n === 1 ? 'Un nouveau mot' : `${['', '', 'Deux', 'Trois', 'Quatre'][n] || n} nouveaux mots`} aujourd'hui. Écoute bien, répète à voix haute : on les retrouve juste après dans des phrases.</p></div>
    <div class="lesson-words">${it.words.map(w => `<div class="lw"><span class="z" lang="zh-Hans">${esc(WORDS[w].z)}</span><span class="p">${pyLine(WORDS[w].sy)}</span><span class="f">${esc(WORDS[w].f)}</span></div>`).join('')}</div>
</section>
    <div class="foot"><button type="button" class="btn btn-dark" data-act="next">C'est parti ${I.arrow}</button></div>`;
}
function exLearn(it) {
  const W = WORDS[it.w];
  const ex = shuffle(sentsFor(it.w, it.lesson)).sort((a, b) => a.content.length - b.content.length).slice(0, 2);
  const tip = ASTUCES[it.w];
  const sd = wordChars(W).filter(c => c.sandhi);
  const sdNote = sd.length ? `<p class="sandhi-note">${sd.map(c => `<b>${esc(c.py)}</b>`).join(', ')} se dit comme un 2e ton ici, car un 3e ton suit.</p>` : '';
  return `<section class="ex-card"><span class="xp-pop">+10 XP</span>${wordHTML(W, [...W.z].length > 3 ? 'lg' : 'xl')}${sdNote}<div class="fr-big">${esc(W.f)}</div>${playBtns('say-word', `data-w="${esc(it.w)}"`)}</section>
    ${ex.length ? `<section class="body"><span class="section-title" style="font-size:16px">En situation</span>${ex.map(st => `<div class="card flat" style="padding:12px 14px;gap:6px;flex-direction:row;align-items:center"><div class="grow stack" style="gap:4px">${sentHTML(st, 'sm', 'left', true)}<span style="font-size:13px;color:var(--muted)">${esc(st.f)}</span></div><button type="button" class="play sm" data-act="say-sent" data-id="${st.id}" data-live="1" aria-label="Écouter la phrase">${I.speakerSm}</button></div>`).join('')}</section>` : ''}
    ${tip ? `<aside class="tip"><span class="k" aria-hidden="true">${esc([...W.z][0])}</span><span><b>Astuce · </b>${esc(tip)}</span></aside>` : ''}
    <div class="foot"><button type="button" class="btn btn-dark" data-act="learned">Je l'ai répété · Suivant ${I.arrow}</button></div>`;
}
function exMeaning(it) {
  const ci = it.opts.indexOf(it.w);
  return `<section class="ex-card">${wordHTML(WORDS[it.w], 'xl')}${playBtns('say-word', `data-w="${esc(it.w)}"`, false)}</section>
    <section class="body"><div class="opts">${it.opts.map((x, i) => `<button type="button" class="opt ${optState(it, i, ci)}" data-act="choose" data-i="${i}" ${answered(it) ? 'disabled' : ''}><span class="letter">${'ABCD'[i]}</span><span class="txt">${esc(WORDS[x].f)}</span></button>`).join('')}</div>
    ${R.kind === 'placement' && !answered(it) ? '<button type="button" class="link" style="align-self:center" data-act="choose" data-i="-1">Je ne sais pas</button>' : ''}</section>`;
}
function exPick(it) {
  const ci = it.opts.indexOf(it.w), hear = it.t === 'hearword';
  return `<section class="ex-card">${hear ? playBtns('say-word', `data-w="${esc(it.w)}"`) : `<div class="prompt">« ${esc(WORDS[it.w].f)} »</div>`}</section>
    <section class="body"><div class="word-grid">${it.opts.map((x, i) => `<button type="button" class="wcard ${optState(it, i, ci)}" data-act="choose" data-i="${i}" ${answered(it) ? 'disabled' : ''}>${wordHTML(WORDS[x], 'md')}${answered(it) || !hear ? '' : ''}${answered(it) ? `<small>${esc(WORDS[x].f)}</small>` : ''}</button>`).join('')}</div></section>`;
}
function exPairs(it) {
  const cell = (w, side) => {
    const done = it.done.includes(w), sel = it.sel && it.sel.side === side && it.sel.w === w, wrong = it.wrong && it.wrong[side] === w;
    const inner = side === 'L' ? `<span class="z" lang="zh-Hans">${esc(WORDS[w].z)}</span><span class="p">${pyLine(WORDS[w].sy)}</span>` : `<span class="f">${esc(WORDS[w].f)}</span>`;
    return `<button type="button" class="pair ${done ? 'done' : ''} ${sel ? 'sel' : ''} ${wrong ? 'shake' : ''}" data-act="pair" data-side="${side}" data-w="${esc(w)}" ${done ? 'disabled' : ''}>${inner}</button>`;
  };
  const finished = it.done.length === it.ws.length;
  return `<section class="body" style="padding-top:18px"><div class="pairs"><div class="col">${it.left.map(w => cell(w, 'L')).join('')}</div><div class="col">${it.right.map(w => cell(w, 'R')).join('')}</div></div></section>
    <div class="foot">${finished ? `<button type="button" class="btn btn-primary" data-act="next">Continuer ${I.arrow}</button>` : ''}</div>`;
}
function exCloze(it) {
  const st = SENTS[it.sid], ci = it.opts.indexOf(it.w);
  const chars = []; st.toks.forEach((t, i) => { if (i === it.idx) chars.push({ blank: true, fill: answered(it) ? t.z : '' }); else chars.push(...charsOf([t])); });
  // le blanc prend plus de place qu'un caractère : on réduit d'un cran pour que la phrase tienne sur une ligne
  const n = chars.filter(c => !c.punct).length, size = n <= 5 ? 'xl' : n <= 7 ? 'lg' : 'md';
  return `<section class="ex-card">${charsHTML(chars, size, '', true)}<span style="font-size:14px;color:var(--muted);font-weight:600">${esc(st.f)}</span></section>
    <section class="body"><div class="word-grid">${it.opts.map((x, i) => `<button type="button" class="wcard ${optState(it, i, ci)}" data-act="choose" data-i="${i}" ${answered(it) ? 'disabled' : ''}>${wordHTML(WORDS[x], 'md')}</button>`).join('')}</div></section>`;
}
function exTiles(it) {
  const st = SENTS[it.sid], fr = it.t === 'tofr';
  const state = !answered(it) ? '' : it.ok ? 'right' : 'wrong';
  const tileBtn = (t, act, used) => fr
    ? `<button type="button" class="tile-w fr ${used ? 'used' : ''}" data-act="${act}" data-k="${t.k}" ${answered(it) ? 'disabled' : ''}><span class="z">${esc(t.t)}</span></button>`
    : `<button type="button" class="tile-w ${used ? 'used' : ''}" data-act="${act}" data-k="${t.k}" ${answered(it) ? 'disabled' : ''}><span class="p">${pyLine(t.sy)}</span><span class="z" lang="zh-Hans">${esc(t.z)}</span></button>`;
  const picked = it.picked.map(k => it.tiles.find(t => t.k === k));
  const prompt = it.t === 'tozh' ? `<div class="prompt" style="font-size:21px">« ${esc(st.f)} »</div>`
    : it.t === 'tofr' ? `${sentHTML(st, null, '', true)}<button type="button" class="btn btn-ghost btn-sm" data-act="say-sent" data-id="${st.id}">${I.speakerSm}Écouter</button>`
    : `${playBtns('say-sent', `data-id="${st.id}"`)}${answered(it) ? sentHTML(st, 'md') : ''}`;
  return `<section class="ex-card">${prompt}
    <div class="answer-line ${state}" aria-label="Ta réponse">${picked.length ? picked.map(t => tileBtn(t, 'untile', false)).join('') : `<span class="muted" style="font-size:13px">Touche les mots dans l'ordre</span>`}</div></section>
    <section class="body"><div class="bank">${it.tiles.map(t => tileBtn(t, 'tile', it.picked.includes(t.k))).join('')}</div></section>
    <div class="foot">${!answered(it) ? `<button type="button" class="btn btn-dark" data-act="check" ${it.picked.length ? '' : 'disabled'}>Vérifier</button>` : ''}</div>`;
}
function exSpeak(it) {
  const st = SENTS[it.sid];
  const skip = R.kind !== 'speak' ? `<button type="button" class="link" style="align-self:center;color:var(--muted)" data-act="mic-off">Je ne peux pas parler maintenant</button>` : `<button type="button" class="link" style="align-self:center;color:var(--muted)" data-act="next">Passer</button>`;
  if (it.mode === 'rec') {
    return `<section class="ex-card">${sentHTML(st, null, '', true)}<span style="font-size:14px;color:var(--muted);font-weight:600">${esc(st.f)}</span>${playBtns('say-sent', `data-id="${st.id}"`, false)}</section>
      <section class="body">${it.note ? `<p class="note" style="margin:0;text-align:center">${esc(it.note)}</p>` : IOS && STANDALONE && PRON.SR_RAW ? `<p class="note" style="margin:0;text-align:center">Dans l'app installée, l'iPhone ne permet pas la correction automatique : enregistre-toi et compare avec le modèle.</p>` : ''}
      <div class="rec-steps"><div class="step"><b>1</b> Écoute le modèle</div><div class="step"><b>2</b> Enregistre-toi</div><div class="step"><b>3</b> Compare</div></div>
      <div class="row" style="justify-content:center;gap:16px">${it.state === 'recording'
        ? `<button type="button" class="mic rec" data-act="rec-stop" aria-label="Arrêter l'enregistrement">${I.stop}</button>`
        : `<button type="button" class="mic" data-act="rec-start" aria-label="M'enregistrer">${I.mic}</button>`}</div>
      <p class="note" style="margin:0;text-align:center">${it.state === 'recording' ? "J'enregistre… touche pour arrêter." : it.state === 'recorded' ? 'Réécoute-toi, puis le modèle, et juge toi-même.' : 'Touche le micro et lis la phrase.'}</p>
      ${it.state === 'recorded' ? `<div class="row" style="justify-content:center;gap:10px"><button type="button" class="btn btn-ghost btn-sm" data-act="rec-play">${I.play}Ma voix</button><button type="button" class="btn btn-ghost btn-sm" data-act="say-sent" data-id="${st.id}">${I.speakerSm}Le modèle</button></div>` : ''}
      </section>
      <div class="foot">${it.state === 'recorded' || it.state === 'recorded-none' ? `<span style="font-size:14px;font-weight:800;text-align:center">C'était proche du modèle ?</span><div class="row" style="gap:10px"><button type="button" class="btn btn-ghost grow" data-act="rec-judge" data-v="0">Pas encore</button><button type="button" class="btn btn-primary grow" data-act="rec-judge" data-v="1">Oui</button></div>` : ''}${skip}</div>`;
  }
  return `<section class="ex-card">${sentHTML(st, null, '', true)}<span style="font-size:14px;color:var(--muted);font-weight:600">${esc(st.f)}</span>${playBtns('say-sent', `data-id="${st.id}"`, false)}</section>
    <section class="body" style="align-items:center">${it.note ? `<p class="note" style="margin:0;text-align:center">${esc(it.note)}</p>` : ''}
      ${it.state === 'listening' ? `<button type="button" class="mic rec" data-act="sr-stop" aria-label="J'ai fini">${I.mic}</button><p class="note" style="margin:0">Je t'écoute…</p>` : `<button type="button" class="mic" data-act="sr-start" aria-label="Touche pour parler">${I.mic}</button><p class="note" style="margin:0">Touche le micro, puis lis la phrase.</p>`}
    </section>
    <div class="foot">${skip}</div>`;
}
function exCurve(it) {
  const W = WORDS[it.w], tones = W.sy.map(toneOf), a = it.analysis;
  return `<section class="ex-card">${wordHTML(W, 'xl')}<div class="fr-big" style="font-size:16px">${esc(W.f)}</div>${playBtns('say-word', `data-w="${esc(it.w)}"`, false)}</section>
    <section class="body">
      <div class="card flat" style="padding:12px 12px 8px;gap:6px">${curveSVG(it)}
        <div class="legend">${tones.map(t => `<span><b class="t${t}">${TONE_A[t]}</b> ${TONE_NAME[t]} : ${TONE_TIP[t]}</span>`).join('')}</div></div>
      ${it.note ? `<p class="note" style="margin:0;text-align:center">${esc(it.note)}</p>` : ''}
      ${a && !a.voiced ? `<p class="note" style="margin:0;text-align:center">${esc(a.msg)}</p>` : ''}
      ${a && a.voiced ? `<div class="tags" style="justify-content:center">${a.segs.map((s, k) => `<span class="tag ${s.verdict ? 'ok' : s.verdict === null ? '' : 'ko'}">${esc(W.sy[k])} : ${s.verdict ? 'bien' : s.verdict === null ? 'pas assez entendu' : TONE_TIP[s.tone]}</span>`).join('')}</div><p class="note" style="margin:0;text-align:center">La courbe est indicative : fie-toi surtout à sa forme.</p>` : ''}
      <div class="row" style="justify-content:center">${it.state === 'recording' ? `<button type="button" class="mic rec" aria-label="J'écoute" disabled>${I.mic}</button>` : `<button type="button" class="mic" data-act="curve-start" aria-label="Dire le mot">${I.mic}</button>`}</div>
      <p class="note" style="margin:0;text-align:center">${it.state === 'recording' ? 'Dis le mot maintenant…' : a ? 'Touche le micro pour réessayer.' : 'Touche le micro et dis le mot, bien distinctement.'}</p>
    </section>
    <div class="foot">${a && a.voiced ? `<button type="button" class="btn ${a.ok ? 'btn-primary' : 'btn-dark'}" data-act="next">Continuer ${I.arrow}</button>` : ''}${R.kind !== 'speak' ? '<button type="button" class="link" style="align-self:center;color:var(--muted)" data-act="mic-off">Je ne peux pas parler maintenant</button>' : '<button type="button" class="link" style="align-self:center;color:var(--muted)" data-act="next">Passer</button>'}</div>`;
}
function tonePat(pat) { return `<span class="tone-pat">${pat.split('-').map(t => `<span class="t${t}">${TONE_A[t]}</span>`).join('')}</span>`; }
function exTone(it) {
  const ci = it.opts.indexOf(it.correct), W = WORDS[it.w];
  return `<section class="ex-card">${playBtns('say-word', `data-w="${esc(it.w)}"`)}
    ${answered(it) ? `${wordHTML(W, 'xl')}<div class="fr-big">${esc(W.f)}</div>` : '<p class="muted" style="margin:0;font-size:13px">Un mot de deux syllabes. Choisis la paire de tons.</p>'}</section>
    <section class="body"><div class="opts tones">${it.opts.map((o, i) => `<button type="button" class="opt ${optState(it, i, ci)}" data-act="choose" data-i="${i}" ${answered(it) ? 'disabled' : ''} aria-label="${o.split('-').map(t => TONE_NAME[t]).join(' puis ')}">${tonePat(o)}</button>`).join('')}</div>
    <div class="legend"><span><b class="t1">ā</b> 1er, haut et plat</span><span><b class="t2">á</b> 2e, montant</span><span><b class="t3">ǎ</b> 3e, bas</span><span><b class="t4">à</b> 4e, descendant</span><span><b class="t5">a</b> neutre</span></div></section>`;
}
function bubble(who, line, idx, showFr, pnjChar) {
  return `<div class="msg ${who === 'me' ? 'me' : ''}">${who === 'me' ? '' : `<span class="avatar" aria-hidden="true">${pnjChar}</span>`}<div class="bubble">${sentHTML(line, 'md', 'left' + (who === 'me' ? ' on-dark' : ''), true)}${showFr ? `<span class="fr">${esc(line.f)}</span>` : idx >= 0 ? `<button type="button" class="tr" data-act="tr" data-i="${idx}">Traduire</button>` : ''}</div></div>`;
}
function exDialog(it) {
  const d = DIALOGUES[it.sid];
  if (!it.log.length) it.log.push({ who: 'pnj', line: lineOf(...d.tours[0].pnj), fr: false });
  const tour = d.tours[it.turn];
  it.orders = it.orders || {};
  if (tour && !it.orders[it.turn]) it.orders[it.turn] = shuffle(tour.choix.map((c, i) => i));
  return `<section class="body"><div class="chat">${it.log.map((e, i) => bubble(e.who, e.line, i, e.fr, d.pnj)).join('')}</div>
    ${it.fb ? `<div class="card flat" style="padding:12px 14px;background:${it.fb.ok ? 'var(--ok-soft)' : 'var(--ko-soft)'};flex-direction:row;align-items:center;gap:10px">${it.fb.ok ? '<span class="badge xp-badge">+5 XP</span>' : ''}<span style="font-size:13px;font-weight:600;color:${it.fb.ok ? 'var(--ok-ink)' : 'var(--ko-ink)'}">${it.fb.ok ? 'Bonne réponse !' : `Pas tout à fait. Tu avais choisi : ${esc(it.fb.chosen)}`}</span></div>` : ''}
    </section>
    <div class="foot">${it.done ? `<button type="button" class="btn btn-dark" data-act="next">Continuer ${I.arrow}</button>`
      : `<span style="font-size:13px;font-weight:700" class="muted">Tes choix</span><div class="opts">${it.orders[it.turn].map((i, n) => `<button type="button" class="opt" data-act="dchoose" data-i="${i}"><span class="letter">${'ABC'[n]}</span><span class="txt">${sentHTML(choiceLine(tour.choix[i]), 'sm', 'left')}</span></button>`).join('')}</div>`}</div>`;
}
function exDturn(it) {
  const d = DIALOGUES[it.sid], tour = d.tours[it.ti], ci = it.opts.findIndex(i => tour.choix[i].ok), pl = lineOf(...tour.pnj);
  return `<section class="body"><div class="chat">${bubble('pnj', pl, -1, answered(it), d.pnj)}</div>
    <div class="opts" style="margin-top:6px">${it.opts.map((i, n) => { const c = choiceLine(tour.choix[i]); return `<button type="button" class="opt ${optState(it, n, ci)}" data-act="choose" data-i="${n}" ${answered(it) ? 'disabled' : ''}><span class="letter">${'ABC'[n]}</span><span class="txt">${sentHTML(c, 'sm', 'left')}${answered(it) ? `<small class="muted">${esc(c.f)}</small>` : ''}</span></button>`; }).join('')}</div>
    <button type="button" class="btn btn-ghost btn-sm" data-act="say-text" data-t="${esc(pl.zh)}">${I.speakerSm}Réécouter</button></section>`;
}

/* ----- Écrire le pinyin ----- */
const MARKS_TO = { 'ā': 'a1', 'á': 'a2', 'ǎ': 'a3', 'à': 'a4', 'ē': 'e1', 'é': 'e2', 'ě': 'e3', 'è': 'e4', 'ī': 'i1', 'í': 'i2', 'ǐ': 'i3', 'ì': 'i4', 'ō': 'o1', 'ó': 'o2', 'ǒ': 'o3', 'ò': 'o4', 'ū': 'u1', 'ú': 'u2', 'ǔ': 'u3', 'ù': 'u4', 'ǖ': 'v1', 'ǘ': 'v2', 'ǚ': 'v3', 'ǜ': 'v4', 'ü': 'v0' };
// « nǐ » → lettres « ni », ton 3 ; un ton absent vaut null (ton neutre ou non écrit)
function pyParts(str) {
  let letters = '', tone = null;
  for (const ch of str.toLowerCase().normalize('NFC')) {
    const m = MARKS_TO[ch];
    if (m) { letters += m[0]; if (m[1] !== '0') tone = +m[1]; }
    else if (/[1-5]/.test(ch)) tone = +ch === 5 ? 5 : +ch;
    else if (ch === '0') tone = 5;
    else if (/[a-z]/.test(ch)) letters += ch;
  }
  return { letters: letters.replace(/v/g, 'u'), tone };
}
function gradePinyin(raw, target) {
  const tgt = target.map(pyParts).map(p => ({ letters: p.letters, tone: p.tone || 5 }));
  const txt = raw.toLowerCase().normalize('NFC').replace(/u:/g, 'v').replace(/['’\-]/g, ' ');
  const groups = [];
  txt.split(/\s+/).filter(Boolean).forEach(part => (part.match(/[^\d]+[0-5]?|[0-5]/g) || []).forEach(g => groups.push(pyParts(g))));
  const letters = groups.map(g => g.letters).join('') === tgt.map(t => t.letters).join('');
  const tonesGiven = groups.some(g => g.tone !== null);
  let tonesOk = null;
  if (tonesGiven) {
    if (groups.length === tgt.length) tonesOk = groups.every((g, i) => (g.tone || 5) === tgt[i].tone);
    else { // syllabes collées (« nǐhǎo ») : on compare les tons dans l'ordre où ils sont écrits
      const seq = [...txt].map(ch => (MARKS_TO[ch] ? +MARKS_TO[ch][1] : /[1-4]/.test(ch) ? +ch : 0)).filter(t => t >= 1 && t <= 4);
      tonesOk = seq.join() === tgt.map(t => t.tone).filter(t => t !== 5).join();
    }
  }
  return { letters, tonesGiven, tonesOk };
}
function exTypePy(it) {
  const W = WORDS[it.w], done = answered(it);
  return `<section class="ex-card"><div class="hz-only" lang="zh-Hans">${esc(W.z)}</div><div class="fr-big" style="font-size:17px">${esc(W.f)}</div>${playBtns('say-word', `data-w="${esc(it.w)}"`, false)}</section>
    <section class="body"><label class="field" for="py-input">Écris le pinyin de ce mot
      <input id="py-input" class="py-input" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" lang="en" enterkeyhint="done" placeholder="ex. ni hao" ${done ? 'disabled' : ''} value="${done ? esc(it.ans) : ''}"></label>
      <p class="note" style="margin:0">Les tons sont en option. Pour t'entraîner, ajoute un chiffre après chaque syllabe : ni3 hao3.</p></section>
    <div class="foot">${done ? '' : '<button type="button" class="btn btn-dark" data-act="py-check" disabled>Vérifier</button>'}</div>`;
}
function checkPinyin() {
  const it = cur(), inp = document.getElementById('py-input');
  if (!it || it.t !== 'typepy' || !inp || answered(it)) return;
  const v = inp.value.trim(); if (!v) return;
  const r = gradePinyin(v, WORDS[it.w].sy);
  it.ans = v; it.res = r; it.ok = r.letters;
  record(it, it.ok); render(); feedback(it.ok);
  const title = !r.letters ? 'Pas tout à fait' : r.tonesGiven ? (r.tonesOk ? 'Parfait, tons compris !' : 'Lettres justes, tons à revoir') : 'Juste !';
  const lead = r.letters && !r.tonesGiven ? '<span class="note" style="margin:0">Avec les tons, ça s\'écrit :</span>' : !r.letters ? `<span class="note" style="margin:0">Tu as écrit « ${esc(v)} ». La bonne réponse :</span>` : '';
  sheet(r.letters && r.tonesOk !== false, lead + wordRecap(it.w), '', title); sayWord(it.w);
}

/* ----- Correction ----- */
const PRAISE = ['Bien joué !', 'Excellent !', 'Parfait !', 'Bravo !', 'Super !', 'Exactement !'];
function sheet(ok, inner, extra = '', title) {
  const combo = ok && R && !isTest() && [5, 10, 15, 20, 30, 50].includes(R.combo);
  const head = title || (combo ? `${R.combo} d'affilée, bravo !` : ok ? pick(PRAISE) : 'Pas tout à fait');
  overlay.innerHTML = `<div class="sheet ${ok ? 'right' : 'wrong'}" role="status"><div class="row between"><div class="row sheet-who">${teacherSVG(ok ? 'happy' : 'normal', 42)}<h3>${head}</h3></div>${ok && !isTest() ? '<span class="badge xp-badge">+5 XP</span>' : ''}</div>${inner}<div class="row" style="gap:10px">${extra}<button type="button" class="btn ${ok ? 'btn-primary' : 'btn-dark'} grow" data-act="next">Continuer ${I.arrow}</button></div></div>`;
}
function closeSheet() { overlay.innerHTML = ''; }
const sentRecap = st => `<div class="row" style="align-items:flex-start"><div class="grow stack" style="gap:4px">${sentHTML(st, 'md', 'left', true)}<span style="font-size:13px;color:var(--muted)">${esc(st.f)}</span></div><button type="button" class="play sm" data-act="say-sent" data-id="${st.id}" data-live="1" aria-label="Écouter">${I.speakerSm}</button></div>`;
const wordRecap = w => `<div class="row"><div class="grow stack" style="gap:2px">${wordHTML(WORDS[w], 'md', 'left')}<span style="font-size:13px;color:var(--muted)">${esc(WORDS[w].f)}</span></div><button type="button" class="play sm" data-act="say-word" data-w="${esc(w)}" data-live="1" aria-label="Écouter">${I.speakerSm}</button></div>`;
function feedback(ok) { SFX.play(ok ? 'ok' : 'ko'); }

function chooseOpt(i) {
  const it = cur(); if (answered(it)) return;
  let ok;
  if (['meaning', 'pickword', 'hearword', 'cloze'].includes(it.t)) ok = i >= 0 && it.opts[i] === it.w;
  else if (it.t === 'tone') ok = it.opts[i] === it.correct;
  else if (it.t === 'dturn') ok = i >= 0 && !!DIALOGUES[it.sid].tours[it.ti].choix[it.opts[i]].ok;
  else if (it.t === 'nhear' || it.t === 'nread') { it.ans = i; it.ok = it.opts[i].fr === it.item.fr; return numFeedback(it, it.ok); }
  it.ans = i; it.ok = ok;
  record(it, ok); render(); feedback(ok);
  if (it.t === 'cloze') { sheet(ok, sentRecap(SENTS[it.sid])); saySent(it.sid); }
  else if (['meaning', 'pickword', 'hearword'].includes(it.t)) { sheet(ok, wordRecap(it.w)); sayWord(it.w); }
  else if (it.t === 'tone') { sheet(ok, `${wordRecap(it.w)}<span class="note" style="margin:0">${it.correct.split('-').map(t => TONE_NAME[t]).join(' + ')}</span>`); sayWord(it.w); }
  else if (it.t === 'dturn') { const c = choiceLine(DIALOGUES[it.sid].tours[it.ti].choix.find(x => x.ok)); sheet(ok, `<div class="stack" style="gap:4px">${sentHTML(c, 'md', 'left')}<span style="font-size:13px;color:var(--muted)">${esc(c.f)}</span></div>`); say(c.zh); }
}
function checkTiles() {
  const it = cur(), st = SENTS[it.sid];
  let ok;
  if (it.t === 'tofr') {
    const got = it.picked.map(k => it.tiles.find(t => t.k === k).t).join(' ').toLowerCase();
    ok = got === frTokens(st.f).join(' ').toLowerCase();
  } else {
    const got = it.picked.map(k => it.tiles.find(t => t.k === k).z).join('');
    ok = got === contentZh(st);
  }
  it.ans = it.picked.slice(); it.ok = ok;
  record(it, ok); render(); feedback(ok);
  sheet(ok, sentRecap(st)); saySent(st.id);
}
function pairTap(side, w) {
  const it = cur(); if (it.done.includes(w)) return;
  it.wrong = null;
  if (!it.sel || it.sel.side === side) { it.sel = { side, w }; if (side === 'L') sayWord(w); render(); return; }
  const a = it.sel.w;
  if (a === w) { it.done.push(w); it.sel = null; SFX.play('ok'); if (!it.errs[w]) { if (learned(w) && !isTest()) grade(w, 2); } addXP(2); }
  else { it.errs[a] = (it.errs[a] || 0) + 1; it.errs[w] = (it.errs[w] || 0) + 1; it.wrong = it.sel.side === 'L' ? { L: a, R: w } : { L: w, R: a }; it.sel = null; SFX.play('ko'); }
  if (it.done.length === it.ws.length && !it.recorded) {
    it.recorded = true;
    const errs = Object.keys(it.errs).filter(x => it.errs[x]);
    Object.keys(it.errs).forEach(x => { if (learned(x) && !isTest()) grade(x, 0); });
    const ok = errs.length === 0;
    const d = today(); d.a++; if (ok) d.c++; R.answers++; if (ok) { R.correct++; R.combo++; R.bestCombo = Math.max(R.bestCombo, R.combo); } else R.combo = 0;
    save();
  }
  render();
}
function dialogChoose(i) {
  const it = cur(), d = DIALOGUES[it.sid], tour = d.tours[it.turn];
  const chosenC = tour.choix[i], right = choiceLine(tour.choix.find(c => c.ok));
  const ok = !!chosenC.ok;
  const dd = today(); dd.a++; if (ok) dd.c++; R.answers++; if (ok) { R.correct++; R.combo++; } else R.combo = 0; addXP(ok ? 5 : 1); save();
  feedback(ok);
  it.fb = { ok, chosen: choiceLine(chosenC).zh };
  it.log.push({ who: 'me', line: right, fr: !ok });
  it.turn++;
  if (it.turn < d.tours.length) it.log.push({ who: 'pnj', line: lineOf(...d.tours[it.turn].pnj), fr: false }); else it.done = true;
  render();
  say(right.zh).then(() => { if (!it.done && view === 'run' && cur() === it) say(it.log[it.log.length - 1].line.zh); });
}

/* ----- Fin de session ----- */
function confetti() {
  const cols = ['#F5B93D', '#19B394', '#E2582F', '#93C5FD', '#FCA5A5'];
  let out = '';
  for (let i = 0; i < 14; i++) { const x = 20 + (i * 53) % 350, y = 20 + (i * 37) % 230, c = cols[i % 5]; out += i % 3 ? `<rect x="${x}" y="${y}" width="10" height="5" rx="2" fill="${c}" transform="rotate(${(i * 47) % 180} ${x} ${y})"/>` : `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`; }
  return `<svg class="confetti" aria-hidden="true" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice">${out}</svg>`;
}
function vEnd() {
  const d = today(), cur0 = currentSit(), nl = learnedWords().length;
  const rate = pct(R.correct, R.answers);
  const tiles = [];
  if (nl >= 4) tiles.push(`<button type="button" class="tile c-bleu" data-act="start" data-v="express"><span class="wm" aria-hidden="true">复</span><b>Révision express</b><small>Mots fragiles</small></button>`);
  if (cur0 && testReady(cur0)) tiles.push(`<button type="button" class="tile c-ambre" data-act="start" data-v="test" data-id="${cur0.id}"><span class="wm" aria-hidden="true">考</span><b>Passer le test</b><small>${esc(cur0.nom)}</small></button>`);
  else if (cur0 && nextLesson(cur0)) tiles.push(`<button type="button" class="tile c-${cur0.couleur}" data-act="start" data-v="lesson"><span class="wm" aria-hidden="true">${cur0.hanzi}</span><b>Leçon suivante</b><small>${esc(cur0.nom)}</small></button>`);
  if (PRON.enabled() && usableSents().length) tiles.push(`<button type="button" class="tile c-violet" data-act="start" data-v="speak"><span class="wm" aria-hidden="true">说</span><b>Prononciation</b><small>Parle et compare</small></button>`);
  tiles.push(`<button type="button" class="tile c-jade" data-act="start" data-v="free"><span class="wm" aria-hidden="true">练</span><b>Mode libre</b><small>Sans limite</small></button>`);
  return `<div class="screen no-nav">
  <header class="celebrate">${confetti()}${evieSays(endLine())}<h1>${R.kind === 'free' ? 'Bien joué !' : R.kind === 'num' ? (R.numPass ? 'Leçon réussie !' : 'Leçon terminée') : 'Session terminée !'}</h1>
    ${d.s >= 1 ? `<span class="okpill">${I.check}Objectif du jour atteint</span>` : '<p>Fais encore quelques exercices pour valider ta session du jour.</p>'}</header>
  <section class="body"><div class="stats">
    <div class="stat"><b style="color:#B87800">+${R.xp} XP</b><small>Niveau ${level()} · encore ${LEVEL_XP - (S.xp % LEVEL_XP)} XP</small></div>
    <div class="stat"><b style="color:#C2410C">${streak()} jour${streak() > 1 ? 's' : ''}</b><small>d'affilée</small></div>
    <div class="stat"><b style="color:var(--jade)">${R.answers ? rate + ' %' : '—'}</b><small>${R.answers} réponse${R.answers > 1 ? 's' : ''}${R.bestCombo >= 3 ? ` · série de ${R.bestCombo}` : ''}</small></div>
    <div class="stat"><b style="color:#1D4ED8">${R.newWords.length} mot${R.newWords.length > 1 ? 's' : ''}</b><small>nouveau${R.newWords.length > 1 ? 'x' : ''}</small></div>
  </div>
  ${badgesWon(R.newBadges)}
  ${R.newWords.length ? `<div class="card flat" style="padding:12px 14px"><span style="font-size:13px;font-weight:800">Nouveaux mots</span><div class="tags">${R.newWords.map(w => `<span class="tag b" lang="zh-Hans">${esc(WORDS[w].z)} · ${esc(WORDS[w].f)}</span>`).join('')}</div></div>` : ''}
  <span class="section-title" style="margin-top:8px">Et maintenant ?</span>
  <button type="button" class="btn btn-primary" data-act="start" data-v="again">${I.loop}Enchaîner une autre session</button>
  <div class="choice-tiles">${tiles.join('')}</div>
  <button type="button" class="link" style="align-self:center;color:var(--muted);padding:14px" data-act="nav" data-v="home">Arrêter pour aujourd'hui</button>
  </section></div>`;
}
function skillBars(results) {
  const skills = {};
  results.forEach(r => { const s = skills[r.skill] || (skills[r.skill] = { ok: 0, n: 0 }); s.n++; if (r.ok) s.ok++; });
  return Object.entries(skills).map(([k, v]) => `<div class="skill"><div class="row between"><b>${esc(k)}</b><span class="tnum muted" style="font-size:13px;font-weight:700">${v.ok} / ${v.n}</span></div><span class="bar lg"><i style="width:${pct(v.ok, v.n)}%;background:${pct(v.ok, v.n) >= 75 ? 'var(--jade)' : pct(v.ok, v.n) >= 50 ? '#D18A00' : '#B42318'}"></i></span></div>`).join('');
}
function vResult() {
  const res = R.results.filter(r => !r.miss);
  const ok = res.filter(r => r.ok).length, n = res.length;
  const missed = uniq(res.filter(r => !r.ok && r.w).map(r => r.w)).filter(w => WORDS[w]);
  let seal, title, text, actions = '';
  if (R.kind === 'placement') {
    const v = R.validated.map(id => SIT_BY_ID[id]);
    seal = v.length ? '好' : '学'; title = v.length ? `${v.length} situation${v.length > 1 ? 's' : ''} validée${v.length > 1 ? 's' : ''}` : 'On part de zéro';
    text = v.length ? `Tu connais déjà : ${v.map(s => esc(s.nom)).join(', ')}. Ces mots reviendront de temps en temps en révision.` : 'Pas de souci : tu vas commencer par « Se présenter ».';
    actions = `<button type="button" class="btn btn-primary" data-act="start" data-v="daily">${I.play}Lancer ma première session</button><button type="button" class="link" style="align-self:center;color:var(--muted)" data-act="nav" data-v="home">Aller à l'accueil</button>`;
  } else if (R.kind === 'test') {
    const s = SIT_BY_ID[R.sid], next = SITUATIONS[sitIndex(R.sid) + 1];
    seal = R.pass ? '好' : '再'; title = R.pass ? 'Situation validée !' : 'Presque !';
    text = R.pass ? (next ? `« ${esc(next.nom)} » est débloquée.` : "Toutes les situations sont validées : l'examen du palier est ouvert.") : 'Il faut 8 bonnes réponses sur 10. Les mots ratés reviennent dans tes révisions.';
    actions = R.pass
      ? (next ? `<button type="button" class="btn btn-primary" data-act="start" data-v="lesson" data-id="${next.id}">${I.play}Commencer « ${esc(next.nom)} »</button>` : `<button type="button" class="btn btn-gold" data-act="start" data-v="exam">Passer l'examen du palier</button>`)
      : `${missed.length ? `<button type="button" class="btn btn-primary" data-act="express-missed">${I.loop}Réviser les mots ratés</button>` : ''}<button type="button" class="btn btn-ghost" data-act="start" data-v="test" data-id="${s.id}">Retenter le test</button>`;
    actions += `<button type="button" class="link" style="align-self:center;color:var(--muted)" data-act="nav" data-v="home">Retour à l'accueil</button>`;
  } else {
    seal = R.pass ? '好' : '再'; title = R.pass ? 'Palier 1 validé !' : 'Encore un effort';
    text = R.pass ? "Bravo, tu as le niveau « Survie ». Le palier 2 arrivera dans une prochaine version de l'appli." : 'Il faut 75 % pour valider le palier. Regarde tes scores par compétence pour savoir où insister.';
    actions = `${missed.length ? `<button type="button" class="btn btn-primary" data-act="express-missed">${I.loop}Réviser les mots ratés</button>` : ''}<button type="button" class="btn btn-ghost" data-act="nav" data-v="home">Retour à l'accueil</button>`;
  }
  const happy = R.pass || (R.kind === 'placement' && R.validated.length);
  return `<div class="screen no-nav">
  <header class="celebrate">${happy ? confetti() : ''}${evieSays(resultLine(happy))}<h1>${title}</h1>
    ${R.kind !== 'placement' ? `<span class="okpill" style="${R.pass ? '' : 'background:#2A3A55;border-color:rgba(255,255,255,.3);color:#fff'}">Score : ${ok} / ${n} · ${pct(ok, n)} %</span>` : ''}<p>${text}</p></header>
  <section class="body">
    ${badgesWon(R.newBadges)}
    ${R.kind !== 'placement' ? `<div class="card flat"><h2>Par compétence</h2>${skillBars(res)}</div>` : ''}
    ${missed.length && R.kind !== 'placement' ? `<div class="card flat" style="padding:6px 16px"><div style="padding-top:10px" class="section-title">À revoir</div>${missed.map(w => `<div class="phrase-row">${wordRecap(w)}</div>`).join('')}</div>` : ''}
    ${actions}
  </section></div>`;
}

/* ----- Progrès et réglages ----- */
function lastDays(n) { const out = []; const d = new Date(); for (let i = 0; i < n; i++) { out.push(dk(d)); d.setDate(d.getDate() - 1); } return out; }
function heatHTML() {
  const weeks = 18, now = new Date(), dow = (now.getDay() + 6) % 7;
  const start = new Date(now); start.setDate(now.getDate() - dow - (weeks - 1) * 7);
  let cells = '';
  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    if (d > now) { cells += '<i style="visibility:hidden"></i>'; continue; }
    const x = S.days[dk(d)], v = x ? x.a + (x.l || 0) : 0;
    const l = !x || (!x.s && !v) ? '' : v >= 30 ? 'l3' : v >= 10 ? 'l2' : 'l1';
    cells += `<i class="${l} ${dk(d) === dk() ? 'today' : ''}" title="${d.toLocaleDateString('fr-FR')}${v ? ` : ${v} exercices` : ''}"></i>`;
  }
  const active = Object.values(S.days).filter(x => x.s || x.a).length;
  return `<div class="heat-wrap"><div class="heat" role="img" aria-label="${active} jours de pratique sur les 18 dernières semaines">${cells}</div></div>
    <div class="row between"><span class="note">${active} jour${active > 1 ? 's' : ''} de pratique</span><span class="heat-legend">Moins <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i> Plus</span></div>`;
}
function toggleHTML(id, label, on, hint) { return `<label class="toggle" for="${id}"><span class="stack" style="gap:2px"><b>${label}</b>${hint ? `<small>${hint}</small>` : ''}</span><input type="checkbox" id="${id}" data-set="${id}" ${on ? 'checked' : ''}><span class="sw" aria-hidden="true"></span></label>`; }
function vProgress() {
  const days = Object.values(S.days);
  const totA = days.reduce((s, d) => s + d.a, 0), totC = days.reduce((s, d) => s + d.c, 0), totS = days.reduce((s, d) => s + d.s, 0);
  const week = lastDays(7).map(k => S.days[k]).filter(Boolean);
  const w = week.reduce((acc, d) => { acc.s += d.s; acc.t += d.t; acc.n += d.n; acc.a += d.a; acc.c += d.c; Object.entries(d.miss || {}).forEach(([id, c]) => { acc.miss[id] = (acc.miss[id] || 0) + c; }); return acc; }, { s: 0, t: 0, n: 0, a: 0, c: 0, miss: {} });
  const missTop = Object.entries(w.miss).filter(([id]) => WORDS[id]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return `<div class="screen">
  <header class="page-head"><span class="wm" aria-hidden="true">进</span><div class="row between" style="position:relative"><h1>Progrès</h1><button type="button" class="icon-btn hero-gear" data-act="nav" data-v="settings" aria-label="Réglages">${I.gear}</button></div><p>Niveau ${level()} · ${fmt(S.xp)} XP</p></header>
  <section class="body">
    <div class="stats">
      <div class="stat"><b style="color:var(--k-orange)">${streak()} j</b><small>jours d'affilée</small></div>
      <div class="stat"><b style="color:var(--jade)">${WORD_LIST.filter(x => mastered(x.id)).length} / ${WORD_LIST.length}</b><small>mots maîtrisés</small></div>
      <div class="stat"><b style="color:var(--k-blue)">${totA ? pct(totC, totA) + ' %' : '—'}</b><small>de bonnes réponses</small></div>
      <div class="stat"><b style="color:var(--k-gold)">${usableSents().length}</b><small>phrases que tu peux comprendre</small></div>
    </div>
    <div class="card flat"><div class="row between"><h2>Badges</h2><span class="note">${Object.keys(S.badges || {}).length} / ${BADGES.length}</span></div>${badgesGrid()}</div>
    <div class="card flat"><h2>Régularité</h2>${heatHTML()}</div>
    <div class="card flat"><div class="row between"><h2>Bilan de la semaine</h2><span class="note">7 derniers jours</span></div>
      <div class="stats">
        <div class="stat" style="box-shadow:none;background:var(--paper)"><b>${w.s}</b><small>session${w.s > 1 ? 's' : ''}</small></div>
        <div class="stat" style="box-shadow:none;background:var(--paper)"><b>${w.t} min</b><small>de pratique</small></div>
        <div class="stat" style="box-shadow:none;background:var(--paper)"><b>${w.n}</b><small>nouveaux mots</small></div>
        <div class="stat" style="box-shadow:none;background:var(--paper)"><b>${w.a ? pct(w.c, w.a) + ' %' : '—'}</b><small>de réussite</small></div>
      </div>
      <span style="font-size:14px;font-weight:800">Mots que tu oublies le plus</span>
      ${missTop.length ? `<div>${missTop.map(([id, c]) => `<div class="list-row"><div class="tx"><div class="row" style="gap:8px;align-items:baseline"><b style="font-family:var(--hanzi-sans);font-size:18px" lang="zh-Hans">${esc(WORDS[id].z)}</b><span style="font-size:12px;font-weight:800">${pyLine(WORDS[id].sy)}</span></div><small>${esc(WORDS[id].f)} · raté ${c} fois</small></div><button type="button" class="play sm" data-act="say-word" data-w="${esc(id)}" data-live="1" aria-label="Écouter">${I.speakerSm}</button></div>`).join('')}</div>
        <button type="button" class="btn btn-ghost btn-sm" data-act="express-week">${I.loop}Réviser ces mots</button>` : '<p class="note" style="margin:0">Aucune erreur cette semaine, ou pas encore assez d\'exercices.</p>'}
    </div>
    <div class="card flat"><h2>Évaluations</h2>
      ${SITUATIONS.map(s => { const st = S.sits[s.id]; return `<div class="list-row"><div class="tx"><b style="font-size:14px">${esc(s.nom)}</b><small>${st && st.placed ? 'Validée au test de positionnement' : st && st.best !== undefined ? `Meilleur score ${pct(st.best, 1)} % · ${st.attempts} essai${st.attempts > 1 ? 's' : ''}` : 'Test pas encore passé'}</small></div>${st && st.passed ? `<span style="color:var(--jade)">${I.check}</span>` : ''}</div>`; }).join('')}
      ${S.exam ? `<div class="list-row"><div class="tx"><b style="font-size:14px">Examen du palier 1</b><small>Meilleur score ${pct(S.exam.best, 1)} %</small></div></div>${Object.entries(S.exam.skills || {}).map(([k, v]) => `<div class="skill"><div class="row between"><b style="font-size:13px">${esc(k)}</b><span class="note">${v.ok} / ${v.n}</span></div><span class="bar"><i style="width:${pct(v.ok, v.n)}%"></i></span></div>`).join('')}` : ''}
    </div>
    <button type="button" class="btn btn-ghost" data-act="nav" data-v="settings">${I.gear}Réglages, rappels et sauvegarde</button>
  </section>${nav('progress')}</div>`;
}

/* ----- Réglages ----- */
let settingsBack = 'home';
function backupAge() {
  if (!S.lastBackup) return 'Aucune sauvegarde exportée pour l\'instant.';
  const d = Math.floor((startOfDay() - startOfDay(S.lastBackup)) / DAY);
  return `Dernière sauvegarde exportée ${d <= 0 ? "aujourd'hui" : d === 1 ? 'hier' : `il y a ${d} jours`}.`;
}
function vSettings() {
  const voices = TTS.zhList, th = S.settings.theme || 'auto';
  const seg = (v, l) => `<button type="button" class="seg-btn" data-act="theme" data-v="${v}" aria-pressed="${th === v}">${l}</button>`;
  return `<div class="screen">
  <header class="page-head"><span class="wm" aria-hidden="true">设</span>
    <div class="row" style="position:relative"><button type="button" class="icon-btn hero-gear" data-act="nav" data-v="${settingsBack}" aria-label="Retour">${I.back}</button></div>
    <h1>Réglages</h1><p>Voix, apparence, rappels et sauvegarde</p></header>
  <section class="body">
    <div class="card flat"><h2>Toi</h2>
      <label class="field" for="set-name">Ton prénom<input id="set-name" data-set="name" value="${esc(S.name)}" autocomplete="given-name"></label>
    </div>
    <div class="card flat"><h2>Voix et sons</h2>
      <label class="field" for="set-voice">Voix chinoise
        ${voices.length ? `<select id="set-voice" data-set="voice">${voices.map(v => `<option value="${esc(v.name)}" ${TTS.zh && TTS.zh.name === v.name ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select>` : `<span class="note" style="font-weight:500">Aucune voix chinoise trouvée sur cet appareil. Sur iPhone : Réglages › Accessibilité › Contenu énoncé › Voix › Chinois (Chine continentale), puis télécharge une voix.</span>`}
      </label>
      <label class="field" for="set-rate">Vitesse de lecture<select id="set-rate" data-set="rate">${[[0.7, 'Lente'], [0.85, 'Posée (conseillée)'], [1, 'Normale']].map(([v, l]) => `<option value="${v}" ${S.settings.rate === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <button type="button" class="btn btn-ghost btn-sm" data-act="say-text" data-t="你好！很高兴认识你。">${I.speakerSm}Tester la voix</button>
      ${toggleHTML('speak', 'Exercices de prononciation', S.settings.speak, PRON.SR ? 'Reconnaissance vocale disponible' : PRON.mic ? 'Enregistrement et courbe des tons' : 'Micro indisponible sur cet appareil')}
      ${toggleHTML('sounds', 'Sons de réussite', S.settings.sounds)}
    </div>
    <div class="card flat"><h2>Apparence</h2>
      <div class="seg" role="group" aria-label="Thème">${seg('auto', 'Comme le téléphone')}${seg('light', 'Clair')}${seg('dark', 'Sombre')}</div>
    </div>
    <div class="card flat"><h2>Rappel quotidien</h2>
      <p class="note" style="margin:0">L'appli ne peut pas envoyer de notification. À la place, ajoute un rendez-vous quotidien dans le calendrier de ton iPhone : ouvre un des fichiers ci-dessous, puis « Ajouter au calendrier ».</p>
      <div class="reminders">${[['0730', '7 h 30'], ['1230', '12 h 30'], ['1830', '18 h 30'], ['2100', '21 h']].map(([f, l]) => `<a class="btn btn-ghost btn-sm" href="rappels/xue-${f}.ics" target="_blank" rel="noopener">${I.cal}${l}</a>`).join('')}</div>
      <p class="note" style="margin:0">Pour l'arrêter, supprime l'événement « Xué » dans l'app Calendrier.</p>
    </div>
    <div class="card flat"><h2>Sauvegarde</h2>
      <p class="note" style="margin:0">Ta progression est gardée sur ce téléphone. Exporte-la de temps en temps dans Fichiers ou iCloud Drive : tu pourras la récupérer si tu changes de téléphone.</p>
      <p class="note backup-age" style="margin:0">${backupAge()}</p>
      <button type="button" class="btn btn-primary btn-sm" data-act="export-file">${I.download}Exporter ma sauvegarde</button>
      <label class="btn btn-ghost btn-sm file-btn" for="import-file">${I.upload}Restaurer depuis un fichier<input type="file" id="import-file" accept=".json,application/json,text/plain"></label>
      <details class="more"><summary>Autre méthode : copier un code</summary>
        <div class="stack" style="padding-top:10px">
          <button type="button" class="btn btn-ghost btn-sm" data-act="export">Copier le code de sauvegarde</button>
          <label class="field" for="import-box">Restaurer avec un code<textarea id="import-box" placeholder="Colle ici le code de ta sauvegarde"></textarea></label>
          <button type="button" class="btn btn-ghost btn-sm" data-act="import">Restaurer</button>
        </div>
      </details>
    </div>
    <button type="button" class="btn btn-sm danger-soft" data-act="reset">Tout réinitialiser</button>
    <p class="note" style="margin:0;text-align:center">Xué ${VERSION}</p>
  </section>${nav('settings')}</div>`;
}

/* ----- Écoute mains libres ----- */
function listenIds() {
  const due = new Set(dueWords());
  return usableSents().map(st => ({ id: st.id, k: st.words.filter(w => due.has(w)).length * 10 - Math.min(...st.words.map(w => (S.cards[w] || { iv: 0 }).iv)) + Math.random() }))
    .sort((a, b) => b.k - a.k).slice(0, 40).map(x => x.id);
}
function vListen() {
  const st = SENTS[L.ids[L.i % L.ids.length]];
  return `<div class="screen no-nav dark">
  <header class="band dark c-bleu short"><span class="wm" aria-hidden="true">听</span>
    <div class="topbar"><button type="button" class="icon-btn" data-act="listen-stop" aria-label="Arrêter l'écoute">${I.close}</button><span class="grow"></span><span class="counter tnum" style="color:#C9D3E6">${L.count} écoutée${L.count > 1 ? 's' : ''}</span></div>
    <div class="kind"><span class="lbl">Écoute mains libres</span><h1>Écoute, répète, comprends</h1><p>Chinois, pause pour répéter, puis traduction.</p></div></header>
  <section class="listen-card" aria-live="polite"><span class="phase">${esc(L.phase || 'Prêt')}</span>${sentHTML(st, null, 'on-dark', true)}<span class="fr">${L.phase === 'Traduction' || !L.playing ? esc(st.f) : ''}</span></section>
  <div class="foot">
    <div class="row" style="justify-content:center;gap:18px">
      <button type="button" class="play" style="width:72px;height:72px" data-act="listen-toggle" aria-label="${L.playing ? 'Pause' : 'Lecture'}">${L.playing ? I.pause : I.playBig}</button>
      <button type="button" class="icon-btn" style="background:rgba(255,255,255,.1);color:#fff;width:56px;height:56px" data-act="listen-next" aria-label="Phrase suivante">${I.next}</button>
    </div>
    <p class="note" style="color:#C9D3E6;text-align:center;margin:0">Garde l'écran allumé : l'audio s'arrête si le téléphone se verrouille.</p>
  </div></div>`;
}
async function listenLoop(token) {
  const alive = () => L && L.token === token && L.playing;
  while (alive()) {
    const st = SENTS[L.ids[L.i % L.ids.length]];
    L.phase = 'Écoute'; render();
    await TTS.speak(st.zh); if (!alive()) return;
    L.phase = 'Répète'; render();
    await wait(Math.max(2600, st.content.length * 700)); if (!alive()) return;
    L.phase = 'Traduction'; render();
    await TTS.speak(st.f, { lang: 'fr' }); if (!alive()) return;
    await wait(1200); if (!alive()) return;
    L.i++; L.count++; today().l = (today().l || 0) + 1; save();
  }
}
function listenStart() { if (!L) return; L.playing = true; L.token++; listenLoop(L.token); }


/* ---------------- Toucher un mot : la bulle de sens ---------------- */
function closePeek() { const p = document.getElementById('peek'); if (p) p.remove(); }
function lookup(w) {
  if (WORDS[w]) return { z: WORDS[w].z, sy: WORDS[w].sy, f: WORDS[w].f, vocab: true };
  if (NUM.DICT[w]) return { z: w, sy: NUM.DICT[w][0].split(' '), f: NUM.DICT[w][1], vocab: false };
  return null;
}
function masteryLabel(w) {
  const c = S.cards[w]; if (!c) return 'pas encore appris';
  return c.iv >= 7 ? 'bien ancré' : c.iv >= 4 ? 'maîtrisé' : c.iv >= 1 ? 'en cours' : 'tout nouveau';
}
function showPeek(el) {
  closePeek();
  const w = el.dataset.w, L = lookup(w); if (!L) return;
  const fav = (S.favs || []).includes(w);
  const n = (BY_WORD[w] || []).length;
  const box = document.createElement('div'); box.id = 'peek'; box.className = 'peek-pop'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', `Sens de ${L.z}`);
  box.innerHTML = `<div class="row" style="gap:10px;align-items:center"><span class="pz" lang="zh-Hans">${esc(L.z)}</span><span class="pp">${pyLine(L.sy)}</span><span class="grow"></span>
    <button type="button" class="play sm" data-act="say-text" data-t="${esc(L.z)}" data-live="1" aria-label="Écouter">${I.speakerSm}</button>
    ${L.vocab ? `<button type="button" class="icon-btn" style="background:none;width:36px;height:36px;flex-basis:36px" data-act="fav" data-w="${esc(w)}" aria-label="${fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}" aria-pressed="${fav}">${fav ? I.starOn : I.starOff}</button>` : ''}</div>
    <span class="pf">${esc(L.f)}</span>${L.vocab ? `<span class="note" style="margin:0">${masteryLabel(w)}${n ? ` · dans ${n} phrase${n > 1 ? 's' : ''}` : ''}</span>` : ''}`;
  document.body.appendChild(box);
  const r = el.getBoundingClientRect(), bw = Math.min(300, window.innerWidth - 24);
  box.style.width = bw + 'px';
  const left = Math.max(12, Math.min(window.innerWidth - bw - 12, r.left + r.width / 2 - bw / 2));
  const h = box.offsetHeight, below = r.bottom + 8 + h < window.innerHeight - 20;
  box.style.left = left + 'px'; box.style.top = (below ? r.bottom + 8 : Math.max(12, r.top - h - 8)) + 'px';
  say(L.z);
}
function toggleFav(w) {
  S.favs = S.favs || [];
  if (S.favs.includes(w)) S.favs = S.favs.filter(x => x !== w); else S.favs.push(w);
  save();
}

/* ---------------- Lexique ---------------- */
let lexQ = '', lexF = 'all', lexOpen = null;
const plain = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'u').toLowerCase().replace(/\s+/g, '');
function lexWords() {
  const q = plain(lexQ);
  return WORD_LIST.filter(w => learned(w.id)).filter(w => {
    if (lexF === 'fav' && !(S.favs || []).includes(w.id)) return false;
    if (lexF === 'weak' && !((S.cards[w.id].iv < 3) || S.cards[w.id].lapses >= 2)) return false;
    if (lexF.startsWith('s') && w.s !== lexF) return false;
    if (!q) return true;
    return w.z.includes(lexQ.trim()) || plain(w.sy.join('')).includes(q.replace(/[1-5]/g, '')) || plain(w.f).includes(q);
  });
}
function dots(w) { const iv = (S.cards[w] || { iv: 0 }).iv, n = iv >= 7 ? 4 : iv >= 4 ? 3 : iv >= 1 ? 2 : 1; return `<span class="dots" aria-label="${masteryLabel(w)}">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`; }
function lexListHTML() {
  const ws = lexWords();
  if (!ws.length) return `<p class="note" style="text-align:center;padding:20px 0">${learnedWords().length ? 'Aucun mot ne correspond.' : 'Tes mots apparaîtront ici dès ta première leçon.'}</p>`;
  return ws.map(w => {
    const fav = (S.favs || []).includes(w.id), open = lexOpen === w.id;
    const ex = open ? shuffle(sentsFor(w.id)).slice(0, 3) : [];
    return `<div class="lex-row ${open ? 'open' : ''}">
      <div class="row" style="gap:10px">
        <button type="button" class="lex-main" data-act="lex-open" data-w="${esc(w.id)}" aria-expanded="${open}"><span class="lz" lang="zh-Hans">${esc(w.z)}</span><span class="stack" style="gap:2px;min-width:0"><span class="lp">${pyLine(w.sy)}</span><span class="lf">${esc(w.f)}</span></span></button>
        ${dots(w.id)}
        <button type="button" class="icon-btn" style="background:none;width:40px;height:40px;flex-basis:40px" data-act="fav" data-w="${esc(w.id)}" aria-label="${fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}" aria-pressed="${fav}">${fav ? I.starOn : I.starOff}</button>
        <button type="button" class="play sm" data-act="say-word" data-w="${esc(w.id)}" data-live="1" aria-label="Écouter ${esc(w.f)}">${I.speakerSm}</button>
      </div>
      ${open ? `<div class="stack" style="gap:8px;padding:8px 0 4px">${ex.length ? ex.map(st => `<div class="row" style="align-items:flex-start"><div class="grow stack" style="gap:3px">${sentHTML(st, 'sm', 'left', true)}<span class="note" style="margin:0">${esc(st.f)}</span></div><button type="button" class="play sm" data-act="say-sent" data-id="${st.id}" data-live="1" aria-label="Écouter la phrase">${I.speakerSm}</button></div>`).join('') : '<span class="note">Pas encore de phrase avec seulement des mots connus.</span>'}<span class="note" style="margin:0">${SIT_BY_ID[w.s].nom} · ${masteryLabel(w.id)}${S.cards[w.id].lapses ? ` · oublié ${S.cards[w.id].lapses} fois` : ''}</span></div>` : ''}
    </div>`;
  }).join('');
}
function vLex() {
  const nl = learnedWords().length, favN = (S.favs || []).length;
  const chip = (v, l) => `<button type="button" class="chip ${lexF === v ? 'on' : ''}" data-act="lex-filter" data-v="${v}" aria-pressed="${lexF === v}">${l}</button>`;
  return `<div class="screen">
  <header class="page-head"><span class="wm" aria-hidden="true">词</span><h1>Lexique</h1><p>${nl} mot${nl > 1 ? 's' : ''} appris sur ${WORD_LIST.length} · touche un mot pour ses exemples</p></header>
  <section class="body">
    <label class="field sr-label" for="lex-search"><span class="sr">Rechercher un mot</span><input id="lex-search" type="search" placeholder="Rechercher : 咖啡, kafei, café…" value="${esc(lexQ)}" autocomplete="off"></label>
    <div class="chips">${chip('all', 'Tous')}${chip('fav', `Favoris${favN ? ` (${favN})` : ''}`)}${chip('weak', 'À revoir')}${SITUATIONS.filter(x => sitCounts(x).learned).map(x => chip(x.id, esc(x.nom))).join('')}</div>
    ${favN >= 2 ? `<button type="button" class="btn btn-ghost btn-sm" data-act="fav-review">${I.loop}Réviser mes favoris</button>` : ''}
    <div class="card flat" style="padding:4px 14px" id="lex-list">${lexListHTML()}</div>
    ${nl ? `<button type="button" class="btn btn-ghost btn-sm" data-act="lex-anki">Copier mes mots pour Anki</button><p class="note" style="margin:0;text-align:center">Format : caractères, pinyin et sens séparés par une tabulation. Dans Anki : Fichier › Importer.</p>` : ''}
  </section>${nav('lex')}</div>`;
}

/* ---------------- Nombres, prix et dates ---------------- */
const numIndex = id => NUM.LESSONS.findIndex(l => l.id === id);
const numDone = () => NUM.LESSONS.filter(l => (S.num.best[l.id] || 0) >= 0.8).length;
const numOpen = i => i === 0 || (S.num.best[NUM.LESSONS[i - 1].id] || 0) >= 0.8;
const numValue = it => +String(it.fr).replace(/[^\d]/g, '');
const isNumeric = lid => ['n1', 'n2', 'n3', 'n4', 'n5'].includes(lid);
function numDistract(L, item) {
  const out = [item], seen = new Set([item.fr]);
  if (isNumeric(L.id)) {
    const v = numValue(item), price = L.id === 'n5';
    const cands = shuffle([v + 1, v - 1, v + 10, v - 10, +String(v).split('').reverse().join(''), v * 10, Math.floor(v / 10), v + 100, v - 100, v + 1000]);
    for (const c of cands) { if (out.length >= 4) break; if (c < 0 || c > 99999 || c === v) continue; const x = price ? NUM.make.price(c) : NUM.make.number(c); if (!seen.has(x.fr)) { seen.add(x.fr); out.push(x); } }
  }
  let guard = 0;
  while (out.length < 4 && guard++ < 50) { const x = L.gen(); if (!seen.has(x.fr)) { seen.add(x.fr); out.push(x); } }
  return shuffle(out);
}
function numItem(L, kind) {
  const item = L.gen();
  const t = kind || pick(isNumeric(L.id) ? ['nhear', 'nread', 'nbuild', 'nhear'] : L.id === 'n8' ? ['nhear', 'nread', 'nbuild'] : ['nhear', 'nread']);
  const it = { t, lid: L.id, item, skill: t === 'nhear' ? 'Écoute' : t === 'nread' ? 'Lecture' : 'Construction' };
  if (t === 'nhear' || (t === 'nread' && !isNumeric(L.id))) it.opts = numDistract(L, item);
  if (t === 'nread' && isNumeric(L.id)) it.input = true;
  if (t === 'nbuild') {
    const own = item.chars.map((c, i) => ({ k: 'c' + i, z: c[0], sy: [c[1]] }));
    const pool = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '百', '千', '零', '两'].filter(z => !item.zh.includes(z) && !((z === '二' && item.zh.includes('两')) || (z === '两' && item.zh.includes('二'))));
    const extra = shuffle(pool).slice(0, 2).map((z, i) => ({ k: 'x' + i, z, sy: [NUM.DICT[z][0]] }));
    it.tiles = shuffle(own.concat(extra)); it.picked = [];
  }
  return it;
}
function numQueue(lid) {
  const i = Math.max(0, numIndex(lid)), L = NUM.LESSONS[i], q = [];
  if (!S.num.best[L.id]) q.push({ t: 'nlearn', lid: L.id });
  for (let k = 0; k < 9; k++) q.push(numItem(L));
  const prev = NUM.LESSONS.slice(0, i);
  for (let k = 0; k < Math.min(3, prev.length); k++) q.splice(2 + k * 3, 0, numItem(pick(prev)));
  return q;
}
function numReviewItem() { const open = NUM.LESSONS.filter(l => S.num.best[l.id] !== undefined); return open.length ? numItem(pick(open)) : null; }
const numCharsHTML = (item, size = 'xl') => charsHTML(item.chars.map(c => ({ hz: c[0], py: c[1], w: c[0] })), size, '', true);
function exNLearn(it) {
  const L = NUM.LESSONS.find(l => l.id === it.lid);
  return `<section class="ex-card" style="align-items:stretch;text-align:left">
    <div class="stack" style="gap:8px">${L.regles.map(r => `<div class="row" style="align-items:flex-start;gap:8px"><span style="color:var(--c-bar)">${I.check}</span><span style="font-size:14px;line-height:1.45">${esc(r)}</span></div>`).join('')}</div></section>
    <section class="body"><span class="section-title" style="font-size:16px">Exemples · touche pour écouter</span>
    <div class="num-grid">${L.ex.map(x => `<button type="button" class="num-ex" data-act="say-text" data-t="${esc(x.zh)}"><span class="nf">${esc(x.fr)}</span>${charsHTML(x.chars.map(c => ({ hz: c[0], py: c[1] })), 'sm')}</button>`).join('')}</div></section>
    <div class="foot"><button type="button" class="btn btn-dark" data-act="next">Je m'entraîne ${I.arrow}</button></div>`;
}
function exNChoice(it) {
  const ci = it.opts.findIndex(o => o.fr === it.item.fr);
  return `<section class="ex-card">${playBtns('say-text', `data-t="${esc(it.item.zh)}"`)}${answered(it) ? numCharsHTML(it.item, 'lg') : '<p class="muted" style="margin:0;font-size:13px">Écoute autant de fois que tu veux.</p>'}</section>
    <section class="body"><div class="word-grid">${it.opts.map((o, i) => `<button type="button" class="wcard num ${optState(it, i, ci)}" data-act="choose" data-i="${i}" ${answered(it) ? 'disabled' : ''}><b>${esc(o.fr)}</b></button>`).join('')}</div></section>`;
}
function exNRead(it) {
  if (!it.input) {
    const ci = it.opts.findIndex(o => o.fr === it.item.fr);
    return `<section class="ex-card">${numCharsHTML(it.item, it.item.chars.length > 8 ? 'md' : 'lg')}<button type="button" class="btn btn-ghost btn-sm" data-act="say-text" data-t="${esc(it.item.zh)}">${I.speakerSm}Écouter</button></section>
      <section class="body"><div class="word-grid">${it.opts.map((o, i) => `<button type="button" class="wcard num ${optState(it, i, ci)}" data-act="choose" data-i="${i}" ${answered(it) ? 'disabled' : ''}><b>${esc(o.fr)}</b></button>`).join('')}</div></section>`;
  }
  return `<section class="ex-card">${numCharsHTML(it.item, it.item.chars.length > 8 ? 'md' : 'lg')}<button type="button" class="btn btn-ghost btn-sm" data-act="say-text" data-t="${esc(it.item.zh)}">${I.speakerSm}Écouter</button></section>
    <section class="body"><label class="field" for="num-input">Écris ce nombre en chiffres${it.lid === 'n5' ? ' (en yuans)' : ''}<input id="num-input" class="num-input" inputmode="numeric" pattern="[0-9]*" autocomplete="off" ${answered(it) ? 'disabled' : ''} value="${answered(it) ? esc(it.ans) : ''}"></label></section>
    <div class="foot">${answered(it) ? '' : '<button type="button" class="btn btn-dark" data-act="num-check" disabled>Vérifier</button>'}</div>`;
}
function exNBuild(it) {
  const state = !answered(it) ? '' : it.ok ? 'right' : 'wrong';
  const tileBtn = (t, act, used) => `<button type="button" class="tile-w ${used ? 'used' : ''}" data-act="${act}" data-k="${t.k}" ${answered(it) ? 'disabled' : ''}><span class="p">${pyLine(t.sy)}</span><span class="z" lang="zh-Hans">${esc(t.z)}</span></button>`;
  const picked = it.picked.map(k => it.tiles.find(t => t.k === k));
  return `<section class="ex-card"><div class="prompt">${esc(it.item.fr)}</div>
    <div class="answer-line ${state}" aria-label="Ta réponse">${picked.length ? picked.map(t => tileBtn(t, 'untile', false)).join('') : '<span class="muted" style="font-size:13px">Touche les caractères dans l\'ordre</span>'}</div></section>
    <section class="body"><div class="bank">${it.tiles.map(t => tileBtn(t, 'tile', it.picked.includes(t.k))).join('')}</div></section>
    <div class="foot">${!answered(it) ? `<button type="button" class="btn btn-dark" data-act="num-build-check" ${it.picked.length ? '' : 'disabled'}>Vérifier</button>` : ''}</div>`;
}
function numFeedback(it, ok) {
  record(it, ok); render(); feedback(ok);
  sheet(ok, `<div class="row"><div class="grow stack" style="gap:4px">${numCharsHTML(it.item, 'md')}<span style="font-size:14px;font-weight:700">${esc(it.item.fr)}</span></div><button type="button" class="play sm" data-act="say-text" data-t="${esc(it.item.zh)}" data-live="1" aria-label="Écouter">${I.speakerSm}</button></div>`);
  say(it.item.zh);
}
function vNum() {
  return `<div class="screen c-ambre">
  <header class="band short"><span class="wm" aria-hidden="true">数</span>
    <div class="topbar"><button type="button" class="icon-btn" data-act="nav" data-v="home" aria-label="Retour à l'accueil">${I.back}</button></div>
    <div class="kind"><span class="lbl">Atelier</span><h1>Nombres, prix et dates</h1><p>${numDone()} / ${NUM.LESSONS.length} leçons réussies · 80 % pour débloquer la suivante</p></div>
  </header>
  <section class="body">
    ${NUM.LESSONS.map((L, i) => { const open = numOpen(i), best = S.num.best[L.id];
      return `<button type="button" class="sit-row c-ambre" data-act="start" data-v="num" data-id="${L.id}" ${open ? '' : 'disabled'}><span class="ic" aria-hidden="true">${L.hanzi}</span><span class="tx"><b>${i + 1}. ${esc(L.nom)}</b><small>${!open ? 'Réussis la leçon précédente pour débloquer' : best === undefined ? 'Nouvelle leçon' : `Meilleur score : ${pct(best, 1)} %`}</small>${open && best !== undefined ? `<span class="bar"><i style="width:${pct(best, 1)}%"></i></span>` : ''}</span>${best >= 0.8 ? `<span style="color:var(--c)">${I.check}</span>` : open ? '' : `<span class="muted">${I.lock}</span>`}</button>`; }).join('')}
    <p class="note" style="text-align:center">Une fois la première leçon réussie, des nombres reviennent aussi dans ta session du jour.</p>
  </section>${nav('home')}</div>`;
}

/* ---------------- Mini-histoires ---------------- */
const STY_LINES = {};
STORIES.forEach(st => { STY_LINES[st.id] = st.lignes.map(([sp, w, f]) => Object.assign(lineOf(w, f), { sp })); });
const storyWords = id => uniq(STY_LINES[id].flatMap(l => l.words));
const storyOpen = id => storyWords(id).every(learned);
const storiesOpen = () => STORIES.filter(st => storyOpen(st.id));
let STY = null;
function vStories() {
  return `<div class="screen c-corail">
  <header class="band short"><span class="wm" aria-hidden="true">读</span>
    <div class="topbar"><button type="button" class="icon-btn" data-act="nav" data-v="home" aria-label="Retour à l'accueil">${I.back}</button></div>
    <div class="kind"><span class="lbl">Lecture</span><h1>Mini-histoires</h1><p>Écrites seulement avec des mots que tu connais. Touche un mot pour voir son sens.</p></div>
  </header>
  <section class="body">
    ${STORIES.map(st => { const open = storyOpen(st.id), ws = storyWords(st.id), k = ws.filter(learned).length, done = S.stories[st.id], sit = SIT_BY_ID[st.s];
      return `<button type="button" class="sit-row c-${sit.couleur}" data-act="story-open" data-id="${st.id}" ${open ? '' : 'disabled'}><span class="ic" aria-hidden="true">${sit.hanzi}</span><span class="tx"><b>${esc(st.titre)}</b><small>${open ? (done ? `Lue · ${done.score} / ${st.questions.length} aux questions` : `${st.lignes.length} phrases · ${st.questions.length} questions`) : `${k} / ${ws.length} mots connus · avec « ${esc(sit.nom)} »`}</small>${open ? '' : `<span class="bar"><i style="width:${pct(k, ws.length)}%"></i></span>`}</span>${done ? `<span style="color:var(--c)">${I.check}</span>` : open ? '' : `<span class="muted">${I.lock}</span>`}</button>`; }).join('')}
  </section>${nav('home')}</div>`;
}
function storyLineHTML(l, i) {
  const me = l.sp === 'Axel', narr = !l.sp, evie = l.sp === 'Evie';
  const fr = STY.fr.includes(i);
  const body = `${sentHTML(l, 'md', 'left' + (me ? ' on-dark' : ''), true)}${fr ? `<span class="fr">${esc(l.f)}</span>` : `<button type="button" class="tr" data-act="story-tr" data-i="${i}">Traduire</button>`}`;
  if (narr) return `<div class="narr"><div class="grow stack" style="gap:4px">${body}</div><button type="button" class="play sm" data-act="story-say" data-i="${i}" data-live="1" aria-label="Écouter">${I.speakerSm}</button></div>`;
  return `<div class="msg ${me ? 'me' : ''}">${me ? '' : evie ? `<span class="avatar evie">${teacherSVG('normal', 38)}</span>` : `<span class="avatar" aria-hidden="true" style="background:#586174;font-family:var(--body);font-size:13px">${esc(l.sp.replace('M. ', '')[0])}</span>`}<div class="bubble">${me ? '' : `<span class="spk">${esc(l.sp)}</span>`}${body}<button type="button" class="tr" data-act="story-say" data-i="${i}">${I.speakerSm} Écouter</button></div></div>`;
}
function vStory() {
  const st = STORIES.find(x => x.id === STY.id), lines = STY_LINES[st.id], sit = SIT_BY_ID[st.s];
  const allShown = STY.shown >= lines.length;
  const q = st.questions[STY.q];
  let foot = '';
  if (!allShown) foot = `<button type="button" class="btn btn-dark" data-act="story-next">Suite ${I.arrow}</button>`;
  else if (STY.q < st.questions.length) foot = '';
  else foot = `<button type="button" class="btn btn-primary" data-act="story-finish">Terminer l'histoire ${I.arrow}</button>`;
  return `<div class="screen no-nav c-${sit.couleur}">
  <header class="band short"><span class="wm" aria-hidden="true">读</span>
    <div class="topbar"><button type="button" class="icon-btn" data-act="nav" data-v="stories" aria-label="Retour aux histoires">${I.close}</button><span class="bar"><i style="width:${pct(Math.min(STY.shown, lines.length) + STY.q, lines.length + st.questions.length)}%"></i></span></div>
    <div class="kind"><span class="lbl">Histoire</span><h1>${esc(st.titre)}</h1><p>Touche un mot pour voir son sens.</p></div>
  </header>
  <section class="body"><div class="chat">${lines.slice(0, STY.shown).map(storyLineHTML).join('')}</div>
    ${allShown && STY.q < st.questions.length ? `<div class="card flat"><span class="lbl-q">Question ${STY.q + 1} / ${st.questions.length}</span><h2>${esc(q.q)}</h2><div class="opts">${q.o.map((o, i) => `<button type="button" class="opt ${STY.ans === undefined ? '' : i === q.a ? 'right' : i === STY.ans ? 'wrong' : 'dim'}" data-act="story-answer" data-i="${i}" ${STY.ans === undefined ? '' : 'disabled'}><span class="letter">${'ABC'[i]}</span><span class="txt">${esc(o)}</span></button>`).join('')}</div>${STY.ans !== undefined ? `<button type="button" class="btn btn-dark btn-sm" data-act="story-q-next">Continuer ${I.arrow}</button>` : ''}</div>` : ''}
  </section>
  <div class="foot">${foot}</div></div>`;
}

/* ---------------- Evie qui réagit, et les badges ---------------- */
function evieSays(c) {
  const line = lineOf(c.zh, c.fr);
  return `<div class="evie-end">${teacherSVG(c.mood, 92)}<button type="button" class="coach-bubble" data-act="say-text" data-t="${esc(line.zh)}" aria-label="Écouter Evie">${sentHTML(line, 'sm', 'left')}<span class="coach-fr">${esc(c.fr)}</span></button></div>`;
}
function endLine() {
  const rate = R.answers ? R.correct / R.answers : 1;
  if (R.newBadges && R.newBadges.length) return { zh: '太 棒|bàng 了 ！', fr: `Nouveau badge débloqué : « ${BADGES.find(b => b.id === R.newBadges[0]).nom} » !`, mood: 'happy' };
  if (R.kind === 'num' && R.numPass) return { zh: '很 好 ！', fr: `${pct(R.correct, R.answers)} % : leçon réussie, la suivante est débloquée !`, mood: 'happy' };
  if (R.answers >= 5 && rate >= 0.9) return { zh: '太 棒|bàng 了 ！', fr: `${pct(R.correct, R.answers)} % de bonnes réponses, excellent !`, mood: 'happy' };
  if ((R.bestCombo || 0) >= 8) return { zh: '你 很 棒|bàng ！', fr: `Une série de ${R.bestCombo} bonnes réponses d'affilée !`, mood: 'happy' };
  if (R.answers >= 5 && rate < 0.6) return { zh: '没关系|méi_guān_xi ， 慢慢|màn_màn 来|lái 。', fr: "Ce n'est pas grave. Les mots ratés vont revenir, et ils finiront par rester.", mood: 'normal' };
  if (R.newWords.length) return { zh: '很 好 ！', fr: `${R.newWords.length} nouveau${R.newWords.length > 1 ? 'x' : ''} mot${R.newWords.length > 1 ? 's' : ''} aujourd'hui. Bien joué !`, mood: 'happy' };
  return { zh: '很 好 ！ 明天 见 ！', fr: 'Bien joué ! On se revoit demain ?', mood: 'happy' };
}
function resultLine(happy) {
  if (R.kind === 'placement') return { zh: '你好 ！ 我们 开始|kāi_shǐ 吧 ！', fr: 'Parfait, je sais où tu en es. On commence ?', mood: 'happy' };
  return happy ? { zh: '你 很 棒|bàng ！', fr: R.kind === 'exam' ? 'Palier validé, je suis fière de toi !' : 'Test réussi, je savais que tu pouvais le faire !', mood: 'happy' }
    : { zh: '没关系|méi_guān_xi ， 加油|jiā_yóu ！', fr: 'Pas grave : on révise les mots ratés et tu le retentes.', mood: 'normal' };
}
const BADGES = [
  { id: 'first', hz: '初', nom: 'Premier pas', desc: 'Terminer une première session', ok: () => Object.values(S.days).some(d => d.s > 0) },
  { id: 'streak3', hz: '火', nom: '3 jours', desc: '3 jours d\'affilée', ok: () => streak() >= 3 },
  { id: 'streak7', hz: '周', nom: 'Une semaine', desc: '7 jours d\'affilée', ok: () => streak() >= 7 },
  { id: 'streak30', hz: '恒', nom: 'Un mois', desc: '30 jours d\'affilée', ok: () => streak() >= 30 },
  { id: 'words25', hz: '词', nom: '25 mots', desc: 'Apprendre 25 mots', ok: () => learnedWords().length >= 25 },
  { id: 'words100', hz: '百', nom: '100 mots', desc: 'Apprendre 100 mots', ok: () => learnedWords().length >= 100 },
  { id: 'wordsAll', hz: '全', nom: 'Tout le palier', desc: `Apprendre les ${WORD_LIST.length} mots du palier 1`, ok: () => WORD_LIST.every(w => learned(w.id)) },
  { id: 'sit1', hz: '门', nom: 'Première situation', desc: 'Réussir un test de situation', ok: () => SITUATIONS.some(passed) },
  { id: 'sit8', hz: '路', nom: 'Toutes les situations', desc: 'Valider les 8 situations', ok: () => allPassed() },
  { id: 'exam', hz: '冠', nom: 'Survie validée', desc: 'Réussir l\'examen du palier 1', ok: () => !!(S.exam && S.exam.passed) },
  { id: 'perfect', hz: '满', nom: 'Sans faute', desc: 'Une session parfaite (au moins 10 réponses)', ok: () => (S.stats.perfect || 0) > 0 },
  { id: 'combo10', hz: '连', nom: 'Série de 10', desc: '10 bonnes réponses d\'affilée', ok: () => (S.stats.bestCombo || 0) >= 10 },
  { id: 'speak10', hz: '说', nom: 'Bavard', desc: '10 phrases bien prononcées', ok: () => (S.stats.spoken || 0) >= 10 },
  { id: 'story1', hz: '读', nom: 'Lecteur', desc: 'Lire une première histoire', ok: () => Object.keys(S.stories || {}).length >= 1 },
  { id: 'storyAll', hz: '书', nom: 'Bibliothèque', desc: 'Lire toutes les histoires', ok: () => STORIES.every(st => (S.stories || {})[st.id]) },
  { id: 'num4', hz: '数', nom: 'Calculateur', desc: 'Réussir 4 leçons de nombres', ok: () => numDone() >= 4 },
  { id: 'numAll', hz: '算', nom: 'As des chiffres', desc: 'Réussir tout l\'atelier des nombres', ok: () => numDone() >= NUM.LESSONS.length },
  { id: 'xp1000', hz: '星', nom: '1 000 XP', desc: 'Gagner 1 000 XP', ok: () => S.xp >= 1000 }
];
function checkBadges() {
  S.badges = S.badges || {}; S.stats = S.stats || {};
  const won = [];
  BADGES.forEach(b => { if (!S.badges[b.id]) { let ok = false; try { ok = b.ok(); } catch (e) { /* ignoré */ } if (ok) { S.badges[b.id] = dk(); won.push(b.id); } } });
  return won;
}
function badgesWon(ids) {
  if (!ids || !ids.length) return '';
  return `<div class="card flat badge-won"><span style="font-size:13px;font-weight:800">Nouveau${ids.length > 1 ? 'x' : ''} badge${ids.length > 1 ? 's' : ''} !</span><div class="badges">${ids.map(id => { const b = BADGES.find(x => x.id === id); return `<div class="bdg on"><span class="bs" aria-hidden="true">${b.hz}</span><b>${esc(b.nom)}</b></div>`; }).join('')}</div></div>`;
}
function badgesGrid() {
  return `<div class="badges">${BADGES.map(b => { const on = S.badges && S.badges[b.id]; return `<div class="bdg ${on ? 'on' : ''}" title="${esc(b.desc)}"><span class="bs" aria-hidden="true">${b.hz}</span><b>${esc(b.nom)}</b><small>${on ? 'Obtenu' : esc(b.desc)}</small></div>`; }).join('')}</div>`;
}

/* ---------------- Fenêtres et messages ---------------- */
let toastTimer = null;
function toast(msg) {
  const old = document.querySelector('.toast'); if (old) old.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 2800);
}
let modalOk = null;
function confirmModal(title, text, okLabel, onOk, danger) {
  modalOk = onOk;
  const m = document.createElement('div'); m.className = 'modal-bg'; m.id = 'modal';
  m.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-t"><h2 id="modal-t">${esc(title)}</h2><p>${esc(text)}</p><button type="button" class="btn ${danger ? 'btn-danger' : 'btn-dark'}" data-act="modal-ok">${esc(okLabel)}</button><button type="button" class="btn btn-ghost" data-act="modal-cancel">Annuler</button></div>`;
  document.body.appendChild(m);
  m.querySelector('[data-act="modal-ok"]').focus();
}
function closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); modalOk = null; }

/* ---------------- Sauvegarde dans un fichier ---------------- */
function parseBackup(text) {
  text = String(text || '').trim();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { try { data = JSON.parse(decodeURIComponent(escape(atob(text)))); } catch (e2) { data = null; } }
  return data && (data.v === 1 || data.v === 2) && typeof data.cards === 'object' ? data : null;
}
function restoreFrom(text) {
  const data = parseBackup(text);
  if (!data) return toast('Ce fichier ne ressemble pas à une sauvegarde Xué.');
  const n = Object.keys(data.cards || {}).length;
  confirmModal('Restaurer cette sauvegarde ?', `Elle contient ${n} mot${n > 1 ? 's' : ''} appris. Ta progression actuelle sera remplacée.`, 'Restaurer', () => { const m = migrate(data); S = Object.assign(fresh(), m, { settings: Object.assign(fresh().settings, m.settings || {}) }); save(); TTS.load(); applyTheme(); toast('Sauvegarde restaurée.'); go('home'); });
}
async function exportFile() {
  const prev = S.lastBackup || 0;
  S.lastBackup = Date.now();
  const json = JSON.stringify(S), name = `xue-sauvegarde-${dk()}.json`;
  let shared = false;
  try {
    const file = new File([json], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Sauvegarde Xué' }); shared = true; }
  } catch (e) { if (e && e.name === 'AbortError') { S.lastBackup = prev; return; } }
  if (!shared) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  save(); toast('Sauvegarde exportée.');
  if (view === 'settings') render();
}

/* ---------------- Actions ---------------- */
const ACT = {
  nav: el => { if (view === 'run' && R && !R.finished) return quitRun(); if (el.dataset.v === 'settings' && view !== 'settings') settingsBack = view; go(el.dataset.v); },
  'open-sit': el => { curSid = el.dataset.id; go('sit'); },
  start: el => startRun(el.dataset.v, { sid: el.dataset.id }),
  'welcome-start': () => { S.onboard = true; S.placement = 'skipped'; save(); go('home'); },
  quit: () => quitRun(),
  'say-word': el => sayWord(el.dataset.w, !!el.dataset.slow),
  'say-sent': el => saySent(el.dataset.id, !!el.dataset.slow),
  'say-text': el => say(el.dataset.t, !!el.dataset.slow),
  peek: el => showPeek(el),
  fav: el => { toggleFav(el.dataset.w); const pk = document.getElementById('peek'); if (view === 'lex') { const l = document.getElementById('lex-list'); if (l) l.innerHTML = lexListHTML(); } if (pk) { const fav = S.favs.includes(el.dataset.w); el.innerHTML = fav ? I.starOn : I.starOff; el.setAttribute('aria-pressed', fav); } toast((S.favs || []).includes(el.dataset.w) ? 'Ajouté aux favoris.' : 'Retiré des favoris.'); },
  'lex-filter': el => { lexF = el.dataset.v; lexOpen = null; render(); },
  'lex-open': el => { lexOpen = lexOpen === el.dataset.w ? null : el.dataset.w; const l = document.getElementById('lex-list'); if (l) l.innerHTML = lexListHTML(); if (lexOpen) sayWord(lexOpen); },
  'fav-review': () => startRun('express', { ws: shuffle((S.favs || []).filter(learned)).slice(0, 8) }),
  'lex-anki': () => {
    const tsv = WORD_LIST.filter(w => learned(w.id)).map(w => `${w.z}\t${w.sy.join(' ')}\t${w.f}`).join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tsv).then(() => toast(`${learnedWords().length} mots copiés. Colle-les dans un fichier texte pour Anki.`), () => toast('Copie impossible sur cet appareil.'));
    else toast('Copie impossible sur cet appareil.');
  },
  'num-check': () => { const it = cur(), inp = document.getElementById('num-input'); if (!inp || answered(it)) return; const v = inp.value.replace(/[^\d]/g, ''); if (!v) return; it.ans = v; it.ok = +v === numValue(it.item); numFeedback(it, it.ok); },
  'num-build-check': () => { const it = cur(); const got = it.picked.map(k => it.tiles.find(t => t.k === k).z).join(''); it.ans = got; it.ok = got === it.item.zh || got === it.item.zh.replace(/^两/, '二'); numFeedback(it, it.ok); },
  'story-open': el => { STY = { id: el.dataset.id, shown: 1, fr: [], q: 0, score: 0, ans: undefined, start: Date.now() }; view = 'story'; render(true); say(STY_LINES[STY.id][0].zh); },
  'story-next': () => { const lines = STY_LINES[STY.id]; if (STY.shown < lines.length) { STY.shown++; render(); say(lines[STY.shown - 1].zh); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); } },
  'story-tr': el => { STY.fr.push(+el.dataset.i); render(); },
  'story-say': el => say(STY_LINES[STY.id][+el.dataset.i].zh),
  'story-answer': el => { const st = STORIES.find(x => x.id === STY.id), q = st.questions[STY.q], i = +el.dataset.i; STY.ans = i; const ok = i === q.a; if (ok) STY.score++; const d = today(); d.a++; if (ok) d.c++; addXP(ok ? 5 : 1); feedback(ok); save(); render(); },
  'story-q-next': () => { STY.q++; STY.ans = undefined; render(); window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); },
  'story-finish': () => {
    const first = !S.stories[STY.id];
    S.stories[STY.id] = { date: dk(), score: Math.max(STY.score, (S.stories[STY.id] || {}).score || 0) };
    if (first) { addXP(20); today().s++; }
    today().t += Math.max(1, Math.round((Date.now() - STY.start) / MIN));
    const won = checkBadges(); save(); SFX.play('done');
    toast(first ? `Histoire terminée : +20 XP${won.length ? ' · nouveau badge !' : ''}` : 'Histoire relue, bravo !');
    STY = null; go('stories');
  },
  learned: () => {
    const it = cur();
    if (!learned(it.w)) { introduce(it.w); R.newWords.push(it.w); today().n++; addXP(10); save(); }
    nextItem();
  },
  choose: el => chooseOpt(+el.dataset.i),
  tile: el => { const it = cur(), k = el.dataset.k; if (!it.picked.includes(k)) { it.picked.push(k); const t = it.tiles.find(x => x.k === k); render(); if (it.t !== 'tofr') say(t.z); } },
  untile: el => { const it = cur(), k = el.dataset.k; it.picked = it.picked.filter(x => x !== k); render(); },
  check: () => checkTiles(),
  pair: el => pairTap(el.dataset.side, el.dataset.w),
  dchoose: el => dialogChoose(+el.dataset.i),
  tr: el => { const it = cur(), e = it.log[+el.dataset.i]; if (e) { e.fr = true; render(); } },
  next: () => nextItem(),
  'sr-start': () => srStart(),
  'sr-stop': () => srStop(),
  'sr-retry': () => { const it = cur(); closeSheet(); it.state = 'idle'; it.result = null; render(); srStart(); },
  'rec-start': () => recStart(),
  'rec-stop': () => recStop(),
  'rec-play': () => recPlay(),
  'rec-judge': el => { const it = cur(), ok = el.dataset.v === '1'; if (!it.recorded) { it.recorded = true; record(it, ok); } feedback(ok); nextItem(); },
  'curve-start': () => { const it = cur(); it.note = ''; curveStart(); },
  'mic-off': () => { S.settings.micOffUntil = Date.now() + HOUR; save(); stopMics(); toast('Pas de micro pendant une heure. Tu peux le réactiver dans Réglages.'); R.queue = R.queue.filter((x, i) => i <= R.i || !['speak', 'curve'].includes(x.t)); nextItem(); },
  'express-missed': () => startRun('express', { ws: uniq(R.results.filter(r => !r.ok && r.w).map(r => r.w)).filter(learned).slice(0, 8) }),
  'express-week': () => { const miss = {}; lastDays(7).forEach(k => Object.entries((S.days[k] || {}).miss || {}).forEach(([id, c]) => { miss[id] = (miss[id] || 0) + c; })); startRun('express', { ws: Object.keys(miss).filter(learned).sort((a, b) => miss[b] - miss[a]).slice(0, 6) }); },
  'listen-open': () => { const ids = listenIds(); if (!ids.length) return; L = { ids, i: 0, count: 0, playing: false, phase: 'Prêt', token: 0 }; view = 'listen'; render(true); listenStart(); },
  'listen-toggle': () => { if (!L) return; if (L.playing) { L.playing = false; TTS.stop(); L.phase = 'En pause'; render(); } else listenStart(); },
  'listen-next': () => { if (!L) return; TTS.stop(); L.i++; L.count++; if (L.playing) { L.token++; listenLoop(L.token); } else render(); },
  'listen-stop': () => { if (L) L.playing = false; TTS.stop(); L = null; go('home'); },
  export: () => {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    const box = document.getElementById('import-box'); if (box) box.value = code;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(() => toast('Sauvegarde copiée. Colle-la dans tes notes.'), () => toast('Copie impossible : le code est dans le champ ci-dessous.'));
    else toast('Le code est dans le champ ci-dessous : copie-le.');
  },
  import: () => {
    const box = document.getElementById('import-box'); const code = (box && box.value || '').trim();
    if (!code) return toast("Colle d'abord le code de ta sauvegarde.");
    restoreFrom(code);
  },
  'export-file': () => exportFile(),
  'py-check': () => checkPinyin(),
  theme: el => { S.settings.theme = el.dataset.v; save(); applyTheme(); render(); },
  reset: () => confirmModal('Tout réinitialiser ?', 'Toute ta progression sera effacée de ce téléphone. Copie ta sauvegarde avant si tu veux pouvoir revenir en arrière.', 'Tout effacer', () => { S = fresh(); save(); R = null; go('welcome'); }, true),
  coach: () => {
    const lines = coachLines();
    if (coachHeard) coachIdx = (coachIdx + 1) % lines.length;
    coachHeard = true;
    const c = lines[coachIdx % lines.length];
    const box = document.querySelector('.coach'); if (box) box.outerHTML = coachHTML();
    const el = document.querySelector('.coach'); if (el) el.classList.add('talk');
    say(lineOf(c.zh, c.fr).zh).then(() => { const e2 = document.querySelector('.coach'); if (e2) e2.classList.remove('talk'); });
  },
  'modal-ok': () => { const f = modalOk; closeModal(); if (f) f(); },
  'modal-cancel': () => closeModal()
};
document.addEventListener('click', e => {
  if (document.getElementById('peek') && !e.target.closest('#peek') && !e.target.closest('.pk')) closePeek();
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'import-file') { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) f.text().then(restoreFrom, () => toast('Impossible de lire ce fichier.')); return; }
  const el = e.target.closest('[data-set]'); if (!el) return;
  const k = el.dataset.set;
  if (k === 'name') S.name = el.value.trim().slice(0, 30);
  if (k === 'voice') { S.settings.voice = el.value; TTS.load(); say('你好！'); }
  if (k === 'rate') { S.settings.rate = +el.value; say('谢谢！'); }
  if (k === 'speak') { S.settings.speak = el.checked; if (el.checked) { S.settings.micOffUntil = 0; S.settings.srBroken = false; } }
  if (k === 'sounds') { S.settings.sounds = el.checked; if (el.checked) SFX.play('ok'); }
  save();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (document.getElementById('modal')) closeModal(); closePeek(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('pk')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Enter' && e.target.id === 'py-input') { e.preventDefault(); checkPinyin(); }
  if (e.key === 'Enter' && e.target.id === 'num-input') { e.preventDefault(); const b = document.querySelector('[data-act="num-check"]'); if (b) b.click(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'lex-search') { lexQ = e.target.value; const l = document.getElementById('lex-list'); if (l) l.innerHTML = lexListHTML(); }
  if (e.target.id === 'num-input') { const b = document.querySelector('[data-act="num-check"]'); if (b) b.disabled = !e.target.value.trim(); }
  if (e.target.id === 'py-input') { const b = document.querySelector('[data-act="py-check"]'); if (b) b.disabled = !e.target.value.trim(); }
});

/* ---------------- Démarrage ---------------- */
// Filet de sécurité : une erreur imprévue ne doit pas bloquer l'écran.
let errCount = 0;
function onCrash() {
  if (++errCount > 3) return;
  try { stopMics(); } catch (e) { /* ignoré */ }
  try {
    if (view === 'run' && R) { toast('Petit souci sur cet exercice, on passe au suivant.'); nextItem(); }
    else render();
  } catch (e) { try { view = 'home'; render(true); } catch (e2) { /* ignoré */ } }
  setTimeout(() => { errCount = 0; }, 4000);
}
window.addEventListener('error', onCrash);
window.addEventListener('unhandledrejection', onCrash);
// Si la page a planté pendant la reconnaissance vocale, on ne la relance plus sur cet appareil.
try {
  const t = +localStorage.getItem(SR_FLAG);
  if (t) { localStorage.removeItem(SR_FLAG); if (Date.now() - t < 10 * 60 * 1000) { S.settings.srBroken = true; setTimeout(() => toast("La reconnaissance vocale a planté : la prononciation passe en mode « enregistre-toi et compare »."), 600); } }
} catch (e) { /* ignoré */ }
checkBadges(); save();
view = S.onboard ? 'home' : 'welcome';
render(true);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => { /* hors ligne indisponible */ });
  let reloaded = false;
  const hadController = !!navigator.serviceWorker.controller; // première visite : pas de rechargement
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded || !hadController) return; reloaded = true;
    if (view === 'run' || view === 'listen') return;
    location.reload();
  });
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (view === 'home' || view === 'progress')) render(); });
