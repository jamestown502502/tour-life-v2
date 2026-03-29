import Phaser from 'phaser';
import { drawCharacter } from '../data/characters.js';

export default class MainMenu extends Phaser.Scene {
  constructor() { super('MainMenu'); }

  create() {
    const { width, height } = this.scale;

    // Background gradient
    this.add.rectangle(width/2, height/2, width, height, 0x0d0818);

    // Decorative stage spotlights
    this._drawSpotlights(width, height);

    // Try background music
    try {
      if (this.cache.audio.has('menu_theme')) {
        const music = this.sound.add('menu_theme', { loop: true, volume: 0.4 });
        music.play();
      }
    } catch (e) {}

    // Title
    this.add.text(width / 2, height * 0.15, 'TOUR LIFE', {
      fontFamily: 'monospace', fontSize: '72px', color: '#c8a030',
      stroke: '#000000', strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(width / 2, height * 0.26, 'INTERNATIONAL DATES', {
      fontFamily: 'monospace', fontSize: '22px', color: '#ffffff',
      letterSpacing: 6,
    }).setOrigin(0.5);

    // Animated characters
    const chars = ['Ryder', 'Nova', 'Zoe'];
    const xPositions = [0.25, 0.5, 0.75];
    chars.forEach((name, i) => {
      const c = this.add.container(width * xPositions[i], height * 0.58);
      drawCharacter(this, c, name);
      c.setScale(7);
      this.tweens.add({
        targets: c, y: c.y - 6, duration: 900, ease: 'Sine.easeInOut',
        yoyo: true, repeat: -1, delay: i * 220
      });
    });

    // Menu buttons
    const btnY  = height * 0.80;
    const btnGap = 52;
    this._addButton(width / 2, btnY,           'NEW GAME', () => this._startGame());
    this._addButton(width / 2, btnY + btnGap,  'CONTINUE',  () => {});
    this._addButton(width / 2, btnY + btnGap*2,'SETTINGS',  () => {});

    // Keyboard shortcuts
    try {
      this.input.keyboard.on('keydown-ENTER', () => this._startGame());
      this.input.keyboard.on('keydown-SPACE', () => this._startGame());
    } catch(e) {}

    // Footer
    this.add.text(width / 2, height - 14, 'Bennett AI Solutions Inc. | v2.0', {
      fontFamily: 'monospace', fontSize: '10px', color: '#443355',
    }).setOrigin(0.5);
  }

  _drawSpotlights(w, h) {
    const g = this.add.graphics();
    [[0.2, 0.4], [0.5, 0.55], [0.8, 0.45]].forEach(([x, spread]) => {
      g.fillStyle(0xffffff, 0.03);
      g.beginPath();
      g.moveTo(w * x, 0);
      g.lineTo(w * x - w * spread, h);
      g.lineTo(w * x + w * spread, h);
      g.closePath();
      g.fillPath();
    });
  }

  _addButton(x, y, label, cb) {
    const btn = this.add.text(x, y, label, {
      fontFamily: 'monospace', fontSize: '22px', color: '#ffffff',
      padding: { x: 28, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => btn.setStyle({ color: '#c8a030' }));
    btn.on('pointerout',  () => btn.setStyle({ color: '#ffffff' }));
    btn.on('pointerdown', cb);
    return btn;
  }

  _startGame() {
    if (this._transitioning) return;
    this._transitioning = true;
    try { this.sound.stopAll(); } catch(e) {}
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.game.gameState.reset();
      this.scene.start('CharacterCreate');
    });
  }
}
