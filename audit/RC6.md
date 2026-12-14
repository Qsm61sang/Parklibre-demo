# RC6 · tarifs et horaires · 14 décembre 2026

Référence 2393ca4. Branche de démonstration v100-rc6.

## Paris

Le [registre de contrôle](RC6-paris.csv) réunit les 17 pages Saemes relues. Douze horaires continus précisent les jours. Trois horaires restreints remplacent le libellé municipal 24 h/24. Le comparateur écarte les séjours dépassant la plage indiquée lorsque l’heure est saisie. À Reuilly-Diderot il tient aussi compte du dimanche et des jours fériés nationaux lorsque la date est saisie. Les jours de Mairie du 17e restent à vérifier.

Pour Hôtel de Ville, l’avis de fermeture technique prime sur l’horaire habituel. Le marqueur, le favori et la source restent accessibles. Le classement et les itinéraires de cette fiche sont suspendus jusqu’à vérification manuelle de la réouverture. Le tarif d’une heure diffère également entre Paris Data (4,70 €) et Saemes (4,60 €). Aucun des deux ne sert au classement.

Grilles voitures TTC hors réservation affichées par Saemes au 1er janvier 2026, hors forfaits spéciaux. Réexamen au 1er janvier 2027, heure de Paris. Aucun montant intermédiaire déduit.

| Parking | 1 h | 3 h | 24 h |
|---|---:|---:|---:|
| [Charléty Coubertin](https://www.saemes.fr/fr/parking/parking-charlety-coubertin) | 3,80 € | 11,40 € | 34,20 € |
| [Porte de Versailles](https://www.saemes.fr/fr/parking/parking-porte-de-versailles) | 5 € | 15 € | 55 € |

La grille de Charléty publie 24 h mais ce séjour dépasse l’amplitude quotidienne. Il n’est pas proposé par le comparateur. Les montants n’altèrent pas le catalogue brut. Les deux parkings sont hors du secteur central du test de fiabilité. Dans ce secteur, le nombre de fiches directement comparables passe de 39 à 38 et 16 fiches restent expirées.

Porte d’Orléans reste écarté pour divergence géographique constatée dans [le contrôle antérieur](EXPLOITANTS.md). Paris Anvers renvoie HTTP 503 et Picpus Nation HTTP 404. Aucune actualisation attribuée à ces deux pages.

## Métropole de Lyon

Les [26 références métropolitaines du registre de conflits](RC6-lyon.csv) ont été recoupées avec les 1 047 fiches du [flux officiel](https://www.data.gouv.fr/datasets/parkings-de-la-metropole-de-lyon) via l’URL WFS de data/manifest.json. La réglementation indique 25 gratuités et une tarification, sans résoudre les contradictions avec les autres sources. Les 29 références OSM du registre ne sont pas 29 parkings supplémentaires confirmés. Les 13 conflits du secteur de test persistent.

Cinq précisions sont ajoutées sur les fiches concernées. Les parkings Verdun 5772 et 5768 demeurent distincts. L’avertissement de gratuité limitée concerne uniquement 5772. Le P+R Vaise 1 réservé aux abonnés est écarté de la liste des cinq plus proches.

## Contrôles

Sur Chromium et WebKit, exécuter avec BASE pointant sur le paquet local les suites rc6, january, operator-review, paris-sheet, france-live, reliability et mobile de tests/. Pour mobile, exécuter aussi avec WEBKIT=1. Les tests de calendrier utilisent une date simulée. Les vérifications sur appareil physique et sur place restent à faire.
