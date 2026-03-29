import Phaser from 'phaser';
import Preloader from './scenes/Preloader.js';
import MainMenu from './scenes/MainMenu.js';
import CharacterCreate from './scenes/CharacterCreate.js';
import TourBus from './scenes/TourBus.js';
import CityHub from './scenes/CityHub.js';
import Concert from './scenes/Concert.js';
import Results from './scenes/Results.js';
import RoadTrip from './scenes/RoadTrip.js';
import GameState from './systems/GameState.js';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  pixelArt: true,
  backgroundColor: '#0d0818',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [
    Preloader,
    MainMenu,
    CharacterCreate,
    TourBus,
    CityHub,
    Concert,
    Results,
    RoadTrip
  ],
  physics: {
    default: 'arcade',
    arcade: { debug: false }
  }
};

const game = new Phaser.Game(config);
game.gameState = new GameState();
