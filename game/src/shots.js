// Ashfall Arena: staged screenshot scenes for the judge's contact sheet.
// One file, one job: given a shot name, put the engine into one exact, fixed
// fight moment (positions, health, poses, effects) and freeze it for capture.

import { SHOT_SEED } from './config.js';
import { Effects } from './effects.js';
import { Projectile } from './projectiles.js';

function freshEffects(engine, steps) {
  engine.effects = new Effects(SHOT_SEED);
  for (let i = 0; i < steps; i++) engine.effects.step();
}

function setFighter(f, patch) {
  Object.assign(f, patch);
}

export function buildShot(engine, name) {
  const [p1, p2] = engine.fighters;
  engine.phase = 'fight';
  engine.phaseTicks = 0;
  engine.banner = '';
  engine.bannerTicks = 0;
  engine.hitstop = 0;
  engine.projectiles = [];
  engine.labels = [];
  engine.totalTicks = 120;
  engine.combo = { player: -1, count: 0, ticks: 0 };
  engine.comboShown = { player: -1, count: 0, ticks: 0 };
  p1.winPose = false;
  p2.winPose = false;
  p1.roundsWon = 0;
  p2.roundsWon = 0;

  if (name === 'clash') {
    engine.timer = 2820;
    setFighter(p1, { x: 560, y: 600, vx: 0, vy: 0, facing: 1, state: 'attack', stateTicks: 5, health: 78, meter: 30, move: p1.def.moves.jab, moveName: 'jab', moveHitDone: true, blocking: false, onGround: true });
    setFighter(p2, { x: 652, y: 600, vx: 2, vy: 0, facing: -1, state: 'hitstun', stateTicks: 2, health: 84, meter: 55, move: null, moveName: '', moveHitDone: false, blocking: false, onGround: true });
    engine.comboShown = { player: 0, count: 2, ticks: 40 };
    freshEffects(engine, 20);
    engine.effects.burst(618, 500, '#ffd23c', 12, 5);
    engine.effects.ring(618, 500, '#ffffff');
    for (let i = 0; i < 3; i++) engine.effects.step();
  } else if (name === 'special') {
    engine.timer = 1980;
    setFighter(p1, { x: 380, y: 600, vx: 0, vy: 0, facing: 1, state: 'attack', stateTicks: 14, health: 64, meter: 20, move: p1.def.moves.special, moveName: 'special', moveHitDone: true, blocking: false, onGround: true });
    setFighter(p2, { x: 830, y: 468, vx: 0, vy: 0, facing: -1, state: 'jump', stateTicks: 6, health: 91, meter: 80, move: null, moveName: '', moveHitDone: false, blocking: false, onGround: false });
    const proj = new Projectile(p1, 640, 486, p1.def);
    proj.trail = [
      { x: 560, y: 486 }, { x: 580, y: 486 }, { x: 600, y: 486 }, { x: 620, y: 486 },
    ];
    engine.projectiles = [proj];
    engine.labels.push({ x: 640, y: 420, text: 'FIREBALL!', color: p1.def.specialColor, ticks: 30 });
    freshEffects(engine, 20);
    for (let i = 0; i < 2; i++) engine.effects.step();
  } else if (name === 'ko') {
    engine.timer = 720;
    engine.phase = 'roundEnd';
    engine.banner = 'K.O.!';
    engine.bannerTicks = 110;
    engine.roundWinner = 0;
    p1.roundsWon = 1;
    setFighter(p1, { x: 560, y: 600, vx: 0, vy: 0, facing: 1, state: 'idle', stateTicks: 10, health: 41, meter: 62, move: null, moveName: '', moveHitDone: false, blocking: false, onGround: true, winPose: true });
    setFighter(p2, { x: 770, y: 600, vx: 0, vy: 0, facing: -1, state: 'ko', stateTicks: 12, koTicks: 12, health: 0, meter: 35, move: null, moveName: '', moveHitDone: false, blocking: false, onGround: true });
    freshEffects(engine, 20);
    engine.effects.dust(770, 600, 8);
    engine.effects.burst(700, 540, '#ffd23c', 8, 4);
    for (let i = 0; i < 4; i++) engine.effects.step();
  } else if (name === 'block') {
    engine.timer = 3060;
    setFighter(p1, { x: 580, y: 600, vx: 0, vy: 0, facing: 1, state: 'attack', stateTicks: 13, health: 55, meter: 45, move: p1.def.moves.heavy, moveName: 'heavy', moveHitDone: true, blocking: false, onGround: true });
    setFighter(p2, { x: 678, y: 600, vx: 0, vy: 0, facing: -1, state: 'idle', stateTicks: 4, health: 70, meter: 60, move: null, moveName: '', moveHitDone: false, blocking: true, onGround: true });
    engine.labels.push({ x: 678, y: 452, text: 'BLOCK!', color: '#9fd8ff', ticks: 26 });
    freshEffects(engine, 20);
    engine.effects.burst(646, 506, '#9fd8ff', 8, 3);
    engine.effects.ring(646, 506, '#9fd8ff');
    for (let i = 0; i < 3; i++) engine.effects.step();
  } else {
    // Fallback: the title screen.
    engine.phase = 'title';
    engine.totalTicks = 60;
    freshEffects(engine, 20);
  }
}
