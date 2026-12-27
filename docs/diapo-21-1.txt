Je veux créer un petit jeu d'arcade 2D appelé « Météore ».

Technique :
- HTML, CSS et JavaScript simples, sans librairie ni installation.
- Le jeu doit s'ouvrir par un double-clic sur index.html : donc pas de modules ES, pas de serveur.
- Trois fichiers : index.html, style.css, game.js.
- Tout est dessiné dans un canvas avec des formes simples, sans images.

Règles du jeu :
- Le joueur pilote un vaisseau en bas de l'écran avec les flèches gauche et droite (et A / D).
- Des météores tombent du haut. Un météore qui touche le vaisseau enlève une vie. 3 vies au départ.
- Des étoiles dorées tombent aussi. En attraper une donne 10 points.
- Toutes les 15 secondes, la difficulté augmente : plus de météores, plus rapides.
- Un fond étoilé qui défile donne une impression de vitesse.

Écrans :
- Titre : « Météore », les règles en une ligne, « Appuie sur Espace pour jouer ».
- En jeu : score et vies en haut à gauche.
- Fin de partie : score, meilleur score (gardé dans le navigateur avec localStorage), « Espace pour rejouer ».

Pour plus tard : à la fin d'une partie, appelle une seule fonction finDePartie(score). On la branchera sur un site web dans un autre projet.

Style : sobre. Fond bleu nuit, vaisseau blanc, météores gris-brun, étoiles dorées.

C'est réussi si je peux ouvrir index.html, jouer une partie complète, perdre, voir mon score et rejouer.

Avant d'écrire du code, propose-moi un plan.
