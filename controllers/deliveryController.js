const DeliveryStore = require('../models/DeliveryStore.js');
const { listModes, getStrategy } = require('../models/pricingStrategies');

// On récupère LE store unique (Singleton). Où qu'on appelle getInstance(),
// on obtient exactement le même objet.
const store = DeliveryStore.getInstance();

// ---------- Partie HTTP : affiche la page ----------
function showHome(req, res) {
  // render() prend views/index.ejs et lui passe les variables dont il a besoin
  res.render('index', {
    titre: 'Suivi des livraisons',
    modes: listModes(), // pour construire le menu déroulant
  });
}

// ---------- Vérification des données du formulaire ----------
// Ne jamais faire confiance au navigateur : on revérifie tout côté serveur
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
    getStrategy(mode); // lève une erreur si le mode n'existe pas
  } catch (e) {
    return { erreur: e.message };
  }

  return { donnees: { destinataire, adresse, poids, distance, mode } };
}

// ---------- Partie WebSocket : réagit aux messages du client ----------
function registerSocketHandlers(socket) {
  const auteur = socket.data.username; // posé par le vigile à la connexion

  // OBSERVER : ce client devient un "abonné" du store.
  // Dès que le store change, cette fonction est appelée et envoie la mise à jour à ce client.
  const observer = (evenement) => socket.emit('deliveries:changed', evenement);
  store.subscribe(observer);
  console.log(`[CONTROLEUR] ${auteur} abonné (${store.observerCount} abonné(s) au total)`);

  // Dès la connexion, on envoie l'état actuel de la liste
  socket.emit('deliveries:init', store.getAll());

  // --- Le client veut AJOUTER une livraison ---
  socket.on('delivery:add', (data) => {
    const { erreur, donnees } = validerLivraison(data);
    if (erreur) {
      return socket.emit('app:error', erreur);
    }
    try {
      store.add(donnees, auteur); // le store s'occupe du reste (prix + notification)
    } catch (e) {
      socket.emit('app:error', e.message);
    }
  });

  // --- Le client veut FAIRE AVANCER le statut ---
  socket.on('delivery:advance', (id) => {
    try {
      store.advanceStatus(id, auteur);
    } catch (e) {
      socket.emit('app:error', e.message);
    }
  });

  // --- Le client veut SUPPRIMER une livraison ---
  socket.on('delivery:remove', (id) => {
    try {
      store.remove(id, auteur);
    } catch (e) {
      socket.emit('app:error', e.message);
    }
  });

  // --- Le client part : on le désabonne pour ne plus lui écrire dans le vide ---
  socket.on('disconnect', () => {
    store.unsubscribe(observer);
    console.log(`[CONTROLEUR] ${auteur} désabonné (${store.observerCount} restant(s))`);
  });
}

module.exports = { showHome, registerSocketHandlers };