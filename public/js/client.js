// ---------- 1) Connexion au serveur ----------
// Le pseudo est envoyé dans "auth" : c'est ce que le vigile va vérifier
const pseudo = (prompt('Votre pseudo (2 à 20 caractères) :') || '').trim();
const socket = io({ auth: { username: pseudo } });

// ---------- 2) Récupération des éléments de la page ----------
const elPseudo = document.getElementById('pseudo');
const elStatut = document.getElementById('statut');
const elErreur = document.getElementById('erreur');
const elListe = document.getElementById('liste');
const elCompteur = document.getElementById('compteur');
const elJournal = document.getElementById('journal');
const formulaire = document.getElementById('form-livraison');

elPseudo.textContent = pseudo || '(aucun)';

// ---------- 3) Fonctions d'affichage ----------

// Protège contre l'injection de HTML malveillant dans les champs texte
function echapper(texte) {
  const div = document.createElement('div');
  div.textContent = texte;
  return div.innerHTML;
}

// Reconstruit tout le tableau à partir de la liste reçue du serveur
function afficherLivraisons(livraisons) {
  elCompteur.textContent = livraisons.length;
  elListe.innerHTML = livraisons.map((d) => `
    <tr>
      <td>#${d.id}</td>
      <td>${echapper(d.destinataire)}<br><small>${echapper(d.adresse)}</small></td>
      <td>${d.poids} kg / ${d.distance} km</td>
      <td>${echapper(d.modeLabel)}<br><small>${echapper(d.delai)}</small></td>
      <td><strong>${d.prix.toFixed(2)} €</strong></td>
      <td><span class="badge">${echapper(d.statut)}</span></td>
      <td>
        <button data-action="advance" data-id="${d.id}"
                ${d.statut === 'Livré' ? 'disabled' : ''}>⏩ Avancer</button>
        <button data-action="remove" data-id="${d.id}" class="danger">🗑️</button>
      </td>
    </tr>
  `).join('');
}

// Ajoute une ligne en haut du journal
function ecrireJournal(message) {
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString('fr-FR')} — ${message}`;
  elJournal.prepend(li);
}

// Phrases du journal selon le type d'événement (un objet, pas de if/else !)
const phrases = {
  added: 'a ajouté la livraison',
  updated: 'a fait avancer la livraison',
  removed: 'a supprimé la livraison',
};

// ---------- 4) Réactions aux messages du serveur ----------
socket.on('connect', () => {
  elStatut.textContent = '🟢 Connecté';
});

socket.on('disconnect', () => {
  elStatut.textContent = '🔴 Déconnecté';
});

// Le vigile a refusé la connexion
socket.on('connect_error', (erreur) => {
  elStatut.textContent = `⛔ Connexion refusée : ${erreur.message} (rechargez la page)`;
});

// Liste initiale, reçue juste après la connexion
socket.on('deliveries:init', (livraisons) => {
  afficherLivraisons(livraisons);
});

// ⭐ Notification de l'OBSERVER : quelqu'un a modifié les données
socket.on('deliveries:changed', (evenement) => {
  afficherLivraisons(evenement.deliveries);
  ecrireJournal(`${evenement.auteur} ${phrases[evenement.type]} #${evenement.delivery.id}`);

  // Si c'est MOI qui viens d'ajouter, je vide le formulaire
  if (evenement.type === 'added' && evenement.auteur === pseudo) {
    formulaire.reset();
  }
});

// Message d'erreur envoyé par le serveur ou le vigile
socket.on('app:error', (message) => {
  elErreur.textContent = `⚠️ ${message}`;
});

// ---------- 5) Actions de l'utilisateur ----------

// Clic sur "Ajouter" : on envoie le formulaire au serveur
formulaire.addEventListener('submit', (e) => {
  e.preventDefault();               // empêche le rechargement de la page
  elErreur.textContent = '';
  const donnees = Object.fromEntries(new FormData(formulaire)); // formulaire → objet
  socket.emit('delivery:add', donnees);
});

// Clics sur "Avancer" ou "Supprimer" : un seul écouteur pour tout le tableau
elListe.addEventListener('click', (e) => {
  const bouton = e.target.closest('button[data-action]');
  if (!bouton) return;
  elErreur.textContent = '';
  const id = Number(bouton.dataset.id);
  socket.emit(`delivery:${bouton.dataset.action}`, id); // 'delivery:advance' ou 'delivery:remove'
});