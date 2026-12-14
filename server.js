const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const deliveryController = require('./controllers/deliveryController');
const { connectionGuard, messageGuard } = require('./middlewares/socketGuard');

const app = express();                   
const server = http.createServer(app);   
const io = new Server(server);           

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', deliveryController.showHome);

io.use(connectionGuard);

io.on('connection', (socket) => {
  console.log(`[SERVEUR] Client connecté : ${socket.data.username} (${socket.id})`);

  
  socket.use((packet, next) => messageGuard(socket, packet, next));

  socket.on('error', (err) => console.log(`[SERVEUR] Erreur socket : ${err.message}`));

  deliveryController.registerSocketHandlers(socket);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Application lancée sur http://localhost:${PORT}`);
});