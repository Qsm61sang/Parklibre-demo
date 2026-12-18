export function noticeHTML(env){
 function field(name){
  const value=env[name]?.trim();
  if(!value||value.length>2000||/[<>]/.test(value))throw Error('Champ public à vérifier '+name);
  return value.replaceAll('&','&amp;');
 }
 const contact=field('ANALYTICS_CONTACT');
 if(!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(contact))throw Error('Adresse de contact invalide');
 return `<!doctype html>
<html lang="fr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Mesure d’audience et droits · ParkLibre</title>
<style>body{margin:auto;padding:1.25rem;max-width:40rem;font:1.1rem/1.55 system-ui;color:#153832;background:#f6faf8;overflow-wrap:anywhere}h1,h2{line-height:1.2}h1{font-size:1.75rem}h2{font-size:1.3rem;margin-top:1.6em}a{color:#006550}</style>
</head><body><main>
<strong>ParkLibre</strong><h1>Mesure d’audience et droits</h1>
<p>Responsable du traitement — ${field('ANALYTICS_CONTROLLER')}</p>
<p>Contact — <a href="mailto:${contact}">${contact}</a></p>
<h2>Tu choisis de participer</h2>
<p>Avec ton consentement, nous comptons les usages pour améliorer ParkLibre. Le service reste accessible si tu refuses. Dans les réglages, tu peux accepter, refuser ou arrêter à tout moment. Ferme cet onglet pour revenir à ton choix. La participation cesse au rechargement ou à la perte de connexion. Le retour en ligne nécessite un nouvel accord.</p>
<h2>Ce que nous comptons</h2>
<p>Une ouverture après accord, le type approximatif d’appareil estimé dans ton navigateur, les recherches sélectionnées, les villes reconnues dans une liste limitée et les demandes d’itinéraires. Une ville apparaît au bilan à partir de cinq recherches.</p>
<p>La mesure ne crée ni cookie de suivi ni empreinte. Les compteurs de ParkLibre ne conservent ni adresse IP, ni texte saisi, ni coordonnées GPS. Pour acheminer les requêtes et assurer la sécurité du réseau, Cloudflare traite des données techniques, dont l’adresse IP. Cette notice concerne uniquement la mesure d’audience.</p>
<h2>Accès et durée</h2>
<p>Les administrateurs habilités consultent des totaux quotidiens sur 30 jours. Cloudflare assure l’hébergement et le stockage. Les copies de restauration D1 Free peuvent subsister jusqu’à sept jours supplémentaires.</p>
<p>Transferts hors Espace économique européen — ${field('ANALYTICS_TRANSFERS')}</p>
<h2>Tes droits</h2>
<p>Le retrait arrête les prochains envois sans remettre en cause le traitement antérieur. Les compteurs ne comportent aucun identifiant permettant de sélectionner tes contributions pour les retirer des totaux. Pour toute question ou demande d’accès, de rectification, d’effacement, de limitation, de portabilité ou d’opposition selon les conditions applicables, utilise le contact ci-dessus. Tu peux aussi <a href="https://www.cnil.fr/fr/plaintes">saisir la CNIL</a>.</p>
</main></body></html>`;
}
