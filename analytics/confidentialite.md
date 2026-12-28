# ParkLibre V232 · Confidentialité des compteurs

## Décision de préproduction

Maintenir ANALYTICS_ENABLED à no. Le contrôle de purge concerne la table audience. Il ne prouve rien sur la conservation des données réseau. Ne pas renseigner ANALYTICS_NO_IP_RETENTION avec confirmed sans preuve couvrant la chaîne de mesure. Le refus des statistiques ne supprime pas les échanges nécessaires au chargement du site.

## Éléments vérifiés

- Les [journaux Workers](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) peuvent conserver une adresse IP dans cf-connecting-ip malgré le masquage. La limite publiée de sept jours pour Workers Logs ne peut pas être extrapolée aux autres services.
- [L’accord de traitement](https://www.cloudflare.com/cloudflare-customer-dpa/) mentionne les adresses IP parmi les données possibles des journaux clients. La [FAQ RGPD](https://www.cloudflare.com/trust-hub/gdpr/) décrit le traitement des IP. Ces documents ne précisent pas la configuration effective du projet.
- [Time Travel D1](https://developers.cloudflare.com/d1/reference/time-travel/) offre une fenêtre de restauration de sept jours sur Workers Free et trente jours sur Workers Paid. Après restauration, vérifier la purge et les dates avant reprise. La base de comptage ne contient que des totaux quotidiens par catégorie.
- Les captures attestent de Web Analytics désactivé sur le projet Pages et du réglage des journaux du Worker de purge. Ce Worker planifié ne reçoit pas les demandes des visiteurs. La configuration des journaux réseau de Pages reste à confirmer.

## Texte proposé pour le support Cloudflare

Bonjour, pour le projet Pages parklibre et ses Pages Functions sur pages.dev, pouvez-vous confirmer par écrit si l’adresse IP des visiteurs des requêtes GET et POST vers /usage est conservée après traitement, y compris dans les journaux réseau, de sécurité, d’erreur, les traces, les exports, les sauvegardes et chez les sous-traitants ? Pour chaque conservation, merci de préciser la durée, la finalité, le lieu de traitement et les réglages permettant de la désactiver avec notre forfait. Si aucune conservation ne peut être garantie, merci de préciser les limites applicables.

Avant ouverture, vérifier aussi le responsable et le contact à afficher, les droits et les garanties de transfert. Ne pas envoyer de secrets ni de journaux de visiteurs au support.
