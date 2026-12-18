# ParkLibre · Audit du 18 décembre 2026

**Décision proposée — poursuivre en préproduction.** Le retour à la carte consomme moins de requêtes. La fraîcheur des données reste le principal risque pour les automobilistes dans plusieurs villes. La branche stable reste inchangée.

## Corrections et vérifications

- Quand la connexion revient au moment où l’onglet redevient visible, deux chargements pouvaient partir ensemble. Sur le scénario simulé de Lyon, Chromium en envoyait deux avant correction. Chromium et WebKit en envoient désormais un chacun. Une actualisation ultérieure reste possible. Le cache de l’application passe à la version 141.
- Le test de panne vérifie séparément le rejet d’un relevé antérieur et l’expiration après quinze minutes. À Olivet, le test distingue désormais un relevé expiré d’un comptage incohérent classé inconnu. Ces deux changements concernent les tests.
- 16 suites locales de calcul et d’intégrité et 41 scripts de test navigateur ont réussi au cours de l’audit, reprises ciblées comprises. Les tests mobiles utilisent Playwright sous Linux.

## Performances locales

Sur trois démarrages avec 100 ms de délai simulé par module, la fin de DOMContentLoaded intervient après 310 à 406 ms sous Chromium et 193 à 225 ms sous WebKit. Cette mesure ne couvre pas le chargement complet des données distantes.

Sur un secteur déjà chargé, le premier changement de zoom prend 124 à 128 ms et les trois suivants 37 à 59 ms. Le niveau 15 affiche 162 parkings et 132 rues. Ces résultats dépendent de la machine de test.

## Avant la mise en production

1. Refaire le contrôle des flux après la levée de la limite HTTP 429 des parcs relais de Rennes. Vérifier les horodatages de Lille, Poitiers et Strasbourg. Garder les relevés futurs exclus des disponibilités.
2. Sur un iPhone réel en préproduction, ouvrir la carte, passer hors ligne, revenir au premier plan avec le réseau et vérifier la reprise et la mise à jour du cache.
3. Vérifier les tarifs arrivant à échéance au changement d’année auprès des villes concernées.

## Contrôle des disponibilités — 2026-12-18T17:20:00.612Z

| Secteur | Lignes | Comptages récents | Expirés | Futurs | Sans date | Autres statuts et alertes | État du flux |
|---|---:|---:|---:|---:|---:|---|---|
| Nantes (1, 2) | 48 | 46 | 0 | 0 | 0 | 1 fermé, 1 restreint | lu |
| Bordeaux (3) | 100 | 51 | 45 | 0 | 0 | 46 inconnu, 3 fermé | lu |
| Lille (4) | 29 | 0 | 0 | 29 | 0 | 29 inconnu, avance max. 54 min | lu |
| Cassis (5, 15) | 5 | 0 | 0 | 0 | 0 | 5 à confirmer | lu |
| Aubagne (5, 15) | 1 | 0 | 0 | 0 | 0 | 1 à confirmer | lu |
| Sénas (5, 15) | 1 | 0 | 0 | 0 | 0 | 1 à confirmer | lu |
| La Ciotat (5, 15) | 5 | 0 | 0 | 0 | 0 | 1 inconnu, 4 à confirmer | lu |
| Aix-en-Provence (5, 15) | 16 | 0 | 0 | 0 | 0 | 12 inconnu, 4 à confirmer | lu |
| Marseille (5, 15) | 33 | 0 | 0 | 0 | 0 | 8 inconnu, 25 à confirmer | lu |
| La Rochelle (6) | 10 | 10 | 0 | 0 | 0 | — | lu |
| Orléans (7) | 31 | 21 | 0 | 0 | 8 | 9 inconnu, 1 fermé, capacité dépassée | lu |
| Olivet (7) | 2 | 1 | 0 | 0 | 0 | 1 inconnu, capacité dépassée | lu |
| Fleury-les-Aubrais (7) | 4 | 1 | 0 | 0 | 3 | 3 inconnu | lu |
| La Chapelle-Saint-Mesmin (7) | 1 | 1 | 0 | 0 | 0 | — | lu |
| Saint-Jean-de-Braye (7) | 2 | 2 | 0 | 0 | 0 | — | lu |
| Saint-Jean-de-la-Ruelle (7) | 2 | 2 | 0 | 0 | 0 | — | lu |
| Poitiers (8) | 7 | 0 | 0 | 7 | 0 | 7 inconnu, avance max. 6 min | partiel |
| Grenoble (9) | 17 | 15 | 0 | 0 | 0 | 2 inconnu | lu |
| Lyon (10) | 31 | 31 | 0 | 0 | 0 | — | lu |
| Rennes Citédia (11, 14) | 10 | 0 | 0 | 0 | 0 | 10 à confirmer | lu |
| Rennes (12) | 0 | 0 | 0 | 0 | 0 | — | lecture impossible |
| Strasbourg (13) | 36 | 0 | 0 | 36 | 0 | 36 inconnu, avance max. 56 min | lu |

Instantané des réponses reçues depuis cet environnement. Les caches intermédiaires peuvent renvoyer des données anciennes. Un échec ici ne prouve pas une panne chez le fournisseur. Les valeurs sont des lignes avant regroupement sur la carte, incluant les emplacements de secours sans date. Seuls les statuts disponibles ou complets de 15 minutes au plus comptent comme comptages récents. Les annonces à confirmer sont exclues. Les secteurs peuvent se chevaucher, notamment autour d’Orléans.

1. [data.nantesmetropole.fr](https://data.nantesmetropole.fr/api/explore/v2.1/catalog/datasets/244400404_parkings-publics-nantes-disponibilites/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 17:20:02 GMT
2. [data.nantesmetropole.fr](https://data.nantesmetropole.fr/api/explore/v2.1/catalog/datasets/244400404_parcs-relais-nantes-metropole-disponibilites/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 17:20:01 GMT
3. [datahub.bordeaux-metropole.fr](https://datahub.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets/st_park_p/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 17:20:01 GMT
4. [data.lillemetropole.fr](https://data.lillemetropole.fr/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=mel_mobilite_et_transport:parking&outputFormat=application/json&srsName=EPSG:4326) — HTTP 200 · Fri, 18 Dec 2026 17:20:01 GMT
5. [data.ampmetropole.fr](https://data.ampmetropole.fr/api/explore/v2.1/catalog/datasets/disponibilites-des-places-de-parkings/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 17:20:04 GMT
6. [parklibre-5rj.pages.dev](https://parklibre-5rj.pages.dev/larochelle.json) — HTTP 200 · Fri, 18 Dec 2026 17:20:01 GMT
7. [data.orleans-metropole.fr](https://data.orleans-metropole.fr/api/explore/v2.1/catalog/datasets/om-mobilite-parcs-stationnement/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 17:20:02 GMT
8. [data.grandpoitiers.fr](https://data.grandpoitiers.fr/data-fair/api/v1/datasets/mobilites-stationnement-des-parkings-en-temps-reel/lines?size=100) — HTTP 200 · Fri, 18 Dec 2026 17:20:01 GMT
9. [data.mobilites-m.fr](https://data.mobilites-m.fr/api/dyn/parking/json) — HTTP 200 · Fri, 18 Dec 2026 17:20:02 GMT
10. [download.data.grandlyon.com](https://download.data.grandlyon.com/files/rdata/lpa_mobilite.donnees/parking_temps_reel.json) — HTTP 200 · Fri, 18 Dec 2026 17:20:01 GMT
11. [data.rennesmetropole.fr](https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/export-api-parking-citedia) — HTTP 200 · Fri, 18 Dec 2026 17:20:01 GMT
12. [data.rennesmetropole.fr](https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/tco-parcsrelais-star-etat-tr/records?limit=100) — HTTP 429 · Fri, 18 Dec 2026 17:20:02 GMT
13. [data.strasbourg.eu](https://data.strasbourg.eu/api/explore/v2.1/catalog/datasets/occupation-parkings-temps-reel/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 17:20:01 GMT
14. [data.rennesmetropole.fr](https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/export-api-parking-citedia/records?limit=100) — HTTP 200 · Fri, 18 Dec 2026 17:20:02 GMT
15. [data.ampmetropole.fr](https://data.ampmetropole.fr/api/explore/v2.1/catalog/datasets/disponibilites-des-places-de-parkings) — HTTP 200 · Fri, 18 Dec 2026 17:20:04 GMT
