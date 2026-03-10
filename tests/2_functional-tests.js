const chai = require('chai');
const assert = chai.assert;

// On importe les classes pour les tester
const Player = require('../public/Player.mjs');
const Collectible = require('../public/Collectible.mjs');

suite('Functional Tests', () => {

  suite('Player Class Logic', () => {
    test('Le joueur doit posséder un x, y, score, et id à la création.', (done) => {
      const player = new Player({x: 10, y: 10, score: 0, id: 'test-id'});
      assert.equal(player.x, 10);
      assert.equal(player.y, 10);
      assert.equal(player.score, 0);
      assert.equal(player.id, 'test-id');
      done();
    });

    test('movePlayer(dir, speed) doit modifier les coordonnées correctement.', (done) => {
      const player = new Player({x: 10, y: 10, id: '1'});
      player.movePlayer('up', 5);
      assert.equal(player.y, 5);
      player.movePlayer('down', 10);
      assert.equal(player.y, 15);
      player.movePlayer('left', 5);
      assert.equal(player.x, 5);
      player.movePlayer('right', 10);
      assert.equal(player.x, 15);
      done();
    });

    test('collision(item) doit renvoyer true si le joueur touche l\'objet.', (done) => {
      const player = new Player({x: 100, y: 100, id: '1'});
      const item = new Collectible({x: 105, y: 105, value: 1, id: 'item-1'});
      assert.isTrue(player.collision(item));
      done();
    });

    test('calculateRank(arr) doit renvoyer le bon format de chaîne.', (done) => {
      const p1 = new Player({x: 0, y: 0, score: 100, id: '1'});
      const p2 = new Player({x: 0, y: 0, score: 50, id: '2'});
      const arr = [p1, p2];
      assert.equal(p1.calculateRank(arr), "Rank: 1/2");
      assert.equal(p2.calculateRank(arr), "Rank: 2/2");
      done();
    });
  });

  suite('Collectible Class Logic', () => {
    test('L\'objet doit posséder x, y, value, et id.', (done) => {
      const item = new Collectible({x: 50, y: 50, value: 5, id: 'item-1'});
      assert.equal(item.x, 50);
      assert.equal(item.y, 50);
      assert.equal(item.value, 5);
      assert.equal(item.id, 'item-1');
      done();
    });
  });

});
