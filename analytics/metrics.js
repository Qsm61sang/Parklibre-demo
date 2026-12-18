// Codes fermés partagés entre la compilation du client et la fonction Pages.
export const cities = {
 paris:'Paris',lyon:'Lyon',marseille:'Marseille',lille:'Lille',toulouse:'Toulouse',
 nantes:'Nantes',rennes:'Rennes',bordeaux:'Bordeaux',nice:'Nice',montpellier:'Montpellier',
 angers:'Angers',brest:'Brest',orleans:'Orléans',toulon:'Toulon',strasbourg:'Strasbourg',
 grenoble:'Grenoble',larochelle:'La Rochelle',poitiers:'Poitiers',dijon:'Dijon',
 rouen:'Rouen',tours:'Tours',reims:'Reims',le_havre:'Le Havre',saint_etienne:'Saint-Étienne',
 clermont:'Clermont-Ferrand',metz:'Metz',nancy:'Nancy',caen:'Caen',nimes:'Nîmes'
};
export const devices = {phone:'Téléphone',tablet:'Tablette',desktop:'Ordinateur',other:'Indéterminé'};
export const routes = {drive:'Plans ou Google Maps · voiture',walk:'Plans ou Google Maps · marche',ign:'IGN · marche',compare:'IGN · comparaison à pied',back:'IGN · retour'};
export const searches = {...cities,other:'Autres villes ou ville inconnue',parking:'Parking local',charge:'Recharge'};
export const allowed = new Set([devices,searches,routes].flatMap((labels,i)=>
 Object.keys(labels).map(key=>['v','s','r'][i]+'.'+key)));
