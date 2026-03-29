import Phaser from 'phaser';

export default class Preloader extends Phaser.Scene {
  constructor() { super('Preloader'); }

  preload() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Loading bar UI
    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x1a1030, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2 - 30, 320, 50);

    this.add.text(width / 2, height / 2 - 60, 'TOUR LIFE', {
      fontFamily: 'monospace', fontSize: '28px', color: '#c8a030'
    }).setOrigin(0.5);

    const percentText = this.add.text(width / 2, height / 2 - 5, '0%', {
      fontFamily: 'monospace', fontSize: '18px', color: '#ffffff'
    }).setOrigin(0.5);

    this.load.on('progress', (value) => {
      percentText.setText(parseInt(value * 100) + '%');
      progressBar.clear();
      progressBar.fillStyle(0xc8a030, 1);
      progressBar.fillRect(width / 2 - 150, height / 2 - 20, 300 * value, 30);
    });

    // Gracefully handle missing assets — game continues either way
    this.load.on('loaderror', (file) => {
      console.warn(`[TourLife] Asset not found, skipping: ${file.key}`);
    });

    this.load.on('complete', () => {
      this.scene.start('MainMenu');
    });

    // Attempt audio — will skip silently if files don't exist
    try {
      this.load.audio('menu_theme', 'audio/menu_theme.mp3');
      this.load.audio('concert_rock', 'audio/concert_rock.mp3');
      this.load.audio('hit_note', 'audio/hit_note.ogg');
      this.load.audio('miss_note', 'audio/miss_note.ogg');
    } catch (e) {
      console.warn('[TourLife] Audio registration failed, continuing without audio.');
    }
  }
}
