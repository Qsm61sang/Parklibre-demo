# ParkLibre V200 — 24 décembre 2026

**Décision proposée — préproduction uniquement.** Cette livraison conserve l’interface V199 et regroupe le site, ses fonctions et les tests. Aucun déploiement effectué.

## Cloudflare Pages

- Conserver les dossiers beta et functions au même niveau à la racine du dépôt. Le répertoire de sortie est beta. Aucune compilation nécessaire. Ne pas déposer le ZIP dans la zone de téléversement statique, qui ne compile pas les Pages Functions.
- Pour une prévisualisation Git, contrôler que le projet cible la bonne branche et que le déploiement reconnaît les trois routes de beta/_routes.json. Garder la production inchangée.
- Pour tester les avis, lier un espace KV de test à AVIS et définir AVIS_SECRET comme secret aléatoire distinct, d’au moins 20 caractères, dans l’environnement de prévisualisation. Ne pas réutiliser la clé Analytics. La liaison D1 ANALYTICS_DB ne remplace pas KV.
- Vérifier sur la prévisualisation que /avis indique ready, que /stats-avis refuse un accès sans authentification et qu’un vote de test se retrouve dans le bilan privé après propagation. Contrôler la fraîcheur de /larochelle.json et afficher la disponibilité inconnue en cas de panne. Ces contrôles distants restent à faire.
- Sur un iPhone réel, ouvrir une destination, vérifier la cible dans Plans et redémarrer hors connexion après installation. Garder le déploiement précédent disponible pour un retour arrière.

## Échéances

Le 1er janvier 2027 à minuit, heure de Paris, dix grilles du classement en direct arrivent à échéance selon beta/parklibre-live-map.mjs. Nantes, Fleury-les-Aubrais, La Rochelle, Grenoble, Marseille, Lyon, Bordeaux, Strasbourg, Lille et Poitiers sont concernées. Vérifier les publications des exploitants avant toute prolongation. Cette échéance interne ne prouve aucun changement de prix. Orléans et Rennes Citédia suivent le 1er février.

## Vérification locale

Depuis la racine, lancer `bash tests/mobile-release.sh` avec Node 24, Python 3, curl, Playwright, Chromium et WebKit. WEBKIT_PATH peut désigner le lanceur local de WebKit. Les tests emploient des données simulées et un KV en mémoire. Ils ne valident ni la configuration du compte ni les flux actuels des opérateurs. Les tests navigateur utilisent des écrans mobiles simulés sous Linux.
