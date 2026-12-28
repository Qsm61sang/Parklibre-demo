# Attribution des données statiques ParkLibre

La base dérivée ParkLibre située dans `data/` est mise à disposition sous
[Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Les droits sur les données et le code de l’application suivent leurs conditions respectives.

- © les contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), extraits [Geofabrik](https://download.geofabrik.de/europe/france.html), ODbL 1.0.
- Ville de Paris, Direction de la Voirie et des Déplacements, [stationnement en ouvrage](https://opendata.paris.fr/explore/dataset/stationnement-en-ouvrage/) et [voirie](https://opendata.paris.fr/explore/dataset/stationnement-voie-publique-emplacements/), ODbL 1.0.
- Métropole de Lyon, [inventaire](https://www.data.gouv.fr/datasets/parkings-de-la-metropole-de-lyon), [ouvrages LPA](https://www.data.gouv.fr/datasets/parkings-lyon-parc-auto-de-la-metropole-de-lyon-v2) et [accès LPA](https://www.data.gouv.fr/datasets/acces-des-parkings-lyon-parc-auto-de-la-metropole-de-lyon), [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/).
- Nantes Métropole, [ouvrages](https://www.data.gouv.fr/datasets/parkings-publics-naolib-de-la-ville-de-nantes), [parcs relais](https://www.data.gouv.fr/datasets/parkings-relais-naolib-de-nantes-metropole) et [grilles Naolib](https://www.data.gouv.fr/datasets/tarifs-horaires-des-parkings-publics-et-parkings-relais-naolib-de-nantes-metropole), Licence Ouverte 2.0.

Le manifeste JSON indique les URLs collectées, l’horodatage des extraits OSM, la période Naolib et la date de constitution du lot. Les dates métier des fiches officielles figurent champ par champ lorsqu’elles sont disponibles. La collecte sélectionne les objets de stationnement et transforme les coordonnées, schémas et tarifs selon les règles documentées dans le projet.

## Compléments municipaux du 12 décembre 2026

- [Rennes Métropole, parkings](https://www.data.gouv.fr/datasets/parkings-sur-le-territoire-de-rennes-metropole), ODbL 1.0.
- [Toulouse Métropole, parkings relais](https://www.data.gouv.fr/datasets/parkings-relais-toulouse-metropole), Licence Ouverte 2.0.

Les URL GeoJSON et empreintes SHA-256 des fichiers sources sont dans data/municipal.json.
Cette sélection statique est comprise dans la base dérivée ODbL. La date de collecte ne garantit pas la date de mise à jour des fiches.

## Inventaires du 13 décembre 2026

- [Métropole Aix-Marseille-Provence](https://www.data.gouv.fr/datasets/parkings-de-competence-metropolitaine) · [Licence Ouverte 2.0](https://www.data.gouv.fr/api/1/datasets/63db7fbf54d78e7b9940440e/)
- [Bordeaux Métropole](https://datahub.bordeaux-metropole.fr/explore/dataset/st_park_p/) · [Licence Ouverte](https://datahub.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets/st_park_p)
- [Métropole Européenne de Lille](https://www.data.gouv.fr/datasets/ilevia-parking-relais-2) · [Licence Ouverte 2.0](https://www.data.gouv.fr/api/1/datasets/665fe7424247f7f1529fc8f9/)
- [Montpellier Méditerranée Métropole](https://www.data.gouv.fr/datasets/parkings-en-ouvrage-de-montpellier) · [ODbL 1.0](https://www.data.gouv.fr/api/1/datasets/5f3f9612a0ca851af8d8aef0/)
- [Angers Loire Métropole](https://www.data.gouv.fr/datasets/angers-stationnement) · [ODbL 1.0](https://www.data.gouv.fr/api/1/datasets/5e7eccbe514104d031fbf416/)
- [Saint-Louis Agglomération](https://www.data.gouv.fr/datasets/sla-parkings-publics-communautaires) · [Licence Ouverte 2.0](https://www.data.gouv.fr/api/1/datasets/64c4590a400adc31d72acfea/)
- [Ville de Caen](https://www.data.gouv.fr/datasets/localisation-des-places-de-stationnement-reservees-pmr-voirie-ville-de-caen) · [Licence Ouverte 2.0](https://www.data.gouv.fr/api/1/datasets/6b0a1afd8898a9911f829415/)
- Saint-Étienne · sept points dans index.html (saintEtienneSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Identifiants des nœuds et chemins OSM. [Ville de Saint-Étienne](https://www.saint-etienne.fr/stationnement-pour-les-utilisateurs-occasionnels).
- Tours · 19 points de secours (toursSites), [Tours Métropole Val de Loire](https://data.tours-metropole.fr/explore/dataset/parking-gratuit-tours/), Licence Ouverte 2.0, 4 octobre 2024. Sélection des parkings nommés ouverts à tous.
- Orléans Métropole · 30 points de secours (orleansSites), identifiants, noms, types et coordonnées extraits du [catalogue local](data/regions/orleans.json), Licence Ouverte 2.0.
- Brest métropole · 21 points de secours dans index.html (brestSites), extraits du [catalogue local](data/regions/brest.json), [Brest métropole](https://www.data.gouv.fr/datasets/parkings-5), Licence Ouverte 2.0, inventaire du 15 décembre 2026. Identifiants, noms, coordonnées et restrictions Bibus.
- Rouen et Elbeuf · 9 points de secours dans index.html (rouenSites), extraits du [catalogue local](data/regions/rouen.json), Métropole Rouen Normandie, Licence Ouverte 2.0. Identifiants, noms et coordonnées uniquement.
- Angers · 18 points de secours dans index.html (angersSites), extraits de [la sélection locale](data/regions/angers.json), Angers Loire Métropole, ODbL 1.0. Identifiants, noms et coordonnées uniquement.
- La Rochelle · 18 points de secours, [Ville de La Rochelle](https://www.data.gouv.fr/datasets/lieux-de-stationnement-sur-la-rochelle), Licence Ouverte, extrait du 11 décembre 2026.
- Grenoble · 17 points de secours, [SMMAG](https://www.data.gouv.fr/datasets/parkings-6), ODbL 1.0, extrait du 14 décembre 2026.
- Poitiers · six points de secours, hors arrêt-minute, [Grand Poitiers](https://data.grandpoitiers.fr/datasets/mobilites-stationnement-des-parkings-en-temps-reel), ODbL, extrait du 15 décembre 2026.
- Avignon · cinq points de secours (avignonSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 22 décembre 2026. Vérification avec [Avignon Tourisme](https://avignon-tourisme.com/informations-pratiques/ou-se-garer-a-avignon/).
- Créteil · trois repères du catalogue local (creteilSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0. La Brèche, 21 avril 2022. Brossolette et Joly, 15 janvier 2026. Regroupement Joly – Porte de Brie selon la [Ville de Créteil](https://www.ville-creteil.fr/stationnement-reglemente).
- Nanterre · six points de secours (nanterreSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 22 décembre 2026. Accueil horaire vérifié sur les fiches [SEMNA](https://semna.fr/parkings/).
- Tourcoing · quatre points de secours (tourcoingSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 22 décembre 2026.
- Roubaix · cinq points de secours (roubaixSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 22 décembre 2026. Fiches de [Ville Renouvelée Mobilité](https://villerenouvelee-mobilite.fr/parking-roubaix-tourcoing/).
- Nancy · quatorze points de secours (nancySites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 22 décembre 2026. Vérification avec la [Ville de Nancy](https://www.nancy.fr/services/mobilites-et-stationnements/toutes-nos-offres-de-stationnement).
- Caen · quatre points de secours (caenSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 22 décembre 2026. Vérification avec la [Ville de Caen](https://caen.fr/centre-ville-les-bons-plans-stationnement).
- Mulhouse · cinq points de secours (mulhouseSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 22 décembre 2026. Vérification avec la [Ville de Mulhouse](https://www.mulhouse.fr/deplacements-et-stationnements/stationnement/zones-et-parkings-de-stationnement-et-tarifs-de-stationnement/).
- Besançon · dix points de secours (besanconSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Vérification avec le [guide de Grand Besançon Métropole](https://www.grandbesancon.fr/wp-content/uploads/sites/2/2026/08/2026_07_A5_guide_stationnement_web.pdf).
- Metz · quatorze points de secours (metzSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Fiches de la [Ville de Metz](https://metz.fr/deplacer/stationnement/stationnement_parkings.php).
- Perpignan · six points de secours (perpignanSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Fiches de la [Ville de Perpignan](https://www.mairie-perpignan.fr/proximite-securite/stationnement/parkings).
- Limoges · six points de secours (limogesSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Fiches EFFIA référencées par la [Ville de Limoges](https://www.limoges.fr/pratique/le-stationnement).
- Amiens · cinq points de secours (amiensSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Noms vérifiés auprès d’[Amiens Métropole](https://www.amiens.fr/Vivre-a-Amiens/Mobilite/Le-stationnement/Les-parkings).
- Le Mans · dix points de secours (leMansSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Liens vers les fiches de [Cénovia Park](https://www.cenoviapark.fr/parkings/).
- Clermont-Ferrand · quatre points de secours (clermontSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Vérification auprès de [Clermont Auvergne Métropole](https://www.clermontmetropole.eu/habiter-se-deplacer/deplacement-et-mobilite/en-voiture/stationnement/).
- Nîmes · Trois nœuds de secours (nimesSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Noms recoupés avec la liste de 2022 de [Nîmes Tourisme](https://nimes-tourisme.com/parkings-ou-stationnement/).
- Dijon · Dix points de secours (dijonSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Nœuds et centres de chemins, entrées à vérifier auprès de [Divia](https://information.divia.fr/sinformer/voiture/parkings-en-ouvrage).
- Reims · six points de secours dans index.html (reimsSites), © contributeurs [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, extraction du 21 décembre 2026. Les identifiants sont ceux des chemins OSM. Liens vers Champagne Parc Auto pour vérification.
- [Ville du Havre](https://www.data.gouv.fr/datasets/parcs-de-stationnement-2) · [Licence ODbL](https://data.lehavreseinemetropole.fr/api/v1/datas/16)
- [Eurométropole de Strasbourg](https://data.strasbourg.eu/explore/dataset/parkings/) · [Licence Ouverte (Etalab)](https://data.strasbourg.eu/api/explore/v2.1/catalog/datasets/parkings)
- [Métropole Rouen Normandie](https://data.metropole-rouen-normandie.fr/explore/dataset/parkings-en-ouvrage-metropole-rouen-normandie/) · [Licence Ouverte v2.0](https://data.metropole-rouen-normandie.fr/api/explore/v2.1/catalog/datasets/parkings-en-ouvrage-metropole-rouen-normandie)

Les fiches de licence et les URL d’export sont référencées dans scripts/regions.json.
La licence ODbL du Havre figure dans le champ licence de la fiche du producteur.
Coordonnées du Havre dérivées des polygones EPSG:3950. Aucun prix ni flux de disponibilité
dans ces compléments. Les extraits sont inclus sous data/regions dans l’archive ODbL.

## Compléments du 13 décembre 2026, deuxième collecte

- [Ville d’Antibes](https://www.data.gouv.fr/datasets/parkings-gratuits-a-antibes-juan-les-pins) · Licence Ouverte 2.0. Source : Ville d’Antibes, disponible sur data.gouv.fr, mise à jour du 30/07/2026. Gratuité publiée pour tous, à vérifier sur place.
- [Établissement public national du Mont-Saint-Michel](https://www.data.gouv.fr/datasets/parkings-du-mont-saint-michel-etablissement-public-national-du-mont-saint-michel) · Licence Ouverte 2.0. Syndicat mixte Atoumod, informations de l’Établissement public national du Mont-Saint-Michel. Les points indiquent les entrées, certaines sont réservées.
- [Ville de Saint-Brieuc](https://www.data.gouv.fr/datasets/places-de-parking-pmr-de-la-ville-de-saint-brieuc) · Licence Ouverte. Ville de Saint-Brieuc, emplacements réservés PMR. Les relevés peuvent être anciens. Vérifier la signalisation.

Angers et Rouen conservent leurs fichiers et attributions distincts. Les montants positifs par durée sont extraits des exports ci-dessus, sans garantie de validité tarifaire. Les durées sont converties en minutes. Voir les critères dans audit/README.md.

- [Ville d'Annecy](https://www.data.gouv.fr/datasets/lieux-de-stationnement-parkings-couverts-payants-ville-dannecy) · [Licence Ouverte 2.0](https://www.data.gouv.fr/api/1/datasets/6a16f215e6c3b59bbab4517f/). Inventaire du 2026-05-27. Parkings couverts, sans grille tarifaire.

- [Ville de Soissons](https://www.data.gouv.fr/datasets/localisation-des-parkings-poche-de-stationnement-sur-la-ville-de-soissons) · [Licence Ouverte 2.0](https://www.data.gouv.fr/api/1/datasets/685a99132361b9e7e32098cf/). Inventaire du 2025-06-24. Accès à vérifier sur place.

- [Orléans Métropole](https://data.orleans-metropole.fr/explore/dataset/om-mobilite-parcs-stationnement/) · [Licence Ouverte 2.0](https://data.orleans-metropole.fr/api/explore/v2.1/catalog/datasets/om-mobilite-parcs-stationnement). Parcs et parcs relais, hors dépose-minute. Champs statiques uniquement.

- [Tours Métropole Val de Loire](https://www.data.gouv.fr/datasets/stationnement-pmr-tours-metropole-val-de-loire) · PMR · Licence Ouverte 2.0 · 2026-12-09.

- [Ville de Bayonne](https://www.data.gouv.fr/datasets/stationnement-pmr-selon-le-standard-cnig-accessibilite-bayonne) · PMR · Licence Ouverte 2.0 · 2026-12-09.

- [Mairie de Cannes](https://www.data.gouv.fr/datasets/places-de-stationnement-pmr-2) · PMR · Licence Ouverte 2.0 · 2026-12-01.

- Ville de La Rochelle · Licence Ouverte (fr-lo) · 11 décembre 2026.
  [Inventaire](https://www.data.gouv.fr/datasets/lieux-de-stationnement-sur-la-rochelle)
  et [tarifs](https://www.data.gouv.fr/datasets/tarifs-des-parkings).
  Jointure sur identifiant et nom, exclusion des camping-cars, sélection de trois durées de jour.

- [Orléans Métropole · places réservées PMR](https://www.data.gouv.fr/datasets/places-de-stationnement-pmr-orleans-metropole) · Licence Ouverte 2.0 · 12 décembre 2026.

- [Département de l'Aude](https://www.data.gouv.fr/datasets/aires-de-covoiturage-dans-laude) · Aires de covoiturage · Licence Ouverte 2.0 · 2026-12-12.

- [Direction Départementale des Territoires de Loir-et-Cher](https://www.data.gouv.fr/datasets/aires-de-covoiturage-en-loir-et-cher) · Aires de covoiturage · Licence Ouverte 2.0 · 2026-01-13.

- [Département de l'Hérault](https://www.data.gouv.fr/datasets/aires-de-covoiturage-dans-lherault) · Aires de covoiturage · Licence Ouverte 2.0 · 2026-12-12.

- [Conseil départemental de la Haute-Garonne](https://www.data.gouv.fr/datasets/les-aires-de-covoiturage-en-haute-garonne) · Aires de covoiturage · Licence Ouverte 2.0 · 2026-12-12.

[Jours fériés en France](https://www.data.gouv.fr/datasets/jours-feries-en-france), Licence Ouverte 2.0. [Calendrier métropolitain](https://calendrier.api.gouv.fr/jours-feries/metropole.json), extrait le 13 décembre 2026 pour 2026–2027.

[Département des Côtes d'Armor](https://www.data.gouv.fr/datasets/aires-de-covoiturage-des-cotes-darmor) · Aires de covoiturage · Licence Ouverte 2.0 · extraction du 13 décembre 2026.

Nice · [Base nationale des lieux de stationnement](https://www.data.gouv.fr/datasets/base-nationale-des-lieux-de-stationnement), Point d’accès national transport.data.gouv.fr, ODbL 1.0. Sélection de six noms, identifiants et positions de la ressource du 17 septembre 2025, extraite le 13 décembre 2026.

- [Bordeaux Métropole, exemples de février 2026](https://datahub.bordeaux-metropole.fr/explore/dataset/parkings-tarifs-2026-fevrier/) · Licence Ouverte · consultation du 13 décembre 2026.
- [Ville de Paris, emprises de stationnement](https://opendata.paris.fr/explore/dataset/stationnement-sur-voie-publique-emprises/) · ODbL 1.0 · mesures dérivées dans le rapport de contrôle, le 13 décembre 2026.

### Angers · complément V0.9.7

[Extrait géographique](data/angers-osm.json) © [contributeurs OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0, instantané Overpass du 11/12/2026 à 21:21:20 UTC. Distribution séparée des tuiles. Filtrage des attributs par `scripts/angers-snapshot.py`. Le catalogue Angers Loire Métropole reste distinct. Tarifs et horaires exploitants consultés le 14/12/2026, liens dans les fiches.

## Recharge
Extrait de la [Base nationale IRVE, data.gouv.fr](https://www.data.gouv.fr/datasets/base-nationale-des-irve-data-gouv-infrastructures-de-recharge-pour-vehicules-electriques-donnees-statiques), Licence Ouverte 2.0, consolidation du 17 décembre 2026, ressource 2729b192-40ab-4454-904d-735084dca3a3. Le script tests/import-irve.py sélectionne les stations déclarées en accès libre, non réservées aux deux-roues, avec coordonnées validées. Il regroupe les prises par coordonnées, nom, adresse et indicateur de parking public. Couverture partielle, sans état en temps réel.
Puissances en kW par station et par famille de prises, maximum nominal des points déclarant cette prise. Les valeurs absentes, non positives ou supérieures à 1 000 kW sont écartées. Le seuil exclut les puissances inconnues.
