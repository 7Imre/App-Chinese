/* Fichier de transition : une ancienne page d'accueil gardée en cache charge ce fichier.
   On recharge la page avec une adresse neuve pour obtenir la version actuelle (dossier v2/). */
location.replace('./?u=' + Date.now());
