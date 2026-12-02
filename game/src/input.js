// Sunpetal Acres — keyboard and mouse: the gardener answers at once.
import { CROPS, TOOLS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { hitUI } from './render.js';

export class Input {
  constructor(canvas, world, onEvent) {
    this.canvas = canvas;
    this.world = world;
    this.onEvent = onEvent;
    this.keys = new Set();
    this.mouse = { x: 0, y: 0 };
    canvas.addEventListener('keydown', (e) => this.keyDown(e));
    canvas.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('click', (e) => this.click(e));
    canvas.addEventListener('mousemove', (e) => this.mouseMove(e));
    canvas.setAttribute('tabindex', '0');
  }

  keyDown(e) {
    const k = e.key.toLowerCase();
    this.keys.add(k);
    const s = this.world.s;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (s.screen === SCREEN_TITLE && (k === 'enter' || k === ' ')) {
      this.onEvent(this.world.startGame());
      return;
    }
    if (s.screen === SCREEN_OVER && (k === 'enter' || k === ' ')) {
      this.world.reset(s.seed);
      this.onEvent(this.world.startGame());
      return;
    }
    // Pause toggles from either side: while paused the screen is 'pause',
    // not 'play', so this must be handled before the play-only gate below.
    if (k === 'p' && (s.screen === SCREEN_PLAY || s.screen === 'pause')) {
      s.paused = !s.paused;
      s.screen = s.paused ? 'pause' : SCREEN_PLAY;
      return;
    }
    if (s.screen !== SCREEN_PLAY) return;
    if (s.paused) return;
    const seedIndex = ['1', '2', '3', '4'].indexOf(k);
    if (seedIndex >= 0) {
      this.onEvent(this.world.selectSeed(CROPS[seedIndex].id));
      return;
    }
    if (k === '5') this.onEvent(this.world.selectTool(TOOLS.water));
    else if (k === '6') this.onEvent(this.world.selectTool(TOOLS.harvest));
    else if (k === 'f') this.onEvent(this.world.selectTool(TOOLS.feed));
    else if (k === 'b') this.onEvent(this.world.buySeed());
    else if (k === 'r') this.onEvent(this.world.refillCan());
    else if (k === 'n') this.onEvent(this.world.endDay());
    else if (k === ' ' || k === 'enter' || k === 'e') this.actHere();
  }

  // Act on the plot the gardener stands closest to.
  actHere() {
    const s = this.world.s;
    let best = null;
    let bestDist = 78;
    for (let i = 0; i < s.plots.length; i += 1) {
      const c = this.world.plotCentre(i);
      const d = Math.hypot(c.x - s.gardener.x, c.y - s.gardener.y);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    if (best === null) {
      this.world.say('Walk onto a bed first — WASD or arrows to move.');
      this.onEvent(32);
      return;
    }
    this.onEvent(this.world.actOnPlot(best));
  }

  click(e) {
    const rect = this.canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
    const s = this.world.s;
    if (s.screen === SCREEN_TITLE) {
      this.onEvent(this.world.startGame());
      return;
    }
    if (s.screen === SCREEN_OVER) {
      this.world.reset(s.seed);
      this.onEvent(this.world.startGame());
      return;
    }
    if (s.screen !== SCREEN_PLAY || s.paused) return;
    const ui = hitUI(px, py, s);
    if (ui) {
      if (ui.kind === 'seed') this.onEvent(this.world.selectSeed(ui.id));
      else if (ui.kind === 'tool') this.onEvent(this.world.selectTool(ui.tool));
      else if (ui.kind === 'buy') this.onEvent(this.world.buySeed());
      else if (ui.kind === 'refill') this.onEvent(this.world.refillCan());
      else if (ui.kind === 'endDay') this.onEvent(this.world.endDay());
      return;
    }
    const plot = this.world.plotAt(px, py);
    if (plot) {
      // Walk toward the bed and act on it at once — planting, watering and
      // harvesting answer immediately, as a good garden tool should.
      const centre = this.world.plotCentre(plot.index);
      s.target = centre;
      this.onEvent(this.world.actOnPlot(plot.index));
    }
  }

  mouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
    this.mouse.y = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
  }

  // The current movement vector from held keys, -1..1 on each axis.
  moveVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) x -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) x += 1;
    if (this.keys.has('arrowup') || this.keys.has('w')) y -= 1;
    if (this.keys.has('arrowdown') || this.keys.has('s')) y += 1;
    if (x === 0 && y === 0) return null;
    return { x, y };
  }
}
