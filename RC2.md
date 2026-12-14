# ParkLibre V1.0 RC2 · 14 décembre 2026

Branche v100-rc2 issue de 020b1e5. Le rayon du comparateur est mesuré à vol d’oiseau depuis le point indiqué dans l’interface. Il limite les résultats et les raccourcis Conseil et Plus proche. La carte et ses compteurs restent globaux. Le tri par prix ne conseille jamais un parking sans prix vérifié. Le changement de ville réinitialise le rayon et le filtre de disponibilité.

## Exploitation

À la racine du dépôt de démonstration, lancer une seule instance de `PL_PUBLISH=1 bash scripts/sample-history.sh` avec Node 24 récent, Python 3 et Git authentifié. Sans cette variable, les écritures restent locales. Les mesures sont contrôlées avant stockage SQLite. L’exporteur fusionne les observations par ville, date source et identifiant dans une copie temporaire de la branche observations-rc2. Un conflit de valeurs interrompt l’envoi. Aucune écriture forcée. Un échec réseau laisse les mesures locales disponibles pour la tentative suivante.

La collecte dépend du processus Cloud actif. GitHub conserve les archives après arrêt. Le déclenchement planifié GitHub Actions nécessiterait un workflow sur la branche par défaut, laissée intacte. Voir OBSERVATIONS.md pour les licences et la portée des données.

## Vérification

Reprendre les commandes de RC1.md avec BASE pointant vers la RC2. Le test france-live.cjs vérifie aussi le rayon de 250 m, le retour au centre et la désactivation du conseil sans tarif. Contrôler sur iPhone que le rayon et le tri restent accessibles en paysage. Aucune prédiction diffusée.

Les contrôles ont relevé des dates futures à Lille et Strasbourg. La source marseillaise reste conditionnelle. Rennes a été testé avec une réponse 429 simulée. La source statique de Toulouse ne documente pas de places libres dans ses champs. L’accès à l’API dynamique de Montpellier a échoué depuis Cloud.
