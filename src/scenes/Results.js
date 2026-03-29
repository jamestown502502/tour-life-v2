import Phaser from 'phaser';

export default class Results extends Phaser.Scene {
  constructor() { super('Results'); }

  create() {
    const { width, height } = this.scale;
    const gs     = this.game.gameState;
    const result = gs.lastGigResult || { score: 0, rating: 'OK', energy: 50 };
    const venue  = gs.currentGig    || { payout: 200, difficulty: 1 };

    this.cameras.main.fadeIn(400);

    // Payout
    const mult = { Poor: 0.4, OK: 0.75, Good: 1.0, Amazing: 1.5 }[result.rating] || 0.75;
    const money = Math.floor(venue.payout * mult);
    const fame  = Math.ceil(venue.difficulty * mult * 2);
    gs.addMoney(money);
    gs.addFame(fame);

    // Background panel
    this.add.rectangle(width/2, height/2, width, height, 0x0d0818);
    const panel = this.add.graphics();
    panel.fillStyle(0x1a1030, 0.95);
    panel.lineStyle(3, 0xc8a030);
    panel.fillRoundedRect(80, 60, width - 160, height - 120, 14);
    panel.strokeRoundedRect(80, 60, width - 160, height - 120, 14);

    // Rating
    const ratingColors = { Poor: '#ff4444', OK: '#ffaa33', Good: '#88ee44', Amazing: '#44eeff' };
    this.add.text(width / 2, 100, 'GIG RESULTS', {
      fontFamily: 'monospace', fontSize: '28px', color: '#c8a030', letterSpacing: 4
    }).setOrigin(0.5);

    const stars = { Poor: '⭐', OK: '⭐⭐', Good: '⭐⭐⭐', Amazing: '⭐⭐⭐⭐' }[result.rating] || '⭐';
    this.add.text(width / 2, 148, `${stars}  ${result.rating.toUpperCase()}  ${stars}`, {
      fontFamily: 'monospace', fontSize: '22px', color: ratingColors[result.rating] || '#ffffff'
    }).setOrigin(0.5);

    // Stats
    const lx = 140, rx = width - 140;
    const rows = [
      { label: 'Performance Score', value: result.score.toLocaleString(), color: '#ffffff' },
      { label: 'Crowd Energy',      value: `${Math.round(result.energy)}%`, color: '#88ccff' },
      { label: 'Money Earned',      value: `+$${money}`, color: '#88ff88' },
      { label: 'Fame Gained',       value: `+${fame} ⭐`, color: '#ffee44' },
      { label: 'Total Money',       value: `$${gs.money}`, color: '#aaffaa' },
      { label: 'Total Fame',        value: `${gs.fame} / 100`, color: '#ffdd88' },
    ];
    rows.forEach((row, i) => {
      const y = 210 + i * 44;
      this.add.text(lx, y, row.label + ':', { fontFamily: 'monospace', fontSize: '16px', color: '#aaaaaa' });
      this.add.text(rx, y, row.value, { fontFamily: 'monospace', fontSize: '16px', color: row.color }).setOrigin(1, 0);
      this.add.rectangle(width/2, y + 34, width - 200, 1, 0x2a1a3a);
    });

    // Bandmate quote
    const quotes = {
      Poor:    ['"Well... at least the van didn\'t break down." — Ryder', '"I\'ve had worse. Once." — Nova'],
      OK:      ['"Solid. Nothing more, nothing less." — Zoe', '"We\'ll get \'em next time." — Ryder'],
      Good:    ['"Now THAT\'S what I\'m talking about!" — Nova', '"The crowd was vibing. I felt it." — Zoe'],
      Amazing: ['"WE ARE LEGENDS." — Ryder', '"I\'m literally shaking. AMAZING." — Nova'],
    };
    const pool = quotes[result.rating] || quotes.OK;
    this.add.text(width / 2, height - 130, `"${Phaser.Math.RND.pick(pool)}"`, {
      fontFamily: 'monospace', fontSize: '14px', color: '#888888',
      fontStyle: 'italic', wordWrap: { width: width - 200 }
    }).setOrigin(0.5);

    // Next button
    const isLast = gs.isLastCity();
    const btnLabel = isLast ? '🎉  TOUR COMPLETE' : 'NEXT CITY  ▸';
    const btn = this.add.text(width / 2, height - 80, btnLabel, {
      fontFamily: 'monospace', fontSize: '20px', color: '#0d0818',
      backgroundColor: '#c8a030', padding: { x: 24, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start(isLast ? 'MainMenu' : 'RoadTrip');
      });
    });
  }
}
