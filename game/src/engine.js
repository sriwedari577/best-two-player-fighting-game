// Ashfall Arena: the match engine — rounds, timer, hit resolution, KO flow.
// One file, one job: advance the fight one fixed tick at a time from player intents.

import {
  COMBO_LABEL_TICKS,
  COMBO_WINDOW_TICKS,
  JUMP_VELOCITY,
  MAX_METER,
  ROUND_TIME_TICKS,
  ROUNDS_TO_WIN,
  SHOT_SEED,
  WALK_PUSH,
} from './config.js';
import { Fighter, ROSTER } from './fighters.js';
import { Projectile, rectsOverlap } from './projectiles.js';
import { Effects } from './effects.js';

export class Engine {
  constructor() {
    this.effects = new Effects(SHOT_SEED);
    this.fighters = [
      new Fighter(ROSTER[0], 0, 440),
      new Fighter(ROSTER[1], 1, 840),
    ];
    this.projectiles = [];
    this.phase = 'title';
    this.phaseTicks = 0;
    this.roundNumber = 1;
    this.timer = ROUND_TIME_TICKS;
    this.hitstop = 0;
    this.banner = '';
    this.bannerTicks = 0;
    this.roundWinner = -1;
    this.matchWinner = -1;
    this.combo = { player: -1, count: 0, ticks: 0 };
    this.comboShown = { player: -1, count: 0, ticks: 0 };
    this.labels = [];
    this.totalTicks = 0;
  }

  startMatch() {
    this.roundNumber = 1;
    this.fighters[0].roundsWon = 0;
    this.fighters[1].roundsWon = 0;
    this.matchWinner = -1;
    this.startRound();
  }

  startRound() {
    this.fighters[0].resetForRound(440);
    this.fighters[1].resetForRound(840);
    this.projectiles = [];
    this.timer = ROUND_TIME_TICKS;
    this.hitstop = 0;
    this.labels = [];
    this.combo = { player: -1, count: 0, ticks: 0 };
    this.comboShown = { player: -1, count: 0, ticks: 0 };
    this.roundWinner = -1;
    this.phase = 'intro';
    this.phaseTicks = 0;
    this.banner = `ROUND ${this.roundNumber}`;
    this.bannerTicks = 60;
  }

  endRound(winner, banner) {
    this.roundWinner = winner;
    this.banner = banner;
    this.bannerTicks = 110;
    this.phase = 'roundEnd';
    this.phaseTicks = 0;
    this.fighters[winner].winPose = true;
    this.fighters[winner].roundsWon++;
    this.projectiles = [];
    if (this.fighters[winner].roundsWon >= ROUNDS_TO_WIN) {
      this.matchWinner = winner;
    }
  }

  step(input) {
    this.totalTicks++;
    if (this.bannerTicks > 0) this.bannerTicks--;
    for (const label of this.labels) label.ticks--;
    this.labels = this.labels.filter((l) => l.ticks > 0);
    if (this.comboShown.ticks > 0) this.comboShown.ticks--;

    if (this.hitstop > 0) {
      this.hitstop--;
      return;
    }

    switch (this.phase) {
      case 'title':
        if (input.confirmPressed()) this.startMatch();
        break;
      case 'intro':
        this.phaseTicks++;
        if (this.phaseTicks >= 60) {
          this.phase = 'fight';
          this.phaseTicks = 0;
          this.banner = 'FIGHT!';
          this.bannerTicks = 30;
        }
        this.effects.step();
        break;
      case 'fight':
        this.stepFight(input);
        this.effects.step();
        break;
      case 'roundEnd':
        this.phaseTicks++;
        this.effects.step();
        this.fighters[0].stepPhysics();
        this.fighters[1].stepPhysics();
        if (this.phaseTicks >= 110) {
          if (this.matchWinner >= 0) {
            this.phase = 'matchEnd';
            this.phaseTicks = 0;
            this.banner = `${this.fighters[this.matchWinner].def.name} WINS!`;
            this.bannerTicks = 99999;
          } else {
            this.roundNumber++;
            this.startRound();
          }
        }
        break;
      case 'matchEnd':
        this.effects.step();
        if (input.confirmPressed()) this.startMatch();
        break;
      default:
        break;
    }
    input.endTick();
  }

  stepFight(input) {
    if (this.timer > 0) this.timer--;
    const [a, b] = this.fighters;

    for (let i = 0; i < 2; i++) {
      const f = this.fighters[i];
      const o = this.fighters[1 - i];
      const intent = input.intent(i);
      f.faceOpponent(o);
      if (f.canAct()) {
        f.blocking = intent.block && f.onGround;
        if (!f.blocking) {
          if (intent.left && !intent.right) {
            f.vx = -f.def.walkSpeed;
            f.state = f.onGround ? 'walk' : 'jump';
            if (f.onGround) f.stateTicks = 0;
          } else if (intent.right && !intent.left) {
            f.vx = f.def.walkSpeed;
            f.state = f.onGround ? 'walk' : 'jump';
            if (f.onGround) f.stateTicks = 0;
          } else {
            f.vx = 0;
            if (f.state === 'walk') { f.state = 'idle'; f.stateTicks = 0; }
          }
          if (intent.jump && f.onGround) {
            f.vy = JUMP_VELOCITY;
            f.onGround = false;
            f.state = 'jump';
            f.stateTicks = 0;
            this.effects.dust(f.x, f.y, 4);
          }
          if (intent.jab) f.startMove('jab');
          else if (intent.heavy) f.startMove('heavy');
          else if (intent.special) {
            if (f.startMove('special')) {
              this.labels.push({ x: f.x, y: f.y - f.bodyH - 26, text: f.def.specialName, color: f.def.specialColor, ticks: 30 });
            }
          }
        } else {
          f.vx = 0;
          if (f.state === 'walk') { f.state = 'idle'; f.stateTicks = 0; }
        }
      }
    }

    // Melee hits: each attacker, once per attack, while its active frames run.
    for (let i = 0; i < 2; i++) {
      const f = this.fighters[i];
      const o = this.fighters[1 - i];
      if (f.inActiveFrames() && !f.moveHitDone && f.moveName !== 'special') {
        if (rectsOverlap(f.hitbox(), o.bodybox())) {
          f.moveHitDone = true;
          this.resolveHit(f, o, f.move);
        }
      }
      if (f.state === 'attack' && f.moveName === 'special' && f.movePhase() === 'active' && !f.moveHitDone) {
        f.moveHitDone = true;
        const px = f.x + f.facing * (f.bodyW / 2 + 14);
        const py = f.y - f.bodyH * 0.62;
        this.projectiles.push(new Projectile(f, px, py, f.def));
        this.effects.ring(px, py, f.def.specialColor);
      }
    }

    // Projectiles.
    for (const p of this.projectiles) {
      p.step();
      const o = this.fighters[1 - p.owner.side];
      if (!p.dead && rectsOverlap(p.bodybox(), o.bodybox())) {
        p.dead = true;
        this.resolveHit(p.owner, o, {
          damage: p.damage, knockback: p.knockback, hitstop: p.hitstop, meter: 8,
        });
      }
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);

    for (const f of this.fighters) {
      f.stepState();
      f.stepPhysics();
    }
    this.separateBodies();

    if (this.combo.ticks > 0) {
      this.combo.ticks--;
      if (this.combo.ticks === 0) this.combo = { player: -1, count: 0, ticks: 0 };
    }

    // Round end by KO or by the clock.
    const loser = this.fighters.findIndex((f) => f.health <= 0);
    if (loser >= 0) {
      this.endRound(1 - loser, 'K.O.!');
      return;
    }
    if (this.timer <= 0) {
      const [f0, f1] = this.fighters;
      const winner = f0.health === f1.health ? 0 : (f0.health > f1.health ? 0 : 1);
      this.endRound(winner, 'TIME!');
    }
  }

  resolveHit(attacker, defender, move) {
    if (defender.state === 'ko') return 0;
    const blocked = defender.blocking && defender.canAct() &&
      (attacker.x - defender.x) * defender.facing > 0;
    const dealt = defender.takeHit(move, attacker.x, blocked);
    const hx = defender.x - defender.facing * (defender.bodyW / 2);
    const hy = defender.y - defender.bodyH * 0.6;
    if (blocked) {
      this.effects.burst(hx, hy, '#9fd8ff', 8, 3);
      this.effects.ring(hx, hy, '#9fd8ff');
      this.labels.push({ x: defender.x, y: defender.y - defender.bodyH - 24, text: 'BLOCK!', color: '#9fd8ff', ticks: 26 });
      this.hitstop = 2;
    } else {
      this.effects.burst(hx, hy, '#ffd23c', 12, 5);
      this.effects.ring(hx, hy, '#ffffff');
      this.effects.addShake(move.damage >= 12 ? 7 : 4);
      this.hitstop = move.hitstop;
      attacker.meter = Math.min(MAX_METER, attacker.meter + move.meter);
      defender.meter = Math.min(MAX_METER, defender.meter + 4);
      if (this.combo.player === attacker.side && this.combo.ticks > 0) {
        this.combo.count++;
      } else {
        this.combo = { player: attacker.side, count: 1, ticks: COMBO_WINDOW_TICKS };
      }
      this.combo.ticks = COMBO_WINDOW_TICKS;
      if (this.combo.count >= 2) {
        this.comboShown = { player: attacker.side, count: this.combo.count, ticks: COMBO_LABEL_TICKS };
      }
    }
    return dealt;
  }

  separateBodies() {
    const [a, b] = this.fighters;
    if (a.state === 'ko' || b.state === 'ko') return;
    const overlap = (a.bodyW / 2 + b.bodyW / 2) - Math.abs(a.x - b.x);
    if (overlap > 0 && Math.abs(a.y - b.y) < 60) {
      const push = Math.min(overlap, WALK_PUSH) / 2;
      const dir = a.x < b.x ? -1 : 1;
      a.x += dir * push;
      b.x -= dir * push;
      if (a.x < 70) a.x = 70;
      if (b.x < 70) b.x = 70;
      if (a.x > 1210) a.x = 1210;
      if (b.x > 1210) b.x = 1210;
    }
  }
}
