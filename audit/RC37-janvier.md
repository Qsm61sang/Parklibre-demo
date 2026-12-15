# Échéances de janvier 2027

Contrôle du 15 décembre 2026 sur la RC37 (72672a8), dates en heure de Paris.
Les échéances de ParkLibre indiquent quand réexaminer ou retirer une information.
La concordance avec une grille existante ne confirme pas son maintien en 2027.

| Ville | Échéances | Concordances | Conflits ou contestations |
|---|---:|---:|---|
| Nantes | 43 | 42 | P+R Haluchère 1 |
| Bordeaux | 5 | 5 | Aucun dans les exemples comparés |
| Paris | 47 | 44 | Lagrange Maubert, rue de Mouzaia, boulevard Pereire |

93 échéances le 1er janvier, puis rue de Mouzaia le 5 et boulevard Pereire le 27.
Les quatre cas signalés sont exclus de la comparaison automatique des prix.
Aucune date ni aucun prix modifié.

- [Nantes](https://data.nantesmetropole.fr/explore/dataset/244400404_parkings-publics-parcs-relais-nantes-metropole-tarification-horaire/) et [data.gouv.fr](https://www.data.gouv.fr/datasets/tarifs-horaires-des-parkings-publics-et-parkings-relais-naolib-de-nantes-metropole) indiquent 2026.
- [Bordeaux](https://datahub.bordeaux-metropole.fr/explore/dataset/parkings-tarifs-2026-fevrier/) publie des exemples. La recherche « parkings tarifs » du catalogue ne signale aucune nouvelle grille.
- [Paris](https://opendata.paris.fr/explore/dataset/stationnement-en-ouvrage/) fournit 125 lignes. Les 83 fiches avec prix et échéance, toutes dates confondues, concordent sur 14 durées chacune, soit 1 162 montants. Ce contrôle inclut des grilles anciennes et ne les réactive pas.

Les trois empreintes initiales concordaient avant extension. La nouvelle empreinte parisienne couvre aussi les prix automobiles à 15, 30 et 90 minutes et de 7 à 12 heures. Les montants moto restent distincts.

Pour rejouer les tests hors ligne, utiliser `python3 tests/price_guard_test.py`.
La veille `python3 scripts/price_guard.py --report` consulte les sources du jour et couvre les 30 prochains jours. Le présent bilan utilise tout janvier en heure locale, y compris le 27 hors de cette fenêtre.
