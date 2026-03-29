import { CITIES } from '../data/cities.js';

export default class GameState {
  constructor() { this.reset(); }

  reset() {
    this.money = 500;
    this.fame  = 0;
    this.currentCityIndex = 0;
    this.player = { name: 'Rocker', instrument: 'Guitar', personality: 'Visionary', skinTone: '#f2d3b1' };
    this.bandmates = { Ryder: { mood: 100 }, Nova: { mood: 100 }, Zoe: { mood: 100 } };
    this.currentGig    = null;
    this.lastGigResult = null;
  }

  setPlayer(data)       { this.player = { ...this.player, ...data }; }
  addMoney(n)           { this.money += n; }
  addFame(n)            { this.fame = Math.min(100, this.fame + n); }
  setCurrentGig(v)      { this.currentGig = v; }
  setGigResult(r)       { this.lastGigResult = r; }
  getCurrentCity()      { return CITIES[this.currentCityIndex]; }
  getUnlockedCities()   { return CITIES.filter(c => this.fame >= c.fameRequired); }
  isLastCity()          { return this.currentCityIndex >= this.getUnlockedCities().length - 1; }

  goToNextCity() {
    const unlocked = this.getUnlockedCities();
    if (this.currentCityIndex < unlocked.length - 1) this.currentCityIndex++;
  }
}
