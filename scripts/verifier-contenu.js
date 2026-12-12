#!/usr/bin/env node
/* Vérifie le contenu de Xué avant une mise en ligne.
   Usage : node scripts/verifier-contenu.js
   Sort avec le code 1 s'il y a une erreur (contenu cassé), 0 sinon. Les avertissements n'empêchent pas la mise en ligne. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..', 'v2');
const ctx = { console };
vm.createContext(ctx);
const src = ['data.js', 'engine.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n');
vm.runInContext(`${src}
this.D = { PALIERS, SITUATIONS, VOCAB, PHRASES, ASTUCES, DIALOGUES, STORIES, ENGINE };`, ctx);
const { SITUATIONS, VOCAB, PHRASES, ASTUCES, DIALOGUES, STORIES, ENGINE } = ctx.D;

const errors = [], warnings = [];
const err = m => errors.push(m), warn = m => warnings.push(m);
const isCJK = c => /[㐀-鿿]/.test(c);
const PUNCT = /^[，。！？、：；,.!?]$/;
const SIT_IDS = SITUATIONS.map(s => s.id);
const sitRank = id => SIT_IDS.indexOf(id);

// 1. Vocabulaire
const order = {};
VOCAB.forEach(([z, p, f, s], i) => {
  if (order[z] !== undefined) err(`VOCAB : « ${z} » est en double.`);
  order[z] = i;
  const n = [...z].filter(isCJK).length, sy = p.trim().split(/\s+/);
  if (n !== sy.length) err(`VOCAB : « ${z} » a ${n} caractère(s) mais ${sy.length} syllabe(s) de pinyin (« ${p} »).`);
  if (!SIT_IDS.includes(s)) err(`VOCAB : « ${z} » a une situation inconnue (${s}).`);
  if (!f) err(`VOCAB : « ${z} » n'a pas de sens en français.`);
});

// Contrôle d'une ligne écrite en mots : tous les mots existent, ou leur prononciation est donnée (« 字|pīn »).
function checkLine(where, str, { maxRank } = {}) {
  const toks = str.trim().split(/\s+/);
  toks.forEach(t => {
    if (PUNCT.test(t) || /^[A-Za-z.]+$/.test(t)) return;
    const [z, ov] = t.split('|');
    if (ov) {
      const n = [...z].filter(isCJK).length, sy = ov.split('_').length;
      if (n !== sy) err(`${where} : « ${t} » a ${n} caractère(s) mais ${sy} syllabe(s).`);
      return;
    }
    if (order[z] === undefined) { err(`${where} : le mot « ${z} » n'est pas dans le VOCAB (ajoute-le ou écris « ${z}|pin_yin »).`); return; }
    if (maxRank !== undefined && sitRank(VOCAB[order[z]][3]) > maxRank) warn(`${where} : « ${z} » vient d'une situation plus loin (${VOCAB[order[z]][3]}).`);
  });
  return ENGINE.parse(str);
}

// 2. Phrases
const ids = new Set();
PHRASES.forEach(([id, s, str, f]) => {
  if (ids.has(id)) err(`PHRASES : l'identifiant ${id} est en double.`);
  ids.add(id);
  if (!SIT_IDS.includes(s)) err(`PHRASES ${id} : situation inconnue (${s}).`);
  if (!f) err(`PHRASES ${id} : pas de traduction.`);
  checkLine(`PHRASES ${id}`, str);
});

// 3. Chaque mot a au moins une phrase d'exemple qui n'utilise que des mots déjà vus (au plus tard dans sa leçon de 4 mots)
VOCAB.forEach(([z]) => {
  const L = ENGINE.LESSON_OF;
  const ex = (ENGINE.BY_WORD[z] || []).map(id => ENGINE.SENTS[id]).filter(st => st.words.every(w => L[w] <= L[z]));
  if (!ex.length) err(`Mot « ${z} » : aucune phrase d'exemple n'utilise seulement des mots déjà vus à ce moment-là.`);
});

// 4. Dialogues
Object.entries(DIALOGUES).forEach(([sid, d]) => {
  if (!SIT_IDS.includes(sid)) err(`DIALOGUES ${sid} : situation inconnue.`);
  const rank = sitRank(sid);
  if (!d.tours || d.tours.length < 2) err(`DIALOGUES ${sid} : il faut au moins 2 répliques.`);
  (d.tours || []).forEach((t, k) => {
    const where = `DIALOGUES ${sid}, réplique ${k + 1}`;
    if (!t.pnj || t.pnj.length !== 2) err(`${where} : la réplique doit être [chinois, français].`);
    else checkLine(where, t.pnj[0]);
    const oks = t.choix.filter(c => c.ok).length;
    if (oks !== 1) err(`${where} : il faut exactement une bonne réponse (il y en a ${oks}).`);
    if (t.choix.length !== 3) warn(`${where} : ${t.choix.length} choix au lieu de 3.`);
    const seen = new Set();
    t.choix.forEach((c, j) => {
      if (c.ref) { if (!ids.has(c.ref)) err(`${where}, choix ${j + 1} : la phrase ${c.ref} n'existe pas.`); }
      else if (c.w) { checkLine(`${where}, choix ${j + 1}`, c.w, { maxRank: rank }); if (!c.f) err(`${where}, choix ${j + 1} : pas de traduction.`); }
      else err(`${where}, choix ${j + 1} : ni « ref » ni « w ».`);
      const key = c.ref || c.w;
      if (seen.has(key)) err(`${where} : le choix « ${key} » apparaît deux fois.`);
      seen.add(key);
    });
  });
});

// 5. Histoires
STORIES.forEach(st => {
  if (!SIT_IDS.includes(st.s)) err(`STORIES ${st.id} : situation inconnue.`);
  st.lignes.forEach(([, w, f], k) => { checkLine(`STORIES ${st.id}, ligne ${k + 1}`, w); if (!f) err(`STORIES ${st.id}, ligne ${k + 1} : pas de traduction.`); });
  (st.questions || []).forEach((q, k) => { if (!(q.a >= 0 && q.a < q.o.length)) err(`STORIES ${st.id}, question ${k + 1} : la bonne réponse n'existe pas.`); });
});

// 6. Astuces
Object.keys(ASTUCES).forEach(k => { if (order[k] === undefined) err(`ASTUCES : « ${k} » n'est pas un mot du VOCAB.`); });

// Résultat
warnings.forEach(m => console.log('Attention : ' + m));
errors.forEach(m => console.log('ERREUR : ' + m));
console.log(`\n${VOCAB.length} mots, ${PHRASES.length} phrases, ${Object.keys(DIALOGUES).length} dialogues (${Object.values(DIALOGUES).reduce((n, d) => n + d.tours.length, 0)} répliques), ${STORIES.length} histoires.`);
console.log(errors.length ? `${errors.length} erreur(s) à corriger.` : 'Contenu OK.');
process.exit(errors.length ? 1 : 0);
