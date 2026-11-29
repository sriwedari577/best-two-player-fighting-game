// Ashfall Arena: ranged special-move projectiles.
// One file, one job: spawn, move and expire one projectile, and test it against a body.

import { STAGE_LEFT, STAGE_RIGHT } from './config.js';

export class Projectile {
  constructor(owner, x, y, def) {
    this.owner = owner;
    this.x = x;
    this.y = y;
    this.vx = def.projectileSpeed * owner.facing;
    this.size = def.projectileSize;
    this.color = def.specialColor;
    this.damage = def.moves.special.damage;
    this.knockback = def.moves.special.knockback;
    this.hitstop = def.moves.special.hitstop;
    this.dead = false;
    this.ticks = 0;
    this.trail = [];
  }

  step() {
    this.ticks++;
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > 6) this.trail.shift();
    this.x += this.vx;
    if (this.x < STAGE_LEFT - 40 || this.x > STAGE_RIGHT + 40 || this.ticks > 150) {
      this.dead = true;
    }
  }

  bodybox() {
    return { x: this.x - this.size, y: this.y - this.size, w: this.size * 2, h: this.size * 2 };
  }
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
