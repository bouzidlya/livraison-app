// Liste des statuts possibles, dans l'ordre. Une livraison "avance" dans cette liste.
const STATUTS = ['En préparation', 'En cours de livraison', 'Livré'];

class Delivery {
  // On reçoit un objet avec toutes les infos, et on les range dans "this"
  constructor({ id, destinataire, adresse, poids, distance, mode, modeLabel, prix, delai }) {
    this.id = id;
    this.destinataire = destinataire;
    this.adresse = adresse;
    this.poids = poids;          // en kg
    this.distance = distance;    // en km
    this.mode = mode;            // 'standard', 'express' ou 'vip'
    this.modeLabel = modeLabel;  // 'Standard', 'Express' ou 'VIP' (pour l'affichage)
    this.prix = prix;            // calculé par la Strategy
    this.delai = delai;          // délai estimé, donné par la Strategy
    this.statut = STATUTS[0];    // toute nouvelle livraison commence "En préparation"
    this.creeLe = new Date().toISOString();
  }

  // Passe au statut suivant, sans jamais dépasser le dernier ("Livré")
  avancerStatut() {
    const position = STATUTS.indexOf(this.statut);
    const nouvellePosition = Math.min(position + 1, STATUTS.length - 1);
    this.statut = STATUTS[nouvellePosition];
  }
}

module.exports = Delivery;