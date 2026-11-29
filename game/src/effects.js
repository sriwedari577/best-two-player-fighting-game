// Ashfall Arena: cosmetic combat feedback — hit sparks, dust, embers, shake.
// One file, one job: spawn and age particles and screen shake; never game logic.

import { mulberry32, pickInRange } from './rng.js';

export class Effects {
  constructor(seed) {
    this.rand = mulberry32(seed);
    this.particles = [];
    this.shake = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.embers = [];
    for (let i = 0; i < 26; i++) {
      this.embers.push({
        x: this.rand() * 1280,
        y: this.rand() * 720,
        speed: pickInRange(this.rand, 0.2, 0.7),
        drift: pickInRange(this.rand, -0.3, 0.3),
        size: pickInRange(this.rand, 1.5, 3.5),
        tw: this.rand() * Math.PI * 2,
      });
    }
  }

  burst(x, y, color, count, power) {
    for (let i = 0; i < count; i++) {
      const angle = this.rand() * Math.PI * 2;
      const speed = pickInRange(this.rand, 1, power);
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 18 + Math.floor(this.rand() * 10),
        maxLife: 28,
        color,
        size: pickInRange(this.rand, 2, 5),
        gravity: 0.25,
      });
    }
  }

  dust(x, y, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + pickInRange(this.rand, -14, 14),
        y: y - pickInRange(this.rand, 0, 6),
        vx: pickInRange(this.rand, -1.2, 1.2),
        vy: pickInRange(this.rand, -1.4, -0.2),
        life: 14 + Math.floor(this.rand() * 8),
        maxLife: 22,
        color: '#c9a98a',
        size: pickInRange(this.rand, 3, 6),
        gravity: 0.05,
      });
    }
  }

  ring(x, y, color) {
    this.particles.push({
      x, y, vx: 0, vy: 0, life: 10, maxLife: 10,
      color, size: 8, gravity: 0, ring: true,
    });
  }

  addShake(amount) {
    this.shake = Math.max(this.shake, amount);
  }

  step() {
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.life--;
      if (p.ring) p.size += 6;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const e of this.embers) {
      e.y -= e.speed;
      e.x += e.drift;
      e.tw += 0.05;
      if (e.y < -8) { e.y = 728; e.x = this.rand() * 1280; }
      if (e.x < -8) e.x = 1288;
      if (e.x > 1288) e.x = -8;
    }
    if (this.shake > 0) {
      this.shakeX = pickInRange(this.rand, -this.shake, this.shake);
      this.shakeY = pickInRange(this.rand, -this.shake, this.shake);
      this.shake *= 0.82;
      if (this.shake < 0.4) { this.shake = 0; this.shakeX = 0; this.shakeY = 0; }
    }
  }
}
