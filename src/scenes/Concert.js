import Phaser from 'phaser';

export default class Concert extends Phaser.Scene {
  constructor() {
    super('Concert');
    this.lanes      = [180, 320, 460, 600];
    this.noteSpeed  = 220;
    this.score      = 0;
    this.combo      = 0;
    this.multiplier = 1;
    this.crowdEnergy = 50;
    this._songDuration = 30000;
    this._ended = false;
  }

  create() {
    const { width, height } = this.scale;

    // Try concert music
    try {
      if (this.cache.audio.has('concert_rock')) {
        const music = this.sound.add('concert_rock', { volume: 0.6 });
        music.play();
        this._songDuration = (music.duration || 30) * 1000;
      }
    } catch(e) {}

    // Stage background
    this._drawStage(width, height);

    // Note lanes
    this._drawLanes(width, height);

    // Notes group
    this.notes = this.physics.add.group();

    // Pre-create note texture once
    const ntg = this.add.graphics();
    ntg.fillStyle(0xc8a030); ntg.fillRoundedRect(0, 0, 70, 18, 4);
    ntg.fillStyle(0xffffff, 0.3); ntg.fillRect(6, 4, 58, 4);
    ntg.generateTexture('note_tex', 70, 18);
    ntg.destroy();

    // Keys
    this.keys = this.input.keyboard.addKeys('LEFT,UP,DOWN,RIGHT');

    // Spawn timer
    this.time.addEvent({ delay: 480, callback: this._spawnNote, callbackScope: this, loop: true });

    // End timer
    this.time.delayedCall(this._songDuration, this._endConcert, [], this);

    // UI
    this.scoreText  = this.add.text(20, 16, 'Score: 0',  { fontFamily: 'monospace', fontSize: '18px', color: '#fff' });
    this.comboText  = this.add.text(20, 40, 'Combo: 0x', { fontFamily: 'monospace', fontSize: '14px', color: '#c8a030' });
    this.timerText  = this.add.text(width / 2, 16, '', { fontFamily: 'monospace', fontSize: '16px', color: '#aaaaaa' }).setOrigin(0.5);
    this.feedbackText = this.add.text(width / 2, height - 110, '', {
      fontFamily: 'monospace', fontSize: '22px', color: '#ffffff'
    }).setOrigin(0.5).setAlpha(0);

    this.energyBar = this.add.graphics();
    this._updateEnergyBar(width);

    this._startTime = this.time.now;

    // Hit zone guide
    const hg = this.add.graphics();
    hg.lineStyle(2, 0xffffff, 0.4);
    this.lanes.forEach(x => {
      hg.fillStyle(0xffffff, 0.08);
      hg.fillRect(x - 38, height - 100, 76, 24);
      hg.strokeRect(x - 38, height - 100, 76, 24);
    });

    // Lane labels
    ['◄','▲','▼','►'].forEach((lbl, i) => {
      this.add.text(this.lanes[i], height - 88, lbl, {
        fontFamily: 'monospace', fontSize: '16px', color: '#c8a030'
      }).setOrigin(0.5);
    });
  }

  update() {
    if (this._ended) return;

    // Timer
    const elapsed = this.time.now - this._startTime;
    const remaining = Math.max(0, Math.ceil((this._songDuration - elapsed) / 1000));
    this.timerText.setText(`⏱ ${remaining}s`);

    // Miss notes that fall past hit zone
    this.notes.getChildren().slice().forEach(note => {
      if (note.active && note.y > this.scale.height - 50) {
        this._missNote(note);
      }
    });

    // Input
    const h = this.scale.height;
    const tolerance = 52;
    const hitY = h - 88;

    if (Phaser.Input.Keyboard.JustDown(this.keys.LEFT))  this._tryHit(0, hitY, tolerance);
    if (Phaser.Input.Keyboard.JustDown(this.keys.UP))    this._tryHit(1, hitY, tolerance);
    if (Phaser.Input.Keyboard.JustDown(this.keys.DOWN))  this._tryHit(2, hitY, tolerance);
    if (Phaser.Input.Keyboard.JustDown(this.keys.RIGHT)) this._tryHit(3, hitY, tolerance);
  }

  _tryHit(laneIdx, hitY, tolerance) {
    const laneX = this.lanes[laneIdx];
    let hit = false;
    this.notes.getChildren().forEach(note => {
      if (note.active && note.laneIndex === laneIdx && Math.abs(note.y - hitY) < tolerance) {
        this._hitNote(note);
        hit = true;
      }
    });
    if (!hit) {
      this.combo = 0; this.multiplier = 1;
      this.crowdEnergy = Math.max(0, this.crowdEnergy - 3);
      this._showFeedback('MISS', '#ff4444');
      this._updateUI();
    }
  }

  _spawnNote() {
    if (this._ended) return;
    const laneIdx = Phaser.Math.Between(0, 3);
    const note = this.notes.create(this.lanes[laneIdx], -20, 'note_tex');
    note.setOrigin(0.5);
    note.laneIndex = laneIdx;
    note.body.velocity.y = this.noteSpeed;
  }

  _hitNote(note) {
    try { if (this.cache.audio.has('hit_note')) this.sound.play('hit_note', { volume: 0.3 }); } catch(e) {}
    this.combo++;
    this.multiplier = this.combo > 19 ? 4 : this.combo > 9 ? 3 : this.combo > 4 ? 2 : 1;
    this.score += 10 * this.multiplier;
    this.crowdEnergy = Math.min(100, this.crowdEnergy + 5);
    note.destroy();
    this._showFeedback(this.combo > 9 ? '🔥 PERFECT!' : 'GOOD', '#88ff88');
    this._updateUI();
  }

  _missNote(note) {
    try { if (this.cache.audio.has('miss_note')) this.sound.play('miss_note', { volume: 0.2 }); } catch(e) {}
    this.combo = 0; this.multiplier = 1;
    this.crowdEnergy = Math.max(0, this.crowdEnergy - 10);
    note.destroy();
    this._updateUI();
  }

  _showFeedback(text, color) {
    this.feedbackText.setText(text).setStyle({ color }).setAlpha(1);
    this.tweens.add({ targets: this.feedbackText, alpha: 0, duration: 600, ease: 'Power2' });
  }

  _updateUI() {
    this.scoreText.setText(`Score: ${this.score}`);
    this.comboText.setText(`Combo: ${this.combo}x (×${this.multiplier})`);
    this._updateEnergyBar(this.scale.width);
  }

  _updateEnergyBar(width) {
    this.energyBar.clear();
    this.energyBar.fillStyle(0x1a1030);
    this.energyBar.fillRect(width - 220, 16, 200, 22);
    const col = this.crowdEnergy < 30 ? 0xff3333 : this.crowdEnergy < 60 ? 0xffcc00 : 0x33ff66;
    this.energyBar.fillStyle(col);
    this.energyBar.fillRect(width - 220, 16, 200 * (this.crowdEnergy / 100), 22);
    this.energyBar.lineStyle(1, 0xffffff, 0.3);
    this.energyBar.strokeRect(width - 220, 16, 200, 22);
  }

  _drawStage(width, height) {
    const bg = this.add.graphics();
    bg.fillStyle(0x0a0510); bg.fillRect(0, 0, width, height);
    // Stage floor
    bg.fillStyle(0x1a0f2a); bg.fillRect(0, height - 120, width, 120);
    bg.lineStyle(2, 0x332255); bg.lineBetween(0, height - 120, width, height - 120);
    // Spotlights
    [[0.2, 0.05], [0.5, 0.04], [0.8, 0.05]].forEach(([xr, a]) => {
      bg.fillStyle(0xffffff, a);
      bg.beginPath();
      bg.moveTo(width * xr, 0);
      bg.lineTo(width * xr - 80, height - 120);
      bg.lineTo(width * xr + 80, height - 120);
      bg.closePath(); bg.fillPath();
    });
    // Crowd silhouette
    bg.fillStyle(0x110820);
    for (let i = 0; i < 20; i++) {
      const hh = 20 + Math.sin(i * 1.7) * 8;
      bg.fillRect(i * 42, height - 140 - hh, 18, hh + 20);
    }
  }

  _drawLanes(width, height) {
    const g = this.add.graphics();
    g.lineStyle(1, 0x332255, 1);
    this.lanes.forEach(x => g.lineBetween(x, 0, x, height - 120));
  }

  _endConcert() {
    if (this._ended) return;
    this._ended = true;
    try { this.sound.stopAll(); } catch(e) {}

    const rating = this.crowdEnergy >= 85 ? 'Amazing' : this.crowdEnergy >= 65 ? 'Good' : this.crowdEnergy >= 40 ? 'OK' : 'Poor';
    this.game.gameState.setGigResult({ score: this.score, rating, energy: this.crowdEnergy });

    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Results'));
  }
}
