# Xué · chinois au quotidien

Appli perso pour apprendre le chinois du quotidien (caractères simplifiés, pinyin toujours affiché), installable sur iPhone depuis Safari : Partager › « Sur l'écran d'accueil ».

## Contenu
- Palier 1 « Survie » : 8 situations, 100 phrases, un dialogue par situation (`data.js`).
- Session du jour, mode libre sans limite, révision express, écoute mains libres.
- Évaluations : test de positionnement, test de fin de situation (8/10 pour débloquer la suite), examen de palier (75 %), bilan de la semaine.
- Répétition espacée, XP, niveaux, jours d'affilée, calendrier de régularité.

## Technique
- Site statique (HTML, CSS, JavaScript sans dépendance), hébergé sur GitHub Pages.
- Progression enregistrée sur l'appareil (localStorage), avec export et import dans l'onglet Progrès.
- `sw.js` met l'appli en cache pour l'utiliser hors connexion. **À chaque nouvelle version, changer `CACHE` dans `sw.js`** pour que les téléphones se mettent à jour.
- La voix utilise la synthèse vocale de l'appareil (voix chinoise d'iOS).
