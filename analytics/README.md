# ParkLibre Analytics

Branche `feature/parklibre-analytics`, issue de `pages-beta` au commit `fe5dd0b`. Collecte désactivée. Ne pas activer sur un site public tant que les conditions ci-dessous ne sont pas remplies. La sortie habituelle `beta` ne charge aucun code de mesure sur la page principale. La page de connexion /analytics-admin est statique et publique. Seule l’API authentifiée fournit les chiffres.
Voir la [décision de mise en production](audit-production.md).
Voir le [comparatif des solutions gratuites](alternatives.md).


## Lecture des chiffres

- Une visite correspond à une ouverture de page en ligne dont la personne accepte la mesure dans les réglages. Un rechargement nécessite un nouvel accord. Il n'y a ni visiteur unique ni session persistante. Cet échantillon volontaire peut être très biaisé.
- Une recherche correspond au choix d'une adresse, d'un parking local ou au lancement de la recherche de recharge. Les frappes, l'historique et les favoris sont exclus. Seule une ville structurée parmi les 29 de metrics.js est reconnue, sinon la recherche entre dans le total sans ville nommée. Le rapport affiche une ville à partir de cinq recherches sur 30 jours. Les petites valeurs restent dans les compteurs quotidiens D1. Le seuil ne garantit pas l'anonymat.
- Les itinéraires comptent les demandes IGN et les clics vers Plans ou Google Maps. Un clic ne prouve ni le succès ni l’arrivée. Le type d’appareil est estimé localement à partir du User-Agent après accord. Certains iPad peuvent être classés comme ordinateurs.
- La table audience conserve uniquement jour UTC, code et total. Aucun croisement ville/appareil, aucun profil ni identifiant. Le navigateur envoie un code autorisé par POST sans corps, paramètres d’URL ou cookies. L'origine seule sert de référent. Les en-têtes HTTP ordinaires et l'IP restent visibles par l'infrastructure. Le module ne lit ni ne journalise l'IP et n'enregistre aucun User-Agent, adresse saisie, GPS ou empreinte. Examiner séparément les services cartographiques existants.
- Aucun envoi rétroactif ou en file d'attente. Refuser laisse le service disponible. Une coupure réseau met fin à la participation. Le retour en ligne exige un nouvel accord et le démarrage depuis le cache hors connexion masque le module. Arrêter interrompt les envois en cours sans effacer les agrégats déjà reçus. DNT et GPC sont respectés lorsqu'ils sont signalés. Les erreurs réseau sont ignorées et l'attente limitée à trois secondes. Des pertes sont possibles.
- Suppression des jours antérieurs à J−29 à chaque écriture ou rapport et par tâche quotidienne à 00 h 05 UTC. Surveiller les échecs du planificateur. Les copies de restauration [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) peuvent persister sept jours supplémentaires sur Free. Relancer la purge après restauration.

## Conditions préalables bloquantes

1. Vérifier par écrit auprès de Cloudflare et de tout intermédiaire l'absence de conservation des IP, y compris journaux réseau, sécurité, erreurs et sauvegardes. La [politique Cloudflare](https://www.cloudflare.com/privacypolicy/) décrit le traitement possible d'IP. L'absence de logs applicatifs ne suffit pas. Désactiver les traces et exports de requêtes et toute capture de l'en-tête Authorization. Si cette garantie manque, maintenir la mesure désactivée ou changer d'hébergement.
2. Examiner l'article 82 et les [règles CNIL sur les traceurs](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/que-dit-la-loi). Ne présumer aucune [exemption de mesure d'audience](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience). Usage limité à l'amélioration de ParkLibre pour son éditeur, sans réutilisation, rapprochement ni suivi entre sites. Valider le choix du consentement préalable et sa preuve, y compris pour les mineurs le cas échéant. Archiver les versions de l'interface et les tests. Aucun registre individuel de consentement n'est créé.
3. Documenter la finalité, la base légale, les risques de réidentification, les accès, la sécurité, le contrat de sous-traitance, les transferts hors EEE et la nécessité d'une AIPD. Une base européenne ne règle pas seule ces questions. Voir le RGPD, [articles 5 à 7](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre2), [13 et droits](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre3), [25, 28, 32 et 35](https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4).
4. Publier sur la même origine une notice accessible avant acceptation avec responsable, contact, finalité, données, base, destinataires, transferts, durées et sauvegardes, refus, retrait, modalités des droits et réclamation CNIL. Faire valider le dispositif complet. Le script contrôle le format du lien, pas son contenu ni la conformité juridique.

## Installation isolée après validation

Utiliser un projet Pages de test séparé, sans secrets de production, et des données fictives. Ne jamais partager la base avec les aperçus de branches. Garder la branche stable et sa sortie inchangées.

1. Vérifier les [quotas D1 Free](https://developers.cloudflare.com/d1/platform/pricing/) et [Pages Functions](https://developers.cloudflare.com/pages/functions/pricing/). D1 Free prévoit 5 millions de lignes lues et 100 000 écrites par jour et 5 Go de stockage par compte. Une opération peut toucher plusieurs lignes. Vérifier aussi les quotas Workers pour le planificateur. Prévoir des alertes sans journaux individuels.
2. Depuis analytics/, avec Wrangler connecté au compte de test, créer la base et préparer le planificateur.

```sh
npx wrangler d1 create parklibre-analytics --jurisdiction eu
cp wrangler.example.toml wrangler.toml
# Remplacer le champ database_id dans wrangler.toml par l'UUID obtenu.
npx wrangler d1 execute parklibre-analytics --remote --file schema.sql
npx wrangler deploy
```

3. Dans Pages → Paramètres → Liaisons, associer ANALYTICS_DB à cette base D1. Dans Variables et secrets, définir ANALYTICS_ORIGIN à l'origine HTTPS exacte sans barre finale, ANALYTICS_ENABLED à no et ANALYTICS_SECRET en type Secret. Générer ce dernier localement avec `openssl rand -hex 32` et le garder dans un gestionnaire de mots de passe. Ne jamais réutiliser AVIS_SECRET, placer la clé dans une URL, le dépôt, un fichier publié ou un message. Restreindre les droits D1 et Pages. Prévoir rotation et révocation par remplacement puis redéploiement.
4. Redéployer le projet de test. Vérifier /analytics-admin avec et sans clé. Le secret reste en mémoire pendant la consultation, avec verrouillage manuel, au masquage et après cinq minutes d'inactivité. L'indicateur d'activation concerne l'API seule. Configurer des limites de débit compatibles avec la politique de confidentialité. L'origine peut être imitée par un robot, les chiffres ne sont pas certifiés.
5. Après revue, renseigner les champs publics de compilation ANALYTICS_CONTROLLER (identité et coordonnées du responsable), ANALYTICS_CONTACT (adresse électronique dédiée) et ANALYTICS_TRANSFERS (situation hors EEE, garanties et accès aux documents). Ne jamais y inscrire de secret. Le script génère /confidentialite-analytics. Vérifier la notice, notamment la durée des sauvegardes et les destinataires. Adapter le modèle analytics/notice.mjs aux conditions réelles.

   La compilation et la fonction Pages exigent toutes deux ANALYTICS_ORIGIN, ANALYTICS_REVIEWED=yes et ANALYTICS_NO_IP_RETENTION=confirmed. Ces deux derniers champs attestent respectivement la validation de la revue et la garantie documentée de non-conservation. Ils ne vérifient pas les pratiques de l'hébergeur. En l’absence de preuves, laisser ces champs vides. Les tests locaux utilisent uniquement des valeurs fictives.

   Depuis la racine, commande `node analytics/build.mjs analytics-dist`, sortie `analytics-dist` dans un espace de compilation propre. Conserver functions/ à la racine. Le script refuse un répertoire existant et ajuste la politique CSP et le cache hors connexion.
6. Sur cet environnement isolé, passer ANALYTICS_ENABLED à yes et redéployer. Tester refus, accord, arrêt, mode avion, purge et accès privé. Vérifier l'absence de traces côté hébergeur et le coût sur trafic représentatif. Toute publication réelle nécessite une décision distincte après revue.

Pour arrêter, passer ANALYTICS_ENABLED à no et redéployer avec la sortie beta sans commande Analytics. Vérifier que les POST de comptage échouent, y compris depuis les anciens clients en cache. Conserver la purge jusqu'à expiration des données et vérifier les sauvegardes.

## Reproduire les tests locaux

Node 24, Playwright avec WebKit et Chromium système dans /usr/bin/chromium. Le domaine fictif est intercepté localement.

```sh
node tests/analytics.mjs
node tests/analytics-privacy.mjs
node tests/analytics-load.mjs
node tests/analytics-offline.mjs
site=$(node tests/analytics-build.mjs) && node tests/analytics-mobile.cjs "$site"
```

Les tests couvrent notamment les autorisations, le format des événements, les compteurs SQLite, la purge, le filtrage des villes et l'affichage mobile. Avant publication, compléter sur iPhone réel et sur l'environnement isolé avec les réglages définitifs.

## Préparer uniquement la base de test

Depuis la racine avec Node 24 et Wrangler 4 dans le PATH, lancer `node analytics/prepare-test.mjs`. Le script crée une base D1 locale isolée, applique schema.sql, vérifie les trois colonnes et confirme que la table est vide. Le dossier temporaire affiché contient la configuration locale.

Pour créer une nouvelle base de test distante depuis un compte Cloudflare authentifié disposant des droits D1, vérifier le compte avec `wrangler whoami` puis lancer `node analytics/prepare-test.mjs --create-eu-test`. La base parklibre-analytics-test est distincte de celle prévue en production. La commande exige la juridiction européenne. En cas de conflit de nom ou de réponse ambiguë, le script s’arrête. Si la création réussit mais que la vérification échoue, contrôler la base dans D1 avant toute nouvelle tentative. Le script ne supprime rien, ne lie aucun projet Pages et n’active aucune collecte.

## Test complet du compteur en local

Depuis la racine, lancer `bash tests/analytics-local.sh` avec les prérequis des tests mobiles, curl, Bash et Wrangler 4 dans le PATH. Le port local 18931 doit être libre. Le test utilise une base D1 locale neuve, une clé éphémère, une notice fictive et HTTPS sur la boucle locale. Il vérifie dans Chromium et WebKit que le refus laisse le total inchangé et que l’accord suivi d’un arrêt et d’une reprise sur la même page ajoute une seule visite. Il consulte le bilan privé après chaque étape. Le service worker est désactivé pour isoler ce test. Ne jamais publier le répertoire temporaire ou réutiliser ses réglages de simulation.

## Contrôle avant mise en service

Exécuter `bash tests/analytics-retention.sh` avec Wrangler 4 et le port local 18932 libre. Le test démarre le véritable module Worker en local, déclenche deux événements planifiés sans visite et vérifie la suppression à J−30 et la conservation à J−29. Le test Pages local simule aussi 15 visites, 11 recherches et 8 demandes de trajet avant les essais tactiles. Il vérifie le seuil de visibilité des villes.

Le déploiement Pages seul ne programme aucune purge autonome. Pour chaque base, utiliser un Worker distinct avec son propre nom, le nom et l’UUID exacts de la base correspondante. Conserver purge.js et retention.js ensemble. Vérifier la dernière exécution réussie du déclencheur quotidien dans Cloudflare avant activation. Le test local ne valide ni le planificateur distant ni les sauvegardes.

État de la revue — le seuil de cinq ne permet pas de déduire une exemption CNIL. La politique publique Cloudflare ne suffit pas à prouver la non-conservation des IP pour ce compte. Garder les validations désactivées tant que les garanties écrites, la notice réelle et les contrôles ci-dessus manquent. Ne pas transférer la clé ou la base de test au projet public.

## Suspension automatique si la purge cesse de fonctionner

Avant toute activation, déployer séparément le Worker de purge et attendre sa première exécution réussie. Il crée seul la table analytics_purge. Elle contient une ligne technique avec la date de la dernière purge planifiée réussie en secondes UTC. La suppression et la mise à jour de cette date sont atomiques. Ne jamais remplir cette table à la main.

Chaque écriture exige une purge planifiée confirmée dans les 25 dernières heures (24 h entre deux exécutions et une heure de marge). Si la date est absente, future ou trop ancienne, aucune nouvelle mesure n’est enregistrée. Le bilan reste consultable avec la clé et indique la suspension lorsque les autres conditions d'activation sont remplies. Les consultations ne renouvellent jamais la date. La reprise est automatique au prochain succès si toutes les autres conditions restent réunies.

Cette suspension ne supprime pas les données pendant une panne totale. Surveiller les échecs du Worker et rétablir la purge sans attendre. Conserver la collecte désactivée pendant une restauration et vérifier le planificateur et les sauvegardes avant reprise.

## Vérification du 18 décembre 2026 sur le projet de test

À 00 h 06 UTC, le contrôle temporaire du site de test a confirmé la présence dans D1 du marqueur de succès enregistré depuis 00 h 05 UTC. Le Worker écrit ce marqueur dans la même transaction que la purge. Aucun compteur de visite n’a été consulté pour ce contrôle. Un passage réussi ne prouve ni le nombre de suppressions ni les exécutions futures. La date reste consultable dans le bilan authentifié. Le diagnostic temporaire a été retiré.

La publication reste bloquée. La politique de Cloudflare ne garantit pas à elle seule une conservation nulle des adresses IP pour ce service. Vérifier la configuration effective et les engagements contractuels avant toute activation, ainsi que les conditions CNIL documentées ci-dessus.

Voir la [revue de confidentialité et la demande de clarification](confidentialite.md).

### Charge locale

Avec Node 24, `node tests/analytics-load.mjs` synchronise huit producteurs et une tâche de purge sur dix vagues. Chaque connexion utilise le même fichier SQLite temporaire en mode WAL. Le test vérifie les lectures pendant la charge puis compare les totaux de l’API privée et de la base aux 8 000 visites, 1 600 recherches et 800 demandes d’itinéraire prévues. Les 160 requêtes supplémentaires avec DNT ou GPC doivent rester sans effet. SQLite sérialise les écritures. Ce test local sans réseau ne mesure ni les délais ni la capacité de Cloudflare D1.

### Pannes locales

La suite mobile simule sur Chromium et WebKit une base SQLite en lecture seule après une visite acceptée. La recherche d’adresse avec géocodage fictif doit afficher son résultat malgré le code HTTP 503 du compteur. Après rétablissement, la demande d’itinéraire suivante est comptée. La recherche perdue reste absente pour éviter une file de suivi différé. Les chiffres peuvent donc être sous-estimés pendant une panne.

Le test rend ensuite la table temporairement inaccessible pendant une actualisation du tableau privé. Il vérifie le verrouillage, la disparition des chiffres et le retour des totaux après reconnexion. Ces scénarios ne sollicitent aucune base distante.

### Temps de démarrage et de recherche

Lancer `site=$(node tests/analytics-build.mjs) && node tests/analytics-perf.cjs "$site"` depuis la racine. Le test compare la page beta et sa variante facultative dans des contextes neufs de 375 × 720, sans service worker. Il alterne l’ordre de passage sur six paires par moteur. Les données et le géocodage sont locaux. Les réponses aux deux requêtes Analytics après acceptation restent en attente jusqu’au résultat de recherche.

Médianes en millisecondes sur la machine de test, code applicatif de 3c1c889. Le démarrage va du début de navigation au constat du chargement des parkings terminé. La recherche va du clic simulé à la trame suivant la détection du bouton de favori affiché.

| Moteur | Démarrage sans / avec | Recherche sans / avec |
| --- | --- | --- |
| Chromium | 377,7 / 371,4 | 44,9 / 42,6 |
| WebKit | 232 / 221,5 | 65 / 66 |

La page HTML passe de 71 637 à 73 628 octets avec gzip local. Les écarts de temps restent faibles au regard de la dispersion des essais. Ces mesures ne démontrent aucun gain de vitesse et ne prédisent pas les performances sur un téléphone physique en réseau mobile. Les douze recherches avec participation ont affiché un résultat avant la réponse des compteurs.
