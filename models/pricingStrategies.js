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

const catalogue = [];
catalogue.push(new StandardStrategy());
catalogue.push(new ExpressStrategy());
catalogue.push(new VipStrategy());

function getStrategy(code) {
  for (let i = 0; i < catalogue.length; i = i + 1) {
    if (catalogue[i].code === code) {
      return catalogue[i];
    }
  }
  throw new Error('Mode de livraison inconnu : "' + code + '"');
}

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