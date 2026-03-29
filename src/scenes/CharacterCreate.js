import Phaser from 'phaser';
import { drawCharacter } from '../data/characters.js';

export default class CharacterCreate extends Phaser.Scene {
  constructor() {
    super('CharacterCreate');
    this._config = { name: 'PLAYER', instrument: 'Guitar', personality: 'Visionary', skinTone: '#f2d3b1' };
    this._preview = null;
  }

  create() {
    const { width, height } = this.scale;
    this.add.rectangle(width/2, height/2, width, height, 0x0d0818);
    this.cameras.main.fadeIn(300);

    // Title
    this.add.text(width / 2, 28, 'CREATE YOUR CHARACTER', {
      fontFamily: 'monospace', fontSize: '22px', color: '#c8a030', letterSpacing: 4
    }).setOrigin(0.5);

    // Character preview (right side)
    this._preview = this.add.container(width * 0.78, height * 0.45);
    this._preview.setScale(9);
    this._redrawPreview();

    const lx = 80; // left column x

    // Name
    this._addLabel(lx, 70, 'NAME:');
    const nameBg = this.add.rectangle(lx, 95, 200, 24, 0x1a1030).setOrigin(0, 0.5);
    nameBg.setStrokeStyle(1, 0x4a3a6a);
    this._nameText = this.add.text(lx + 8, 95, this._config.name, {
      fontFamily: 'monospace', fontSize: '14px', color: '#e8d8a0'
    }).setOrigin(0, 0.5);
    nameBg.setInteractive({ useHandCursor: true });
    nameBg.on('pointerdown', () => {
      const val = window.prompt('Enter your name:', this._config.name);
      if (val && val.trim()) {
        this._config.name = val.trim().toUpperCase().slice(0, 12);
        this._nameText.setText(this._config.name);
      }
    });

    // Instrument
    this._addLabel(lx, 130, 'INSTRUMENT:');
    this._createSelector(lx, 155, ['Guitar', 'Bass', 'Keys', 'Violin', 'Drums'], 'instrument');

    // Personality
    this._addLabel(lx, 205, 'PERSONALITY:');
    this._createSelector(lx, 230, ['Visionary', 'Hustler', 'Rebel'], 'personality');

    // Skin tone
    this._addLabel(lx, 290, 'SKIN TONE:');
    const skins = ['#f2d3b1','#d8ae88','#b48a60','#8b6849','#63472f','#3b2a1d'];
    skins.forEach((col, i) => {
      const swatch = this.add.rectangle(lx + i * 32, 322, 24, 24, parseInt(col.slice(1), 16))
        .setOrigin(0, 0.5)
        .setStrokeStyle(1, 0x888888)
        .setInteractive({ useHandCursor: true });
      swatch.on('pointerdown', () => {
        this._config.skinTone = col;
        this._redrawPreview();
      });
      swatch.on('pointerover', () => swatch.setStrokeStyle(2, 0xffffff));
      swatch.on('pointerout',  () => swatch.setStrokeStyle(1, 0x888888));
    });

    // Divider
    this.add.rectangle(width/2, 380, width - 40, 1, 0x2a1a3a);

    // BEGIN button
    const startBtn = this.add.text(width / 2, height - 42, '▸  BEGIN THE TOUR', {
      fontFamily: 'monospace', fontSize: '20px', color: '#0d0818',
      backgroundColor: '#c8a030', padding: { x: 24, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    startBtn.on('pointerover', () => startBtn.setAlpha(0.85));
    startBtn.on('pointerout',  () => startBtn.setAlpha(1));
    startBtn.on('pointerdown', () => this._startTour());

    this.input.keyboard.on('keydown-ENTER', () => this._startTour());
  }

  _addLabel(x, y, text) {
    this.add.text(x, y, text, {
      fontFamily: 'monospace', fontSize: '12px', color: '#a08060'
    });
  }

  _createSelector(x, y, options, key) {
    let cx = x;
    options.forEach(opt => {
      const btn = this.add.text(cx, y, opt, {
        fontFamily: 'monospace', fontSize: '13px', color: '#ffffff',
        backgroundColor: '#1a1030', padding: { x: 8, y: 5 }
      }).setInteractive({ useHandCursor: true });
      btn.on('pointerdown', () => {
        this._config[key] = opt;
        this._redrawPreview();
      });
      btn.on('pointerover', () => btn.setStyle({ color: '#c8a030' }));
      btn.on('pointerout',  () => btn.setStyle({ color: '#ffffff' }));
      cx += btn.width + 10;
    });
  }

  _redrawPreview() {
    this._preview.removeAll(true);
    drawCharacter(this, this._preview, 'Player', this._config);
  }

  _startTour() {
    if (this._going) return;
    this._going = true;
    this.game.gameState.setPlayer(this._config);
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('TourBus');
    });
  }
}
