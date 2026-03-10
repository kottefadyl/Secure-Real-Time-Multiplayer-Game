class Player {
  constructor({x, y, score = 0, id}) {
    this.x = x;
    this.y = y;
    this.score = score;
    this.id = id;
  }

  movePlayer(dir, speed) {
    if (dir === 'up') this.y -= speed;
    if (dir === 'down') this.y += speed;
    if (dir === 'left') this.x -= speed;
    if (dir === 'right') this.x += speed;
  }

  collision(item) {
    // Vérification de collision simple (carrés de 20px par défaut)
    return (
      this.x < item.x + 15 &&
      this.x + 15 > item.x &&
      this.y < item.y + 15 &&
      this.y + 15 > item.y
    );
  }

  calculateRank(arr) {
    const sorted = arr.sort((a, b) => b.score - a.score);
    const rank = sorted.findIndex(p => p.id === this.id) + 1;
    return `Rank: ${rank}/${arr.length}`;
  }
}

try {
  module.exports = Player;
} catch(e) {}

export default Player;
