# ParkLibre V1.0 RC3

Version issue de 0e1055f. Dans une ville couverte, chercher une destination, toucher « Direct ici », puis « Conseil ». Vérifier le point de départ de la distance, le motif du choix et le bouton d’itinéraire. Le rayon est à vol d’oiseau. En test physique sur iPhone, vérifier le retour depuis Plans, le passage en paysage et la disparition des recommandations en mode avion.

## Sources consultées le 14 décembre 2026

Les quatre grilles de Bordeaux sont consultables depuis chaque fiche jusqu’au 1er janvier 2027, heure de Paris, date de réexamen interne. Le rapprochement utilise identifiant, nom et domaine de l’opérateur. Aucune extrapolation dans le classement.

- [Camille Jullian](https://www.mtpk.fr/parking/parking-camille-jullian/) · 224
- [Gambetta](https://www.mtpk.fr/parking/parking-gambetta/) · 222
- [République](https://www.mtpk.fr/parking/parking-republique/) · 225
- [Victor Hugo](https://www.mtpk.fr/parking/parking-victor-hugo/) · 215

Pour rejouer les contrôles avec Playwright, définir BASE vers le site local, BORDEAUX_CAPTURE vers la réponse JSON de st_park_p (100 lignes au contrôle), CAPTURE_TIME vers l’heure UTC de cette réponse. Exécuter `node tests/rc3-rates.cjs`. La comparaison manuelle des tarifs avec les pages METPARK reste nécessaire. Les tests de la RC2 restent applicables.

## Collecte indépendante de Cloud

Les deux unités dans ops sont prévues pour un compte Linux sur une machine déjà disponible et allumée. La branche de travail doit être dans ~/Parklibre-demo avec Node 24 récent, Python 3, flock et Git authentifié sans interaction. Utiliser uniquement un compte habilité à écrire dans Parklibre-demo. L’exporteur cible observations-rc2. Les données collectées et les conditions de réutilisation sont décrites dans OBSERVATIONS.md.

Avant toute bascule, arrêter la boucle Cloud pour éviter de doubler les appels. Depuis le dépôt Linux, tester une collecte avec `bash scripts/collect-once.sh`, puis installer le minuteur qui active également l’archivage.

```bash
mkdir -p ~/.config/systemd/user
cp ops/parklibre-history.{service,timer} ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now parklibre-history.timer
systemctl --user list-timers parklibre-history.timer
journalctl --user -u parklibre-history.service
```

Le gestionnaire systemd utilisateur doit rester actif pour assurer la collecte après déconnexion. Désactivation possible avec `systemctl --user disable --now parklibre-history.timer`. Aucun minuteur installé sur Cloud. Les tâches planifiées GitHub Actions nécessiteraient un workflow sur la branche par défaut, laissée intacte.
