# France Live 0.9.8 bêta

Base 055d82c. Voir sources.html pour les licences. Aucun tarif ajouté. Les mesures de plus de quinze minutes, sans heure exploitable ou datées dans le futur restent inconnues. La sélection suit le centre de la carte dans un rayon de 20 km autour des villes couvertes. Le choix manuel reste disponible.

## Contrôle du paquet le 14 décembre 2026

Les deux moteurs ont observé les mêmes compteurs sur le dernier essai. Ces observations ponctuelles ne sont pas des données à réutiliser dans l’application.

|Ville|Relevés|Parkings avec places|Complets|Limités ou fermés|Inconnus|
|---|---:|---:|---:|---:|---:|
|Lyon|31|30|0|0|1|
|Rennes|8|0|0|8|0|
|Strasbourg|36|0|0|0|36|
|Bordeaux|100|26|0|1|73|
|Nantes|48|17|0|9|22|

Lyon utilise les identifiants LPA du référentiel public, généré par scripts/live-lyon.py à partir du GeoJSON lyon-lpa. Un comptage supérieur à la capacité est écarté. Rennes couvre les emplacements solistes des P+R STAR. À Strasbourg les 36 dates étaient futures. Aucune correction arbitraire du fuseau horaire. Angers reste statique.

## Reproduction

Avec Playwright et BASE pointant sur le serveur de test, lancer node tests/multi-live.cjs pour les flux réels puis node tests/france-live.cjs pour le scénario simulé de nuit à Nantes, le changement de ville et le refus de recommander un parking complet. Lancer node tests/live-status.mjs pour les 33 contrôles unitaires. Les résultats réseau varient. Aucun test sur un iPhone physique.
