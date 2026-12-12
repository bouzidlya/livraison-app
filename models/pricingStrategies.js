// ---------- Le contrat : toute stratégie a code, label, delai et calculate() ----------
class PricingStrategy {
  constructor(code, label, delai) {
    this.code = code;
    this.label = label;
    this.delai = delai;
  }

  calculate(poids, distance) {
    throw new Error('calculate() doit être implémentée dans la stratégie');
  }
}

// ---------- Les trois stratégies : une formule chacune ----------
class StandardStrategy extends PricingStrategy {
  constructor() {
    super('standard', 'Standard', '3 à 5 jours');
  }
  calculate(poids, distance) {
    return 5 + poids * 1 + distance * 0.5;
  }
}

class ExpressStrategy extends PricingStrategy {
  constructor() {
    super('express', 'Express', '24 heures');
  }
  calculate(poids, distance) {
    return 12 + poids * 2 + distance * 1;
  }
}

class VipStrategy extends PricingStrategy {
  constructor() {
    super('vip', 'VIP', '2 heures');
  }
  calculate(poids, distance) {
    return 25 + poids * 0.5;
  }
}

// ---------- Le catalogue : un simple tableau (à la place de la Map) ----------
const catalogue = [];
catalogue.push(new StandardStrategy());
catalogue.push(new ExpressStrategy());
catalogue.push(new VipStrategy());

// Recherche linéaire par code. Le "if" ici CHERCHE dans le catalogue,
// il ne choisit pas une formule : ce n'est donc pas un if/else sur les modes.
function getStrategy(code) {
  for (let i = 0; i < catalogue.length; i = i + 1) {
    if (catalogue[i].code === code) {
      return catalogue[i];
    }
  }
  throw new Error('Mode de livraison inconnu : "' + code + '"');
}

// Liste des modes pour le menu déroulant de la vue
function listModes() {
  const resultat = [];
  for (let i = 0; i < catalogue.length; i = i + 1) {
    const fiche = {};
    fiche.code = catalogue[i].code;
    fiche.label = catalogue[i].label;
    fiche.delai = catalogue[i].delai;
    resultat.push(fiche);
  }
  return resultat;
}

// ---------- Le contexte : tient une stratégie sans savoir laquelle ----------
class PriceCalculator {
  constructor(strategy) {
    this.strategy = strategy;
  }

  setStrategy(strategy) {
    this.strategy = strategy;
  }

  calculate(poids, distance) {
    const prix = this.strategy.calculate(poids, distance);
    return Math.round(prix * 100) / 100;   // arrondi à 2 décimales
  }
}

module.exports = {getStrategy, listModes, PriceCalculator };