# ParkLibre Analytics — décision de mise en service du 18 décembre 2026

**Collecte publique suspendue.** L’exigence de ParkLibre est l’absence de conservation des adresses IP sur toute la chaîne de mesure. Le consentement ne dispense pas de respecter cette exigence. Les tests ne permettent pas de vérifier les journaux internes d’un prestataire.

## Vérifications et limites

- Le module enregistre dans D1 un jour UTC, un code fermé et un total. La table de maintenance contient uniquement le dernier passage du planificateur. Le navigateur transmet des en-têtes HTTP habituels même sans cookie. Le test mobile vérifie que le référent ne contient aucun chemin ni paramètre privé.
- Les [journaux Workers](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) peuvent conserver des IP dans des en-têtes tels que cf-connecting-ip malgré le masquage automatique. Le modèle Wrangler de la purge désactive les journaux et traces. Il ne modifie ni le Worker déjà installé via le tableau de bord ni le projet Pages. La purge programmée ne reçoit pas les visites. Contrôler séparément le service Pages qui les recevrait, les exports, les traces et les journaux de sécurité.
- La [FAQ RGPD](https://www.cloudflare.com/trust-hub/gdpr/) décrit le traitement de métadonnées pouvant inclure des IP en Europe et aux États-Unis. L’[accord de traitement](https://www.cloudflare.com/cloudflare-customer-dpa/) cite les IP dans les journaux clients. Ces textes ne démontrent ni une conservation effective pour ce compte précis ni son absence. Une juridiction D1 européenne ne couvre pas toute la chaîne.
- [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) est toujours actif. Les versions antérieures des agrégats peuvent être restaurées pendant sept jours sur Free ou trente jours sur Paid. Adapter la notice en cas de changement de formule.
- La [CNIL](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience) exige notamment pour l’exemption des statistiques anonymes à l’usage exclusif de l’éditeur sans recoupement. Le seuil de cinq recherches ne prouve pas l’anonymat. Conserver le consentement préalable et le retrait simple, documenter sa preuve, les droits et les transferts selon la revue du README.

## Demande de clarification à adresser à Cloudflare

Bonjour,

Pour un projet Cloudflare Pages avec Pages Functions et D1 sur l’offre gratuite, pouvez-vous confirmer par écrit si les adresses IP des visiteurs peuvent être traitées uniquement en transit, sans conservation, même temporaire dans les journaux ou sauvegardes ? La question couvre le réseau, le CDN, les protections contre les abus, les erreurs, les traces, les sous-traitants et les exports, même lorsque Workers Logs est désactivé.

Pour chaque exception, pourriez-vous préciser les champs concernés, les durées, les pays, les garanties de transfert et les réglages nécessaires ? Existe-t-il un engagement contractuel applicable à cette offre garantissant zéro conservation des IP pour ces requêtes ?

Merci.

## Suite

Conserver la réponse et les preuves de configuration en privé. En cas d’exception ou d’absence de garantie, maintenir la mesure désactivée et étudier un hébergement compatible. Ne pas renseigner ANALYTICS_NO_IP_RETENTION ni ANALYTICS_REVIEWED sur la seule base de ce document. La notice nécessite encore l’identité de l’éditeur, un contact et les garanties de transfert réelles.
