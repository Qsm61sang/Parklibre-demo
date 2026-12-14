# Smart Live 0.9.5 — démonstration

## Nantes

L'indicateur P compte les parkings. La seconde ligne additionne uniquement les places des relevés exploitables. ≥ indique un total partiel et ? une absence de comptage utilisable. Le minimum concerne les relevés reçus à des instants différents. Il ne garantit aucune place à l'arrivée.

Le bouton Plus proche utilise la position GPS déjà accordée ou le centre de la carte. La distance est mesurée à vol d'oiseau. Les disponibilités sont celles du moment, indépendantes des champs de planification.

Le mode Compromis classe les parkings disponibles par somme des rangs sur chaque critère, ce qui donne le même ordre que la moyenne. Les distances courtes et les grands nombres de places sont préférés. Le prix le plus bas entre dans la comparaison seulement si tous les parkings disponibles ont un prix vérifié. Le mode Prix vérifié permet de privilégier les tarifs connus. Les égalités sont départagées par la distance.

La commande python scripts/live-rates.py extrait uniquement les grilles nocturnes retenues des lots Naolib. Le rapprochement impose le flux public, un identifiant explicitement associé, le même nom normalisé et moins d'un mètre entre les coordonnées. Les identifiants figurent dans le script. Les tarifs sont conditionnés par naolibNight pour la prochaine minute et la durée sélectionnée. L'échéance reste le 1er janvier 2027, heure de Paris. Les associations ambiguës sont exclues.

[Tarifs Naolib](https://www.data.gouv.fr/datasets/tarifs-horaires-des-parkings-publics-et-parkings-relais-naolib-de-nantes-metropole) · [Flux Nantes Métropole](https://data.nantesmetropole.fr/explore/dataset/244400404_parkings-publics-nantes-disponibilites/)

## Recherche du 14 décembre 2026

Seul Bordeaux est activé en plus de Nantes. La sélection du mode Temps réel déclenche une requête par source de la ville choisie toutes les 60 secondes. Les liens Y aller envoient la destination au service de cartographie choisi par la plateforme uniquement après activation.

- [Bordeaux](https://datahub.bordeaux-metropole.fr/api/explore/v2.1/catalog/datasets/st_park_p/records?limit=100) — Licence Ouverte. 100 fiches. Le champ mdate date la modification de la fiche, sans garantie sur l'instant exact du comptage. Le direct exige connecte égal à 1, une modification de moins de 15 minutes, un état cohérent et un nombre de places compris entre zéro et total. Les fiches fermées ne proposent pas d'itinéraire. Deux sites portent CUBPK117, donc la clé utilisée est gid. Si l'inventaire dépasse la limite de 100 lignes, le chargement est refusé pour éviter un classement tronqué.
- [Strasbourg](https://data.strasbourg.eu/api/explore/v2.1/catalog/datasets/occupation-parkings-temps-reel/records?limit=100) — Licence Ouverte Etalab. 36 lignes. Exemple de ts postérieur à l'heure UTC de collecte. Vérifier le fuseau sans corriger arbitrairement l'heure.
- [Rennes](https://data.rennesmetropole.fr/api/explore/v2.1/catalog/datasets/export-api-parking-citedia/records?limit=30) — ODbL. 10 lignes avec free, sans horodatage individuel observé.
- [Montpellier](https://data.montpellier3m.fr/dataset/disponibilite-des-places-dans-les-parkings-de-montpellier-mediterranee-metropole) — ODbL. API temps réel et historique annoncés. Accès direct sans clé à confirmer.
- [Lille](https://data.lillemetropole.fr/geoserver/ogc/features/v1/collections/dsp_ilevia:parking_relais/items?f=application%2Fgeo%2Bjson&limit=100) — 12 parcs relais. Tous les nb_places_dispo étaient nuls au sens JSON. Licence à confirmer.
- [Toulouse](https://data.toulouse-metropole.fr/api/explore/v2.1/catalog/datasets/parcs-de-stationnement/records?limit=100) — 23 fiches d'inventaire. Aucun compteur de disponibilité identifié dans ce lot.
- [Paris](https://opendata.paris.fr/explore/dataset/stationnement-en-ouvrage/) — aucun flux de comptage validé dans les résultats consultés du catalogue Paris Data et de data.gouv.fr.

## Fiches V0.9.4

Le panneau de détail affiche la modification de la fiche de Bordeaux Métropole et le relevé individuel à Nantes. Le lien d'itinéraire reprend les coordonnées du flux. Une coupure réseau ferme le panneau et une mesure périmée retire le lien. Les tarifs de nuit à Nantes suivent les mêmes règles que dans le comparateur.

Pour Bassins à Flots, la [grille EFFIA](https://www.effia.com/parking/parking-bordeaux-bassins-flot-effia) a été relevée le 14 décembre 2026 pour les voitures sans réservation, avec les horaires du parking. Ces valeurs datées sont consultables sur la fiche et ne servent pas au classement en direct. Le rapprochement impose le gid 663, le nom, l'URL de l'exploitant et le début de l'adresse. Le code postal est omis car les deux sources divergent. Les horaires d'accueil et les conditions propres aux vélos ne sont pas repris comme horaires du parking.

## Carte et tarifs du 14 décembre 2026

Le nombre de places libres de Bordeaux provient de libres. Le dénominateur du comptage est total, jamais np_total qui décrit l’inventaire. Exemple relevé à Mériadeck le 14 décembre à 02 h 22, heure de Paris, 1 020 libres pour 1 230 suivies et 1 323 inventoriées. Ces valeurs ne sont pas fixes dans l’application.

Grilles de jour et de nuit pour les voitures et hauteurs consultées sur les pages METPARK de [Mériadeck](https://www.mtpk.fr/parking/parking-centre-commercial-meriadeck/), [Porte de Bordeaux](https://www.mtpk.fr/parking/parking-porte-de-bordeaux/) et [Victoire](https://www.mtpk.fr/parking/parking-victoire/). Le rapprochement exige le nom, le gid et le domaine de l’opérateur. Les conditions de gratuité à Mériadeck ne déclenchent aucun classement gratuit. Les horaires d’accueil ne déterminent pas l’ouverture des parkings.

La carte étoile le meilleur compromis ou son groupe. Pour éviter les commandes, les symboles peuvent être légèrement décalés et reliés à leur emplacement. Ces décalages ne modifient ni les coordonnées ni les itinéraires.
