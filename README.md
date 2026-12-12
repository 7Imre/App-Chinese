# Xué · chinois au quotidien

Appli perso pour apprendre le chinois du quotidien (caractères simplifiés, pinyin toujours affiché), installable sur iPhone depuis Safari : Partager › « Sur l'écran d'accueil ».

## Contenu
- Palier 1 « Survie » : 8 situations, 192 mots en leçons de 4, 354 phrases d'exemple, un dialogue de 5 à 6 répliques par situation (`data.js`).
- On apprend des **mots**, qu'on retrouve dans plusieurs phrases et situations. Le pinyin des phrases est calculé à partir des mots (`engine.js`), règles de 一 et 不 comprises. Quand deux 3e tons se suivent, le premier est souligné en pointillés : il se dit comme un 2e ton (你好 = ní hǎo).
- Exercices façon Duolingo : sens du mot, choisir le mot, paires, phrase à trous, traduire avec étiquettes (FR→ZH, ZH→FR), écrire ce qu'on entend, tons, écrire le pinyin au clavier (tons en option, avec des chiffres ou des accents).
- Prononciation : lecture à voix haute avec reconnaissance vocale, courbe des tons au micro, enregistre-toi et compare.
- Session du jour, mode libre sans limite, révision express, écoute mains libres.
- Accueil : un seul bouton pour la session du jour, et le « chemin des sceaux » qui montre les 8 situations du palier (validées, en cours, à venir).
- Evie 老师 (portrait illustré) donne un message adapté à la progression sur l'accueil, présente chaque nouvelle leçon, réagit à chaque correction et conclut les sessions.
- Toucher un mot pour voir son sens, onglet Lexique (recherche, favoris, copie pour Anki), atelier Nombres et dates (`v2/numbers.js`), 8 mini-histoires (`STORIES` dans `v2/data.js`), badges, rappels calendrier (`rappels/`).
- Évaluations : test de positionnement, test de fin de situation (8/10 pour débloquer la suite), examen de palier (75 %), bilan de la semaine.
- Répétition espacée, XP, niveaux, jours d'affilée, calendrier de régularité.

## Technique
- Site statique (HTML, CSS, JavaScript sans dépendance), hébergé sur GitHub Pages.
- Après une modification de `data.js`, lancer `node scripts/verifier-contenu.js` : il vérifie que chaque mot existe dans `VOCAB` (ou que sa prononciation est donnée avec « 字|pīn »), que chaque mot a une phrase d'exemple n'utilisant que des mots déjà vus, que chaque réplique de dialogue a une seule bonne réponse, etc.
- Les polices (Plus Jakarta Sans, Bricolage Grotesque, licence OFL) sont dans `v2/fonts/` : l'appli n'a plus besoin de Google Fonts et garde sa typographie hors connexion.
- Progression enregistrée sur l'appareil (localStorage). Écran Réglages (roue dentée) : exporter la sauvegarde dans un fichier (menu Partager d'iOS, vers Fichiers ou iCloud Drive) et la restaurer depuis un fichier ; le code à copier reste possible.
- Thème clair ou sombre, ou « comme le téléphone » (Réglages › Apparence).
- Le code de l'appli est dans `v2/`. `sw.js` le met en cache pour l'utiliser hors connexion. **À chaque nouvelle version, changer le numéro `?v=` dans `index.html` et `sw.js`, `CACHE` dans `sw.js` et `VERSION` dans `v2/app.js`**, pour que les téléphones se mettent à jour.
- `app.js` et `data.js` à la racine ne servent qu'à faire passer les anciennes pages en cache vers la nouvelle version.
- La voix utilise la synthèse vocale de l'appareil (voix chinoise d'iOS).
