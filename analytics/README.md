# ParkLibre V232 · Bilan privé

Le bilan utilise le code des avis de chaque environnement. La collecte est désactivée par défaut. Les avis utilisent toujours AVIS. Les compteurs utilisent une base D1 isolée par environnement. La page de test et la production ne doivent partager ni base ni code. Aucun import des statistiques de l’ancien prototype.

## Mise en service en préproduction

1. Dans Cloudflare Pages, projet parklibre, sélectionner Preview. Vérifier la liaison D1 ANALYTICS_DB vers une base de test dédiée. Le projet parklibre-analytics-test est distinct. Si Wrangler pilote les liaisons, déclarer la liaison dans env.preview.d1_databases en conservant AVIS et les variables existantes.
2. Appliquer analytics/schema.sql à cette base. Vérifier que le Worker de purge est relié à la même base. Le script analytics/purge.js importe retention.js. Prévoir un déclenchement quotidien à 00 h 05 UTC. Le témoin analytics_purge doit dater de moins de 25 h. Après une interruption prolongée, le bilan suspend les statistiques et les écritures sont bloquées. Vérifier la suppression effective des anciens compteurs après reprise.
3. Vérifier la configuration des journaux, les traitements réseau de l’hébergeur, les quotas, la notice et le périmètre de consentement avant activation. Configurer ANALYTICS_ORIGIN avec https://preprod-v200.parklibre-5rj.pages.dev sans barre finale. Seulement après validation, régler ANALYTICS_REVIEWED sur yes, ANALYTICS_NO_IP_RETENTION sur confirmed et ANALYTICS_ENABLED sur yes. Redéployer. Ne pas confirmer les conditions sans preuve.
4. GET /usage répond 204 lorsque le contrôle de purge passe. Dans Réglages, cocher la participation puis vérifier un parcours sur le site de test. Vérifier /bilan sur les deux périodes puis le retrait de la participation. Pour couper la collecte, remettre ANALYTICS_ENABLED sur no et redéployer. Maintenir la purge.

Le navigateur compte une visite par page participante, les résultats choisis dans la recherche et les demandes de trajet, y compris les calculs IGN multiples d’une comparaison. Les compteurs ne distinguent pas les visiteurs uniques et peuvent inclure des doublons ou des envois automatisés. Les échecs réseau ne sont pas rejoués. Aucun corps de requête, identifiant visiteur ou historique de navigation dans les compteurs. Les contrôles GPC et DNT bloquent la participation. La purge quotidienne conserve les 30 jours UTC, jour en cours compris.

## Publication ultérieure

Inclure analytics/usage.js et analytics/retention.js à la racine en plus de beta et functions. Vérifier les liaisons de production séparément. Ne pas remplacer wrangler.jsonc de production par celui de préproduction. Aucun droit de lecture des statistiques ne doit être accordé au code de test sur le site public.
