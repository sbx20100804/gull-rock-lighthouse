// player.js — Wren's walk: click a spot, she strolls there at a steady pace,
// facing the way she walks, boots bobbing. Arriving fires the queued action.
import { WALK_SPEED } from './config.js';

export class Player {
  constructor(wren) {
    this.wren = wren;
    this.onArrive = null;
    this.lastStepAt = 0;
    this.onStep = null;
  }

  walkTo(x, onArrive) {
    this.wren.targetX = x;
    this.wren.moving = true;
    this.onArrive = onArrive || null;
  }

  stop() {
    this.wren.targetX = null;
    this.wren.moving = false;
    this.onArrive = null;
  }

  update(dt, now) {
    const w = this.wren;
    if (w.targetX === null) {
      w.phase += dt * 2;
      return;
    }
    const dx = w.targetX - w.x;
    const dist = Math.abs(dx);
    const step = WALK_SPEED * dt;
    if (dist <= step) {
      w.x = w.targetX;
      w.targetX = null;
      w.moving = false;
      const cb = this.onArrive;
      this.onArrive = null;
      if (cb) cb();
      return;
    }
    w.dir = dx > 0 ? 1 : -1;
    w.x += Math.sign(dx) * step;
    w.phase += dt * 11;
    if (this.onStep && now - this.lastStepAt > 260) {
      this.lastStepAt = now;
      this.onStep();
    }
  }
}
