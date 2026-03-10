import Player from './Player.mjs';
import Collectible from './Collectible.mjs';

const socket = io();
const canvas = document.getElementById('game-window');
const context = canvas.getContext('2d');

let currentPlayer;
let allPlayers = [];
let collectibleItem;

// Initialisation au chargement via le serveur
socket.on('init', ({ id, players, item }) => {
  console.log("Connecté au serveur avec l'ID :", id);
  
  // Création du joueur local
  currentPlayer = new Player({ x: 100, y: 100, id: id });
  allPlayers = players;
  
  // Utilisation de Collectible au lieu de Item
  if (item) {
    collectibleItem = new Collectible(item);
  }
  
  // Démarrer la boucle de rendu
  requestAnimationFrame(draw);
});

// Mise à jour de l'état du jeu depuis le serveur
socket.on('update', ({ players, item }) => {
  allPlayers = players;
  if (item) collectibleItem = new Collectible(item);
});

function draw() {
  // 1. Effacer le canvas
  context.clearRect(0, 0, canvas.width, canvas.height);
  
  // 2. Dessiner le fond (Noir/Gris foncé)
  context.fillStyle = '#222';
  context.fillRect(0, 0, canvas.width, canvas.height);

  // 3. Dessiner l'objet à collecter (Petit carré OR)
  if (collectibleItem) {
    context.fillStyle = 'gold';
    context.fillRect(collectibleItem.x, collectibleItem.y, 15, 15);
  }

  // 4. Dessiner tous les joueurs
  allPlayers.forEach(p => {
    // Si c'est nous, on se dessine en BLEU, sinon en ROUGE
    context.fillStyle = (p.id === currentPlayer?.id) ? '#007bff' : '#ff4d4d';
    context.fillRect(p.x, p.y, 20, 20);
    
    // Optionnel : Afficher l'ID ou le score au-dessus
    context.fillStyle = 'white';
    context.font = '10px Arial';
    context.fillText(p.score, p.x + 5, p.y - 5);
  });

  // 5. Afficher les infos de statut (Score et Rang)
  if (currentPlayer) {
    context.fillStyle = "white";
    context.font = "16px Arial";
    context.fillText(currentPlayer.calculateRank(allPlayers), 10, 30);
    context.fillText(`Score: ${currentPlayer.score}`, 10, 50);
  } else {
    // Message d'attente si pas encore initialisé
    context.fillStyle = "white";
    context.font = "20px Arial";
    context.fillText("Connexion au serveur...", 50, 50);
  }
  
  // Relancer la boucle
  requestAnimationFrame(draw);
}

// Gestion des touches pour le mouvement
window.addEventListener('keydown', (e) => {
  if (!currentPlayer) return;
  
  let dir;
  if (e.key === 'ArrowUp' || e.key === 'w') dir = 'up';
  if (e.key === 'ArrowDown' || e.key === 's') dir = 'down';
  if (e.key === 'ArrowLeft' || e.key === 'a') dir = 'left';
  if (e.key === 'ArrowRight' || e.key === 'd') dir = 'right';

  if (dir) {
    currentPlayer.movePlayer(dir, 10);
    // On informe le serveur que l'on a bougé
    socket.emit('updatePlayer', {
      x: currentPlayer.x,
      y: currentPlayer.y,
      score: currentPlayer.score
    });
  }
});
