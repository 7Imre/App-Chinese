'use strict';
/* Xué — logique de l'appli.
   Toute la progression est gardée sur l'appareil (localStorage), rien n'est envoyé ailleurs. */

const KEY = 'xue-v1';
const VERSION = '1.0.1';
const MIN = 60e3, HOUR = 36e5, DAY = 864e5;
const LEVEL_XP = 300;
const app = document.getElementById('app');
const overlay = document.getElementById('overlay');

/* ---------------- Outils ---------------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dk = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a.length ? a[Math.floor(Math.random() * a.length)] : undefined;
const wait = ms => new Promise(r => setTimeout(r, ms));
const fmt = n => Number(n).toLocaleString('fr-FR');
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

const I = {
  close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  speaker: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  speakerSm: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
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
  next: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 5v14l10-7z"/><rect x="16" y="5" width="3" height="14" rx="1"/></svg>'
};

/* ---------------- Contenu indexé ---------------- */
const PH = {}, SIT_OF = {};
SITUATIONS.forEach(s => s.phrases.forEach(p => { PH[p.id] = p; SIT_OF[p.id] = s; }));
const ALL_IDS = Object.keys(PH);
const SIT_BY_ID = Object.fromEntries(SITUATIONS.map(s => [s.id, s]));

const isCJK = c => /[㐀-鿿]/.test(c);
function tokens(zh, py) {
  const syl = (py || '').trim().split(/\s+/).filter(Boolean);
  const out = []; let i = 0, k = 0;
  while (i < zh.length) {
    const c = zh[i];
    if (isCJK(c)) { out.push({ hz: c, py: syl[k++] || '' }); i++; }
    else if (/[A-Za-z]/.test(c)) { let j = i; while (j < zh.length && /[A-Za-z]/.test(zh[j])) j++; out.push({ hz: zh.slice(i, j), py: '', lat: true }); k++; i = j; }
    else if (c.trim()) { out.push({ hz: c, punct: true }); i++; }
    else i++;
  }
  return out;
}
const MARKS = { 1: 'āēīōūǖ', 2: 'áéíóúǘ', 3: 'ǎěǐǒǔǚ', 4: 'àèìòùǜ' };
function toneOf(s) { for (const t of [1, 2, 3, 4]) for (const ch of MARKS[t]) if (s.includes(ch)) return t; return 5; }
const TONE_A = { 1: 'ā', 2: 'á', 3: 'ǎ', 4: 'à', 5: 'a' };
const TONE_NAME = { 1: '1er ton', 2: '2e ton', 3: '3e ton', 4: '4e ton', 5: 'ton neutre' };

function zhHTML(zh, py, size = 'lg', cls = '') {
  const tk = tokens(zh, py);
  const one = t => t.punct
    ? `<span class="tk punct"><span class="py">&nbsp;</span><span class="hz">${esc(t.hz)}</span></span>`
    : `<span class="tk${t.lat ? ' lat' : ''}"><span class="py t${t.lat ? 5 : toneOf(t.py)}">${t.py ? esc(t.py) : '&nbsp;'}</span><span class="hz">${esc(t.hz)}</span></span>`;
  // la ponctuation reste collée au caractère qui la précède (pas de « 。 » seul en début de ligne)
  const groups = [];
  tk.forEach(t => { if (t.punct && groups.length) groups[groups.length - 1].push(t); else groups.push([t]); });
  return `<div class="zh zh-${size} ${cls}" lang="zh-Hans">${groups.map(g => g.length > 1 ? `<span class="grp">${g.map(one).join('')}</span>` : one(g[0])).join('')}</div>`;
}
const sizeFor = zh => { const n = tokens(zh, '').length; return n <= 6 ? 'xl' : n <= 9 ? 'lg' : 'md'; };
function wordSyl(p) { // découpe les syllabes de la phrase par mot
  const y = p.py.trim().split(/\s+/); let k = 0;
  return p.w.map(w => { const n = tokens(w[0], '').filter(t => !t.punct).length; const s = y.slice(k, k + n); k += n; return s; });
}
function wordsHTML(p) {
  const sy = wordSyl(p);
  return `<div class="words">${p.w.map((w, i) => `<span class="word"><span class="z" lang="zh-Hans">${esc(w[0])}</span><span>${/[A-Za-z]/.test(w[0]) ? '' : sy[i].map(s => `<b class="t${toneOf(s)}">${esc(s)}</b>`).join(' ')}</span><span class="m">${esc(w[2])}</span></span>`).join('')}</div>`;
}
const WORDS = [];
(() => {
  const seen = new Set();
  SITUATIONS.forEach(s => s.phrases.forEach(p => {
    const sy = wordSyl(p);
    p.w.forEach((w, i) => { if (sy[i].length === 2 && !/[A-Za-z]/.test(w[0]) && !seen.has(w[0])) { seen.add(w[0]); WORDS.push({ zh: w[0], sy: sy[i], fr: w[2], pid: p.id }); } });
  }));
})();

/* ---------------- État ---------------- */
function fresh() {
  return { v: 1, name: 'Axel', created: dk(), onboard: false, placement: null, cards: {}, sits: {}, exam: null, xp: 0, days: {}, settings: { rate: 0.85, voice: '', frVoice: '' } };
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(fresh(), s, { settings: Object.assign(fresh().settings, s.settings || {}) }); } catch (e) { /* stockage indisponible */ }
  return fresh();
}
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Impossible d'enregistrer ta progression sur cet appareil."); } }
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignoré */ }
function today() { const k = dk(); return S.days[k] || (S.days[k] = { s: 0, a: 0, c: 0, xp: 0, n: 0, t: 0, l: 0, miss: {} }); }

const level = () => 1 + Math.floor(S.xp / LEVEL_XP);
function addXP(n) { S.xp += n; today().xp += n; if (R && !R.finished) R.xp += n; }
function streak() {
  const d = new Date(); let n = 0;
  if (!((S.days[dk(d)] || {}).s > 0)) d.setDate(d.getDate() - 1);
  while ((S.days[dk(d)] || {}).s > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ---------------- Répétition espacée ---------------- */
function nextIv(c, g) {
  const iv = c.iv;
  if (g === 0) return 0;
  if (g === 1) return iv < 1 ? 1 : Math.max(1, Math.round(iv * 1.2));
  if (g === 2) return iv < 1 ? 1 : iv < 3 ? 3 : Math.round(iv * c.ease);
  return iv < 1 ? 3 : Math.max(iv + 1, Math.round(iv * c.ease * 1.3));
}
const ivLabel = iv => iv === 0 ? '10 min' : iv === 1 ? 'demain' : `dans ${iv} j`;
function introduce(id, iv = 0) {
  if (S.cards[id]) return;
  S.cards[id] = { iv, ease: 2.5, due: iv ? startOfDay() + iv * DAY + 3 * HOUR : Date.now() + 10 * MIN, reps: 0, lapses: 0, ok: 0, ko: 0, seen: Date.now() };
}
function grade(id, g) {
  const c = S.cards[id]; if (!c) return;
  const iv = nextIv(c, g);
  c.reps++; c.last = Date.now();
  if (g === 0) {
    c.lapses++; c.ko++; c.ease = Math.max(1.3, c.ease - 0.2); c.due = Date.now() + 10 * MIN;
    const m = today().miss; m[id] = (m[id] || 0) + 1;
  } else {
    c.ok++;
    if (g === 1) c.ease = Math.max(1.3, c.ease - 0.15);
    if (g === 3) c.ease = Math.min(3.2, c.ease + 0.15);
    c.due = startOfDay() + iv * DAY + 3 * HOUR;
  }
  c.iv = iv;
}
function markMiss(id) { if (!id) return; const m = today().miss; m[id] = (m[id] || 0) + 1; }
function answered(ok) { const d = today(); d.a++; if (ok) d.c++; if (R && !R.finished) { R.answers++; if (ok) R.correct++; } addXP(ok ? 5 : 1); }

const learned = id => !!S.cards[id];
const mastered = id => !!S.cards[id] && S.cards[id].iv >= 4;
const learnedIds = () => Object.keys(S.cards).filter(id => PH[id]);
const dueIds = () => Object.entries(S.cards).filter(([id, c]) => PH[id] && c.due <= Date.now()).sort((a, b) => a[1].due - b[1].due).map(([id]) => id);
const sitIndex = sid => SITUATIONS.findIndex(s => s.id === sid);
function unlocked(s) { const i = sitIndex(s.id); return i === 0 || !!(S.sits[SITUATIONS[i - 1].id] || {}).passed; }
const passed = s => !!(S.sits[s.id] || {}).passed;
function currentSit() { return SITUATIONS.find(s => unlocked(s) && !passed(s)) || null; }
function sitCounts(s) { const ids = s.phrases.map(p => p.id); return { total: ids.length, learned: ids.filter(learned).length, mastered: ids.filter(mastered).length }; }
function newFor(s, n) { return s ? s.phrases.filter(p => !learned(p.id)).slice(0, n).map(p => p.id) : []; }
function testReady(s) { return !!s && unlocked(s) && sitCounts(s).learned === s.phrases.length; }
const allPassed = () => SITUATIONS.every(passed);

/* ---------------- Voix ---------------- */
const TTS = {
  ok: 'speechSynthesis' in window, zh: null, fr: null, zhList: [], frList: [], busy: false,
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
      if (!this.ok) return res();
      const go = () => {
        try {
          const u = new SpeechSynthesisUtterance(text);
          const v = lang === 'zh' ? this.zh : this.fr;
          if (v) u.voice = v;
          u.lang = v ? v.lang : (lang === 'zh' ? 'zh-CN' : 'fr-FR');
          u.rate = rate ?? (lang === 'zh' ? S.settings.rate : 1);
          let done = false;
          const fin = () => { if (done) return; done = true; clearTimeout(tm); this.busy = false; setSpeaking(false); res(); };
          u.onend = fin; u.onerror = fin;
          const tm = setTimeout(fin, 2000 + text.length * 500 / u.rate);
          this.busy = true; setSpeaking(true);
          speechSynthesis.speak(u);
        } catch (e) { res(); }
      };
      if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(go, 80); } else go();
    });
  },
  stop() { try { speechSynthesis.cancel(); } catch (e) { /* ignoré */ } this.busy = false; setSpeaking(false); }
};
if (TTS.ok) { TTS.load(); speechSynthesis.onvoiceschanged = () => TTS.load(); }
function setSpeaking(on) { document.querySelectorAll('.play').forEach(b => b.classList.toggle('speaking', on && b.dataset.live === '1')); }
const sayId = (id, slow) => TTS.speak(PH[id].zh, slow ? { rate: 0.6 } : {});

/* ---------------- Fabrication des exercices ---------------- */
function optsFor(id, n = 4) {
  const s = SIT_OF[id];
  const pool = shuffle(s.phrases.map(p => p.id).filter(x => x !== id)).concat(shuffle(ALL_IDS.filter(x => SIT_OF[x] !== s)));
  const out = [id], seen = new Set([PH[id].fr]);
  for (const x of pool) { if (out.length >= n) break; if (!seen.has(PH[x].fr)) { seen.add(PH[x].fr); out.push(x); } }
  return shuffle(out);
}
function orderItem(id) {
  const p = PH[id];
  const own = new Set(p.w.map(w => w[0]));
  const extra = shuffle(ALL_IDS.filter(x => x !== id)).flatMap(x => PH[x].w).find(w => !own.has(w[0]) && !/[A-Za-z]/.test(w[0]));
  const sy = wordSyl(p);
  const tiles = p.w.map((w, i) => ({ zh: w[0], sy: sy[i], k: i }));
  if (extra) tiles.push({ zh: extra[0], sy: extra[1].split(/\s+/), k: 'x' });
  return { t: 'order', id, tiles: shuffle(tiles), picked: [] };
}
function makeItem(t, id) {
  if (t === 'order') return orderItem(id);
  if (t === 'listen' || t === 'read') return { t, id, opts: optsFor(id) };
  return { t, id };
}
function practiceItem(id, pool = ['recall', 'listen', 'read', 'order']) {
  return makeItem(pick(pool.filter(t => t !== 'order' || PH[id].w.length >= 2)), id);
}
function toneItem() {
  const pool = WORDS.filter(w => learned(w.pid)); if (!pool.length) return null;
  const w = pick(pool), correct = w.sy.map(toneOf).join('-');
  const set = new Set([correct]); let guard = 0;
  while (set.size < 4 && guard++ < 60) {
    const a = 1 + Math.floor(Math.random() * 4);
    const b = (toneOf(w.sy[1]) === 5 && Math.random() < 0.5) ? 5 : 1 + Math.floor(Math.random() * 4);
    set.add(a + '-' + b);
  }
  return { t: 'tone', w, correct, opts: shuffle([...set]) };
}
const choiceData = c => c.ref ? { zh: PH[c.ref].zh, py: PH[c.ref].py, fr: PH[c.ref].fr, ok: !!c.ok } : { zh: c.zh, py: c.py, fr: c.fr, ok: !!c.ok };
function dturnItem(sid, ti) {
  const d = DIALOGUES[sid];
  if (ti === undefined) ti = Math.floor(Math.random() * d.tours.length);
  return { t: 'dturn', sid, ti, opts: shuffle(d.tours[ti].choix.map((c, i) => i)) };
}
const dialogItem = sid => ({ t: 'dialog', sid, turn: 0, log: [], fb: null, done: false });
const tag = (it, skill, extra) => Object.assign(it, { skill }, extra || {});

function dailyQueue() {
  const q = [];
  const due = dueIds().slice(0, 10);
  due.forEach(id => q.push(practiceItem(id)));
  const cur = currentSit();
  const fresh4 = newFor(cur, 4);
  fresh4.forEach(id => q.push({ t: 'learn', id }));
  fresh4.forEach(id => q.push(makeItem(pick(['read', 'listen']), id)));
  if (q.length < 6) {
    const skip = new Set(due.concat(fresh4));
    shuffle(learnedIds().filter(id => !skip.has(id))).slice(0, 6 - q.length).forEach(id => q.push(practiceItem(id, ['listen', 'read', 'order'])));
  }
  const tones = [];
  if (WORDS.some(w => learned(w.pid))) for (let i = 0; i < 4; i++) { const t = toneItem(); if (t) tones.push(t); }
  // les tons se glissent entre les autres exercices
  tones.forEach((t, i) => q.splice(Math.min(q.length, 2 + i * 3), 0, t));
  const passedSits = SITUATIONS.filter(passed);
  const ds = cur && sitCounts(cur).learned >= Math.ceil(cur.phrases.length / 2) ? cur : pick(passedSits);
  if (ds) q.push(dialogItem(ds.id));
  return q;
}
function expressQueue(ids) {
  const list = ids && ids.length ? ids : learnedIds().sort((a, b) => (S.cards[b].lapses - S.cards[a].lapses) || (S.cards[a].iv - S.cards[b].iv)).slice(0, 5);
  return list.map(id => practiceItem(id, ['recall', 'listen', 'order']));
}
function continueQueue(sid) {
  const s = sid ? SIT_BY_ID[sid] : currentSit();
  const ids = newFor(s, 4);
  return ids.map(id => ({ t: 'learn', id })).concat(ids.map(id => makeItem(pick(['read', 'listen']), id)));
}
function sitPracticeQueue(sid) {
  const ids = shuffle(SIT_BY_ID[sid].phrases.map(p => p.id).filter(learned)).slice(0, 8);
  return ids.map(id => practiceItem(id));
}
function testQueue(sid) {
  const s = SIT_BY_ID[sid];
  const ids = shuffle(s.phrases.map(p => p.id));
  const q = [];
  ids.slice(0, 3).forEach(id => q.push(tag(makeItem('listen', id), 'Écoute')));
  ids.slice(3, 6).forEach(id => q.push(tag(makeItem('read', id), 'Lecture')));
  const rest = ids.slice(6).filter(id => PH[id].w.length >= 2);
  const more = ids.filter(id => PH[id].w.length >= 2 && !rest.includes(id));
  rest.concat(more).slice(0, 3).forEach(id => q.push(tag(orderItem(id), 'Construction')));
  q.push(tag(dturnItem(sid), 'Dialogue'));
  return shuffle(q);
}
function examQueue() {
  const q = [];
  SITUATIONS.forEach(s => {
    const ids = shuffle(s.phrases.map(p => p.id).filter(id => PH[id].w.length >= 2));
    const types = shuffle(['listen', 'read', 'order']).slice(0, 2);
    types.forEach((t, i) => q.push(tag(makeItem(t, ids[i]), { listen: 'Écoute', read: 'Lecture', order: 'Construction' }[t])));
  });
  shuffle(SITUATIONS).slice(0, 4).forEach(s => q.push(tag(dturnItem(s.id), 'Dialogue')));
  return shuffle(q);
}
function placementQueue() {
  const q = [];
  SITUATIONS.forEach(s => {
    const ids = shuffle(s.phrases.map(p => p.id));
    q.push(tag(makeItem('read', ids[0]), 'Lecture', { psid: s.id }));
    q.push(tag(makeItem('listen', ids[1]), 'Écoute', { psid: s.id }));
  });
  return q;
}

/* ---------------- Déroulé d'une session ---------------- */
let R = null;           // session en cours (ou terminée, pour l'écran de fin)
let view = 'home';
let curSid = null;
let L = null;           // mode écoute

const RUN_LABEL = { daily: 'Session du jour', again: 'Session', free: 'Mode libre', express: 'Révision express', continue: 'Nouvelles phrases', practice: 'Entraînement', dialogue: 'Dialogue', test: 'Test de fin de situation', exam: 'Examen du palier 1', placement: 'Test de positionnement' };
const LEARNING_KINDS = ['daily', 'again', 'free', 'express', 'continue', 'practice', 'dialogue'];
const isTest = () => R && ['test', 'exam', 'placement'].includes(R.kind);

function startRun(kind, opts = {}) {
  TTS.stop();
  R = { kind, queue: [], i: 0, answers: 0, correct: 0, xp: 0, newIds: [], start: Date.now(), results: [], sid: opts.sid || null, endless: kind === 'free', recent: [], pending: [], fcount: 0, finished: false, missIds: [] };
  if (kind === 'daily' || kind === 'again') R.queue = dailyQueue();
  else if (kind === 'express') R.queue = expressQueue(opts.ids);
  else if (kind === 'continue') R.queue = continueQueue(opts.sid);
  else if (kind === 'practice') R.queue = sitPracticeQueue(opts.sid);
  else if (kind === 'dialogue') R.queue = [dialogItem(opts.sid)];
  else if (kind === 'test') R.queue = testQueue(opts.sid);
  else if (kind === 'exam') R.queue = examQueue();
  else if (kind === 'placement') R.queue = placementQueue();
  else if (kind === 'free') ensureFree();
  if (!R.queue.length) { R = null; toast("Rien à faire ici pour l'instant."); go('home'); return; }
  view = 'run'; render(true); autoSpeak();
}
function freeNext() {
  R.fcount++;
  const cur = currentSit();
  if (R.pending.length && R.fcount % 2 === 0) return R.pending.shift();
  const due = dueIds().filter(id => !R.recent.includes(id));
  if (due.length) return practiceItem(due[0]);
  if (R.fcount % 3 === 0 || !learnedIds().length) {
    const n = newFor(cur, 1)[0];
    if (n) { R.pending.push(makeItem(pick(['read', 'listen']), n)); return { t: 'learn', id: n }; }
  }
  if (R.fcount % 7 === 0) { const t = toneItem(); if (t) return t; }
  if (R.fcount % 13 === 0) { const ds = pick(SITUATIONS.filter(s => passed(s) || (s === cur && sitCounts(s).learned >= 6))); if (ds) return dialogItem(ds.id); }
  const pool = learnedIds().filter(id => !R.recent.includes(id));
  if (pool.length) return practiceItem(pick(pool));
  const n = newFor(cur, 1)[0];
  if (n) { R.pending.push(makeItem(pick(['read', 'listen']), n)); return { t: 'learn', id: n }; }
  return toneItem();
}
function ensureFree() {
  let guard = 0;
  while (R.queue.length <= R.i && guard++ < 5) {
    const it = freeNext(); if (!it) break;
    R.queue.push(it);
    if (it.id) { R.recent.push(it.id); if (R.recent.length > 4) R.recent.shift(); }
  }
}
function nextItem() {
  closeSheet(); TTS.stop();
  if (R.kind === 'placement') {
    const it = R.queue[R.i], nx = R.queue[R.i + 1];
    if (it && (!nx || nx.psid !== it.psid)) {
      const res = R.results.filter(r => r.psid === it.psid);
      if (res.length < 2 || res.some(r => !r.ok)) return finishRun();
    }
  }
  R.i++;
  if (R.endless) ensureFree();
  if (R.i >= R.queue.length) return finishRun();
  render(true); autoSpeak();
}
function autoSpeak() {
  if (view !== 'run' || !R) return;
  const it = R.queue[R.i]; if (!it) return;
  if (it.t === 'learn' || it.t === 'listen') sayId(it.id);
  else if (it.t === 'tone') TTS.speak(it.w.zh);
  else if (it.t === 'dialog') { const last = it.log[it.log.length - 1]; if (last && last.who === 'pnj') TTS.speak(last.d.zh); }
  else if (it.t === 'dturn') TTS.speak(DIALOGUES[it.sid].tours[it.ti].pnj.zh);
}
function record(it, ok) {
  answered(ok);
  if (isTest()) {
    R.results.push({ skill: it.skill, ok, id: it.id || null, sid: it.sid || (it.id ? SIT_OF[it.id].id : null), psid: it.psid });
    if (!ok && it.id && R.kind !== 'placement') { if (learned(it.id)) grade(it.id, 0); else markMiss(it.id); }
  } else if (it.id && it.t !== 'recall') {
    if (learned(it.id)) grade(it.id, ok ? 2 : 0); else if (!ok) markMiss(it.id);
  }
  if (!ok && it.id) R.missIds.push(it.id);
  save();
}
function finishRun() {
  TTS.stop(); closeSheet();
  const k = R.kind; R.finished = true;
  if (LEARNING_KINDS.includes(k)) {
    if (R.answers >= 3 || R.newIds.length) { today().s++; S.xp += 20; today().xp += 20; R.xp += 20; }
    today().t += Math.max(1, Math.round((Date.now() - R.start) / MIN));
    save(); view = 'end'; render(true); return;
  }
  const ok = R.results.filter(r => r.ok).length, n = R.results.length;
  R.score = n ? ok / n : 0;
  if (k === 'test') {
    const st = S.sits[R.sid] || { attempts: 0, best: 0, passed: false };
    st.attempts = (st.attempts || 0) + 1; st.best = Math.max(st.best || 0, R.score); st.last = R.score;
    R.pass = ok >= Math.ceil(n * 0.8);
    if (R.pass && !st.passed) { st.passed = true; st.date = dk(); S.xp += 50; today().xp += 50; R.xp += 50; }
    S.sits[R.sid] = st;
    today().s++;
  } else if (k === 'exam') {
    R.pass = R.score >= 0.75;
    const skills = {};
    R.results.forEach(r => { const s = skills[r.skill] || (skills[r.skill] = { ok: 0, n: 0 }); s.n++; if (r.ok) s.ok++; });
    R.skills = skills;
    const prev = S.exam || {};
    S.exam = { passed: prev.passed || R.pass, best: Math.max(prev.best || 0, R.score), last: R.score, skills, date: dk() };
    if (R.pass && !prev.passed) { S.xp += 100; today().xp += 100; R.xp += 100; }
    today().s++;
  } else if (k === 'placement') {
    const validated = [];
    for (const s of SITUATIONS) {
      const res = R.results.filter(r => r.psid === s.id);
      if (res.length === 2 && res.every(r => r.ok)) validated.push(s); else break;
    }
    validated.forEach(s => { s.phrases.forEach(p => introduce(p.id, 3)); S.sits[s.id] = Object.assign(S.sits[s.id] || {}, { passed: true, placed: true, date: dk() }); });
    R.validated = validated.map(s => s.id);
    S.placement = 'done'; S.onboard = true; S.xp += 20; today().xp += 20;
  }
  save(); view = 'result'; render(true);
}
function quitRun() {
  if (R && R.kind === 'free') return finishRun();
  confirmModal('Quitter ?', isTest() ? "Ce test ne sera pas compté. Tu pourras le repasser quand tu veux." : "Ce que tu as déjà fait est enregistré.", 'Quitter', () => {
    if (R && LEARNING_KINDS.includes(R.kind) && R.answers >= 5) return finishRun();
    TTS.stop(); closeSheet(); R = null; go(S.onboard ? 'home' : 'welcome');
  });
}

/* ---------------- Rendu ---------------- */
function go(v) { TTS.stop(); if (v !== 'listen' && L) { L.playing = false; L = null; } view = v; render(true); }
function render(top) {
  closeSheet();
  let html = '';
  if (!S.onboard && view !== 'run' && view !== 'result') view = 'welcome';
  switch (view) {
    case 'welcome': html = vWelcome(); break;
    case 'home': html = vHome(); break;
    case 'sits': html = vSits(); break;
    case 'sit': html = vSit(); break;
    case 'progress': html = vProgress(); break;
    case 'run': html = vRun(); break;
    case 'end': html = vEnd(); break;
    case 'result': html = vResult(); break;
    case 'listen': html = vListen(); break;
    default: html = vHome();
  }
  app.innerHTML = html;
  document.body.style.background = (view === 'listen' || (view === 'run' && R && R.queue[R.i] && R.queue[R.i].t === 'recall')) ? '#0F1E36' : '';
  if (top) window.scrollTo(0, 0);
  if (view === 'run') afterRunRender();
}
function nav(active) {
  const b = (v, ic, lbl) => `<button type="button" data-act="nav" data-v="${v}" ${active === v ? 'aria-current="page"' : ''}>${ic}${lbl}</button>`;
  return `<nav class="nav" aria-label="Navigation principale">${b('home', I.home, 'Accueil')}${b('sits', I.grid, 'Situations')}${b('progress', I.chart, 'Progrès')}</nav>`;
}
function sitStatus(s) {
  const c = sitCounts(s);
  if (passed(s)) return { txt: `${I.check} ${(S.sits[s.id] || {}).placed ? 'Déjà connue' : 'Validée'}`, pct: 100, cls: '' };
  if (!unlocked(s)) return { txt: `${I.lock} Verrouillée`, pct: 0, cls: 'locked' };
  if (testReady(s)) return { txt: 'Test prêt', pct: 100, cls: 'current' };
  return { txt: `${c.learned} / ${c.total} · en cours`, pct: pct(c.learned, c.total), cls: 'current' };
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
    <h1>Le chinois du quotidien, une phrase à la fois.</h1>
    <p>Tu apprends des phrases qui servent vraiment : te présenter, commander, payer, te déplacer. Une session par jour suffit, et tu peux enchaîner autant que tu veux.</p>
    ${ios ? `<p class="note" style="color:#C9D3E6">Pour l'installer comme une appli : bouton Partager de Safari, puis « Sur l'écran d'accueil ».</p>` : ''}
    <div class="grow"></div>
    <div class="stack">
      <button type="button" class="btn btn-primary" data-act="welcome-start">Je débute : c'est parti ${I.arrow}</button>
      <button type="button" class="btn btn-ghost" data-act="start" data-v="placement">J'ai déjà des bases · test de 5 min</button>
      <p class="note" style="color:#C9D3E6;text-align:center">Ta progression reste sur ce téléphone.</p>
    </div>
  </div>`;
}

function vHome() {
  const tot = ALL_IDS.length, mast = ALL_IDS.filter(mastered).length, p = pct(mast, tot);
  const cur = currentSit(), d = today(), done = d.s >= 1, st = streak();
  const due = dueIds().length, nNew = newFor(cur, 4).length, hasWords = WORDS.some(w => learned(w.pid));
  const nl = learnedIds().length;
  const idx = cur ? sitIndex(cur.id) : SITUATIONS.length - 1;
  const from = Math.max(0, Math.min(idx, SITUATIONS.length - 4));
  const shown = SITUATIONS.slice(from, from + 4);
  const ready = cur && testReady(cur);
  const examOpen = allPassed();
  return `<div class="screen">
  <header class="hero">
    <span class="wm" aria-hidden="true">学</span>
    <svg class="rings" aria-hidden="true" width="180" height="180" viewBox="0 0 180 180"><circle cx="90" cy="90" r="80" fill="none" stroke="#19B394" stroke-opacity=".25" stroke-width="2"/><circle cx="90" cy="90" r="56" fill="none" stroke="#F5B93D" stroke-opacity=".2" stroke-width="2"/></svg>
    <div class="row" style="position:relative;gap:12px">
      <span class="seal" aria-hidden="true">学</span>
      <div class="hello"><small lang="zh-Hans">你好，${esc(S.name || '')}</small><b>${done ? 'Objectif atteint !' : 'Prêt pour la suite ?'}</b></div>
      <span class="chip-gold" title="Jours d'affilée">${I.flame}<span>${st} j</span></span>
    </div>
    <div class="level">
      <div class="ring">${ringSVG(p)}<span>${p}%</span></div>
      <div class="level-info"><b>Palier 1 · Survie</b><small class="tnum">${mast} / ${tot} phrases maîtrisées</small><span class="pill-glass">${I.star}Niveau ${level()} · ${fmt(S.xp)} XP</span></div>
    </div>
  </header>
  <section class="float"><div class="card">
    <div class="row between"><h2>Objectif du jour</h2>${done ? `<span class="badge ok">${I.check} 1 / 1</span>` : '<span class="badge gold">0 / 1 session</span>'}</div>
    <p class="muted" style="margin:0;font-size:13px;line-height:1.45">${done ? `Objectif atteint, bravo. Tu peux enchaîner autant que tu veux.` : `Fais au moins une session. Ensuite, enchaîne autant que tu veux.`}</p>
    <div class="tags">${due ? `<span class="tag b">${due} révision${due > 1 ? 's' : ''}</span>` : ''}${nNew ? `<span class="tag r">${nNew} nouvelle${nNew > 1 ? 's' : ''} phrase${nNew > 1 ? 's' : ''}</span>` : ''}${nl >= 6 || SITUATIONS.some(passed) ? '<span class="tag y">1 dialogue</span>' : ''}${hasWords ? '<span class="tag v">4 tons</span>' : ''}</div>
    <button type="button" class="btn btn-primary" data-act="start" data-v="${done ? 'again' : 'daily'}">${I.play}${done ? 'Enchaîner une session' : 'Lancer la session'}</button>
    <button type="button" class="btn btn-ghost" data-act="start" data-v="free">${I.infinity}Mode libre · sans limite</button>
  </div></section>
  ${ready ? `<section class="pad" style="margin-top:14px"><div class="card flat c-${cur.couleur}" style="background:var(--c-soft)">
    <div class="row between"><h2 style="color:var(--c-ink)">Test de fin de situation</h2><span class="badge gold">10 questions</span></div>
    <p style="margin:0;font-size:13px;color:var(--c-ink)">Tu as vu toutes les phrases de « ${esc(cur.nom)} ». Réussis 8 questions sur 10 pour débloquer la suite.</p>
    <button type="button" class="btn btn-gold" data-act="start" data-v="test" data-id="${cur.id}">Passer le test</button></div></section>` : ''}
  ${examOpen && !(S.exam && S.exam.passed) ? `<section class="pad" style="margin-top:14px"><div class="card flat" style="background:#FFF3D6">
    <div class="row between"><h2>Examen du palier 1</h2><span class="badge gold">20 questions</span></div>
    <p style="margin:0;font-size:13px;color:#6B3F00">Toutes les situations sont validées. L'examen mélange tout et te donne un score par compétence.</p>
    <button type="button" class="btn btn-gold" data-act="start" data-v="exam">Passer l'examen</button></div></section>` : ''}
  <section class="body">
    <div class="choice-tiles">
      <button type="button" class="tile c-bleu" data-act="listen-open" ${nl ? '' : 'disabled'}><span class="wm" aria-hidden="true">听</span><b>Écoute mains libres</b><small>${nl ? `${nl} phrase${nl > 1 ? 's' : ''} à écouter` : 'Après tes premières phrases'}</small></button>
      <button type="button" class="tile c-violet" data-act="start" data-v="express" ${nl >= 3 ? '' : 'disabled'}><span class="wm" aria-hidden="true">复</span><b>Révision express</b><small>${nl >= 3 ? '5 phrases fragiles' : 'Dès 3 phrases apprises'}</small></button>
    </div>
    <div class="row between" style="margin-top:6px"><span class="section-title">Situations</span><button type="button" class="link" data-act="nav" data-v="sits">Tout voir (${SITUATIONS.length})</button></div>
    <div class="tiles">${shown.map(tileHTML).join('')}</div>
  </section>
  ${nav('home')}</div>`;
}

function vSits() {
  const examOpen = allPassed();
  return `<div class="screen">
  <header class="page-head"><span class="wm" aria-hidden="true">路</span><h1>Situations</h1><p>Palier 1 · Survie — ${SITUATIONS.filter(passed).length} / ${SITUATIONS.length} validées</p></header>
  <section class="body">
    ${SITUATIONS.map(s => { const st = sitStatus(s); const c = sitCounts(s);
      return `<button type="button" class="sit-row c-${s.couleur}" data-act="open-sit" data-id="${s.id}"><span class="ic" aria-hidden="true">${s.hanzi}</span><span class="tx"><b>${esc(s.nom)}</b><small>${st.cls === 'locked' ? 'Verrouillée' : passed(s) ? `Validée · ${c.mastered} / ${c.total} maîtrisées` : `${c.learned} / ${c.total} phrases vues`}</small>${st.cls === 'locked' ? '' : `<span class="bar"><i style="width:${passed(s) ? pct(c.mastered, c.total) : st.pct}%"></i></span>`}</span>${passed(s) ? `<span style="color:var(--c)">${I.check}</span>` : st.cls === 'locked' ? `<span class="muted">${I.lock}</span>` : ''}</button>`; }).join('')}
    <div class="card flat" style="margin-top:6px;background:${examOpen ? '#FFF3D6' : '#fff'}">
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
  const learnedList = s.phrases.filter(p => learned(p.id)), rest = s.phrases.length - learnedList.length;
  const actions = [];
  if (open && rest > 0) actions.push(`<button type="button" class="btn btn-primary" data-act="start" data-v="continue" data-id="${s.id}">${I.play}Apprendre ${Math.min(4, rest)} nouvelles phrases</button>`);
  if (open && rest === 0) actions.push(`<button type="button" class="btn btn-gold" data-act="start" data-v="test" data-id="${s.id}">${st.passed ? 'Repasser le test' : 'Passer le test · 10 questions'}</button>`);
  if (learnedList.length) actions.push(`<button type="button" class="btn btn-ghost" data-act="start" data-v="practice" data-id="${s.id}">${I.loop}Réviser cette situation</button>`);
  if (learnedList.length >= Math.ceil(s.phrases.length / 2)) actions.push(`<button type="button" class="btn btn-ghost" data-act="start" data-v="dialogue" data-id="${s.id}">Jouer le dialogue · ${esc(d.titre)}</button>`);
  return `<div class="screen c-${s.couleur}">
  <header class="band short"><span class="wm" aria-hidden="true">${s.hanzi}</span>
    <div class="topbar"><button type="button" class="icon-btn" data-act="nav" data-v="sits" aria-label="Retour aux situations">${I.back}</button><span class="grow"></span>${st.passed ? `<span class="badge ok">${I.check} ${st.placed ? 'Déjà connue' : 'Validée'}</span>` : ''}</div>
    <div class="kind"><span class="lbl">Situation ${sitIndex(s.id) + 1} / ${SITUATIONS.length}</span><h1>${esc(s.nom)}</h1><p class="tnum">${c.learned} / ${c.total} vues · ${c.mastered} maîtrisées${st.best ? ` · test : ${pct(st.best, 1)} %` : ''}</p></div>
    <span class="bar lg" style="position:relative;background:rgba(255,255,255,.75)"><i style="width:${pct(c.learned, c.total)}%"></i></span>
  </header>
  <section class="body">
    ${open ? actions.join('') : `<div class="card flat"><p style="margin:0;font-size:14px">${I.lock} Valide d'abord « ${esc(prev ? prev.nom : '')} » en réussissant son test pour débloquer cette situation.</p></div>`}
    <div class="card flat" style="padding:6px 16px">
      ${learnedList.map(p => `<div class="phrase-row"><div class="tx">${zhHTML(p.zh, p.py, 'md', 'left')}<span class="fr">${esc(p.fr)}</span></div><button type="button" class="play sm" data-act="say" data-id="${p.id}" data-live="1" aria-label="Écouter « ${esc(p.fr)} »">${I.speakerSm}</button></div>`).join('')}
      ${rest ? `<div class="lock-row">${I.lock}<span>${rest} phrase${rest > 1 ? 's' : ''} à découvrir</span></div>` : ''}
    </div>
  </section>${nav('sits')}</div>`;
}

/* ----- Écran d'exercice ----- */
const LABELS = {
  learn: ['Nouvelle phrase', 'Écoute, puis répète à voix haute.'],
  recall: ['Révision', 'Dis-la à voix haute avant de retourner la carte.'],
  listen: ['Écoute', "Qu'est-ce que tu entends ?"],
  read: ['Lecture', 'Que veut dire cette phrase ?'],
  order: ['Construction', 'Remets les mots dans le bon ordre.'],
  dialog: ['Mini-dialogue', ''],
  dturn: ['Dialogue', 'Que réponds-tu ?'],
  tone: ['Oreille et tons', 'Quels tons entends-tu ?']
};
function itemSit(it) { return it.id ? SIT_OF[it.id] : it.sid ? SIT_BY_ID[it.sid] : it.w ? SIT_OF[it.w.pid] : SITUATIONS[0]; }
function vRun() {
  const it = R.queue[R.i], s = itemSit(it);
  const dark = it.t === 'recall' || R.kind === 'exam' || R.kind === 'placement';
  const total = R.endless ? null : R.queue.length;
  const prog = total ? pct(R.i, total) : (R.answers % 10) * 10;
  const [lbl, sub] = LABELS[it.t];
  const title = it.t === 'dialog' || it.t === 'dturn' ? DIALOGUES[it.sid].titre : it.t === 'tone' ? 'Écoute bien' : s.nom;
  const subt = it.t === 'dialog' ? DIALOGUES[it.sid].contexte : sub;
  const prefix = isTest() ? (R.kind === 'placement' ? 'Positionnement · ' : 'Test · ') : '';
  const head = `<header class="band c-${s.couleur} ${dark ? 'dark' : ''} ${it.t === 'dialog' ? 'short' : ''}"><span class="wm" aria-hidden="true">${it.t === 'tone' ? '声' : s.hanzi}</span>
    <div class="topbar"><button type="button" class="icon-btn" data-act="quit" aria-label="${R.kind === 'free' ? 'Terminer' : 'Quitter'}">${I.close}</button>
      <span class="bar"><i style="width:${prog}%"></i></span>
      <span class="counter tnum">${total ? `${Math.min(R.i + 1, total)} / ${total}` : `${R.answers} rép.`}</span></div>
    <div class="kind"><span class="lbl">${prefix}${lbl}</span><h1>${esc(title)}</h1>${subt ? `<p>${esc(subt)}</p>` : ''}</div>
  </header>`;
  let body = '';
  if (it.t === 'learn') body = exLearn(it);
  else if (it.t === 'recall') body = exRecall(it);
  else if (it.t === 'listen' || it.t === 'read') body = exChoice(it);
  else if (it.t === 'order') body = exOrder(it);
  else if (it.t === 'dialog') body = exDialog(it);
  else if (it.t === 'dturn') body = exDturn(it);
  else if (it.t === 'tone') body = exTone(it);
  return `<div class="screen no-nav ${dark && it.t === 'recall' ? 'dark' : ''} c-${s.couleur}">${head}${body}</div>`;
}
function exLearn(it) {
  const p = PH[it.id];
  return `<section class="ex-card"><span class="xp-pop">+10 XP</span>${zhHTML(p.zh, p.py, sizeFor(p.zh))}<div class="fr-big">${esc(p.fr)}</div>
    <div class="row" style="gap:14px"><button type="button" class="play" data-act="say" data-id="${p.id}" data-live="1" aria-label="Écouter la phrase">${I.speaker}</button><button type="button" class="btn btn-ghost btn-sm" data-act="say-slow" data-id="${p.id}">Lentement</button></div></section>
    <section class="body"><span class="section-title" style="font-size:16px">Mot à mot</span>${wordsHTML(p)}</section>
    ${p.astuce ? `<aside class="tip"><span class="k" aria-hidden="true">${p.zh.match(/[一-鿿]/)[0]}</span><span><b>Astuce · </b>${esc(p.astuce)}</span></aside>` : ''}
    <div class="foot"><button type="button" class="btn btn-dark" data-act="learned">Je l'ai répétée · Suivant ${I.arrow}</button></div>`;
}
function exRecall(it) {
  const p = PH[it.id], c = S.cards[it.id] || { iv: 0, ease: 2.5 };
  const grades = ['Oubliée', 'Difficile', 'Bien', 'Facile'];
  return `<section class="body" style="padding-top:20px"><div class="stack-cards"><div class="flip">
      <div class="q"><small>Comment dit-on…</small><div class="prompt">« ${esc(p.fr)} »</div></div>
      <div class="a">${it.revealed
        ? `${zhHTML(p.zh, p.py, sizeFor(p.zh))}<button type="button" class="btn btn-primary btn-sm" data-act="say" data-id="${p.id}">${I.speakerSm}Écouter</button><div class="legend"><span><b class="t1">●</b> 1er ton</span><span><b class="t2">●</b> 2e</span><span><b class="t3">●</b> 3e</span><span><b class="t4">●</b> 4e</span><span><b class="t5">●</b> neutre</span></div>`
        : `<p class="muted" style="margin:0;font-size:14px">Dis la phrase en chinois, puis vérifie.</p><button type="button" class="btn btn-primary" data-act="reveal">Voir la réponse</button>`}</div>
    </div></div></section>
    <div class="foot">${it.revealed ? `<span style="font-size:14px;font-weight:800;text-align:center;color:#E6EBF5">Tu l'avais trouvée ?</span><div class="grades">${grades.map((g, i) => `<button type="button" class="grade g${i}" data-act="grade" data-g="${i}"><b>${g}</b><small>${ivLabel(nextIv(c, i))}</small></button>`).join('')}</div>` : ''}</div>`;
}
function optState(it, i, correctIdx) {
  if (it.ans === undefined) return '';
  if (i === correctIdx) return 'right';
  if (i === it.ans) return 'wrong';
  return 'dim';
}
function exChoice(it) {
  const p = PH[it.id], ci = it.opts.indexOf(it.id), answeredYet = it.ans !== undefined;
  const top = it.t === 'listen'
    ? `<section class="ex-card"><div class="row" style="gap:14px"><button type="button" class="play" data-act="say" data-id="${p.id}" data-live="1" aria-label="Réécouter">${I.speaker}</button><button type="button" class="btn btn-ghost btn-sm" data-act="say-slow" data-id="${p.id}">Lentement</button></div>${answeredYet ? zhHTML(p.zh, p.py, sizeFor(p.zh)) : '<p class="muted" style="margin:0;font-size:13px">Écoute autant de fois que tu veux.</p>'}</section>`
    : `<section class="ex-card">${zhHTML(p.zh, p.py, sizeFor(p.zh))}${answeredYet ? `<button type="button" class="btn btn-ghost btn-sm" data-act="say" data-id="${p.id}">${I.speakerSm}Écouter</button>` : ''}</section>`;
  return `${top}<section class="body"><div class="opts">${it.opts.map((x, i) => `<button type="button" class="opt ${optState(it, i, ci)}" data-act="choose" data-i="${i}" ${answeredYet ? 'disabled' : ''}><span class="letter">${'ABCD'[i]}</span><span class="txt">${esc(PH[x].fr)}</span></button>`).join('')}</div>
    ${R.kind === 'placement' && !answeredYet ? `<button type="button" class="link" style="align-self:center" data-act="choose" data-i="-1">Je ne sais pas</button>` : ''}</section>`;
}
function exOrder(it) {
  const p = PH[it.id];
  const pickedTiles = it.picked.map(k => it.tiles.find(t => String(t.k) === String(k)));
  const state = it.ans === undefined ? '' : it.ok ? 'right' : 'wrong';
  const tileBtn = (t, act, used) => `<button type="button" class="tile-w ${used ? 'used' : ''}" data-act="${act}" data-k="${t.k}" ${it.ans !== undefined ? 'disabled' : ''}><span class="p">${t.sy.map(s => `<span class="t${toneOf(s)}">${esc(s)}</span>`).join(' ')}</span><span class="z" lang="zh-Hans">${esc(t.zh)}</span></button>`;
  return `<section class="ex-card"><div class="prompt" style="font-size:21px">« ${esc(p.fr)} »</div>
    <div class="answer-line ${state}" aria-label="Ta phrase">${pickedTiles.length ? pickedTiles.map(t => tileBtn(t, 'untile', false)).join('') : '<span class="muted" style="font-size:13px">Touche les mots dans l\'ordre</span>'}</div></section>
    <section class="body"><div class="bank">${it.tiles.map(t => tileBtn(t, 'tile', it.picked.some(k => String(k) === String(t.k)))).join('')}</div></section>
    <div class="foot">${it.ans === undefined ? `<button type="button" class="btn btn-dark" data-act="check" ${it.picked.length ? '' : 'disabled'}>Vérifier</button>` : ''}</div>`;
}
function bubble(who, d, idx, showFr, pnjChar) {
  return `<div class="msg ${who === 'me' ? 'me' : ''}">${who === 'me' ? '' : `<span class="avatar" aria-hidden="true">${pnjChar}</span>`}<div class="bubble">${zhHTML(d.zh, d.py, 'md', 'left' + (who === 'me' ? ' on-dark' : ''))}${showFr ? `<span class="fr">${esc(d.fr)}</span>` : `<button type="button" class="tr" data-act="tr" data-i="${idx}">Traduire</button>`}</div></div>`;
}
function exDialog(it) {
  const d = DIALOGUES[it.sid];
  if (!it.log.length) it.log.push({ who: 'pnj', d: d.tours[0].pnj, fr: false });
  const tour = d.tours[it.turn];
  return `<section class="body"><div class="chat">${it.log.map((e, i) => bubble(e.who, e.d, i, e.fr, d.pnj)).join('')}</div>
    ${it.fb ? `<div class="card flat" style="padding:12px 14px;background:${it.fb.ok ? 'var(--ok-soft)' : 'var(--ko-soft)'};flex-direction:row;align-items:center;gap:10px">${it.fb.ok ? '<span class="badge gold" style="background:#F5B93D;color:#4A2C00">+5 XP</span>' : ''}<span style="font-size:13px;font-weight:600;color:${it.fb.ok ? '#064E3B' : '#8E1B12'}">${it.fb.ok ? 'Bonne réponse !' : `Pas tout à fait. Tu avais choisi : ${esc(it.fb.chosen)}`}</span></div>` : ''}
    </section>
    <div class="foot">${it.done
      ? `<button type="button" class="btn btn-dark" data-act="next">Continuer ${I.arrow}</button>`
      : `<span style="font-size:13px;font-weight:700" class="muted">Tes choix</span><div class="opts">${shuffleFixed(it, tour).map(({ c, i }, n) => `<button type="button" class="opt" data-act="dchoose" data-i="${i}"><span class="letter">${'ABC'[n]}</span><span class="txt">${zhHTML(c.zh, c.py, 'sm', 'left')}</span></button>`).join('')}</div>`}</div>`;
}
function shuffleFixed(it, tour) { // ordre des choix stable pour un même tour
  it.orders = it.orders || {};
  if (!it.orders[it.turn]) it.orders[it.turn] = shuffle(tour.choix.map((c, i) => i));
  return it.orders[it.turn].map(i => ({ c: choiceData(tour.choix[i]), i }));
}
function exDturn(it) {
  const d = DIALOGUES[it.sid], tour = d.tours[it.ti];
  const ci = it.opts.findIndex(i => tour.choix[i].ok);
  return `<section class="body"><div class="chat">${bubble('pnj', tour.pnj, -1, it.ans !== undefined, d.pnj)}</div>
    <div class="opts" style="margin-top:6px">${it.opts.map((i, n) => { const c = choiceData(tour.choix[i]); return `<button type="button" class="opt ${optState(it, n, ci)}" data-act="choose" data-i="${n}" ${it.ans !== undefined ? 'disabled' : ''}><span class="letter">${'ABC'[n]}</span><span class="txt">${zhHTML(c.zh, c.py, 'sm', 'left')}${it.ans !== undefined ? `<small class="muted">${esc(c.fr)}</small>` : ''}</span></button>`; }).join('')}</div>
    <button type="button" class="btn btn-ghost btn-sm" data-act="say-text" data-t="${esc(tour.pnj.zh)}">${I.speakerSm}Réécouter</button></section>`;
}
function tonePat(pat) { return `<span class="tone-pat">${pat.split('-').map(t => `<span class="t${t}">${TONE_A[t]}</span>`).join('')}</span>`; }
function exTone(it) {
  const ci = it.opts.indexOf(it.correct);
  return `<section class="ex-card"><div class="row" style="gap:14px"><button type="button" class="play" data-act="say-text" data-t="${esc(it.w.zh)}" data-live="1" aria-label="Réécouter le mot">${I.speaker}</button><button type="button" class="btn btn-ghost btn-sm" data-act="say-text" data-t="${esc(it.w.zh)}" data-slow="1">Lentement</button></div>
    ${it.ans !== undefined ? `${zhHTML(it.w.zh, it.w.sy.join(' '), 'xl')}<div class="fr-big">${esc(it.w.fr)}</div>` : '<p class="muted" style="margin:0;font-size:13px">Un mot de deux syllabes. Choisis la paire de tons.</p>'}</section>
    <section class="body"><div class="opts tones">${it.opts.map((o, i) => `<button type="button" class="opt ${optState(it, i, ci)}" data-act="choose" data-i="${i}" ${it.ans !== undefined ? 'disabled' : ''} aria-label="${o.split('-').map(t => TONE_NAME[t]).join(' puis ')}">${tonePat(o)}</button>`).join('')}</div>
    <div class="legend"><span><b class="t1">ā</b> 1er ton, haut et plat</span><span><b class="t2">á</b> 2e, montant</span><span><b class="t3">ǎ</b> 3e, descend puis remonte</span><span><b class="t4">à</b> 4e, descendant</span><span><b class="t5">a</b> neutre, léger</span></div></section>`;
}
function afterRunRender() { /* rien pour l'instant : point d'accroche pour des effets futurs */ }

/* ----- Correction ----- */
function sheet(ok, inner) {
  overlay.innerHTML = `<div class="sheet ${ok ? 'right' : 'wrong'}" role="status"><div class="row between"><h3>${ok ? 'Bien joué !' : 'Pas tout à fait'}</h3>${ok && !isTest() ? '<span class="badge" style="background:#F5B93D;color:#4A2C00">+5 XP</span>' : ''}</div>${inner}<button type="button" class="btn ${ok ? 'btn-primary' : 'btn-dark'}" data-act="next">Continuer ${I.arrow}</button></div>`;
}
function closeSheet() { overlay.innerHTML = ''; }
function phraseRecap(id) { const p = PH[id]; return `<div class="row" style="align-items:flex-start"><div class="grow stack" style="gap:4px">${zhHTML(p.zh, p.py, 'md', 'left')}<span style="font-size:13px;color:var(--muted)">${esc(p.fr)}</span></div><button type="button" class="play sm" data-act="say" data-id="${id}" data-live="1" aria-label="Écouter">${I.speakerSm}</button></div>`; }

function chooseOpt(i) {
  const it = R.queue[R.i]; if (it.ans !== undefined) return;
  let ok;
  if (it.t === 'listen' || it.t === 'read') ok = i >= 0 && it.opts[i] === it.id;
  else if (it.t === 'tone') ok = it.opts[i] === it.correct;
  else if (it.t === 'dturn') ok = i >= 0 && !!DIALOGUES[it.sid].tours[it.ti].choix[it.opts[i]].ok;
  it.ans = i; it.ok = ok;
  record(it, ok);
  render();
  if (it.t === 'listen' || it.t === 'read') { sheet(ok, phraseRecap(it.id)); if (!ok || it.t === 'read') sayId(it.id); }
  else if (it.t === 'tone') { sheet(ok, `<div class="row"><div class="grow">${zhHTML(it.w.zh, it.w.sy.join(' '), 'md', 'left')}<span style="font-size:13px;color:var(--muted)">${esc(it.w.fr)} · ${it.correct.split('-').map(t => TONE_NAME[t]).join(' + ')}</span></div></div>`); TTS.speak(it.w.zh); }
  else if (it.t === 'dturn') { const c = choiceData(DIALOGUES[it.sid].tours[it.ti].choix.find(x => x.ok)); sheet(ok, `<div class="stack" style="gap:4px">${zhHTML(c.zh, c.py, 'md', 'left')}<span style="font-size:13px;color:var(--muted)">${esc(c.fr)}</span></div>`); TTS.speak(c.zh); }
}
function dialogChoose(i) {
  const it = R.queue[R.i], d = DIALOGUES[it.sid], tour = d.tours[it.turn];
  const chosen = choiceData(tour.choix[i]), right = choiceData(tour.choix.find(c => c.ok));
  const ok = chosen.ok;
  answered(ok); save();
  it.fb = { ok, chosen: chosen.zh };
  it.log.push({ who: 'me', d: right, fr: !ok });
  it.turn++;
  if (it.turn < d.tours.length) it.log.push({ who: 'pnj', d: d.tours[it.turn].pnj, fr: false });
  else it.done = true;
  render();
  const say = right.zh;
  TTS.speak(say).then(() => { if (!it.done && view === 'run' && R && R.queue[R.i] === it) TTS.speak(d.tours[it.turn].pnj.zh); });
}
function checkOrder() {
  const it = R.queue[R.i];
  const got = it.picked.map(k => it.tiles.find(t => String(t.k) === String(k)).zh).join('');
  const want = PH[it.id].w.map(w => w[0]).join('');
  const ok = got === want;
  it.ans = got; it.ok = ok;
  record(it, ok);
  render();
  sheet(ok, phraseRecap(it.id));
  sayId(it.id);
}

/* ----- Fin de session ----- */
function confetti() {
  const cols = ['#F5B93D', '#19B394', '#E2582F', '#93C5FD', '#FCA5A5'];
  let out = '';
  for (let i = 0; i < 14; i++) { const x = 20 + (i * 53) % 350, y = 20 + (i * 37) % 230, c = cols[i % 5]; out += i % 3 ? `<rect x="${x}" y="${y}" width="10" height="5" rx="2" fill="${c}" transform="rotate(${(i * 47) % 180} ${x} ${y})"/>` : `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/>`; }
  return `<svg class="confetti" aria-hidden="true" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice">${out}</svg>`;
}
function vEnd() {
  const d = today(), cur = currentSit(), nl = learnedIds().length;
  const rate = pct(R.correct, R.answers);
  const tiles = [];
  if (nl >= 3) tiles.push(`<button type="button" class="tile c-bleu" data-act="start" data-v="express"><span class="wm" aria-hidden="true">复</span><b>Révision express</b><small>5 phrases fragiles</small></button>`);
  if (cur && testReady(cur)) tiles.push(`<button type="button" class="tile c-ambre" data-act="start" data-v="test" data-id="${cur.id}"><span class="wm" aria-hidden="true">考</span><b>Passer le test</b><small>${esc(cur.nom)}</small></button>`);
  else if (cur && newFor(cur, 1).length) tiles.push(`<button type="button" class="tile c-${cur.couleur}" data-act="start" data-v="continue"><span class="wm" aria-hidden="true">${cur.hanzi}</span><b>Continuer : ${esc(cur.nom)}</b><small>${cur.phrases.length - sitCounts(cur).learned} phrases restantes</small></button>`);
  tiles.push(`<button type="button" class="tile c-violet" data-act="start" data-v="free"><span class="wm" aria-hidden="true">练</span><b>Mode libre</b><small>Sans limite</small></button>`);
  return `<div class="screen no-nav">
  <header class="celebrate">${confetti()}<span class="big-seal" aria-hidden="true">好</span><h1>${R.kind === 'free' ? 'Bien joué !' : 'Session terminée !'}</h1>
    ${d.s >= 1 ? `<span class="okpill">${I.check}Objectif du jour atteint</span>` : '<p>Fais encore quelques exercices pour valider ta session du jour.</p>'}</header>
  <section class="body"><div class="stats">
    <div class="stat"><b style="color:#B87800">+${R.xp} XP</b><small>Niveau ${level()} · encore ${LEVEL_XP - (S.xp % LEVEL_XP)} XP</small></div>
    <div class="stat"><b style="color:#C2410C">${streak()} jour${streak() > 1 ? 's' : ''}</b><small>d'affilée</small></div>
    <div class="stat"><b style="color:var(--jade)">${R.answers ? rate + ' %' : '—'}</b><small>${R.answers} réponse${R.answers > 1 ? 's' : ''}</small></div>
    <div class="stat"><b style="color:#1D4ED8">${R.newIds.length} phrase${R.newIds.length > 1 ? 's' : ''}</b><small>nouvelle${R.newIds.length > 1 ? 's' : ''}</small></div>
  </div>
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
  const ok = R.results.filter(r => r.ok).length, n = R.results.length;
  const missed = [...new Set(R.results.filter(r => !r.ok && r.id).map(r => r.id))];
  let seal, title, text, actions = '';
  if (R.kind === 'placement') {
    const v = R.validated.map(id => SIT_BY_ID[id]);
    seal = v.length ? '好' : '学'; title = v.length ? `${v.length} situation${v.length > 1 ? 's' : ''} validée${v.length > 1 ? 's' : ''}` : 'On part de zéro';
    text = v.length ? `Tu connais déjà : ${v.map(s => esc(s.nom)).join(', ')}. Ces phrases reviendront de temps en temps en révision.` : 'Pas de souci : tu vas commencer par « Se présenter ».';
    actions = `<button type="button" class="btn btn-primary" data-act="start" data-v="daily">${I.play}Lancer ma première session</button><button type="button" class="link" style="align-self:center;color:var(--muted)" data-act="nav" data-v="home">Aller à l'accueil</button>`;
  } else if (R.kind === 'test') {
    const s = SIT_BY_ID[R.sid], next = SITUATIONS[sitIndex(R.sid) + 1];
    seal = R.pass ? '好' : '再'; title = R.pass ? 'Situation validée !' : 'Presque !';
    text = R.pass ? (next ? `« ${esc(next.nom)} » est débloquée.` : 'Toutes les situations sont validées : l\'examen du palier est ouvert.') : `Il faut 8 bonnes réponses sur 10. Les phrases ratées reviennent dans tes révisions.`;
    actions = R.pass
      ? (next ? `<button type="button" class="btn btn-primary" data-act="start" data-v="continue" data-id="${next.id}">${I.play}Commencer « ${esc(next.nom)} »</button>` : `<button type="button" class="btn btn-gold" data-act="start" data-v="exam">Passer l'examen du palier</button>`)
      : `${missed.length ? `<button type="button" class="btn btn-primary" data-act="express-missed">${I.loop}Réviser les phrases ratées</button>` : ''}<button type="button" class="btn btn-ghost" data-act="start" data-v="test" data-id="${s.id}">Retenter le test</button>`;
    actions += `<button type="button" class="link" style="align-self:center;color:var(--muted)" data-act="nav" data-v="home">Retour à l'accueil</button>`;
  } else {
    seal = R.pass ? '好' : '再'; title = R.pass ? 'Palier 1 validé !' : 'Encore un effort';
    text = R.pass ? 'Bravo, tu as le niveau « Survie ». Le palier 2 arrivera dans une prochaine version de l\'appli.' : 'Il faut 75 % pour valider le palier. Regarde tes scores par compétence pour savoir où insister.';
    actions = `${missed.length ? `<button type="button" class="btn btn-primary" data-act="express-missed">${I.loop}Réviser les phrases ratées</button>` : ''}<button type="button" class="btn btn-ghost" data-act="nav" data-v="home">Retour à l'accueil</button>`;
  }
  return `<div class="screen no-nav">
  <header class="celebrate">${R.pass || (R.kind === 'placement' && R.validated.length) ? confetti() : ''}<span class="big-seal ${R.pass || R.kind === 'placement' ? '' : 'grey'}" aria-hidden="true">${seal}</span><h1>${title}</h1>
    ${R.kind !== 'placement' ? `<span class="okpill" style="${R.pass ? '' : 'background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.3);color:#fff'}">Score : ${ok} / ${n} · ${pct(ok, n)} %</span>` : ''}<p>${text}</p></header>
  <section class="body">
    ${R.kind !== 'placement' ? `<div class="card flat"><h2>Par compétence</h2>${skillBars(R.results)}</div>` : ''}
    ${missed.length && R.kind !== 'placement' ? `<div class="card flat" style="padding:6px 16px"><div style="padding-top:10px" class="section-title">À revoir</div>${missed.map(id => `<div class="phrase-row"><div class="tx">${zhHTML(PH[id].zh, PH[id].py, 'md', 'left')}<span class="fr">${esc(PH[id].fr)}</span></div><button type="button" class="play sm" data-act="say" data-id="${id}" data-live="1" aria-label="Écouter">${I.speakerSm}</button></div>`).join('')}</div>` : ''}
    ${actions}
  </section></div>`;
}

/* ----- Progrès et réglages ----- */
function lastDays(n) { const out = []; const d = new Date(); for (let i = 0; i < n; i++) { out.push(dk(d)); d.setDate(d.getDate() - 1); } return out; }
function heatHTML() {
  const weeks = 18, now = new Date();
  const dow = (now.getDay() + 6) % 7; // lundi = 0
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
    <div class="row between"><span class="note">${active} jour${active > 1 ? 's' : ''} de pratique</span><span class="heat-legend">Moins <i style="background:#E7EAF2"></i><i style="background:#A7E3D3"></i><i style="background:#4CC3A5"></i><i style="background:#0C7D67"></i> Plus</span></div>`;
}
function vProgress() {
  const days = Object.values(S.days);
  const totA = days.reduce((s, d) => s + d.a, 0), totC = days.reduce((s, d) => s + d.c, 0), totS = days.reduce((s, d) => s + d.s, 0);
  const week = lastDays(7).map(k => S.days[k]).filter(Boolean);
  const w = week.reduce((acc, d) => { acc.s += d.s; acc.t += d.t; acc.n += d.n; acc.a += d.a; acc.c += d.c; Object.entries(d.miss || {}).forEach(([id, c]) => { acc.miss[id] = (acc.miss[id] || 0) + c; }); return acc; }, { s: 0, t: 0, n: 0, a: 0, c: 0, miss: {} });
  const missTop = Object.entries(w.miss).filter(([id]) => PH[id]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const voices = TTS.zhList;
  return `<div class="screen">
  <header class="page-head"><span class="wm" aria-hidden="true">进</span><h1>Progrès</h1><p>Niveau ${level()} · ${fmt(S.xp)} XP</p></header>
  <section class="body">
    <div class="stats">
      <div class="stat"><b style="color:#C2410C">${streak()} j</b><small>jours d'affilée</small></div>
      <div class="stat"><b style="color:var(--jade)">${ALL_IDS.filter(mastered).length} / ${ALL_IDS.length}</b><small>phrases maîtrisées</small></div>
      <div class="stat"><b style="color:#1D4ED8">${totA ? pct(totC, totA) + ' %' : '—'}</b><small>de bonnes réponses</small></div>
      <div class="stat"><b style="color:#B87800">${totS}</b><small>session${totS > 1 ? 's' : ''} au total</small></div>
    </div>
    <div class="card flat"><h2>Régularité</h2>${heatHTML()}</div>
    <div class="card flat"><div class="row between"><h2>Bilan de la semaine</h2><span class="note">7 derniers jours</span></div>
      <div class="stats">
        <div class="stat" style="box-shadow:none;background:var(--paper)"><b>${w.s}</b><small>session${w.s > 1 ? 's' : ''}</small></div>
        <div class="stat" style="box-shadow:none;background:var(--paper)"><b>${w.t} min</b><small>de pratique</small></div>
        <div class="stat" style="box-shadow:none;background:var(--paper)"><b>${w.n}</b><small>nouvelles phrases</small></div>
        <div class="stat" style="box-shadow:none;background:var(--paper)"><b>${w.a ? pct(w.c, w.a) + ' %' : '—'}</b><small>de réussite</small></div>
      </div>
      <span style="font-size:14px;font-weight:800">Phrases que tu oublies le plus</span>
      ${missTop.length ? `<div>${missTop.map(([id, c]) => `<div class="list-row"><div class="tx">${zhHTML(PH[id].zh, PH[id].py, 'sm', 'left')}<small>${esc(PH[id].fr)} · ratée ${c} fois</small></div><button type="button" class="play sm" data-act="say" data-id="${id}" data-live="1" aria-label="Écouter">${I.speakerSm}</button></div>`).join('')}</div>
        <button type="button" class="btn btn-ghost btn-sm" data-act="express-week">${I.loop}Réviser ces phrases</button>` : '<p class="note" style="margin:0">Aucune erreur cette semaine, ou pas encore assez d\'exercices.</p>'}
    </div>
    <div class="card flat"><h2>Évaluations</h2>
      ${SITUATIONS.map(s => { const st = S.sits[s.id]; return `<div class="list-row"><div class="tx"><b style="font-size:14px">${esc(s.nom)}</b><small>${st && st.placed ? 'Validée au test de positionnement' : st && st.best !== undefined ? `Meilleur score ${pct(st.best, 1)} % · ${st.attempts} essai${st.attempts > 1 ? 's' : ''}` : 'Test pas encore passé'}</small></div>${st && st.passed ? `<span style="color:var(--jade)">${I.check}</span>` : ''}</div>`; }).join('')}
      ${S.exam ? `<div class="list-row"><div class="tx"><b style="font-size:14px">Examen du palier 1</b><small>Meilleur score ${pct(S.exam.best, 1)} %</small></div></div>${Object.entries(S.exam.skills || {}).map(([k, v]) => `<div class="skill"><div class="row between"><b style="font-size:13px">${esc(k)}</b><span class="note">${v.ok} / ${v.n}</span></div><span class="bar"><i style="width:${pct(v.ok, v.n)}%"></i></span></div>`).join('')}` : ''}
    </div>
    <div class="card flat"><h2>Réglages</h2>
      <label class="field" for="set-name">Ton prénom<input id="set-name" data-set="name" value="${esc(S.name)}" autocomplete="given-name"></label>
      <label class="field" for="set-voice">Voix chinoise
        ${voices.length ? `<select id="set-voice" data-set="voice">${voices.map(v => `<option value="${esc(v.name)}" ${TTS.zh && TTS.zh.name === v.name ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select>` : `<span class="note" style="font-weight:500">Aucune voix chinoise trouvée sur cet appareil. Sur iPhone : Réglages › Accessibilité › Contenu énoncé › Voix › Chinois (Chine continentale), puis télécharge une voix.</span>`}
      </label>
      <label class="field" for="set-rate">Vitesse de lecture<select id="set-rate" data-set="rate">${[[0.7, 'Lente'], [0.85, 'Posée (conseillée)'], [1, 'Normale']].map(([v, l]) => `<option value="${v}" ${S.settings.rate === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <button type="button" class="btn btn-ghost btn-sm" data-act="say-text" data-t="你好！很高兴认识你。">${I.speakerSm}Tester la voix</button>
    </div>
    <div class="card flat"><h2>Sauvegarde</h2>
      <p class="note" style="margin:0">Ta progression est gardée sur ce téléphone. Copie ta sauvegarde de temps en temps et colle-la dans tes notes, pour pouvoir la restaurer en cas de problème.</p>
      <button type="button" class="btn btn-ghost btn-sm" data-act="export">Copier ma sauvegarde</button>
      <label class="field" for="import-box">Restaurer une sauvegarde<textarea id="import-box" placeholder="Colle ici le code de ta sauvegarde"></textarea></label>
      <button type="button" class="btn btn-ghost btn-sm" data-act="import">Restaurer</button>
      <button type="button" class="btn btn-sm" style="background:var(--ko-soft);color:var(--ko)" data-act="reset">Tout réinitialiser</button>
      <p class="note" style="margin:0;text-align:center">Xué ${VERSION}</p>
    </div>
  </section>${nav('progress')}</div>`;
}

/* ----- Écoute mains libres ----- */
function listenIds() {
  const ids = learnedIds();
  const due = new Set(dueIds());
  return ids.sort((a, b) => (due.has(b) - due.has(a)) || (S.cards[a].iv - S.cards[b].iv)).slice(0, 40);
}
function vListen() {
  const id = L.ids[L.i % L.ids.length], p = PH[id];
  return `<div class="screen no-nav dark">
  <header class="band dark c-bleu short"><span class="wm" aria-hidden="true">听</span>
    <div class="topbar"><button type="button" class="icon-btn" data-act="listen-stop" aria-label="Arrêter l'écoute">${I.close}</button><span class="grow"></span><span class="counter tnum" style="color:#C9D3E6">${L.count} écoutée${L.count > 1 ? 's' : ''}</span></div>
    <div class="kind"><span class="lbl">Écoute mains libres</span><h1>Écoute, répète, comprends</h1><p>Chinois, pause pour répéter, puis traduction.</p></div></header>
  <section class="listen-card" aria-live="polite"><span class="phase">${esc(L.phase || 'Prêt')}</span>${zhHTML(p.zh, p.py, sizeFor(p.zh), 'on-dark')}<span class="fr">${L.phase === 'Traduction' || !L.playing ? esc(p.fr) : ''}</span></section>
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
    const id = L.ids[L.i % L.ids.length];
    L.phase = 'Écoute'; render();
    await TTS.speak(PH[id].zh); if (!alive()) return;
    L.phase = 'Répète'; render();
    await wait(Math.max(2600, tokens(PH[id].zh, '').length * 520)); if (!alive()) return;
    L.phase = 'Traduction'; render();
    await TTS.speak(PH[id].fr, { lang: 'fr' }); if (!alive()) return;
    await wait(1200); if (!alive()) return;
    L.i++; L.count++; today().l = (today().l || 0) + 1; save();
  }
}
function listenStart() { if (!L) return; L.playing = true; L.token++; listenLoop(L.token); }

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

/* ---------------- Actions ---------------- */
const ACT = {
  nav: el => { if (view === 'run' && R && !R.finished) return quitRun(); go(el.dataset.v); },
  'open-sit': el => { curSid = el.dataset.id; go('sit'); },
  start: el => startRun(el.dataset.v, { sid: el.dataset.id }),
  'welcome-start': () => { S.onboard = true; S.placement = 'skipped'; save(); go('home'); },
  quit: () => quitRun(),
  say: el => sayId(el.dataset.id),
  'say-slow': el => sayId(el.dataset.id, true),
  'say-text': el => TTS.speak(el.dataset.t, el.dataset.slow ? { rate: 0.6 } : {}),
  learned: () => {
    const it = R.queue[R.i];
    if (!learned(it.id)) { introduce(it.id); R.newIds.push(it.id); today().n++; addXP(10); save(); }
    nextItem();
  },
  reveal: () => { const it = R.queue[R.i]; it.revealed = true; render(); sayId(it.id); },
  grade: el => { const it = R.queue[R.i], g = +el.dataset.g; grade(it.id, g); answered(g > 0); if (g === 0) R.missIds.push(it.id); save(); nextItem(); },
  choose: el => chooseOpt(+el.dataset.i),
  tile: el => { const it = R.queue[R.i]; const k = el.dataset.k; if (!it.picked.some(x => String(x) === k)) { it.picked.push(k); const t = it.tiles.find(t => String(t.k) === k); render(); TTS.speak(t.zh); } },
  untile: el => { const it = R.queue[R.i]; const k = el.dataset.k; it.picked = it.picked.filter(x => String(x) !== k); render(); },
  check: () => checkOrder(),
  dchoose: el => dialogChoose(+el.dataset.i),
  tr: el => { const it = R.queue[R.i]; const e = it.log[+el.dataset.i]; if (e) { e.fr = true; render(); } },
  next: () => nextItem(),
  'express-missed': () => startRun('express', { ids: [...new Set(R.results.filter(r => !r.ok && r.id).map(r => r.id))].filter(learned).slice(0, 8) }),
  'express-week': () => { const miss = {}; lastDays(7).forEach(k => Object.entries((S.days[k] || {}).miss || {}).forEach(([id, c]) => { miss[id] = (miss[id] || 0) + c; })); startRun('express', { ids: Object.keys(miss).filter(learned).sort((a, b) => miss[b] - miss[a]).slice(0, 5) }); },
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
    if (!code) return toast('Colle d\'abord le code de ta sauvegarde.');
    let data; try { data = JSON.parse(decodeURIComponent(escape(atob(code)))); } catch (e) { return toast('Ce code ne ressemble pas à une sauvegarde Xué.'); }
    if (!data || data.v !== 1 || typeof data.cards !== 'object') return toast('Ce code ne ressemble pas à une sauvegarde Xué.');
    confirmModal('Restaurer cette sauvegarde ?', 'Ta progression actuelle sera remplacée par celle de la sauvegarde.', 'Restaurer', () => { S = Object.assign(fresh(), data, { settings: Object.assign(fresh().settings, data.settings || {}) }); save(); TTS.load(); toast('Sauvegarde restaurée.'); go('home'); });
  },
  reset: () => confirmModal('Tout réinitialiser ?', 'Toute ta progression sera effacée de ce téléphone. Copie ta sauvegarde avant si tu veux pouvoir revenir en arrière.', 'Tout effacer', () => { S = fresh(); save(); R = null; go('welcome'); }, true),
  'modal-ok': () => { const f = modalOk; closeModal(); if (f) f(); },
  'modal-cancel': () => closeModal()
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const f = ACT[el.dataset.act]; if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-set]'); if (!el) return;
  const k = el.dataset.set;
  if (k === 'name') S.name = el.value.trim().slice(0, 30);
  if (k === 'voice') { S.settings.voice = el.value; TTS.load(); TTS.speak('你好！'); }
  if (k === 'rate') { S.settings.rate = +el.value; TTS.speak('谢谢！'); }
  save();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('modal')) closeModal(); });

/* ---------------- Démarrage ---------------- */
view = S.onboard ? 'home' : 'welcome';
render(true);
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* hors ligne indisponible */ });
  let reloaded = false;
  const hadController = !!navigator.serviceWorker.controller; // première visite : pas de rechargement
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded || !hadController) return; reloaded = true;
    if (view === 'run' || view === 'listen') { window.__updateReady = true; return; }
    location.reload();
  });
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (view === 'home' || view === 'progress')) render(); });
