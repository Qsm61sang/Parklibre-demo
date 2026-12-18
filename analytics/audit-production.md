# ParkLibre Analytics — décision de mise en production

**Garder la collecte publique désactivée.** Audit du code de la branche Analytics à partir de `974e7d2`, avec exclusion des aides de configuration dans la compilation facultative. Ce bilan ne certifie ni les pratiques de l’hébergeur ni la conformité juridique.

## Ce qui a été vérifié

- La page principale et le service worker de `beta` sont identiques à ceux de `pages-beta` au commit `fe5dd0b`. La compilation facultative crée une copie distincte. Les pages de génération de clé et d’installation de la purge restent disponibles dans le projet de test et sont exclues de cette copie.
- Les tests locaux vérifient le refus par défaut, le retrait, DNT et GPC, la liste fermée de codes et le rejet des corps de requête. Le module ne lit pas les IP pour les compteurs. Cela ne couvre pas les journaux du réseau.
- La page de connexion est publique. L’API exige la clé pour afficher les résultats. Les tests contrôlent le verrouillage, la purge, les pannes et les totaux de 10 400 événements en SQLite. Le seuil de cinq recherches par ville ne garantit pas cinq personnes distinctes. Les événements peuvent être répétés, donc ces chiffres ne prouvent pas le nombre de visiteurs uniques.
- Les performances et essais mobiles sont [documentés dans le guide](README.md). Ils ne valident pas les quotas D1, le réseau mobile ni les réglages distants actuels.

## Conditions à réunir avant ouverture

1. **Conservation des IP.** Obtenir une réponse écrite couvrant Pages, Workers, réseau, journaux de sécurité et d’erreur, sauvegardes et sous-traitants. Vérifier la configuration effective des journaux, traces et exports des deux services. La capture du Worker de test montre des journaux activés à cet instant. Leur état actuel est inconnu. Suivre le [questionnaire](confidentialite.md). Sans garantie suffisante, maintenir la suspension.
2. **Information et droits.** Renseigner le responsable, le contact, les transferts et garanties applicables. Valider le contrat de traitement, la durée de restauration D1 du forfait retenu, la notice et le mécanisme de consentement avec le responsable du traitement. Documenter la décision au regard du RGPD et des recommandations CNIL. Les indicateurs de configuration restent des déclarations manuelles.
3. **Environnement distinct.** Après les deux validations précédentes, tester sur une origine dédiée, avec une clé propre, une base séparée et un Worker de purge lié uniquement à cette base. Vérifier le passage quotidien et l’alerte en cas d’échec. Le passage déjà constaté sur la base de test ne valide aucune autre base.
4. **Recette finale.** Sur iPhone réel, contrôler le refus, l’accord, l’arrêt, le mode avion, la reprise et le verrouillage avec des données fictives. Vérifier les chiffres, le comportement en cas de quota atteint et la procédure d’arrêt avant toute ouverture.

## Arrêt et contrôle

Désactiver la collecte côté serveur avec `ANALYTICS_ENABLED=no`, redéployer et vérifier le rejet des événements depuis une ancienne page. Revenir à la sortie `beta` sans compilation Analytics pour retirer le client. Cette sortie contient les aides du projet de test. Pour revenir au site stable sans ces aides, utiliser le déploiement stable validé. Maintenir la purge tant que des compteurs subsistent.
