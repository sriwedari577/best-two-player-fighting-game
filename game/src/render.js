// Ashfall Arena: everything the player sees — stage, fighters, HUD, banners.
// One file, one job: draw the current engine state onto the canvas, nothing else.

import { GROUND_Y, ROUND_TIME_TICKS, VIEW_H, VIEW_W } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStage(ctx, tick) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#2b1b4d');
  sky.addColorStop(0.45, '#7a3b6e');
  sky.addColorStop(0.7, '#e07a4e');
  sky.addColorStop(1, '#f7b267');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Sun with glow.
  ctx.save();
  ctx.globalAlpha = 0.9;
  const sun = ctx.createRadialGradient(1010, 130, 10, 1010, 130, 130);
  sun.addColorStop(0, 'rgba(255,236,170,0.95)');
  sun.addColorStop(0.35, 'rgba(255,196,110,0.55)');
  sun.addColorStop(1, 'rgba(255,196,110,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(860, -20, 320, 320);
  ctx.fillStyle = '#ffedaa';
  ctx.beginPath();
  ctx.arc(1010, 130, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Clouds drifting slowly.
  ctx.fillStyle = 'rgba(255,214,196,0.75)';
  for (let i = 0; i < 4; i++) {
    const cx = ((tick * 0.12 + i * 330) % 1500) - 110;
    const cy = 96 + i * 52;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 6, 52, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far mountains.
  ctx.fillStyle = '#5a2d63';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let i = 0; i <= 8; i++) ctx.lineTo(i * 160, 470 - (i % 2 === 0 ? 150 : 80));
  ctx.lineTo(VIEW_W, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#43234e';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let i = 0; i <= 6; i++) ctx.lineTo(i * 213, 520 - (i % 2 === 0 ? 110 : 55));
  ctx.lineTo(VIEW_W, 520);
  ctx.closePath();
  ctx.fill();

  // Floating island platform.
  ctx.fillStyle = '#6b4a35';
  ctx.beginPath();
  ctx.moveTo(40, GROUND_Y);
  ctx.lineTo(1240, GROUND_Y);
  ctx.lineTo(1150, GROUND_Y + 84);
  ctx.lineTo(880, GROUND_Y + 118);
  ctx.lineTo(640, GROUND_Y + 96);
  ctx.lineTo(400, GROUND_Y + 118);
  ctx.lineTo(130, GROUND_Y + 84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3226';
  ctx.beginPath();
  ctx.moveTo(300, GROUND_Y + 40);
  ctx.lineTo(360, GROUND_Y + 96);
  ctx.lineTo(330, GROUND_Y + 96);
  ctx.closePath();
  ctx.moveTo(900, GROUND_Y + 30);
  ctx.lineTo(960, GROUND_Y + 88);
  ctx.lineTo(920, GROUND_Y + 88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fae5a';
  roundRect(ctx, 40, GROUND_Y - 6, 1200, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#9ccc6b';
  ctx.fillRect(40, GROUND_Y - 6, 1200, 6);

  // Arena edge markers.
  ctx.fillStyle = '#ffd23c';
  ctx.fillRect(64, GROUND_Y - 26, 6, 26);
  ctx.fillRect(1210, GROUND_Y - 26, 6, 26);
}

function drawFighter(ctx, f, tick) {
  const d = f.def;
  const x = f.x;
  const y = f.y;
  const face = f.facing;
  ctx.save();
  ctx.translate(x, y);

  if (f.state === 'ko') {
    // Lying flat, knocked down away from the opponent.
    ctx.translate(0, -10);
    ctx.rotate(face * 0.06);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 58, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.suit;
    roundRect(ctx, -52, -22, 104, 24, 11);
    ctx.fill();
    ctx.fillStyle = d.skin;
    ctx.beginPath();
    ctx.arc(-face * 58, -12, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = d.trim;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-face * 40, -16);
    ctx.lineTo(-face * 20, -16);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  const airH = Math.max(0, GROUND_Y - y);
  const shadowScale = Math.max(0.4, 1 - airH / 500);
  ctx.beginPath();
  ctx.ellipse(0, GROUND_Y - y + 4, 46 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = f.state === 'idle' ? Math.sin(tick * 0.09 + f.side * 2) * 2 : 0;
  const lean = f.state === 'hitstun' ? -face * 0.22 : f.state === 'attack' && f.movePhase() === 'active' ? face * 0.14 : 0;
  const hipY = -52 + bob;
  const shoulderY = -88 + bob;
  const headY = shoulderY - 16;

  // Legs.
  ctx.strokeStyle = '#2c2137';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  let frontFoot, backFoot;
  if (!f.onGround) {
    frontFoot = { x: face * 16, y: -22 };
    backFoot = { x: -face * 12, y: -30 };
  } else if (f.state === 'walk') {
    const s = Math.sin(f.walkPhase);
    frontFoot = { x: s * 20, y: 0 };
    backFoot = { x: -s * 20, y: 0 };
  } else {
    frontFoot = { x: face * 15, y: 0 };
    backFoot = { x: -face * 15, y: 0 };
  }
  ctx.beginPath();
  ctx.moveTo(0, hipY);
  ctx.lineTo(frontFoot.x, frontFoot.y);
  ctx.moveTo(0, hipY);
  ctx.lineTo(backFoot.x, backFoot.y);
  ctx.stroke();

  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(lean);
  ctx.translate(0, -hipY);

  // Torso.
  const torsoW = d.bodyW;
  ctx.fillStyle = d.suit;
  roundRect(ctx, -torsoW / 2, shoulderY, torsoW, hipY - shoulderY + 6, 10);
  ctx.fill();
  ctx.fillStyle = d.trim;
  ctx.fillRect(-torsoW / 2, shoulderY + 18, torsoW, 5);
  // Belt.
  ctx.fillStyle = '#2c2137';
  ctx.fillRect(-torsoW / 2, hipY - 2, torsoW, 7);

  // Head.
  ctx.fillStyle = d.skin;
  ctx.beginPath();
  ctx.arc(face * 3, headY, 14, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1d1420';
  ctx.beginPath();
  ctx.arc(face * 3 + face * 6, headY - 2, 2.6, 0, Math.PI * 2);
  ctx.fill();
  if (d.id === 'ember') {
    // Flame crest.
    ctx.fillStyle = d.accent;
    ctx.beginPath();
    ctx.moveTo(face * 3 - 10, headY - 10);
    ctx.lineTo(face * 3 + 2, headY - 30);
    ctx.lineTo(face * 3 + 12, headY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = d.trim;
    ctx.beginPath();
    ctx.moveTo(face * 3 - 6, headY - 10);
    ctx.lineTo(face * 3 + 2, headY - 22);
    ctx.lineTo(face * 3 + 8, headY - 9);
    ctx.closePath();
    ctx.fill();
  } else {
    // Headband + scarf.
    ctx.strokeStyle = d.trim;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(face * 3 - 13, headY - 6);
    ctx.lineTo(face * 3 + 13, headY - 6);
    ctx.stroke();
    const wave = Math.sin(tick * 0.15) * 4;
    ctx.strokeStyle = '#e8fbff';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-face * 10, shoulderY + 4);
    ctx.quadraticCurveTo(-face * 30, shoulderY + wave, -face * 48, shoulderY + 8 + wave);
    ctx.stroke();
  }

  // Arms.
  const armLen = 30;
  const attacking = f.state === 'attack';
  const phase = attacking ? f.movePhase() : 'none';
  ctx.strokeStyle = d.suit;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  const shoulderX = face * 8;
  if (f.blocking) {
    // Crossed guard in front.
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 8);
    ctx.lineTo(face * 30, shoulderY + 26);
    ctx.moveTo(shoulderX, shoulderY + 8);
    ctx.lineTo(face * 30, shoulderY - 2);
    ctx.stroke();
    ctx.strokeStyle = '#9fd8ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(face * 32, shoulderY + 12, 20, -1.1, 1.1);
    ctx.stroke();
  } else if (attacking && phase === 'active') {
    if (f.moveName === 'heavy') {
      // Big overhead swing, both arms forward-down.
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY + 8);
      ctx.lineTo(face * (armLen + 26), shoulderY + 30);
      ctx.moveTo(shoulderX, shoulderY + 8);
      ctx.lineTo(face * (armLen + 18), shoulderY + 12);
      ctx.stroke();
      ctx.fillStyle = d.skin;
      ctx.beginPath();
      ctx.arc(face * (armLen + 28), shoulderY + 30, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.moveName === 'special') {
      // Palm thrust for the projectile.
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY + 8);
      ctx.lineTo(face * (armLen + 8), shoulderY + 2);
      ctx.stroke();
      ctx.fillStyle = d.specialColor;
      ctx.beginPath();
      ctx.arc(face * (armLen + 10), shoulderY + 2, 9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Jab: straight punch.
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY + 8);
      ctx.lineTo(face * (armLen + 14), shoulderY + 6);
      ctx.stroke();
      ctx.fillStyle = d.skin;
      ctx.beginPath();
      ctx.arc(face * (armLen + 16), shoulderY + 6, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (attacking && phase === 'startup') {
    // Wind-up: arm pulled back.
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 8);
    ctx.lineTo(-face * 18, shoulderY + 14);
    ctx.stroke();
  } else if (f.winPose) {
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 8);
    ctx.lineTo(face * 10, shoulderY - 34);
    ctx.stroke();
    ctx.fillStyle = d.skin;
    ctx.beginPath();
    ctx.arc(face * 10, shoulderY - 36, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === 'hitstun') {
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 8);
    ctx.lineTo(-face * 22, shoulderY - 6);
    ctx.stroke();
  } else {
    // Guard: fists up.
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY + 8);
    ctx.lineTo(face * 22, shoulderY + 2);
    ctx.moveTo(-face * 4, shoulderY + 8);
    ctx.lineTo(face * 16, shoulderY + 22);
    ctx.stroke();
    ctx.fillStyle = d.skin;
    ctx.beginPath();
    ctx.arc(face * 24, shoulderY + 1, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gale's spear, always in hand for silhouette.
  if (d.id === 'gale') {
    ctx.strokeStyle = '#c8d8de';
    ctx.lineWidth = 5;
    const spearX = face * 26;
    ctx.beginPath();
    ctx.moveTo(spearX, shoulderY + 34);
    ctx.lineTo(spearX + face * 4, shoulderY - 52);
    ctx.stroke();
    ctx.fillStyle = d.trim;
    ctx.beginPath();
    ctx.moveTo(spearX + face * 4, shoulderY - 52);
    ctx.lineTo(spearX + face * 4 - 7, shoulderY - 38);
    ctx.lineTo(spearX + face * 4 + 7, shoulderY - 38);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

function drawHealthBar(ctx, f, x, y, w, mirror) {
  const h = 26;
  ctx.fillStyle = 'rgba(10,6,18,0.85)';
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 6);
  ctx.fill();
  const frac = Math.max(0, f.health / 100);
  const fillW = Math.floor(w * frac);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  if (f.side === 0) {
    grad.addColorStop(0, '#ff9a3c');
    grad.addColorStop(1, '#d63b2f');
  } else {
    grad.addColorStop(0, '#1f8a8c');
    grad.addColorStop(1, '#54e0d4');
  }
  if (fillW > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = grad;
    if (mirror) ctx.fillRect(x + w - fillW, y, fillW, h);
    else ctx.fillRect(x, y, fillW, h);
    ctx.restore();
  }
  // Segment ticks.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 1; i < 4; i++) ctx.fillRect(x + (w * i) / 4 - 1, y, 2, h);
  // Ghost of lost health.
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  if (mirror) ctx.fillRect(x, y, w - fillW, h);
  else ctx.fillRect(x + fillW, y, w - fillW, h);
}

function drawHud(ctx, engine) {
  const [p1, p2] = engine.fighters;
  ctx.textBaseline = 'alphabetic';
  // Names.
  ctx.font = 'bold 26px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(p1.def.name, 44, 34);
  ctx.textAlign = 'right';
  ctx.fillText(p2.def.name, 1236, 34);
  drawHealthBar(ctx, p1, 40, 42, 500, false);
  drawHealthBar(ctx, p2, 740, 42, 500, true);

  // Meter bars.
  for (const [f, bx] of [[p1, 40], [p2, 740]]) {
    ctx.fillStyle = 'rgba(10,6,18,0.85)';
    ctx.fillRect(bx - 2, 74, 504, 12);
    const mfrac = f.meter / 100;
    ctx.fillStyle = mfrac >= 0.5 ? f.def.specialColor : 'rgba(255,255,255,0.45)';
    const mw = Math.floor(500 * mfrac);
    if (f.side === 1) ctx.fillRect(bx + 500 - mw, 76, mw, 8);
    else ctx.fillRect(bx + 2, 76, mw, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(bx + 248, 74, 2, 12);
  }

  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.roundsWon ? '#ffd23c' : 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.arc(58 + i * 22, 102, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#ffd23c' : 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.arc(1222 - i * 22, 102, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Timer.
  const seconds = Math.ceil(engine.timer / 60);
  ctx.fillStyle = 'rgba(10,6,18,0.85)';
  ctx.beginPath();
  ctx.arc(640, 56, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(seconds), 640, 68);

  // Combo label.
  if (engine.comboShown.ticks > 0 && engine.comboShown.count >= 2) {
    const f = engine.fighters[engine.comboShown.player];
    ctx.font = 'bold 30px "Arial Black", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = f.def.accent;
    ctx.strokeStyle = 'rgba(10,6,18,0.9)';
    ctx.lineWidth = 6;
    const text = `${engine.comboShown.count} HITS!`;
    ctx.strokeText(text, 640, 150);
    ctx.fillText(text, 640, 150);
  }

  // Floating labels.
  for (const label of engine.labels) {
    ctx.font = 'bold 24px "Arial Black", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = label.color;
    ctx.strokeStyle = 'rgba(10,6,18,0.9)';
    ctx.lineWidth = 5;
    ctx.strokeText(label.text, label.x, label.y);
    ctx.fillText(label.text, label.x, label.y);
  }
}

function drawBanner(ctx, text, sub) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = '#ffd23c';
  ctx.strokeStyle = 'rgba(20,8,30,0.95)';
  ctx.lineWidth = 10;
  ctx.strokeText(text, 640, 300);
  ctx.fillText(text, 640, 300);
  if (sub) {
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.strokeText(sub, 640, 344);
    ctx.fillText(sub, 640, 344);
  }
  ctx.restore();
}

function drawTitle(ctx, engine, tick) {
  ctx.fillStyle = 'rgba(16,8,28,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = '#ffd23c';
  ctx.strokeStyle = 'rgba(20,8,30,0.95)';
  ctx.lineWidth = 10;
  ctx.strokeText('ASHFALL ARENA', 640, 170);
  ctx.fillText('ASHFALL ARENA', 640, 170);
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('A TWO-PLAYER FIGHTING GAME', 640, 216);
  ctx.font = '22px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('EMBER, the furnace brawler  —  versus  —  GALE, the storm lancer', 640, 258);
  ctx.fillText('Best of 3 rounds · 60 seconds · first to 2 round wins takes the match', 640, 292);

  // Portraits: the two fighters posed on the stage.
  drawFighter(ctx, engine.fighters[0], tick);
  drawFighter(ctx, engine.fighters[1], tick);

  const pulse = 0.6 + 0.4 * Math.sin(tick * 0.08);
  ctx.font = 'bold 32px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = `rgba(255,255,255,${pulse})`;
  ctx.fillText('PRESS ENTER TO FIGHT', 640, 690);
  ctx.font = '20px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G heavy · R fireball', 640, 420);
  ctx.fillText('P2: Arrows move/jump/block · , jab · . heavy · / wind lance', 640, 450);
}

export function render(ctx, engine) {
  const tick = engine.totalTicks;
  ctx.save();
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (engine.effects.shakeX !== 0 || engine.effects.shakeY !== 0) {
    ctx.translate(engine.effects.shakeX, engine.effects.shakeY);
  }
  drawStage(ctx, tick);

  // Drifting embers behind the fighters.
  for (const e of engine.effects.embers) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(e.tw);
    ctx.fillStyle = '#ffcf7d';
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (engine.phase === 'title') {
    drawTitle(ctx, engine, tick);
    ctx.restore();
    return;
  }

  for (const f of engine.fighters) drawFighter(ctx, f, tick);

  // Projectiles with glow trails.
  for (const p of engine.projectiles) {
    for (let i = 0; i < p.trail.length; i++) {
      const t = p.trail[i];
      ctx.globalAlpha = 0.12 + (i / p.trail.length) * 0.25;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(t.x, t.y, p.size * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // Particles.
  for (const pt of engine.effects.particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    if (pt.ring) {
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  drawHud(ctx, engine);

  if (engine.bannerTicks > 0 && engine.banner) {
    if (engine.phase === 'matchEnd') {
      drawBanner(ctx, engine.banner, 'PRESS ENTER FOR A REMATCH');
    } else if (engine.phase === 'roundEnd') {
      drawBanner(ctx, engine.banner, engine.roundWinner >= 0 ? `${engine.fighters[engine.roundWinner].def.name} TAKES THE ROUND` : '');
    } else {
      drawBanner(ctx, engine.banner, '');
    }
  }
  ctx.restore();
}
