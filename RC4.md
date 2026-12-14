# ParkLibre RC4 · 14 décembre 2026

Branche v100-rc4 issue de 8f46fa6. Les relevés consultés sont des instantanés. Les compteurs de disponibilité excluent tout relevé futur, incohérent ou de plus de quinze minutes.

## La Rochelle

[Jeu municipal et licence ouverte](https://www.data.gouv.fr/datasets/parking-places-disponibles-en-temps-reel). Le producteur annonce deux à quatre minutes de décalage. Le fichier CSV public renvoie un en-tête CORS autorisant uniquement http://localhost:8080. Le collecteur Python récupère ce fichier public côté serveur toutes les deux minutes. Aucune adresse de destination ni position utilisateur n'est transmise. Les dates sans fuseau sont interprétées en heure de Paris. Les heures locales ambiguës et inexistantes sont écartées.

Depuis la racine du dépôt, après préparation du site, lancer `python3 scripts/larochelle.py /chemin/du/site --loop`. Le serveur doit servir larochelle.json depuis la même origine, sans cache prolongé. Le service worker ne le conserve pas. En cas d'échec de collecte, le dernier fichier reste intact. L'application contrôle l'âge de chaque mesure. Aucun instantané n'est enregistré dans Git. Sans collecteur actif, le direct de La Rochelle ne sera plus alimenté. La prévisualisation Cloud reste temporaire.

Au contrôle, 10 lignes automobiles retenues sur 12. Une ligne sans identifiant et une aire réservée aux camping-cars sont écartées. Les heures d'ouverture restent à vérifier.

## Poitiers et Angers

[Grand Poitiers](https://data.grandpoitiers.fr/datasets/mobilites-stationnement-des-parkings-en-temps-reel), ODbL. Les points doivent être localisables et les valeurs cohérentes avec le taux d'occupation. La mesure doit précéder ou coïncider avec la publication. Le passage du temps ne réhabilite pas une mesure postérieure à sa publication. Deux coordonnées manquantes et sept dates futures au contrôle.

[Angers](https://data.angers.fr/explore/dataset/parking-angers/) déclare le jeu momentanément indisponible malgré 19 lignes. Aucun horodatage individuel. La carte statique est maintenue. Le libellé de suspension est local à Angers.

## Historique et validation

Grenoble rejoint les trois villes de la base SQLite et de la branche observations-rc2. Voir OBSERVATIONS.md pour les licences. L'affichage de prévisions demeure désactivé.

Exécuter `python3 tests/larochelle.py` et `node tests/live-status.mjs`. Définir BASE vers le site préparé puis lancer `RENNES_QUOTA=1 node tests/multi-live.cjs`. Seule la réponse 429 de Rennes est simulée dans cette suite. Les contrôles hors connexion utilisent `ANGERS=1 node tests/restart.cjs`.
