// Ashfall Arena: the fighter roster and the Fighter state machine.
// One file, one job: who the fighters are, how they move, and what each move does.

import {
  GRAVITY,
  GROUND_Y,
  JUMP_VELOCITY,
  MAX_HEALTH,
  MAX_METER,
  SPECIAL_COST,
  STAGE_LEFT,
  STAGE_RIGHT,
} from './config.js';

export const ROSTER = [
  {
    id: 'ember',
    name: 'EMBER',
    title: 'The Furnace Brawler',
    bodyW: 54,
    bodyH: 96,
    walkSpeed: 3.6,
    suit: '#d63b2f',
    trim: '#ff9a3c',
    skin: '#f2c19b',
    accent: '#ffd23c',
    specialName: 'FIREBALL',
    specialColor: '#ff7a1a',
    projectileSpeed: 7.5,
    projectileSize: 16,
    moves: {
      jab: { startup: 4, active: 4, recovery: 8, range: 66, damage: 6, knockback: 3.2, hitstop: 3, meter: 6, height: 34 },
      heavy: { startup: 12, active: 5, recovery: 18, range: 90, damage: 13, knockback: 8.5, hitstop: 6, meter: 10, height: 40 },
      special: { startup: 14, active: 1, recovery: 22, range: 0, damage: 11, knockback: 6, hitstop: 5, meter: 0, height: 30 },
    },
  },
  {
    id: 'gale',
    name: 'GALE',
    title: 'The Storm Lancer',
    bodyW: 46,
    bodyH: 112,
    walkSpeed: 4.3,
    suit: '#1f8a8c',
    trim: '#7fe7e0',
    skin: '#e8c39a',
    accent: '#e8fbff',
    specialName: 'WIND LANCE',
    specialColor: '#54e0d4',
    projectileSpeed: 9.5,
    projectileSize: 12,
    moves: {
      jab: { startup: 5, active: 4, recovery: 9, range: 78, damage: 5, knockback: 2.8, hitstop: 3, meter: 6, height: 32 },
      heavy: { startup: 14, active: 5, recovery: 20, range: 104, damage: 12, knockback: 8, hitstop: 6, meter: 10, height: 38 },
      special: { startup: 12, active: 1, recovery: 20, range: 0, damage: 10, knockback: 5.5, hitstop: 5, meter: 0, height: 28 },
    },
  },
];

export class Fighter {
  constructor(def, side, x) {
    this.def = def;
    this.side = side;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = side === 0 ? 1 : -1;
    this.state = 'idle';
    this.stateTicks = 0;
    this.health = MAX_HEALTH;
    this.meter = 0;
    this.roundsWon = 0;
    this.move = null;
    this.moveName = '';
    this.moveHitDone = false;
    this.blocking = false;
    this.onGround = true;
    this.koTicks = 0;
    this.winPose = false;
    this.walkPhase = 0;
  }

  get bodyW() { return this.def.bodyW; }
  get bodyH() { return this.def.bodyH; }

  resetForRound(x) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.side === 0 ? 1 : -1;
    this.state = 'idle';
    this.stateTicks = 0;
    this.health = MAX_HEALTH;
    this.meter = 0;
    this.move = null;
    this.moveName = '';
    this.moveHitDone = false;
    this.blocking = false;
    this.onGround = true;
    this.koTicks = 0;
    this.winPose = false;
  }

  startMove(name) {
    const move = this.def.moves[name];
    if (!move) return false;
    if (name === 'special' && this.meter < SPECIAL_COST) return false;
    if (name === 'special') this.meter -= SPECIAL_COST;
    this.move = move;
    this.moveName = name;
    this.moveHitDone = false;
    this.state = 'attack';
    this.stateTicks = 0;
    return true;
  }

  moveTotalTicks() {
    if (!this.move) return 0;
    return this.move.startup + this.move.active + this.move.recovery;
  }

  movePhase() {
    if (!this.move) return 'none';
    const t = this.stateTicks;
    if (t < this.move.startup) return 'startup';
    if (t < this.move.startup + this.move.active) return 'active';
    return 'recovery';
  }

  inActiveFrames() {
    return this.state === 'attack' && this.movePhase() === 'active';
  }

  hitbox() {
    const m = this.move;
    const reach = m ? m.range : 0;
    const top = this.y - this.bodyH + 14;
    const height = m ? m.height : 30;
    const x0 = this.facing === 1 ? this.x + this.bodyW / 2 - 6 : this.x - this.bodyW / 2 + 6 - reach;
    return { x: x0, y: top, w: reach, h: height };
  }

  bodybox() {
    return { x: this.x - this.bodyW / 2, y: this.y - this.bodyH, w: this.bodyW, h: this.bodyH };
  }

  takeHit(move, fromX, blocked) {
    if (blocked) {
      this.health = Math.max(1, this.health - 1);
      this.state = 'blockstun';
      this.stateTicks = 0;
      this.vx = (this.x < fromX ? -1 : 1) * 4;
      return 1;
    }
    this.health = Math.max(0, this.health - move.damage);
    this.vx = (this.x < fromX ? -1 : 1) * move.knockback;
    if (this.health <= 0) {
      this.state = 'ko';
      this.stateTicks = 0;
      this.koTicks = 0;
      this.move = null;
    } else {
      this.state = 'hitstun';
      this.stateTicks = 0;
      this.move = null;
    }
    return move.damage;
  }

  stepPhysics() {
    if (!this.onGround || this.vy !== 0) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        if (this.state === 'jump') {
          this.state = 'idle';
          this.stateTicks = 0;
        }
      } else {
        this.onGround = false;
      }
    }
    this.x += this.vx;
    if (this.state !== 'hitstun' && this.state !== 'blockstun') this.vx *= 0.82;
    if (Math.abs(this.vx) < 0.05) this.vx = 0;
    if (this.x < STAGE_LEFT) this.x = STAGE_LEFT;
    if (this.x > STAGE_RIGHT) this.x = STAGE_RIGHT;
  }

  stepState() {
    this.stateTicks++;
    switch (this.state) {
      case 'attack':
        if (this.stateTicks >= this.moveTotalTicks()) {
          this.state = this.onGround ? 'idle' : 'jump';
          this.stateTicks = 0;
          this.move = null;
        }
        break;
      case 'hitstun':
        if (this.stateTicks >= 14) {
          this.state = this.onGround ? 'idle' : 'jump';
          this.stateTicks = 0;
        }
        break;
      case 'blockstun':
        if (this.stateTicks >= 8) {
          this.state = 'idle';
          this.stateTicks = 0;
        }
        break;
      case 'ko':
        this.koTicks++;
        break;
      default:
        break;
    }
    if (this.state === 'walk') this.walkPhase += 0.35;
  }

  canAct() {
    return this.state === 'idle' || this.state === 'walk' || this.state === 'jump';
  }

  faceOpponent(opponent) {
    if (this.state === 'idle' || this.state === 'walk') {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }
  }
}
