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
