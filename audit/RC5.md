# ParkLibre RC5 · bilan du 14 décembre 2026

Version de test issue de 3e70aec. La démonstration stable ne change pas.

## Tarifs

Le contrôle de lot vérifie que les montants disparaissent à la date limite. Sur les 94 échéances recensées à 30 jours, Paris en compte 45 au 1er janvier et une au 5 janvier, Nantes 43 au 1er janvier, Bordeaux 5 au 1er janvier. Les deux conflits de ce sous-ensemble sont inclus. Ce décompte ne couvre pas toutes les notes manuelles d’opérateurs. Aucun renouvellement automatique. La veille des catalogues Bordeaux, Naolib et Saemes n’a pas signalé de nouvelle édition. Ce contrôle ne prouve pas les tarifs de 2027.

Les fiches avec grille concernée signalent l’échéance à 30 jours. Sur Saint-Sulpice, tests/january.cjs ouvre la fiche juste avant minuit à Paris, simule le franchissement de l’échéance et appelle la routine de révision. Montants et alerte retirés dans les deux moteurs. Le test ne mesure pas un réveil réel de Safari.

## Performances

- tests/mobile-performance.cjs, Chromium 390 × 844, 100 ms de latence, 4 Mbit/s, CPU ralenti par 3, trois chargements à froid sans service worker. RC4 2542, 2451, 2338 ms. RC5 2649, 2546, 2399 ms. Médiane +95 ms (+3,9 %), sous 3000 ms. Mesure RC5 avant le dernier ajustement de hauteur de légende. Échantillon trop petit pour conclure à une tendance.
- tests/rank-performance.mjs, Node, jeu de test de 100 entrées, médiane de sept séries de 1000 calculs. Ancienne formule 48,69 ms, nouvelle 18,09 ms. Ce gain ne mesure pas le rendu du navigateur. Les égalités et exclusions sont contrôlées par tests/live-status.mjs.
- Échec initial avec un débordement de 8 px à 320 px. La légende retrouve sa hauteur précédente. Après correction, tests/live-premium.cjs passe sur les deux moteurs. Le premier essai multiville a dépassé le délai à Grenoble. La reprise a réussi sans allonger le délai. Rennes 429 simulé.

## Grille historique

Reprise conservatrice des acquis de [V08](V08.md), [janvier](JANVIER.md) et [couverture](NICE-PARIS.md). Cinq critères binaires de 20 points par catégorie, moyenne simple. La grille du 82/100 annoncé pour V0.9.6 n’a pas été retrouvée. Ces résultats ne lui sont pas directement comparables. Pas de point supplémentaire sans validation complète.

| Domaine | RC4 → RC5 | Limite principale |
|---|---|---|
| Architecture | 80 → 80 | Logique encore intégrée à la page |
| Qualité | 60 → 60 | Conflits et doublons à vérifier sur place |
| Couverture | 80 → 80 | Exhaustivité communale inconnue |
| Tarifs | 60 → 60 | Renouvellement 2027 non confirmé |
| Horaires | 40 → 40 | Jours fériés et passages jour/nuit incomplets |
| Recherche et GPS | 80 → 80 | GPS physique non mesuré |
| Filtres et comparateur | 80 → 80 | Arrivées sous conditions |
| Favoris | 80 → 80 | Identifiants dérivés des coordonnées |
| Mobile | 80 → 80 | Lecteur d’écran non audité |
| Performance | 80 → 80 | Appareil modeste non testé |
| Hors connexion | 80 → 80 | Nouveau secteur sans réseau |
| Confidentialité | 100 → 100 | Grille interne uniquement |
| Sécurité | 80 → 80 | Revue indépendante absente |
| Automatisation | 80 → 80 | Aucun hôte permanent vérifié |
| Moyenne | 75,7 → 75,7 | Bêta maintenue |

## Collecte

Les unités systemd utilisateur de ops ont passé systemd-analyze --user verify. Elles ne sont pas installées. Sur un hôte Linux déjà disponible, le dépôt doit être dans ~/Parklibre-demo, le site préparé dans ~/parklibre-site avec un serveur du même utilisateur, Node 24, Git authentifié et Python 3. La collecte historique publie dans observations-rc2. La Rochelle renouvelle un fichier local toutes les deux minutes. Le contrôle tarifaire journalier consigne les alertes dans le journal utilisateur sans publier de prix.

Après arrêt des boucles Cloud et vérification des chemins, copier les six unités dans ~/.config/systemd/user puis exécuter systemctl --user daemon-reload et systemctl --user enable --now parklibre-history.timer parklibre-rochelle.timer parklibre-tarifs.timer. Le gestionnaire utilisateur doit rester actif après déconnexion. Contrôler le journal et les dates de publication avant de considérer la bascule comme terminée.

## Autres contrôles

43 tests du direct, 33 de politique des données, 4 du contrôle des prix et 2 du collecteur de La Rochelle réussis. Les deux moteurs ont passé les parcours de tests/browser.test.cjs (GPS simulé et favoris), reliability, paris-sheet, france-live, operator-review, live-premium, multi-live, january et restart. La suite mobile a contrôlé 24 formats par moteur avant le dernier ajustement de légende. Le redémarrage hors connexion à Angers a conservé les identifiants des 339 parkings et 111 zones. Aucune validation physique sur iPhone.
