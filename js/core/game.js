import { BattleSimulation } from './combat.js';
import { BattleRenderer } from './renderer.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT, pixelToTile } from './pathfinding.js';

export class GameController {
  constructor(canvas, stage, difficulty, loadoutUnits, callbacks) {
    this.canvas = canvas;
    this.sim = new BattleSimulation(stage, difficulty, loadoutUnits);
    this.renderer = new BattleRenderer(canvas);
    this.callbacks = callbacks;
    this.keybinds = callbacks.keybinds || { slots: [], cancelPlacement: 'Escape' };

    this.hoverTile = null;
    this.selectedDeckUnitId = loadoutUnits[0]?.id || null;
    this.selectedTowerId = null;

    this.rafId = null;
    this.lastTime = 0;
    this.hudTimer = 0;
    this.resultShown = false;

    this.bindCanvasEvents();
  }

  bindCanvasEvents() {
    this.onMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
      const py = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
      this.hoverTile = pixelToTile(px, py);
    };

    this.onLeave = () => {
      this.hoverTile = null;
    };

    this.onClick = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
      const py = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;
      const { col, row } = pixelToTile(px, py);

      // Check if clicking an existing tower first
      const clickedTower = this.sim.towers.find(t => t.col === col && t.row === row);
      if (clickedTower) {
        this.selectedTowerId = clickedTower.instanceId;
        this.callbacks.onUpdateUI();
        return;
      }

      // Otherwise try placing selected deck unit
      if (this.selectedDeckUnitId) {
        const unit = this.sim.loadoutUnits.find(u => u.id === this.selectedDeckUnitId);
        if (unit) {
          const res = this.sim.placeTower(unit, col, row);
          if (res.ok) {
            this.selectedTowerId = res.tower.instanceId;
          } else {
            this.callbacks.onToast(res.reason, 'warn');
          }
          this.callbacks.onUpdateUI();
        }
      }
    };

    this.canvas.addEventListener('pointermove', this.onMove);
    this.canvas.addEventListener('pointerleave', this.onLeave);
    this.canvas.addEventListener('click', this.onClick);

    this.onKeyDown = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return;
      if (e.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      if (e.code === this.keybinds.cancelPlacement) {
        e.preventDefault();
        this.selectedDeckUnitId = null;
        this.selectedTowerId = null;
        this.callbacks.onDeckSelection?.(null);
        this.callbacks.onUpdateUI();
        return;
      }
      const slotIdx = (this.keybinds.slots || []).indexOf(e.code);
      const unit = slotIdx >= 0 ? this.sim.loadoutUnits[slotIdx] : null;
      if (unit) {
        e.preventDefault();
        this.selectedDeckUnitId = unit.id;
        this.selectedTowerId = null;
        this.callbacks.onDeckSelection?.(unit.id);
        this.callbacks.onUpdateUI();
      }
    };
    window.addEventListener('keydown', this.onKeyDown);
  }

  start() {
    this.lastTime = performance.now();
    const tick = (now) => {
      const dt = (now - this.lastTime) / 1000;
      this.lastTime = now;

      this.sim.update(dt);
      const deckUnit = this.sim.loadoutUnits.find(u => u.id === this.selectedDeckUnitId) || null;
      this.renderer.render(this.sim, this.hoverTile, deckUnit, this.selectedTowerId);

      this.hudTimer += dt;
      if (this.hudTimer >= 0.18) {
        this.hudTimer = 0;
        this.callbacks.onUpdateUI();
      }

      if (!this.resultShown && (this.sim.status === 'victory' || this.sim.status === 'defeat')) {
        this.resultShown = true;
        this.callbacks.onBattleEnd(this.sim.status);
        return;
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.canvas.removeEventListener('pointermove', this.onMove);
    this.canvas.removeEventListener('pointerleave', this.onLeave);
    this.canvas.removeEventListener('click', this.onClick);
    window.removeEventListener('keydown', this.onKeyDown);
  }
}
