# ParkLibre V0.9.9 bêta — Smart Parking

Base a499ce4. La destination sélectionnée prime sur le GPS dans le comparateur classique, le direct et les résultats proches. Le bouton du comparateur, un nouveau positionnement GPS ou un déplacement à plus de 20 km de la destination annulent ce choix. Le point de référence reste en mémoire. L’historique facultatif existant conserve ses propres règles.

## Flux du 14 décembre 2026

- [Métropole Européenne de Lille](https://data.lillemetropole.fr/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=mel_mobilite_et_transport:parking&outputFormat=application/json&srsName=EPSG:4326), Licence Ouverte 2.0. Les 29 dates reçues étaient futures dans les tests. Aucun décalage appliqué.
- [Métropole Aix-Marseille-Provence](https://data.ampmetropole.fr/explore/dataset/disponibilites-des-places-de-parkings/), Licence Ouverte 2.0. 33 sites de Marseille sur 80 enregistrements métropolitains. L’heure de traitement non zonée doit correspondre à un instant parisien unique à cinq minutes près du traitement UTC déclaré. Exiger aussi TempsReel=True et libres + occupées = capacité. Le producteur signale des vérifications en cours. Les chiffres admissibles sont des annonces à confirmer, exclues des conseils et des places confirmées.
- [Paris](https://opendata.paris.fr/) et [Toulouse](https://data.toulouse-metropole.fr/) restent en mode classique. Les recherches dans les catalogues municipaux et national n’ont pas identifié de flux gratuit utilisable avec identifiant, position, comptage et fraîcheur vérifiables.
- Rennes a renvoyé HTTP 429. Le premier essai multi-ville a échoué. Les nouvelles sources régionales suspendent les appels pendant la session jusqu’au reset_time annoncé (maximum 24 h, repli 15 minutes). Pour reproduire le test de panne sans consommer le quota de Rennes, définir RENNES_QUOTA=1. Les autres flux restent réels.

## Prototype de prévision, hors application

[Archive DiviaPark d’Antoine Augusti](https://www.data.gouv.fr/datasets/historique-de-laffluence-des-parkings-en-ouvrage-diviapark), Licence Ouverte 2.0, données de Dijon. CSV SHA-256 13cdb1eeb11c0ee900a929dc556ae819200caa9583042dc3421dac13882e4f53. Lancer `python3 scripts/forecast-dijon.py data.csv`. Les 13 299 lignes invalides parmi 347 660 sont ignorées. Aucune valeur manquante imputée.

Prévision du taux de remplissage à environ une heure (±10 min), dernière observation de chaque heure de l’archive. Ajouter la variation médiane du même créneau des huit semaines antérieures si quatre couples au moins existent. Comparaison chronologique sur les 56 derniers jours disponibles, fin le 30 juin 2025, avec maintien du dernier taux connu. Erreurs absolues moyennes en points de pourcentage, référence puis modèle.

```
rows 347660 invalid 13299
clemenceau 1187 1.302 1.314
condorcet 1187 3.398 1.927
darcy-liberté 1187 2.354 1.312
dauphine 1187 2.572 1.558
grangier 1187 3.599 2.213
heudelet 1187 0.201 0.207
malraux 1187 0.853 0.664
monge cité de la gastronomie 1187 1.701 1.086
sainte-anne 1187 1.719 1.187
tivoli-berbisey 1187 1.608 1.526
Overall 2025-06-30 08:00:00 11870 1.931 1.299
```

Huit sites améliorés, deux dégradés (Clemenceau et Heudelet). Cette archive ancienne et locale ne permet pas de déduire le nombre de places disponibles aujourd’hui, ni de généraliser aux sept agglomérations. Aucune prévision affichée.

## Reproduction des contrôles

- `node tests/live-status.mjs` pour les règles et la suspension sur erreur 429.
- Avec Playwright, Chromium et WebKit et BASE défini sur un serveur local, `node tests/france-live.cjs` pour le classement à destination sur données de test et `RENNES_QUOTA=1 node tests/multi-live.cjs` pour la carte et les flux.
- `node tests/reliability.cjs` pour les quatre villes statiques et les distances. Aucun test physique.
