class Subject {
  constructor() {
    this._observers = [];   // la liste des fonctions abonnées
  }

  subscribe(observer) {
    // Le Set évitait les doublons : on le fait à la main
    let dejaPresent = false;
    for (let i = 0; i < this._observers.length; i = i + 1) {
      if (this._observers[i] === observer) {
        dejaPresent = true;
      }
    }
    if (dejaPresent === false) {
      this._observers.push(observer);
    }
  }

  unsubscribe(observer) {
    // On reconstruit la liste sans l'observer à retirer
    const reste = [];
    for (let i = 0; i < this._observers.length; i = i + 1) {
      if (this._observers[i] !== observer) {
        reste.push(this._observers[i]);
      }
    }
    this._observers = reste;
  }

  notify(evenement) {
    for (let i = 0; i < this._observers.length; i = i + 1) {
      const observer = this._observers[i];   // une FONCTION rangée dans le tableau
      try {
        observer(evenement);                 // on l'appelle avec l'événement
      } catch (erreur) {
        console.error('[Observer] Un abonné a échoué : ' + erreur.message);
      }
    }
  }

  getObserverCount() {
    return this._observers.length;
  }
}

module.exports = Subject;