# ParkLibre · observations publiques

Un fichier JSON Lines par ville et jour UTC. Chaque ligne contient dans l’ordre l’identifiant source préfixé, la date source et la date de collecte en millisecondes Unix, le nombre de places libres et la capacité suivie. Un zéro exige un état complet confirmé. Les absences de mesure, fermetures et seuils incertains sont exclus. Ces échantillons irréguliers ne permettent pas de prédire une disponibilité individuelle.

- Grenoble · [comptages SMMAG](https://www.data.gouv.fr/datasets/disponibilite-temps-des-parkings-1) et [inventaire](https://www.data.gouv.fr/datasets/parkings-6). Base dérivée sous [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Identifiant préfixé par Grenoble.
- Nantes Métropole, [parkings publics](https://data.nantesmetropole.fr/explore/dataset/244400404_parkings-publics-nantes-disponibilites/) et [parcs relais](https://data.nantesmetropole.fr/explore/dataset/244400404_parcs-relais-nantes-metropole-disponibilites/). Base dérivée diffusée sous [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- [Bordeaux Métropole](https://datahub.bordeaux-metropole.fr/explore/dataset/st_park_p/), Licence Ouverte. La date source est la modification de la fiche.
- [Métropole de Lyon et Lyon Parc Auto](https://download.data.grandlyon.com/files/rdata/lpa_mobilite.donnees/parking_temps_reel.json), Licence Ouverte.

Les fichiers publics sont conservés dans Git. La purge à 90 jours concerne uniquement la base SQLite locale.
