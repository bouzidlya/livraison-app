const Subject = require('./Subject');
const Delivery = require('./Delivery');
const pricing = require('./pricingStrategies');   

let instanceUnique = null;

class DeliveryStore extends Subject {
  constructor() {
    super();  
    if (instanceUnique !== null) {
      throw new Error('Utilise DeliveryStore.getInstance() au lieu de "new DeliveryStore()"');
    }
    this._deliveries = [];   
    this._nextId = 1;        
  }

  static getInstance() {
    if (instanceUnique === null) {
      instanceUnique = new DeliveryStore();
    }
    return instanceUnique;
  }

  getAll() {
    const copies = [];
    for (let i = 0; i < this._deliveries.length; i = i + 1) {
      copies.push(this._copier(this._deliveries[i]));
    }
    return copies;
  }

  add(donnees, auteur) {
    const strategy = pricing.getStrategy(donnees.mode);
    const calculateur = new pricing.PriceCalculator(strategy);
    const prix = calculateur.calculate(donnees.poids, donnees.distance);

    const infos = {};
    infos.id = this._nextId;
    this._nextId = this._nextId + 1;    
    infos.destinataire = donnees.destinataire;
    infos.adresse = donnees.adresse;
    infos.poids = donnees.poids;
    infos.distance = donnees.distance;
    infos.mode = donnees.mode;
    infos.modeLabel = strategy.label;
    infos.prix = prix;
    infos.delai = strategy.delai;

    const livraison = new Delivery(infos);
    this._deliveries.push(livraison);
    this._publier('added', livraison, auteur);   
    return livraison;
  }

  advanceStatus(id, auteur) {
    const livraison = this._trouver(id);
    livraison.avancerStatut();
    this._publier('updated', livraison, auteur);
    return livraison;
  }

  remove(id, auteur) {
    const livraison = this._trouver(id);   

    const reste = [];
    for (let i = 0; i < this._deliveries.length; i = i + 1) {
      if (this._deliveries[i].id !== id) {
        reste.push(this._deliveries[i]);
      }
    }
    this._deliveries = reste;

    this._publier('removed', livraison, auteur);
    return livraison;
  }


  _trouver(id) {
    for (let i = 0; i < this._deliveries.length; i = i + 1) {
      if (this._deliveries[i].id === id) {
        return this._deliveries[i];
      }
    }
    throw new Error('Livraison #' + id + ' introuvable');
  }

  _copier(objet) {
    const copie = {};
    for (const cle in objet) {
      copie[cle] = objet[cle];
    }
    return copie;
  }

  // Prépare le paquet d'information et appelle notify() (hérité de Subject)
  _publier(type, livraison, auteur) {
    const evenement = {};
    evenement.type = type;                          
    evenement.auteur = auteur;
    evenement.delivery = this._copier(livraison);
    evenement.deliveries = this.getAll();           
    this.notify(evenement);
  }
}

module.exports = DeliveryStore;