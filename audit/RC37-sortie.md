# ParkLibre RC37 · décision de sortie du 15 décembre 2026

Conserver la bêta. Les parcours locaux testés fonctionnent. La couverture en direct et la veille tarifaire nécessitent encore une intervention. Aucun barème équivalent à celui de la V0.9.6 n’a été appliqué.

## Périmètre et preuves

Code 72672a8, tests jusqu’à 3351fd2, aperçu Cloudflare e9524f3. À 18 h 39 UTC environ, la page d’accueil, sw.js, app.webmanifest et parklibre-live.mjs de https://apercu.parklibre-5rj.pages.dev/ étaient identiques octet pour octet au paquet local. Accueil HTTP 200, protection contre l’intégration en iframe, nosniff, no-referrer, caméra et micro interdits, géolocalisation limitée au site. Contrôle ciblé, sans audit complet de sécurité.

[Traces brutes](rc37/) et [codes de sortie](rc37/status). Tests Playwright dans tests/, BASE vers le paquet local servi en HTTP, mobileW désigne WEBKIT=1 node tests/mobile.cjs. Les huit commandes locales ont réussi.

- mobile, mobileW. 24 configurations par moteur, rotations incluses. Commandes, filtres, comparateur et absence d’exception pageerror dans ce scénario.
- reliability. Pixel 5 et iPhone 13 émulés, réseau externe coupé, sélection d’adresses par coordonnées, sans test de saisie auprès du géocodeur. Paris 183 parkings, Lyon 337, Nantes 366, Angers 339. Distances Notre-Dame identiques (402 m). Pour 1 h, respectivement 38, 0, 0 et 0 prix directement comparables sur ces secteurs. Conflits visibles sur les lignes filtrées, respectivement 1, 13, 2 et 0. Un prix absent ne signifie pas gratuit.
- rc34, rc35, rc31. Recherche Baudoyer et destination des liens Apple et Google, position simulée et refus dans Ma voiture, effacement et favoris multi-onglets. Pas de navigation physique.
- mobile-performance. Chromium ralenti, trois démarrages à 2 666, 2 556 et 2 409 ms. Médiane RC32 de 2 433 ms contre 2 556 ici (+5,1 %). Séries non appariées.
- map-motion. 291 marqueurs réutilisés par déplacement. P95 Chromium 9 ms et WebKit 19 ms, contre 13,1 et 12 ms en [RC32](RC32.md). Recontrôler WebKit en alternance avant de conclure à une régression. Mesure synchrone hors rendu GPU.

Résultats réutilisés sur le même code applicatif, sans nouveau décompte dans les huit commandes. [Bascule de janvier et redémarrage hors connexion](RC37-bascule.md), [95 échéances dont quatre conflits](RC37-janvier.md), 65 tests unitaires du direct et france-live sur les deux moteurs.

## Points à traiter avant diffusion

1. [Contrôle public Chromium](rc37/feeds) par tests/feeds-cloud.cjs, code 1. Chaque tableau donne lignes hors inventaire, récentes, disponibles récentes et anomalie. 15 requêtes pour 21 sélections, dont certaines se recouvrent. 16 ont au moins un relevé récent, ce qui ne certifie pas tous leurs comptages. Lille 0/29, Poitiers 0/7 avec réponse partielle, Strasbourg 0/36. Rennes STAR en quota, Rennes Citédia distinct. Respecter les délais et conserver le statut inconnu.
2. La Rochelle en HTTP 503 à deux reprises. [Réponse de la fonction](rc37/rochelle), étape csv. Le téléchargement direct du producteur répond 200, 1 846 octets, 23 colonnes. La fonction de la branche apercu rejouée sous Node avec cette capture répond 200. La cause exacte reste inconnue. Distinguer les étapes de lecture, validation et conversion horaire dans la fonction avant une nouvelle vérification publique. Ne pas assouplir les protections.
3. [Veille planifiée sur main](https://github.com/Qsm61sang/Parklibre-demo/blob/a21856d/.github/workflows/veille-2027.yml) le mardi à 05 h 17 UTC. Elle charge 3f365c7 (RC29). Les neuf durées automobiles supplémentaires de Paris contrôlées dans 8fe91ac ne sont donc pas surveillées par cette tâche. Tester le nouveau contrôle complet avant de changer la référence. Aucun historique d’exécution vérifié.
4. Avant la sortie, vérifier sur iPhone et Android physiques l’installation depuis le domaine retenu, le GPS réel, l’ouverture des itinéraires et la reprise après fermeture en mode avion. Le changement de domaine ne transfère pas automatiquement les données locales.

Aucun changement applicatif, de la tâche planifiée ou de la production dans cet audit.
