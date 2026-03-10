require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const expect = require('chai');
const socket = require('socket.io');
const helmet = require('helmet'); // Import Helmet

const fccTestingRoutes = require('./routes/fcctesting.js');
const runner = require('./test-runner.js');

const app = express();

// Sécurisation imposée par le projet
app.use(helmet.noSniff());
app.use(helmet.xssFilter());
app.use(helmet.noCache());
app.use(helmet.hidePoweredBy({ setTo: 'PHP 7.4.3' }));


app.use('/public', express.static(process.cwd() + '/public'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Index page (static HTML)
app.route('/')
  .get(function (req, res) {
    res.sendFile(process.cwd() + '/views/index.html');
  });

fccTestingRoutes(app);

app.use(function(req, res, next) {
  res.status(404).type('text').send('Not Found');
});

const portNum = process.env.PORT || 3000;
const server = app.listen(portNum, () => {
  console.log(`Listening on port ${portNum}`);
});

// ... tes imports (express, helmet, etc.) au début ...
const Player = require('./public/Player.mjs');
const Collectible = require('./public/Collectible.mjs');

let players = [];
// Création d'un objet à collecter par défaut
let currentItem = new Collectible({
  x: Math.floor(Math.random() * 600),
  y: Math.floor(Math.random() * 400),
  value: 1,
  id: Date.now()
});

const io = socket(server);

io.on('connection', (socket) => {
  console.log('New player connected:', socket.id);

  // 1. Créer le nouveau joueur et l'ajouter à la liste
  const newPlayer = new Player({
    x: Math.floor(Math.random() * 600),
    y: Math.floor(Math.random() * 400),
    id: socket.id
  });
  players.push(newPlayer);

  // 2. Envoyer les données d'initialisation au nouveau joueur
  socket.emit('init', {
    id: socket.id,
    players: players,
    item: currentItem
  });

  // 3. Informer les autres joueurs qu'un nouveau est arrivé
  socket.broadcast.emit('update', { players, item: currentItem });

  // 4. Gérer le mouvement envoyé par le client
  socket.on('updatePlayer', (data) => {
    const player = players.find(p => p.id === socket.id);
    if (player) {
      player.x = data.x;
      player.y = data.y;
      player.score = data.score;
      // Renvoi de la mise à jour à tout le monde
      io.emit('update', { players, item: currentItem });
    }
  });

  // 5. Gérer la déconnexion
  socket.on('disconnect', () => {
    players = players.filter(p => p.id !== socket.id);
    io.emit('update', { players, item: currentItem });
  });
});



module.exports = app;
