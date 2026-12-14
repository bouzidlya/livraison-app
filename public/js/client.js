const pseudo = (prompt('Votre pseudo (2 à 20 caractères) :') || '').trim();
const socket = io({ auth: { username: pseudo } });

const elPseudo = document.getElementById('pseudo');
const elStatut = document.getElementById('statut');
const elErreur = document.getElementById('erreur');
const elListe = document.getElementById('liste');
const elCompteur = document.getElementById('compteur');
const elJournal = document.getElementById('journal');
const formulaire = document.getElementById('form-livraison');

elPseudo.textContent = pseudo || '(aucun)';


function echapper(texte) {
  const div = document.createElement('div');
  div.textContent = texte;
  return div.innerHTML;
}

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

function ecrireJournal(message) {
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString('fr-FR')} — ${message}`;
  elJournal.prepend(li);
}

const phrases = {
  added: 'a ajouté la livraison',
  updated: 'a fait avancer la livraison',
  removed: 'a supprimé la livraison',
};

socket.on('connect', () => {
  elStatut.textContent = '🟢 Connecté';
});

socket.on('disconnect', () => {
  elStatut.textContent = '🔴 Déconnecté';
});

socket.on('connect_error', (erreur) => {
  elStatut.textContent = `⛔ Connexion refusée : ${erreur.message} (rechargez la page)`;
});

socket.on('deliveries:init', (livraisons) => {
  afficherLivraisons(livraisons);
});

socket.on('deliveries:changed', (evenement) => {
  afficherLivraisons(evenement.deliveries);
  ecrireJournal(`${evenement.auteur} ${phrases[evenement.type]} #${evenement.delivery.id}`);

  if (evenement.type === 'added' && evenement.auteur === pseudo) {
    formulaire.reset();
  }
});

socket.on('app:error', (message) => {
  elErreur.textContent = `⚠️ ${message}`;
});

formulaire.addEventListener('submit', (e) => {
  e.preventDefault();              
  elErreur.textContent = '';
  const donnees = Object.fromEntries(new FormData(formulaire));
  socket.emit('delivery:add', donnees);
});

elListe.addEventListener('click', (e) => {
  const bouton = e.target.closest('button[data-action]');
  if (!bouton) return;
  elErreur.textContent = '';
  const id = Number(bouton.dataset.id);
  socket.emit(`delivery:${bouton.dataset.action}`, id); 
});