const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const deliveryController = require('./controllers/deliveryController');
const { connectionGuard, messageGuard } = require('./middlewares/socketGuard');

const app = express();                  // l'application web classique
const server = http.createServer(app);  // le serveur HTTP qui héberge Express ET Socket.io
const io = new Server(server);          // le serveur WebSocket, branché sur le même serveur

// --- Configuration d'EJS ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Fichiers statiques (CSS et JS du navigateur) ---
app.use(express.static(path.join(__dirname, 'public')));

// --- Route HTTP : la page d'accueil ---
app.get('/', deliveryController.showHome);

// --- Middleware WebSocket n°1 : le vigile de l'entrée ---
// io.use() s'exécute à CHAQUE nouvelle connexion, avant "connection"
io.use(connectionGuard);

// --- Une fois le vigile passé, la connexion est établie ---
io.on('connection', (socket) => {
  console.log(`[SERVEUR] Client connecté : ${socket.data.username} (${socket.id})`);

  // --- Middleware WebSocket n°2 : le vigile des messages ---
  // socket.use() s'exécute pour CHAQUE message reçu de ce client
  socket.use((packet, next) => messageGuard(socket, packet, next));

  // Évite un message d'avertissement quand le vigile bloque un message
  socket.on('error', (err) => console.log(`[SERVEUR] Erreur socket : ${err.message}`));

  // On confie la suite au contrôleur
  deliveryController.registerSocketHandlers(socket);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Application lancée sur http://localhost:${PORT}`);
});