# Xué · chinois au quotidien

Appli perso pour apprendre le chinois du quotidien (caractères simplifiés, pinyin toujours affiché), installable sur iPhone depuis Safari : Partager › « Sur l'écran d'accueil ».

## Contenu
- Palier 1 « Survie » : 8 situations, 192 mots en leçons de 4, 354 phrases d'exemple, un dialogue par situation (`data.js`).
- On apprend des **mots**, qu'on retrouve dans plusieurs phrases et situations. Le pinyin des phrases est calculé à partir des mots (`engine.js`), règles de 一 et 不 comprises.
- Exercices façon Duolingo : sens du mot, choisir le mot, paires, phrase à trous, traduire avec étiquettes (FR→ZH, ZH→FR), écrire ce qu'on entend, tons.
- Prononciation : lecture à voix haute avec reconnaissance vocale, courbe des tons au micro, enregistre-toi et compare.
- Session du jour, mode libre sans limite, révision express, écoute mains libres.
- Sur l'accueil, Evie 老师 (portrait illustré) donne un message de motivation adapté à la progression, en chinois avec pinyin et traduction.
- Toucher un mot pour voir son sens, onglet Lexique (recherche, favoris, copie pour Anki), atelier Nombres et dates (`v2/numbers.js`), 8 mini-histoires (`STORIES` dans `v2/data.js`), badges, rappels calendrier (`rappels/`).
- Évaluations : test de positionnement, test de fin de situation (8/10 pour débloquer la suite), examen de palier (75 %), bilan de la semaine.
- Répétition espacée, XP, niveaux, jours d'affilée, calendrier de régularité.

## Technique
- Site statique (HTML, CSS, JavaScript sans dépendance), hébergé sur GitHub Pages.
- Pour vérifier le contenu après une modification de `data.js` : chaque mot doit exister dans `VOCAB`, et chaque mot doit avoir une phrase d'exemple n'utilisant que des mots déjà vus.
- Progression enregistrée sur l'appareil (localStorage), avec export et import dans l'onglet Progrès.
- Le code de l'appli est dans `v2/`. `sw.js` le met en cache pour l'utiliser hors connexion. **À chaque nouvelle version, changer le numéro `?v=` dans `index.html` et `sw.js`, et `CACHE` dans `sw.js`**, pour que les téléphones se mettent à jour.
- `app.js` et `data.js` à la racine ne servent qu'à faire passer les anciennes pages en cache vers la nouvelle version.
- La voix utilise la synthèse vocale de l'appareil (voix chinoise d'iOS).
