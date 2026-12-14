# Paris · vérification du 14 décembre 2026

Le bouton « Vérifier à Paris » apparaît dans un rayon de 9,5 km autour du centre de Paris quand le direct est inactif. Ce rayon est une convention d’interface. La liste ne comprend que les fiches chargées avec correspondance exacte de nom et d’identifiant. Le classement repose sur la distance à vol d’oiseau. Aucune mesure de disponibilité n’est importée ou conservée. Le site tiers reçoit une visite uniquement après activation du lien, sans coordonnées ajoutées ni référent.

- [Paris Data](https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/stationnement-en-ouvrage/exports/json) · 125 enregistrements dont 84 tous publics. La capacité ne mesure pas les places libres. Pour contrôler le répertoire, télécharger cet export JSON puis lancer `python scripts/check-paris-links.py fichier.json`.
- [Catalogue Saemes](https://opendata.saemes.fr/) · aucun flux public horodaté identifié pour les places automobiles. 23 fiches officielles reliées. Le champ « Places libres » peut être vide ou masqué. Une redirection pour Porte d’Orléans a été écartée.
- [Realpark Baudoyer](https://realpark.fr/parking/baudoyer.html) · renseignements exploitant. La fiche ne confirme aucune disponibilité.
- [Indigo APDS](https://www.data.gouv.fr/datasets/indigo-open-data-parkings) · 551 entrées nationales à fréquence P1D, toutes avec un décompte de demande nul dans le fichier consulté. Aucune déduction de disponibilité.
- Le jeu [Indigo des Hauts-de-Seine](https://opendata.hauts-de-seine.fr/) concerne Rueil-Malmaison. La requête a renvoyé zéro enregistrement.

Pour activer le direct parisien, il faut une source réutilisable avec identifiants stables, état d’ouverture, nombre de places libres et heure de mesure zonée. Aucun chiffre issu des pages opérateurs n’est utilisé dans les conseils.
