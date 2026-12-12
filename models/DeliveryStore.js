const Subject = require('./Subject');
const Delivery = require('./Delivery');
const pricing = require('./pricingStrategies');   // on garde l'objet entier, pas de déstructuration

// SINGLETON : variable au niveau du FICHIER, qui contiendra l'unique instance.
// Elle remplace "static #instance". Au départ : null (rien).
let instanceUnique = null;

class DeliveryStore extends Subject {
  constructor() {
    super();   // initialise Subject (la liste _observers)
    // Garde-fou : interdit un deuxième "new" si l'instance existe déjà
    if (instanceUnique !== null) {
      throw new Error('Utilise DeliveryStore.getInstance() au lieu de "new DeliveryStore()"');
    }
    this._deliveries = [];   // nos données en mémoire
    this._nextId = 1;        // compteur d'identifiants
  }

  // Seule porte d'entrée : crée l'instance au 1er appel, la renvoie ensuite
  static getInstance() {
    if (instanceUnique === null) {
      instanceUnique = new DeliveryStore();
    }
    return instanceUnique;
  }

  // Renvoie une COPIE de chaque livraison (on protège le tableau interne)
  getAll() {
    const copies = [];
    for (let i = 0; i < this._deliveries.length; i = i + 1) {
      copies.push(this._copier(this._deliveries[i]));
    }
    return copies;
  }

  // ---------- AJOUTER ----------
  add(donnees, auteur) {
    // STRATEGY : on récupère la stratégie du mode, puis on calcule le prix
    const strategy = pricing.getStrategy(donnees.mode);
    const calculateur = new pricing.PriceCalculator(strategy);
    const prix = calculateur.calculate(donnees.poids, donnees.distance);

    // On remplit la fiche champ par champ (à la place du "...")
    const infos = {};
    infos.id = this._nextId;
    this._nextId = this._nextId + 1;       // à la place de "this.#nextId++"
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
    this._publier('added', livraison, auteur);   // OBSERVER : on prévient tout le monde
    return livraison;
  }

  // ---------- MODIFIER ----------
  advanceStatus(id, auteur) {
    const livraison = this._trouver(id);
    livraison.avancerStatut();
    this._publier('updated', livraison, auteur);
    return livraison;
  }

  // ---------- SUPPRIMER ----------
  remove(id, auteur) {
    const livraison = this._trouver(id);   // lance une erreur si l'id n'existe pas

    // On garde toutes les livraisons sauf celle à supprimer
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

  // ---------- Méthodes internes (le "_" signale : usage interne) ----------

  // Recherche linéaire d'une livraison par son id
  _trouver(id) {
    for (let i = 0; i < this._deliveries.length; i = i + 1) {
      if (this._deliveries[i].id === id) {
        return this._deliveries[i];
      }
    }
    throw new Error('Livraison #' + id + ' introuvable');
  }

  // Copie d'un objet : on recopie chaque propriété une par une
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
    evenement.type = type;                          // 'added', 'updated' ou 'removed'
    evenement.auteur = auteur;
    evenement.delivery = this._copier(livraison);
    evenement.deliveries = this.getAll();           // liste complète à jour
    this.notify(evenement);
  }
}

module.exports = DeliveryStore;