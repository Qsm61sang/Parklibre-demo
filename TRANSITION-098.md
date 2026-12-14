# V0.9.8 — France Live

Branche de préparation issue de e9c8dab. La version d’affichage reste V0.9.7.1 jusqu’à la livraison des fonctionnalités Live.

## Angers, 14 décembre 2026

Recherche, rotation, favori Saint-Serge Cinéma, fermeture du profil WebKit iPhone 13 émulé, arrêt du serveur puis réouverture. Avant correction, seul osm:way:1546894708 manquait (aucun ajout). Son centre OSM est à 2 499,99 m du centre affiché et 2 503,59 m du centre arrondi. Le secteur n’a pas changé. La dernière sélection était en mémoire et dans le stockage de session mais la copie persistante datait du chargement initial. Après correction, les 339 parkings et 111 zones correspondent par identifiant aux listes d’origine. Les marqueurs groupés ne sont pas des compteurs de fiches.

Test reproductible depuis la racine avec Playwright installé : `ANGERS=1 node tests/restart.cjs`. Le test amplifie le décalage en partant du centre arrondi. Il compare séparément les listes triées, doublons compris, dans Chromium et WebKit. Le serveur est arrêté entre les lancements. Safari physique reste à tester.

## Conditions de transition

Conserver la sélection statique indépendante des relevés Live. Pour chaque future ville, vérifier la licence, la correspondance des identifiants officiels, la date de mesure et les statuts inconnus ou périmés avant activation. Ne jamais restaurer une disponibilité depuis le cache géographique. Garder la démonstration stable séparée.
