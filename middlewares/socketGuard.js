  
 const EVENEMENTS_AUTORISES = {
  'delivery:add': 'object',      
  'delivery:advance': 'number',  
  'delivery:remove': 'number',  
};

 function connectionGuard(socket, next) {
  const pseudo = socket.handshake.auth.username;  
  const ip = socket.handshake.address;

  console.log(`[VIGILE] 🚪 Tentative de connexion ${socket.id} depuis ${ip} (pseudo: "${pseudo}")`);

   const pseudoValide =
    typeof pseudo === 'string' && pseudo.trim().length >= 2 && pseudo.trim().length <= 20;

  if (!pseudoValide) {
    console.log(`[VIGILE] ⛔ Connexion REFUSÉE pour ${socket.id}`);
    return next(new Error('Pseudo invalide (2 à 20 caractères requis)'));
  }

   socket.data.username = pseudo.trim();
  console.log(`[VIGILE] ✅ Connexion acceptée : ${socket.data.username}`);
  next();  
}

 function messageGuard(socket, packet, next) {
   const [nomEvenement, donnees] = packet;

  console.log(`[VIGILE] 📨 ${socket.data.username} envoie "${nomEvenement}"`);

   if (!Object.hasOwn(EVENEMENTS_AUTORISES, nomEvenement)) {
    return refuser(socket, next, `Message "${nomEvenement}" non autorisé`);
  }

   const typeAttendu = EVENEMENTS_AUTORISES[nomEvenement];
  if (typeof donnees !== typeAttendu || donnees === null) {
    return refuser(socket, next, `Données invalides pour "${nomEvenement}"`);
  }

  next();  
}

 function refuser(socket, next, message) {
  console.log(`[VIGILE] ⛔ Message bloqué (${message})`);
  socket.emit('app:error', message);
  next(new Error(message));
}

module.exports = { connectionGuard, messageGuard };