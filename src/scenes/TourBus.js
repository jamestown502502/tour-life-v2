import Phaser from 'phaser';
import { drawCharacter } from '../data/characters.js';

export default class TourBus extends Phaser.Scene {
  constructor() { super('TourBus'); }

  create() {
    const { width, height } = this.scale;
    const gs = this.game.gameState;
    const city = gs.getCurrentCity();

    this.cameras.main.fadeIn(400);

    // Bus interior walls
    const g = this.add.graphics();
    g.fillStyle(0x1a1030);
    g.fillRect(40, 40, width - 80, height - 80);
    g.lineStyle(3, 0xc8a030);
    g.strokeRect(40, 40, width - 80, height - 80);

    // Windows (scrolling)
    for (let i = 0; i < 5; i++) {
      const wx = 80 + i * 130;
      g.fillStyle(0x102040);
      g.fillRect(wx, 60, 100, 55);
      g.lineStyle(2, 0x334466);
      g.strokeRect(wx, 60, 100, 55);
    }

    // Floor line
    g.lineStyle(2, 0x332255);
    g.lineBetween(40, height - 160, width - 40, height - 160);

    // City header
    this.add.text(width / 2, 55, `📍 ${city.name.toUpperCase()}`, {
      fontFamily: 'monospace', fontSize: '20px', color: '#c8a030', letterSpacing: 3
    }).setOrigin(0.5);

    // Draw 4 characters
    const chars = [
      { key: 'Player', data: gs.player },
      { key: 'Ryder',  data: {} },
      { key: 'Nova',   data: {} },
      { key: 'Zoe',    data: {} },
    ];
    const positions = [0.18, 0.38, 0.60, 0.80];
    chars.forEach(({ key, data }, i) => {
      const c = this.add.container(width * positions[i], height * 0.52);
      drawCharacter(this, c, key, data);
      c.setScale(6);
      // Name tag
      this.add.text(width * positions[i], height * 0.52 + 70, key === 'Player' ? (gs.player.name || 'YOU') : key, {
        fontFamily: 'monospace', fontSize: '11px', color: '#a08060'
      }).setOrigin(0.5);
      // Bob animation
      this.tweens.add({
        targets: c, y: c.y - 4, duration: 850, ease: 'Sine.easeInOut',
        yoyo: true, repeat: -1, delay: i * 180
      });
    });

    // Dialogue box
    this._dialogBox = null;
    const dialogues = [
      { who: 'Ryder',   line: `Let's rock ${city.name}! 🥁` },
      { who: 'Nova',    line: 'Hope the crowd is ready for us.' },
      { who: 'Zoe',     line: "I checked the setlist. We're good." },
    ];
    let d = 0;
    const showNext = () => {
      if (d < dialogues.length) {
        this._showDialogue(dialogues[d].who, dialogues[d].line);
        d++;
        this.time.delayedCall(3200, showNext);
      }
    };
    showNext();

    // Stats bar
    this.add.text(60, height - 55, `💰 $${gs.money}`, {
      fontFamily: 'monospace', fontSize: '16px', color: '#88ee88'
    });
    this.add.text(width / 2, height - 55, `⭐ Fame: ${gs.fame}`, {
      fontFamily: 'monospace', fontSize: '16px', color: '#eeee44'
    }).setOrigin(0.5);

    // HEAD TO VENUE button
    const btn = this.add.text(width - 60, height - 55, 'HEAD TO VENUE ▸', {
      fontFamily: 'monospace', fontSize: '16px', color: '#0d0818',
      backgroundColor: '#c8a030', padding: { x: 14, y: 8 }
    }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => btn.setAlpha(0.85));
    btn.on('pointerout',  () => btn.setAlpha(1));
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('CityHub'));
    });
  }

  _showDialogue(who, text) {
    if (this._dialogBox) this._dialogBox.destroy();
    const { width, height } = this.scale;
    const bg = this.add.graphics();
    bg.fillStyle(0x0d0818, 0.92);
    bg.lineStyle(2, 0xc8a030);
    bg.fillRoundedRect(60, height - 145, width - 120, 70, 8);
    bg.strokeRoundedRect(60, height - 145, width - 120, 70, 8);
    const t = this.add.text(80, height - 128, `${who}: "${text}"`, {
      fontFamily: 'monospace', fontSize: '15px', color: '#e8e8e8',
      wordWrap: { width: width - 160 }
    });
    this._dialogBox = this.add.container(0, 0, [bg, t]);
  }
}
