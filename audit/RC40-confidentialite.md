# RC40 · sécurité, confidentialité et préparation à la sortie

15 décembre 2026, code 31f0f44, aperçu efe05fb. Maintenir la bêta jusqu’à clarification de la conservation locale et validation sur téléphones.

## Point à corriger avant diffusion

Dans Réglages, la phrase sur les 24 heures ne distingue pas les copies de secteurs de la réserve de fichiers publics. Sur Chromium et WebKit, dans un profil vierge à Paris, un secteur et 43 fichiers de récupération ont été observés. Après une avance de Date.now de 25 heures et relecture par readSavedAreas, zéro secteur valide et 43 clés de fichiers de récupération sur 43 toujours présentes dans Cache Storage, sur chaque moteur. Simulation de l’horloge de l’application, sans vieillissement réel du navigateur. Les clés permettent potentiellement de retrouver une zone consultée par rapprochement avec le manifeste. Ce constat ne démontre aucun stockage du GPS précis.

- index.html ignore les copies expirées et nettoie les secteurs à la lecture. La fermeture du navigateur ne garantit pas une suppression à heure fixe.
- static-data.js vérifie les empreintes des fichiers publics et limite leur nombre à 160 après chargement. Aucune durée maximale imposée à ces fichiers. Leur présence ne prolonge pas les tarifs.
- Expliquer cette distinction dans Réglages et proposer un effacement distinct des secteurs et du cache de récupération. Préserver favoris, voiture et installation. Vérifier également l’effacement pendant les écritures et avec deux onglets avant de le proposer.
- Effacer l’historique retire la liste sauvegardée. La destination active et les suggestions temporaires (24 entrées maximum en mémoire) ont un cycle distinct. Le géocodage IGN peut démarrer après trois caractères et 350 ms de pause. Préciser ce déclenchement dans la notice.

## Résultats du contrôle ciblé

- tests/privacy-rc40.cjs sur Chromium et WebKit. Deux onglets, GPS simulé, historique désactivé par défaut puis activé et effacé, réponse GPS tardive ignorée, point de voiture supprimé dans les deux onglets. Aucune des chaînes témoins exactes dans les URL ou corps de requêtes observés ni dans localStorage et sessionStorage à la fin du scénario. Requêtes externes bloquées et service worker désactivé pour isoler ce test. Les coordonnées arrondies et la zone visible ne sont pas anonymes.
- tests/cache-age-rc40.cjs reproduit le constat de conservation. Ces deux scripts se lancent avec Node et BASE pointant sur le paquet RC40 servi sur 127.0.0.1.
- tests/rc14.cjs sur https://apercu.parklibre-5rj.pages.dev/ avec service worker. Portée, manifeste, icônes en cache, guide et profil initial vérifiés sur les deux moteurs. Aucun obstacle à l’installation signalé par Chromium. Aucune installation physique effectuée.
- HTML public identique au paquet contrôlé. HTTPS 200, frame-ancestors none, X-Frame-Options DENY, nosniff, no-referrer, géolocalisation limitée au site, caméra et micro interdits. Empreintes CSP vérifiées par scripts/check-csp.py. Les styles en attribut restent autorisés. Le service worker limite ses mises en cache aux ressources prévues. Le code de géocodage et d’itinéraire pédestre demande no-store et omit.
- Réutilisation du contrôle de provenance décrit dans ECHEANCES-0971.md. Aucun changement de vendor entre e9c8dab et 31f0f44 (Leaflet 1.9.4, MarkerCluster 1.5.3). Aucun nouvel examen exhaustif des avis de sécurité ou dépendances transitives.

Ce contrôle ne certifie ni la conformité juridique ni l’absence de vulnérabilités. Tester l’installation, la reprise en mode avion, les permissions GPS et l’effacement sur Safari iPhone et Android physiques avant publication. Les restrictions de couverture du direct décrites dans RC40.md restent à signaler.
