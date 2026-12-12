// ============================================================
// Le "vigile" a deux postes de contrôle :
//   1) connectionGuard : à l'ENTRÉE (nouvelle connexion)
//   2) messageGuard    : à chaque MESSAGE envoyé ensuite
// Dans les deux cas : next() = "vous pouvez passer",
//                     next(erreur) = "accès refusé".
// ============================================================

// Liste blanche : les seuls messages acceptés, avec le type de données attendu
const EVENEMENTS_AUTORISES = {
  'delivery:add': 'object',     // reçoit un objet (le formulaire)
  'delivery:advance': 'number', // reçoit un numéro de livraison
  'delivery:remove': 'number',  // reçoit un numéro de livraison
};

// ---------- Poste n°1 : contrôle à la connexion ----------
function connectionGuard(socket, next) {
  const pseudo = socket.handshake.auth.username; // envoyé par le navigateur
  const ip = socket.handshake.address;

  console.log(`[VIGILE] 🚪 Tentative de connexion ${socket.id} depuis ${ip} (pseudo: "${pseudo}")`);

  // Validation : le pseudo doit être un texte de 2 à 20 caractères
  const pseudoValide =
    typeof pseudo === 'string' && pseudo.trim().length >= 2 && pseudo.trim().length <= 20;

  if (!pseudoValide) {
    console.log(`[VIGILE] ⛔ Connexion REFUSÉE pour ${socket.id}`);
    return next(new Error('Pseudo invalide (2 à 20 caractères requis)'));
  }

  // On range le pseudo nettoyé dans socket.data : il sera disponible partout ensuite
  socket.data.username = pseudo.trim();
  console.log(`[VIGILE] ✅ Connexion acceptée : ${socket.data.username}`);
  next(); // le client peut entrer
}

// ---------- Poste n°2 : contrôle de chaque message ----------
function messageGuard(socket, packet, next) {
  // Un "packet" est un tableau : [nomDuMessage, donnée1, donnée2, ...]
  const [nomEvenement, donnees] = packet;

  console.log(`[VIGILE] 📨 ${socket.data.username} envoie "${nomEvenement}"`);

  // 1) Le message est-il dans la liste blanche ?
  if (!Object.hasOwn(EVENEMENTS_AUTORISES, nomEvenement)) {
    return refuser(socket, next, `Message "${nomEvenement}" non autorisé`);
  }

  // 2) Les données ont-elles le bon type ?
  const typeAttendu = EVENEMENTS_AUTORISES[nomEvenement];
  if (typeof donnees !== typeAttendu || donnees === null) {
    return refuser(socket, next, `Données invalides pour "${nomEvenement}"`);
  }

  next(); // tout est bon : le message continue vers le contrôleur
}

// Petite fonction utilitaire : log + prévenir le client + bloquer le message
function refuser(socket, next, message) {
  console.log(`[VIGILE] ⛔ Message bloqué (${message})`);
  socket.emit('app:error', message);
  next(new Error(message));
}

module.exports = { connectionGuard, messageGuard };