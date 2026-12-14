const DeliveryStore = require('../models/DeliveryStore.js');
const { listModes, getStrategy } = require('../models/pricingStrategies');

const store = DeliveryStore.getInstance();

function showHome(req, res) {
  res.render('index', {
    titre: 'Suivi des livraisons',
    modes: listModes(), 
  });
}

function validerLivraison(data) {
  const destinataire = String(data.destinataire ?? '').trim();
  const adresse = String(data.adresse ?? '').trim();
  const poids = Number(data.poids);
  const distance = Number(data.distance);
  const mode = String(data.mode ?? '');

  if (!destinataire || !adresse) {
    return { erreur: 'Le destinataire et l\'adresse sont obligatoires.' };
  }
  if (!Number.isFinite(poids) || poids <= 0) {
    return { erreur: 'Le poids doit être un nombre supérieur à 0.' };
  }
  if (!Number.isFinite(distance) || distance < 0) {
    return { erreur: 'La distance doit être un nombre positif.' };
  }
  try {
    getStrategy(mode); 
  } catch (e) {
    return { erreur: e.message };
  }

  return { donnees: { destinataire, adresse, poids, distance, mode } };
}

function registerSocketHandlers(socket) {
  const auteur = socket.data.username; 

  const observer = (evenement) => socket.emit('deliveries:changed', evenement);
  store.subscribe(observer);
  console.log(`[CONTROLEUR] ${auteur} abonné (${store.getObserverCount()} abonné(s) au total)`);

  socket.emit('deliveries:init', store.getAll());

  socket.on('delivery:add', (data) => {
    const { erreur, donnees } = validerLivraison(data);
    if (erreur) {
      return socket.emit('app:error', erreur);
    }
    try {
      store.add(donnees, auteur);
    } catch (e) {
      socket.emit('app:error', e.message);
    }
  });

  socket.on('delivery:advance', (id) => {
    try {
      store.advanceStatus(id, auteur);
    } catch (e) {
      socket.emit('app:error', e.message);
    }
  });

  socket.on('delivery:remove', (id) => {
    try {
      store.remove(id, auteur);
    } catch (e) {
      socket.emit('app:error', e.message);
    }
  });

  socket.on('disconnect', () => {
    store.unsubscribe(observer);
    console.log(`[CONTROLEUR] ${auteur} désabonné (${store.getObserverCount()} restant(s))`);
  });
}

module.exports = { showHome, registerSocketHandlers };