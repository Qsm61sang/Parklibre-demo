# Disponibilités du 15 décembre 2026

Comparaison des réponses officielles de 11 h 31 et 16 h 52 UTC, code 6d91966.
Les 74 identifiants sont identiques entre les deux séries, sans doublon.
À 16:52:51 UTC, les 74 mesures sont futures. Le normaliseur RC36 ne retourne
aucun compteur, y compris zéro. Cette observation ne permet pas de déduire
une correction de fuseau horaire.

| Source et licence | Clé | Lignes | Heure déclarée UTC | Positions retenues |
|---|---|---:|---|---:|
| [MEL](https://data.lillemetropole.fr/geoserver/ows?service=WFS&request=GetCapabilities) Licence Ouverte | properties.id | 29 | 17:50:00 | 29 |
| [Grand Poitiers](https://data.grandpoitiers.fr/datasets/mobilites-stationnement-des-parkings-en-temps-reel) ODbL | Id | 9 | 16:58:02 à 16:58:05 | 7 |
| [Strasbourg](https://data.strasbourg.eu/explore/dataset/occupation-parkings-temps-reel/) Licence Ouverte | idsurfs | 36 | 17:45:30 | 36 |

Poitiers publie à 16:51:55 UTC. Les ID 5 et 6 sont sans coordonnées exploitables.

## Autres sources consultées vers 16:53 UTC

- WFS MEL, dsp_ilevia:parking_relais. 12 ouverts, 12 valeurs nb_places_dispo nulles, date_modification à 17:51:20 UTC. La couche ville_roubaix:parking décrit 110 objets sans compteur automobile instantané identifié.
- [Strasbourg, parkings](https://data.strasbourg.eu/explore/dataset/parkings/) fournit 39 fiches descriptives sans compteur libre. La date de modification concerne la fiche.
- [Catalogue Grand Poitiers](https://data.grandpoitiers.fr/data-fair/api/v1/datasets?q=stationnement&size=100) et recherche « parking » sans deuxième flux dynamique automobile identifié.

Aucune nouvelle source intégrée. Les licences du tableau concernent uniquement les trois flux principaux.

## Refaire le contrôle

Conserver deux séries de réponses HTTP brutes des URL regionalFeeds de parklibre-live.mjs dans deux dossiers. Nommer chaque fichier Lille, Poitiers ou Strasbourg sans extension. JSON et gzip acceptés. Fournir l’heure UTC de fin de la seconde collecte.

    node scripts/controle-horloges.mjs ancien nouveau 2026-12-15T16:52:51Z

Le résultat décrit les écarts de clés et les mesures futures. Le code de sortie signale une erreur de lecture, une clé absente ou répétée ou un compteur accepté malgré une horloge invalide. Les captures restent locales.
