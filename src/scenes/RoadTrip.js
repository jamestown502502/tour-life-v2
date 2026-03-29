import Phaser from 'phaser';

export default class RoadTrip extends Phaser.Scene {
  constructor() { super('RoadTrip'); }

  create() {
    const { width, height } = this.scale;
    const gs = this.game.gameState;
    const fromCity = gs.getCurrentCity();
    gs.goToNextCity();
    const toCity = gs.getCurrentCity();

    this.cameras.main.fadeIn(400);

    // Sky / road background
    const bg = this.add.graphics();
    bg.fillStyle(0x0d0818); bg.fillRect(0, 0, width, height);
    // Road
    bg.fillStyle(0x1a1a2e); bg.fillRect(0, height * 0.55, width, height * 0.45);
    // Road markings
    bg.lineStyle(3, 0xc8a030, 0.5);
    for (let x = -40; x < width + 40; x += 80) {
      bg.lineBetween(x, height * 0.72, x + 40, height * 0.72);
    }
    // Horizon
    bg.lineStyle(2, 0x332255); bg.lineBetween(0, height * 0.55, width, height * 0.55);

    // City silhouettes
    this._drawCitySilhouette(bg, 0, 0.35, height, 0x101020);       // behind
    this._drawCitySilhouette(bg, width * 0.55, 0.25, height, 0x180a28); // ahead

    // City labels
    this.add.text(100, height * 0.38, fromCity.name, {
      fontFamily: 'monospace', fontSize: '16px', color: '#665566'
    }).setOrigin(0.5);
    this.add.text(width - 100, height * 0.38, toCity.name, {
      fontFamily: 'monospace', fontSize: '16px', color: '#c8a030'
    }).setOrigin(0.5);

    // Header
    this.add.text(width / 2, 30, `${fromCity.name}  →  ${toCity.name}`, {
      fontFamily: 'monospace', fontSize: '20px', color: '#c8a030', letterSpacing: 2
    }).setOrigin(0.5);

    // Draw bus
    const busGfx = this.add.graphics();
    this._drawBus(busGfx);
    const bus = this.add.container(-60, height * 0.58, [busGfx]);

    // Animate bus across screen
    this.tweens.add({
      targets: bus, x: width + 80, duration: 5000, ease: 'Quad.easeInOut',
      onComplete: () => this._showArrival(toCity)
    });

    // Random event
    if (Math.random() < 0.5) {
      this.time.delayedCall(1800, this._randomEvent, [], this);
    }
  }

  _drawBus(g) {
    g.fillStyle(0xc8a030); g.fillRect(-50, -18, 100, 36);  // body
    g.fillStyle(0x0d0818); g.fillRect(-44, -14, 28, 20);   // window 1
    g.fillRect(-8,  -14, 28, 20);                            // window 2
    g.fillRect(28,  -14, 18, 20);                            // window 3
    g.fillStyle(0x102040); g.fillRect(-42,-12, 24, 16);    // glass 1
    g.fillRect(-6,  -12, 24, 16);                            // glass 2
    g.fillRect(30,  -12, 14, 16);                            // glass 3
    g.fillStyle(0x111111);
    g.fillCircle(-28, 18, 10); g.fillCircle(20, 18, 10);  // wheels
    g.fillStyle(0x333333);
    g.fillCircle(-28, 18, 6); g.fillCircle(20, 18, 6);    // hubcaps
  }

  _drawCitySilhouette(g, startX, heightRatio, h, color) {
    g.fillStyle(color);
    const buildings = [30, 55, 40, 70, 45, 35, 60, 50, 38, 65, 42];
    let x = startX;
    buildings.forEach(bh => {
      g.fillRect(x, h * heightRatio - bh, 22, bh);
      x += 26;
    });
  }

  _randomEvent() {
    const events = [
      { icon: '🚗', text: 'Van breakdown! Lost 30 minutes.' },
      { icon: '🛃', text: 'Border inspection. Ryder looked suspicious.' },
      { icon: '🎸', text: 'Nova found a new guitar pedal at a truck stop.' },
      { icon: '🌧️', text: 'Rainstorm hits. Scenic though.' },
      { icon: '🍔', text: 'Roadside diner stop. Everyone cheered up.' },
    ];
    const ev = Phaser.Math.RND.pick(events);
    const { width, height } = this.scale;

    const bg = this.add.graphics();
    bg.fillStyle(0x0d0818, 0.92); bg.lineStyle(2, 0xc8a030);
    bg.fillRoundedRect(width/2 - 200, height/2 - 40, 400, 80, 10);
    bg.strokeRoundedRect(width/2 - 200, height/2 - 40, 400, 80, 10);

    const t = this.add.text(width/2, height/2, `${ev.icon}  ${ev.text}`, {
      fontFamily: 'monospace', fontSize: '15px', color: '#e8e8e8',
      wordWrap: { width: 360 }
    }).setOrigin(0.5);

    this.time.delayedCall(2500, () => { bg.destroy(); t.destroy(); });
  }

  _showArrival(city) {
    const { width, height } = this.scale;
    this.add.text(width / 2, height * 0.42, `📍 Arrived in ${city.name}!`, {
      fontFamily: 'monospace', fontSize: '24px', color: '#c8a030'
    }).setOrigin(0.5);

    const btn = this.add.text(width / 2, height - 80, `CHECK IN  ▸`, {
      fontFamily: 'monospace', fontSize: '20px', color: '#0d0818',
      backgroundColor: '#c8a030', padding: { x: 24, y: 12 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(300, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('TourBus'));
    });
  }
}
