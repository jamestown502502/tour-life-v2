import Phaser from 'phaser';

export default class CityHub extends Phaser.Scene {
  constructor() { super('CityHub'); }

  create() {
    const { width, height } = this.scale;
    const gs = this.game.gameState;
    const city = gs.getCurrentCity();

    this.cameras.main.fadeIn(400);
    this.cameras.main.setBackgroundColor(city.colorTint || 0x0d0818);

    // Header
    this.add.text(width / 2, 38, `WELCOME TO ${city.name.toUpperCase()}`, {
      fontFamily: 'monospace', fontSize: '26px', color: '#c8a030', letterSpacing: 2
    }).setOrigin(0.5);
    this.add.text(width / 2, 68, 'SELECT A VENUE', {
      fontFamily: 'monospace', fontSize: '16px', color: '#aaaaaa', letterSpacing: 4
    }).setOrigin(0.5);

    // Stats
    this.add.text(28, 28, `💰 $${gs.money}`, { fontFamily: 'monospace', fontSize: '15px', color: '#88ee88' });
    this.add.text(width - 28, 28, `⭐ ${gs.fame} fame`, { fontFamily: 'monospace', fontSize: '15px', color: '#eeee44' }).setOrigin(1, 0);

    // Divider
    this.add.rectangle(width / 2, 92, width - 60, 1, 0x332244);

    // Venue cards
    const venues = [
      { name: 'The Dive Bar',    emoji: '🍺', capacity:    80, payout:  200, difficulty: 1, desc: 'Intimate. Loud. Sweaty. Perfect.' },
      { name: 'City Theatre',    emoji: '🎭', capacity:   500, payout:  700, difficulty: 2, desc: 'Real stage. Real sound system.' },
      { name: 'Metro Arena',     emoji: '🏟️', capacity: 3000, payout: 2000, difficulty: 3, desc: 'Go big or go home.' },
    ];
    venues.forEach((v, i) => this._venueCard(width / 2, 165 + i * 140, v, gs));
  }

  _venueCard(x, y, v, gs) {
    const g = this.add.graphics();
    g.fillStyle(0x1a1030, 1);
    g.lineStyle(2, 0xc8a030, 0.7);
    g.fillRoundedRect(x - 320, y - 55, 640, 110, 10);
    g.strokeRoundedRect(x - 320, y - 55, 640, 110, 10);

    this.add.text(x - 300, y - 35, `${v.emoji}  ${v.name}`, {
      fontFamily: 'monospace', fontSize: '20px', color: '#c8a030'
    });
    this.add.text(x - 300, y - 5, v.desc, {
      fontFamily: 'monospace', fontSize: '13px', color: '#998899'
    });
    this.add.text(x - 300, y + 22, `Capacity: ${v.capacity.toLocaleString()}   |   Est. Payout: $${v.payout}   |   Difficulty: ${'★'.repeat(v.difficulty)}${'☆'.repeat(3-v.difficulty)}`, {
      fontFamily: 'monospace', fontSize: '13px', color: '#cccccc'
    });

    const btn = this.add.text(x + 220, y, 'PLAY ▸', {
      fontFamily: 'monospace', fontSize: '18px', color: '#0d0818',
      backgroundColor: '#c8a030', padding: { x: 16, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    btn.on('pointerover', () => btn.setAlpha(0.82));
    btn.on('pointerout',  () => btn.setAlpha(1));
    btn.on('pointerdown', () => {
      gs.setCurrentGig(v);
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Concert'));
    });
  }
}
