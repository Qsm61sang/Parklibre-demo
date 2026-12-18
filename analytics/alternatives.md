# ParkLibre — choix d’une mesure gratuite

**Décision pour le test** — Garder la collecte désactivée. Conserver le module existant et son tableau privé. Aucun des services étudiés ne permet à lui seul de garantir l’absence de conservation d’IP sur toute la chaîne actuelle.

Le réseau traite nécessairement une adresse pour répondre. Le critère est de ne la conserver ni pour reconnaître une visite, ni dans les journaux, traces ou sauvegardes. Une ouverture volontaire compte une visite, sans dédupliquer les personnes.

| Solution | Offre et fonctions | Décision |
| --- | --- | --- |
| [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) | Gratuit, sans empreinte annoncée pour les statistiques. La [FAQ](https://developers.cloudflare.com/web-analytics/faq/) indique que les événements personnalisés ne sont pas pris en charge. | Ne couvre pas directement les sélections de villes, recherches et demandes d’itinéraire. Ne jamais placer ces données dans les URL pour contourner cette limite. |
| [GoatCounter](https://www.goatcounter.com/) | Gratuit sous conditions d’usage raisonnable. La [politique](https://www.goatcounter.com/help/privacy) décrit une correspondance entre site, IP, agent utilisateur et identifiant aléatoire en mémoire jusqu’à huit heures. | Écarté. Cette rétention pour distinguer les sessions dépasse le traitement réseau nécessaire. |
| [Simple Analytics](https://www.simpleanalytics.com/pricing) | Offre gratuite pour sites de loisir, badge obligatoire, un mois visible. [Événements personnalisés](https://docs.simpleanalytics.com/events) documentés. Le fournisseur [déclare](https://docs.simpleanalytics.com/what-we-collect) écarter les IP sans hachage et filtrer les journaux après un incident en 2019. | Candidat si le site est éligible. Confirmer les événements et l’accès privé dans ce forfait, les sous-traitants et la suppression effective. Un mois affiché ne garantit pas une purge à 30 jours. La [politique](https://www.simpleanalytics.com/privacy-policy) mentionne des sauvegardes jusqu’à 90 jours après résiliation. |
| Module ParkLibre sur hébergement maîtrisé | Les cinq statistiques sont déjà prévues. Un serveur existant pourrait limiter les frais. Le portage des fonctions D1 et la maintenance ont un coût à évaluer. | Solution de repli si les garanties manquent. Inclure le site et le point de collecte dans l’étude, ainsi que le réseau amont. Aucun hébergement gratuit validé à ce stade. |

## Vérifications avant toute expérimentation publique

1. Obtenir les réponses du fournisseur au [questionnaire de confidentialité](confidentialite.md) pour le site, ses fonctions et tout prestataire envisagé. Changer de script laisse les requêtes vers l’hébergeur du site en place.
2. Sur un environnement isolé avec données fictives, simuler une ouverture, une recherche avec ville autorisée et une demande d’itinéraire. Vérifier les totaux attendus de 1, 1 et 1, la catégorie d’appareil et le masquage de la ville sous cinq recherches. Inspecter les requêtes et les journaux accessibles. Exclure texte libre, GPS, identifiants, cookies et URL détaillées. Contrôler aussi les erreurs et la rotation des sauvegardes.
3. Vérifier le refus, le mode hors ligne sans envoi différé, le verrouillage sur iPhone et la suppression des jours hors fenêtre. Les tests locaux ne prouvent pas les pratiques internes du fournisseur.
4. Documenter les responsabilités, les transferts, l’information et les droits des visiteurs. Revoir les [conditions CNIL](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience) avant activation. Maintenir la participation volontaire et ne présumer aucune exemption.

Comparatif documentaire. Aucun compte tiers créé, aucun script installé et aucune donnée de visite envoyée pour cet examen.
