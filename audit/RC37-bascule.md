# Passage simulé à janvier 2027 sur RC37

Code applicatif 72672a8. Tests locaux sur Chromium et WebKit, horloge simulée.
Les deux moteurs ont passé les mêmes assertions.

- Les 95 identifiants de janvier (Nantes, Bordeaux et Paris) passent individuellement dans PARKLIBRE_DATA.display à leur échéance exacte sans grille, prix, exemples ni devis officiels. Ce contrôle inclut les conflits déjà masqués.
- À minuit à Paris, 48 échéances. Une fiche nantaise ouverte perd ses montants et deux favoris injectés (Nantes et Bordeaux) affichent leur expiration.
- À 1 h, les 24 offres parisiennes observées pour une heure disparaissent automatiquement du comparateur ouvert car la fin du séjour atteint la limite de 2 h. Une fiche parisienne affiche encore sa grille avant 2 h puis la retire.
- Profil persistant distinct par moteur. Favori paris:75112-P-129 enregistré à 1 h 59, navigateur fermé, serveur local arrêté, profil rouvert à 2 h 01. Même favori, sans euro dans la fiche. Identifiants identiques pour 162 parkings et 132 zones en rue. Position de voiture restaurée puis effacée.

## Reproduction

Depuis la racine du dépôt avec Playwright configuré, servir la RC37 sur localhost puis lancer
`BASE=http://127.0.0.1:8838/ node tests/january.cjs`.
Exécuter séparément `JANUARY=1 node tests/restart.cjs` qui lance puis arrête son propre serveur.

Ces tests utilisent les données embarquées et la date du navigateur. Les 95 échéances sont contrôlées dans la logique tarifaire, seules les fiches échantillonnées sont ouvertes. Aucune validation sur téléphone physique ni vérification des futurs prix de 2027.
