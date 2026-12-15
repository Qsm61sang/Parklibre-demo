# Votes ParkLibre 1.0.1

Le formulaire se trouve dans Réglages, Donner mon avis. Aucun envoi automatique. Le navigateur vérifie la disponibilité à l’ouverture. Il propose trois réponses et attend la confirmation du stockage. Hors connexion, aucun vote n’est mis en attente.

## Activer la collecte

1. Dans Cloudflare, ouvrir le stockage Workers KV et créer un espace dédié nommé par exemple parklibre-avis. Vérifier les quotas de l’offre gratuite.
2. Dans Workers & Pages, projet parklibre, ouvrir Settings puis Bindings. Sur Production, ajouter une liaison KV namespace avec le nom de variable exact AVIS et choisir parklibre-avis. Enregistrer.
3. Déployer la version avec la fonction functions/avis.js et la route /avis après l’ajout de la liaison. La branche de test avis-test est distincte de pages-beta. Pour tester une écriture en Preview, utiliser un espace séparé, jamais celui de production.
4. Dans KV, parcourir les clés par préfixe avis:oui:, avis:partiel: ou avis:non:. Chaque clé correspond à un vote. Les réponses expirent après 30 jours. Aucun endpoint public de lecture des résultats.

## Confidentialité et limites

Seuls le choix, le jour UTC et une clé aléatoire propre au vote sont enregistrés, avec la valeur 1. Aucun champ libre ni coordonnées. Le fournisseur reçoit les métadonnées réseau habituelles. La session du navigateur mémorise uniquement le fait d’avoir voté. Cette protection contre les doubles clics ne garantit pas une personne par vote. Les résultats sont indicatifs. Un dépassement de quota, une absence de liaison ou un échec d’écriture ne déclenche pas la confirmation de succès.

Test local avec Node 24, Playwright et SITE pointant vers le dossier du paquet, via node tests/feedback.cjs. Chromium et WebKit à 320 × 568. La fonction est exécutée avec un stockage simulé. Cas couverts incluant les choix invalides, une origine inattendue, le mode hors connexion, l’absence de liaison, l’échec du stockage et le succès avec expiration.
