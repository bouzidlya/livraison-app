const STATUTS = ['En préparation', 'En cours de livraison', 'Livré'];

class Delivery {
  constructor({ id, destinataire, adresse, poids, distance, mode, modeLabel, prix, delai }) {
    this.id = id;
    this.destinataire = destinataire;
    this.adresse = adresse;
    this.poids = poids;          
    this.distance = distance;   
    this.mode = mode;            
    this.modeLabel = modeLabel; 
    this.prix = prix;            
    this.delai = delai;         
    this.statut = STATUTS[0];    
    this.creeLe = new Date().toISOString();
  }

  avancerStatut() {
    const position = STATUTS.indexOf(this.statut);
    const nouvellePosition = Math.min(position + 1, STATUTS.length - 1);
    this.statut = STATUTS[nouvellePosition];
  }
}

module.exports = Delivery;