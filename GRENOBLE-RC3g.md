# Grenoble · RC3g · 14 décembre 2026

[Inventaire SMMAG](https://www.data.gouv.fr/datasets/parkings-6) et [comptage SMMAG](https://www.data.gouv.fr/datasets/disponibilite-temps-des-parkings-1), ODbL 1.0. Les liens directs sont ceux de la description du producteur. Le fichier d’exemple de 2023 ne sert pas au direct.

- Exécuter `python3 scripts/grenoble-sites.py` pour régénérer la constante grenobleSites depuis le GeoJSON officiel. Vérifier les différences avant renouvellement. Filtre sur le code INSEE 38185 et les parkings tous publics. 17 identifiants distincts, dont 14 avec URL EFFIA dans l’inventaire.
- Le navigateur récupère [les mesures](https://data.mobilites-m.fr/api/dyn/parking/json) quand Grenoble est sélectionnée. Jointure par identifiant exact. Une absence de clé ne doit pas faire disparaître un site. Une erreur globale retire les conseils.
- Seuls les nombres entiers de 0 à la capacité avec date non future de 15 minutes au plus, total identique, zéro place relais signalée et niveau de service 1, 2 ou 3 sont utilisés. Ce filtrage est une précaution applicative. Le niveau ne sert jamais à déduire un nombre ou une ouverture. Zéro explicite donne « complet ». Les horaires et les prix ne sont pas déduits.
- Vérification avec `node tests/live-status.mjs`, puis BASE pointant sur le site préparé et `RENNES_QUOTA=1 node tests/multi-live.cjs`. Rennes reçoit un 429 de test. Les autres flux sont réels. Le test de redémarrage porte sur les identifiants statiques à Angers.

## Autres pistes

[Saemes](https://www.data.gouv.fr/api/1/datasets/?q=Saemes), [Indigo](https://www.data.gouv.fr/api/1/datasets/?q=Indigo), [Q-Park](https://www.data.gouv.fr/api/1/datasets/?q=Q-Park) et [EFFIA](https://www.data.gouv.fr/api/1/datasets/?q=Effia) ont été recherchés par nom dans le catalogue national. Aucun résultat de cette recherche ne fournit de comptages automobiles actuels pour Paris. Cela ne permet pas de conclure à l’absence d’offres contractuelles. Aucune prise de contact ni souscription.

À Tours, le flux Indigo consulté est daté du 1er décembre, sans coordonnées exploitables. À Angers, le lot indique une date de traitement mais aucune date par mesure. À La Rochelle, le serveur annonce une origine autorisée limitée à localhost:8080. À Poitiers, les mesures examinées sont datées dans le futur. Aucun de ces flux n’est activé dans cette version.
