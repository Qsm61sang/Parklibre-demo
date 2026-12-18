# Contrôle des disponibilités — 2026-12-18T01:16:21.789Z

Les 15 URL ont répondu en HTTP 200 pour 22 secteurs. Le contrôle porte sur les flux et les règles de ParkLibre. Il ne vérifie pas sur place le nombre de véhicules.

- Lille et Strasbourg demandent en priorité une vérification du fuseau horaire auprès des producteurs. Ne pas décaler les heures automatiquement. À Poitiers, refaire une mesure à distance du cycle de publication et examiner le flux partiel.
- Bordeaux présente 45 relevés expirés. Orléans Métropole inclut des sites sans date et au moins un dépassement de capacité à Olivet. Maintenir ces chiffres hors des recommandations.
- À Rennes, les huit parcs relais sont signalés fermés lors du contrôle nocturne. Recontrôler en journée. Les annonces Citédia et celles d’Aix-Marseille-Provence restent à confirmer.

Les colonnes de dates peuvent recouper les statuts. Les nombres entre parenthèses renvoient aux sources en bas de page. Reproduire avec Node 24 et curl récent en lançant `node tests/audit-villes.mjs` depuis la racine.

| Secteur | Lignes | Comptages récents | Expirés | Futurs | Sans date | Autres statuts et alertes | État du flux |
|---|---:|---:|---:|---:|---:|---|---|
| Nantes (1, 2) | 48 | 29 | 0 | 0 | 0 | 2 inconnu, 1 fermé, 16 restreint | lu |
| Bordeaux (3) | 100 | 52 | 45 | 0 | 0 | 45 inconnu, 3 fermé | lu |
| Lille (4) | 29 | 0 | 0 | 29 | 0 | 29 inconnu, avance max. 52 min | lu |
| Cassis (5, 15) | 5 | 0 | 0 | 0 | 0 | 5 à confirmer | lu |
| Aubagne (5, 15) | 1 | 0 | 0 | 0 | 0 | 1 à confirmer | lu |
| Sénas (5, 15) | 1 | 0 | 0 | 0 | 0 | 1 à confirmer | lu |
| La Ciotat (5, 15) | 5 | 0 | 0 | 0 | 0 | 1 inconnu, 4 à confirmer | lu |
| Aix-en-Provence (5, 15) | 16 | 0 | 0 | 0 | 0 | 12 inconnu, 4 à confirmer | lu |
| Marseille (5, 15) | 33 | 0 | 0 | 0 | 0 | 9 inconnu, 24 à confirmer | lu |
| La Rochelle (6) | 10 | 10 | 0 | 0 | 0 | — | lu |
| Orléans (7) | 31 | 20 | 0 | 0 | 8 | 10 inconnu, 1 fermé, capacité dépassée | lu |
| Olivet (7) | 2 | 0 | 0 | 0 | 0 | 2 inconnu, capacité dépassée | lu |
| Fleury-les-Aubrais (7) | 4 | 1 | 0 | 0 | 3 | 3 inconnu | lu |
| La Chapelle-Saint-Mesmin (7) | 1 | 1 | 0 | 0 | 0 | — | lu |
| Saint-Jean-de-Braye (7) | 2 | 2 | 0 | 0 | 0 | — | lu |
| Saint-Jean-de-la-Ruelle (7) | 2 | 2 | 0 | 0 | 0 | — | lu |
| Poitiers (8) | 7 | 0 | 0 | 7 | 0 | 7 inconnu, avance max. 2 min | partiel |
| Grenoble (9) | 17 | 15 | 0 | 0 | 0 | 2 inconnu | lu |
| Lyon (10) | 31 | 31 | 0 | 0 | 0 | — | lu |
| Rennes Citédia (11, 14) | 10 | 0 | 0 | 0 | 0 | 1 inconnu, 9 à confirmer | lu |
| Rennes (12) | 8 | 0 | 0 | 0 | 0 | 8 fermé | lu |
| Strasbourg (13) | 36 | 0 | 0 | 36 | 0 | 36 inconnu, avance max. 54 min | lu |

Instantané des réponses reçues depuis cet environnement. Les caches intermédiaires peuvent renvoyer des données anciennes. Un échec ici ne prouve pas une panne chez le fournisseur. Les valeurs sont des lignes avant regroupement sur la carte, incluant les emplacements de secours sans date. Seuls les statuts disponibles ou complets de 15 minutes au plus comptent comme comptages récents. Les annonces à confirmer sont exclues. Les secteurs peuvent se chevaucher, notamment autour d’Orléans.

1. [data.nantesmetropole.fr](https://data.nantesmetropole.fr/api/explore/v2.1/catalog/datasets/244400404_parkings-publics-nantes-disponibilites/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 01:16:23 GMT
2. [data.nantesmetropole.fr](https://data.nantesmetropole.fr/api/explore/v2.1/catalog/datasets/244400404_parcs-relais-nantes-metropole-disponibilites/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
3. [datahub.bordeaux-metropole.fr](https://datahub.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets/st_park_p/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
4. [data.lillemetropole.fr](https://data.lillemetropole.fr/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=mel_mobilite_et_transport:parking&outputFormat=application/json&srsName=EPSG:4326) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
5. [data.ampmetropole.fr](https://data.ampmetropole.fr/api/explore/v2.1/catalog/datasets/disponibilites-des-places-de-parkings/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
6. [parklibre-5rj.pages.dev](https://parklibre-5rj.pages.dev/larochelle.json) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
7. [data.orleans-metropole.fr](https://data.orleans-metropole.fr/api/explore/v2.1/catalog/datasets/om-mobilite-parcs-stationnement/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
8. [data.grandpoitiers.fr](https://data.grandpoitiers.fr/data-fair/api/v1/datasets/mobilites-stationnement-des-parkings-en-temps-reel/lines?size=100) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
9. [data.mobilites-m.fr](https://data.mobilites-m.fr/api/dyn/parking/json) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
10. [download.data.grandlyon.com](https://download.data.grandlyon.com/files/rdata/lpa_mobilite.donnees/parking_temps_reel.json) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
11. [data.rennesmetropole.fr](https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/export-api-parking-citedia) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
12. [data.rennesmetropole.fr](https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/tco-parcsrelais-star-etat-tr/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
13. [data.strasbourg.eu](https://data.strasbourg.eu/api/explore/v2.1/catalog/datasets/occupation-parkings-temps-reel/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
14. [data.rennesmetropole.fr](https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/export-api-parking-citedia/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 01:16:22 GMT
15. [data.ampmetropole.fr](https://data.ampmetropole.fr/api/explore/v2.1/catalog/datasets/disponibilites-des-places-de-parkings) — HTTP 200 · Fri, 18 Dec 2026 01:16:25 GMT

## Vérification des horloges le 18 décembre 2026

Deux lectures à 01 h 17 min 29 s et 01 h 18 min 08 s UTC ont renvoyé les mêmes heures de mesure. Les références ci-dessous sont celles de la première lecture. Les numéros renvoient aux liens de cet audit.

| Flux | Heure de mesure UTC | Référence UTC | Constat |
|---|---|---|---|
| Lille (4) | 02 h 08 | Lot WFS à 01 h 17 min 29 s | 29 lignes en avance |
| Strasbourg (13) | 02 h 09 min 30 s | Réponse HTTP à 01 h 17 min 29 s | 36 lignes en avance |
| Poitiers (8) | 01 h 23 min 42 à 44 s | Mise à jour à 01 h 17 min 16 s | 9 lignes en avance dont 7 localisables |

La date HTTP borne la réponse de Strasbourg. Elle peut être inaccessible au navigateur selon les règles CORS. À Poitiers, GARE EFFIA et CORDELIERS sont sans coordonnées dans le champ utilisé par la carte. Cela explique le flux partiel indépendamment des dates.

Les heures portent un suffixe UTC explicite. Aucune preuve ne permet de soustraire une heure ni de remplacer l’heure de mesure par celle du téléchargement. Conserver la disponibilité inconnue. Demander aux producteurs de préciser la convention de mesure, la gestion de l’heure d’été et la synchronisation avec la publication avant toute conversion.

Le test local `node tests/horloges-villes.mjs` rejoue ces horaires avec des capacités fictives. Il vérifie le refus, la reprise avec une publication cohérente, les fuseaux explicites et la limite de quinze minutes. Il ne prouve pas une correction des flux externes.

## Sources alternatives examinées le 18 décembre 2026

Aucun flux de remplacement validé pendant cette vérification. Les résultats décrivent les réponses observées et peuvent évoluer. Les capacités et les dates de modification des fiches ne constituent pas des mesures de disponibilité.

### Lille

La [fiche MEL sur data.gouv.fr](https://www.data.gouv.fr/datasets/disponibilite-temps-reel-des-parkings-mel-3) propose plusieurs accès. La [collection OGC GeoServer](https://data.lillemetropole.fr/geoserver/ogc/features/v1/collections/mel_mobilite_et_transport:parking/items?f=json&limit=100) a renvoyé 29 lignes avec la même heure de mesure que le WFS, 02 h 08 UTC, encore future à 01 h 22 UTC. Les deux autres liens OGC sous /data/ogcapi ont répondu HTTP 404 avec les paramètres f=json et limit=100. Changer de format ne résout donc pas le problème constaté.

Le [flux ilévia des parcs relais](https://data.lillemetropole.fr/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=dsp_ilevia:parking_relais&outputFormat=application/json&srsName=EPSG:4326) contient 12 fiches. Le champ nb_places_dispo était nul sur les 12. Recontrôler pendant les horaires de service. Ne jamais convertir une valeur absente en zéro.

### Strasbourg

L’[annuaire municipal](https://data.strasbourg.eu/api/explore/v2.1/catalog/datasets/parkings/records?limit=100) contient 39 fiches avec un champ idsurfs renseigné, dont 34 avec un champ websiteurl renseigné. Il ne contient pas de compteur en direct. La [fiche Parcus Austerlitz](https://www.parcus.com/parkings/austerlitz/) distingue explicitement places libres et capacité mais la page consultée ne donne pas d’heure de mesure associée au chiffre. Impossible de vérifier son âge ou son indépendance par rapport au flux municipal.

Piste utile en cas de panne du flux municipal — proposer un lien vers la fiche de l’exploitant après vérification de la correspondance par identifiant, nom et adresse et validation du domaine. Ne pas recopier le chiffre affiché dans les recommandations.

### Poitiers

La [fiche nationale](https://www.data.gouv.fr/datasets/mobilite-stationnement-des-parkings-en-temps-reel) renvoie au jeu Grand Poitiers déjà utilisé. Les 13 lignes du [répertoire des parcs relais](https://data.grandpoitiers.fr/data-fair/api/v1/datasets/parcrelais-45/lines?size=100) décrivent des équipements avec une capacité. Elles ne fournissent pas de comptage horodaté des places libres et ne permettent pas de localiser par simple analogie les parkings manquants.

### Critères pour ajouter un flux

Vérifier la licence de réutilisation, l’accès depuis le navigateur, les limites de requêtes et la correspondance des parkings. Exiger une heure de mesure avec fuseau explicite, cohérente avec la publication et récente de 15 minutes au plus. Contrôler les statuts de fermeture et les capacités sur plusieurs cycles avant de recommander un parking.

## Liens Parcus vérifiés le 18 décembre 2026

Le bouton « Vérifier auprès du parking » ouvre dans un nouvel onglet la fiche officielle de l’exploitant. Il apparaît en ligne lorsque la disponibilité est inconnue, sauf conflit entre relevés simultanés. La liste fixe du module de carte exige une correspondance de l’identifiant, du nom et de la position. Aucun chiffre du site externe n’est importé.

Les dix fiches retenues après comparaison avec l’annuaire municipal sont Austerlitz, P2 Sébastopol, Gare Wodli, Gutenberg, Centre historique Petite France, Bateliers, P3 Wilson, Coubertin, Centre Opéra Broglie et P1 Esplanade. Les pages peuvent indiquer une fermeture. Revoir ces liens en cas de changement de nom ou d’adresse. Europe Wacken présente une adresse différente, Rivetoile un nom différent et Gare courte durée ne présentait pas de comptage exploitable. Danube Bleu n’avait pas de correspondance dans le flux consulté.

Avec le dossier beta servi localement et BASE définie sur son adresse, lancer `node tests/parcus.cjs` pour contrôler les dix correspondances et le parcours mobile sur Austerlitz.

## Extension du 18 décembre 2026

Les correspondances utilisent un identifiant, un nom et une position vérifiés. Les URL sont définies dans le code. Les consultations manuelles ne fournissent aucun chiffre au classement de ParkLibre.

- Lille — quatre fiches [EFFIA](https://www.effia.com/ville/lille) pour République Beaux-Arts, Lille Flandres, Opéra et Nouveau Siècle.
- Bordeaux — six fiches [METPARK](https://www.mtpk.fr/) pour 8 Mai 1945, Centre commercial Mériadeck, Grand Parc, République, Porte de Bordeaux et Gambetta.
- Poitiers — la [rubrique des disponibilités de Grand Poitiers](https://www.grandpoitiers.fr/au-quotidien/deplacements/se-stationner-dans-les-parkings-de-poitiers/liste-des-parkings#c22283) est commune à Blossac Tison, Notre-Dame, Hôtel de Ville, Théâtre, Gare Toumaï et Palais de Justice. Le site annonce une à deux mises à jour par heure. Arrêt minute reste exclu faute de correspondance distincte établie.

Les fiches individuelles EFFIA et METPARK donnent des informations pratiques sans garantie de comptage instantané. Le test tests/parcus.cjs contrôle les correspondances des quatre villes et les parcours mobiles Gambetta et Austerlitz avec des données simulées.

### Bordeaux — estimation voiture de jour, vérification du 18 décembre 2026

- 0,80 € par quart d’heure pendant trois heures à [République](https://www.mtpk.fr/parking/parking-republique/), [Gambetta](https://www.mtpk.fr/parking/parking-gambetta/), [Victoire](https://www.mtpk.fr/parking/parking-victoire/), [8 Mai 1945](https://www.mtpk.fr/parking/parking-8-mai-1945/) et [Victor Hugo](https://www.mtpk.fr/parking/parking-victor-hugo/).
- 0,70 € par quart d’heure pendant trois heures à [Porte de Bordeaux](https://www.mtpk.fr/parking/parking-porte-de-bordeaux/) et [Grand Parc](https://www.mtpk.fr/parking/parking-grand-parc/). Grand Parc est exclu le week-end en raison des deux heures gratuites.
- Ensuite, 0,60 € par quart d’heure pour les sept sites. Le comparateur limite ses estimations aux quarts d’heure entiers, jusqu’à huit heures, entre 7 h et 20 h à Paris, hors jours fériés, remises et abonnements. Par précaution, les estimations expirent le 1er janvier 2027 à minuit à Paris, en attendant une nouvelle vérification.

### Bordeaux — forfait de nuit METPARK

Les sept fiches ci-dessus indiquent 7 € pour un séjour entièrement compris entre 20 h et 7 h, strictement au-delà de 1 h 45 à Victor Hugo, de 2 h 30 à Porte de Bordeaux et Grand Parc, et de 2 h dans les quatre autres parkings. À la durée exacte du seuil ou en dessous, le comparateur laisse le prix inconnu. Même précaution pour les séjours mixtes, les jours fériés et les séjours touchant le week-end à Grand Parc. Les mêmes contrôles de date et d’identité que le jour s’appliquent.

### Strasbourg — dix grilles voiture Parcus vérifiées le 18 décembre 2026

Les fiches individuelles sont accessibles dans le comparateur. Les montants ci-dessous sont en centimes par quart d’heure, par tranches successives.

- Austerlitz et Bateliers appliquent 50 jusqu’à 3 h, 40 jusqu’à 8 h puis 20. Aux Halles P2 Sébastopol et P3 Wilson, la première tranche s’arrête à 2 h.
- Gutenberg et Centre Opéra Broglie appliquent 80. Coubertin applique 40 jusqu’à 4 h puis 30.
- P1 Esplanade applique 40 jusqu’à 1 h 30, 30 jusqu’à 3 h puis 10.
- Petite France offre 30 minutes puis applique 50 jusqu’à 2 h, 40 jusqu’à 5 h puis 10.
- Gare Wodli offre 30 minutes puis facture 180 pour le quart suivant, 60 jusqu’à 2 h, 50 jusqu’à 4 h, 40 jusqu’à 6 h puis 20.

Seuls les séjours en quarts d’heure entiers entre 7 h et 20 h (21 h à P1 Esplanade) sont estimés, hors jours fériés, y compris le 26 décembre. Par précaution, les estimations expirent le 1er janvier 2027, en attendant une nouvelle vérification. Les tests parcus-price couvrent les calculs et les deux vues mobiles avec disponibilités simulées.

### Strasbourg — soirée et nuit du 18 décembre 2026

Les fiches Parcus indiquent deux créneaux distincts. La soirée va de 20 h à 2 h (21 h à P1 Esplanade), la nuit de 2 h à 7 h. Les forfaits sont de 2 € chacun, sauf à Coubertin (4 € chacun) et à Gutenberg et Opéra Broglie (4 € en soirée et 2 € la nuit). Wodli ne publie pas ces forfaits. Pour éviter une estimation excessive si le forfait est un plafond, ParkLibre laisse le prix inconnu quand la grille horaire donnerait moins. Les séjours qui traversent la limite entre deux créneaux sont exclus, y compris à 2 h.

### Lille — voiture sans réservation, vérification du 18 décembre 2026

Seules les durées publiées intégralement comprises entre 7 h et 19 h sont comparées, hors jours fériés et avant le 1er janvier 2027. Les forfaits de soirée dépendent des conditions du parking.

| Fiche EFFIA | 15 min | 30 min | 1 h | 3 h | 6 h |
|---|---:|---:|---:|---:|---:|
| [République](https://www.effia.com/parking/parking-effia-lille-republique-beaux-arts) | 0,90 € | 1,60 € | 2,10 € | 7,00 € | 13,40 € |
| [Opéra](https://www.effia.com/parking/parking-effia-lille-opera) | 1,00 € | 1,70 € | 2,10 € | 6,20 € | 12,40 € |
| [Nouveau Siècle](https://www.effia.com/parking/parking-lille-nouveau-siecle-effia) | 1,00 € | 1,70 € | 2,10 € | 5,70 € | 10,10 € |

Lille Flandres reste sans estimation, la dernière consultation ne permettant pas de confirmer la grille voiture.

### Poitiers — consultation du 18 décembre 2026

La [page de Grand Poitiers](https://www.grandpoitiers.fr/au-quotidien/deplacements/se-stationner-dans-les-parkings-de-poitiers/informations-sur-la-gamme-tarifaire-des-parkings-de-grand-poitiers) renvoie aux PDF de 2025 pour le stationnement horaire et les forfaits. Les estimations prennent en compte chaque quart d’heure commencé. Du lundi au vendredi de 8 h à 19 h, hors jours fériés, pour huit heures maximum, les trois premières heures coûtent 0,50 € par quart, la quatrième 0,40 €, les suivantes 0,30 € à Blossac Tison, Gare Toumaï, Hôtel de Ville et Théâtre. À Notre-Dame, les prix correspondants sont 0,40 €, 1 € et 0,40 €.

Le samedi entre 8 h et 19 h, seuls les séjours gratuits de 90 minutes maximum sont estimés, sauf à Gare Toumaï. Les autres cas restent sans estimation pour éviter de combiner forfaits et gratuité. Palais de Justice ne figure pas dans la grille horaire consultée.

### Renouvellement 2027

Les grilles de Bordeaux, Strasbourg, Lille et Poitiers expirent indépendamment à minuit le 1er janvier 2027 à Paris. Avant de modifier une échéance dans rateExpiry, vérifier les fiches de chaque site de la ville, les exceptions et les jours fériés locaux. Actualiser les prix, les dates affichées, les tests de limite et la version du cache. Les tests poitiers.cjs simulent le comparateur avant et après expiration avec des données de disponibilité fictives.

### Rennes Citédia — tarifs du 18 décembre 2026

Les dix fiches [C-Park](https://www.c-park.fr/parking/) ont été recoupées avec [le jeu de données de Rennes Métropole](https://data.rennesmetropole.fr/explore/dataset/export-api-parking-citedia/). Le lot publié ne date pas chaque compteur. Les prix et distances sont comparables, les disponibilités restent à confirmer. Les parcs relais STAR demeurent séparés.

Neuf grilles couvrent 15, 30, 60, 90, 120, 180 et 240 minutes entièrement de jour (7 h à 21 h) ou de nuit (21 h à 7 h). À Kennedy, les deux sources concordent pour 15 et 30 minutes gratuites et une heure à 0,70 € entre 8 h et 20 h. Après une heure, les montants divergent. La nuit, le flux ne fournit pas de tarif pour Kennedy. Aucune estimation sur ces créneaux, les jours fériés ou à partir du 1er janvier 2027 sans nouveau contrôle.

Le plafond porte sur le séjour entier et écarte les prix inconnus, y compris pour le bouton Proche et les alternatives. En priorité marche avec plafond, le classement utilise les temps IGN si tous les candidats disponibles ont un trajet comparable, sinon la distance à vol d’oiseau. Le prix départage les égalités. Un changement de ville réinitialise le plafond.

### Lyon — contrôle du 18 décembre 2026

Le [flux métropolitain LPA](https://download.data.grandlyon.com/files/rdata/lpa_mobilite.donnees/parking_temps_reel.json) est rapproché de la [grille du 1er octobre 2026](https://www.lpa.fr/wp-content/uploads/2026/10/LPA26_PLAQUETTE-TARIFS26_OCT_BAT3-web.pdf). Les estimations voiture hors abonnement et remise reposent sur le quart d’heure commencé.

- 0,85 € par quart et plafond de nuit de 7,70 € pour Hôtel de Ville de Lyon, Terreaux, Antonin Poncet, Célestins, Cordeliers, Grolée, République, Saint Antoine et Tony Garnier.
- 0,80 € par quart et plafond de nuit de 7,20 € pour Marché Gare – La Confluence, Bonnel Servient, Fosse aux Ours, Les Halles, Croix Rousse, Gros Caillou, Cité Internationale P0 et P2, Berthelot et Hôtel de Ville Villeurbanne.

Le plafond s’applique de 20 h à 9 h, dès 19 h à P0. Les séjours mixtes, jours fériés et départs à partir du 1er janvier 2027 restent sans estimation. Les autres sites du flux sont exclus de ce calcul.

Les fiches de parkings complets proposent jusqu’à deux alternatives selon les critères du comparateur. La marche indiquée utilise le point de référence du classement. La sélection est revérifiée au toucher. Les tests lyon.cjs simulent les changements de disponibilité avec un plafond de 5 € pour 90 minutes.

### Marseille — vérification du 18 décembre 2026

Les données de la [Métropole Aix-Marseille-Provence](https://data.ampmetropole.fr/explore/dataset/disponibilites-des-places-de-parkings/) permettent de rapprocher les noms et coordonnées de cinq parkings des fiches EFFIA de [Monthyon](https://www.effia.com/parking/parking-effia-marseille-monthyon), [Baret Saint-Ferréol](https://www.effia.com/parking/parking-effia-marseille-baret), [Cours Julien](https://www.effia.com/parking/parking-marseille-cours-julien-effia), [Gambetta](https://www.effia.com/parking/parking-effia-marseille-gambetta) et [Corderie](https://www.effia.com/parking/parking-effia-marseille-corderie).

Les tarifs voiture sans réservation sont identiques pour les durées publiées. Les séjours de 15 et 30 minutes sont gratuits. Une heure coûte 2,40 €, trois heures 7,20 €, six heures 11,70 € et douze heures 15,50 €. Aucune interpolation. Les séjours qui passent minuit, les jours fériés et les départs à partir du 1er janvier 2027 restent sans estimation. Les cinq fiches Q-Park consultées ne publiaient pas leurs tarifs horaires. Les comptages marseillais restent à confirmer et ne déclenchent aucune recommandation de place libre.

### Relevés arrivés dans le désordre

Pendant la consultation d’une ville, la carte conserve en mémoire le dernier horodatage valide de chaque parking pendant sa fenêtre de fraîcheur de quinze minutes. Un lot plus ancien ne peut pas rétablir un nombre de places périmé. Le comptage redevient éligible lorsque la source rejoint ou dépasse le dernier horodatage, sous réserve des autres contrôles. Les tests marseille.cjs simulent le retour en arrière, la reprise et l’expiration au retour sur la page.

### Grenoble — contrôle du 18 décembre 2026

Les [données statiques du SMMAG](https://data.mobilites-m.fr/api/findType/json?types=parking) fournissent les prix indicatifs des parkings du [flux de disponibilité](https://data.mobilites-m.fr/api/dyn/parking/json). La comparaison porte sur les durées publiées de 1 h, 3 h et 4 h, entre 9 h et 19 h, hors jours fériés. Treize sites indiquent 2 €, 7 € et 9,50 €. Les Géants indique 0,30 €, 0,90 € et 1,20 €. Chavant indique uniquement 1,70 € pour une heure. Aucun prix n’est déduit pour Vallier-Catane ou Esplanade.

Le PDF de la Métropole couvre les abonnements. Les prix SMMAG n’ont pas pu être confirmés directement chez les exploitants. Ils sont présentés comme indicatifs et expirent au 1er janvier 2027.

La [Métropole](https://www.grenoblealpesmetropole.fr/129-se-garer.htm) annonce trois heures offertes au Stade des Alpes jusqu’au 24 décembre inclus. Pour la période restant après vérification, Estacade, Hoche et Sainte-Claire offrent le stationnement à partir de 19 h les 18 et 19 décembre. Par prudence, aucun calcul pour les séjours dépassant la plage gratuite du Stade ou passant minuit.

Le sélecteur de durée du comparateur en direct reste synchronisé avec celui du comparateur classique. Les tests grenoble.cjs vérifient les filtres à 320 pixels de large, avec des comptages simulés.

### La Rochelle — contrôle du 18 décembre 2026

Les dix parkings automobiles du [flux de l’agglomération](https://opendata.agglo-larochelle.fr/sites/default/files/dataset/5ab/f904f-38c3-4fae-b510-49ce1a60f7bd/od_parking_dispo.csv) sont associés aux deux catégories du [simulateur municipal](https://www.larochelle.fr/vie-quotidienne/stationnement/stationnement-parkings). Les enclos regroupent Encan 1 et 2, Vieux-Port Ouest, Verdun en surface, Cacaud, Maubec, Les Salines et Jean Moulin. Les souterrains sont Verdun et Vieux-Port Sud. Les abonnements Yélo ne sont pas pris en compte.

La page de la Ville affiche 3,10 € pour 2 h dans son tableau. Son simulateur donne 1,90 € pour 2 h le samedi 19 et le lundi 21 décembre 2026 à 9 h. ParkLibre utilise les simulations comme estimations locales, sans envoyer les recherches des utilisateurs. La première heure est gratuite en décembre. Pour 1 h 30, 2 h, 2 h 30, 3 h et 4 h, le simulateur renvoie respectivement 1,10 €, 1,90 €, 2,70 €, 3,50 € et 4,70 €. Pour 7 h et 8 h il renvoie 7,20 € et 8 € en enclos, 7,10 € et 7,90 € en souterrain.

Les estimations de journée sont limitées à 8 h – 20 h en enclos et 8 h – 19 h en souterrain. Les enclos sont gratuits de 20 h à 8 h. En souterrain, ParkLibre applique le forfait de 1 € pour 2 h ou 3 h entièrement dans la plage 19 h – 6 h des soirées du jeudi au dimanche. Les périodes non couvertes, jours fériés et départs à compter du 1er janvier 2027 restent sans estimation.

Les groupes de la carte affichent le statut, le prix estimé pour la durée sélectionnée et la marche depuis le point de référence. Les tests rochelle.cjs utilisent deux comptages simulés à Verdun pour contrôler le budget, la distinction des deux sites et la largeur de la liste à 320 pixels.

### Orléans et Fleury-les-Aubrais — contrôle du 18 décembre 2026

Les [grilles d’Orléans Gestion](https://www.stationnement-orleans.fr/stationnement-dans-les-parkings/tarif-horaire/) ont été rapprochées du [flux de la Métropole](https://data.orleans-metropole.fr/explore/dataset/om-mobilite-parcs-stationnement/). Chaque quart d’heure commencé est dû. Les estimations ordinaires vont jusqu’au 31 décembre 2026, hors jours fériés, remises et abonnements.

- Cathédrale, Cheval Rouge, Halles Châtelet, Halles Charpenterie, Hôtel de Ville et Münster coûtent 2,60 € pour une heure en journée. Carmes, Médiathèque et Saint-Paul coûtent 2,20 €. Le [tarif du soir](https://www.stationnement-orleans.fr/stationnement-dans-les-parkings/nos-offres-et-services/) est de 3 € de 18 h à 5 h, sauf à Saint-Paul. Pas d’estimation pour les séjours mixtes ou les durées ordinaires au-delà de huit heures en journée.
- À Münster en journée et aux deux parkings de la gare des Aubrais, la gratuité concerne les séjours strictement inférieurs à 30 minutes. À 30 minutes, le prix est de 1,40 € à Münster et 0,40 € aux Aubrais. À Münster, les courts séjours du soir restent sans estimation. Le flux attribue l’enclos des Aubrais à EFFIA et ne publie aucun comptage en direct. La fiche tarifaire d’Orléans Gestion identifie bien cet enclos au 16 rue Louis Labonne.
- L’[offre du jeudi](https://www.stationnement-orleans.fr/2026/11/27/une-heure-de-stationnement-offerte-tous-les-jeudis-dans-les-parkings-carmes-et-hotel-de-ville/) à Carmes et Hôtel de Ville est valable jusqu’au 31 janvier 2027. Seule la première heure est confirmée gratuite. Le prix reste inconnu pour un séjour plus long ce jour-là.

Le raccourci de gratuité se limite aux séjours dont le coût total estimé est nul. Son compteur inclut uniquement les parkings avec disponibilité récente. Désactiver le raccourci restaure le plafond précédent. Les tests orleans.cjs utilisent des comptages simulés, dont une fermeture et une absence de comptage.
