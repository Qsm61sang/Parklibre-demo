# ParkLibre V1.0 RC1

Version de travail issue de 223192e. Aucun déploiement sur Pages.

## Reproduire les contrôles

- Lancer `node tests/live-status.mjs` pour les règles métier.
- Servir le site sur localhost puis fournir son URL dans BASE. Lancer `node tests/france-live.cjs` (données de test), puis `RENNES_QUOTA=1 node tests/multi-live.cjs` (six sources réelles et réponse 429 simulée pour Rennes).
- Lancer `ANGERS=1 node tests/restart.cjs` pour comparer les identifiants avant et après redémarrage du profil hors connexion.
- Sur iPhone, vérifier le changement de ville après filtrage, le comparateur en paysage, le retour de Plans et la fermeture puis réouverture en mode avion. Vérifier que les recommandations disparaissent hors connexion. Consigner le modèle et la version iOS.

## Historique local

Avec Node 24 récent, exécuter `bash scripts/sample-history.sh` depuis la racine pour un passage toutes les 15 minutes tant que le processus reste actif. La base SQLite locale .collecte/occupation.sqlite est exclue du site et de Git. PL_DB permet un autre chemin. Sauvegarder la base hors de la machine éphémère avant sa suppression.

Seuls les nombres explicites de places libres ou les états complets confirmés sont retenus, avec un horodatage zoné datant de 0 à 15 minutes. Clé unique par ville, identifiant et date source. Purge après 90 jours lors des collectes. Aucun identifiant utilisateur. Les périodes sans mesure ne valent jamais zéro. La sélection exclut les fermetures et certains seuils bas, ce qui peut biaiser une moyenne.

Nantes Métropole (ODbL), Bordeaux Métropole et Lyon Parc Auto via Métropole de Lyon (Licence Ouverte). Les URL sont dans parklibre-live.mjs. À Bordeaux la date désigne la modification de la fiche. Conserver cette distinction lors de toute analyse. Aucun modèle prédictif alimenté en production.
