// art.js — every picture in the game is painted here with canvas shapes.
// No image files: dusk skies, the sea, the cottage, the tower and the lamp room
// are all drawn fresh each frame, so the game loads nothing from anywhere.
import { CANVAS_W, CANVAS_H, FLOOR_Y, PALETTE } from './config.js';

function sky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H * 0.62);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H * 0.62);
}

function sun(ctx, x, y, r, time) {
  const glow = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.2);
  glow.addColorStop(0, 'rgba(255, 190, 110, 0.85)');
  glow.addColorStop(0.4, 'rgba(255, 150, 90, 0.25)');
  glow.addColorStop(1, 'rgba(255, 150, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  void time;
}

function sea(ctx, yTop, time) {
  const g = ctx.createLinearGradient(0, yTop, 0, CANVAS_H);
  g.addColorStop(0, PALETTE.seaLight); g.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, yTop, CANVAS_W, CANVAS_H - yTop);
  ctx.strokeStyle = 'rgba(255, 220, 160, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = yTop + 18 + row * 26;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + time * 0.9 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function clouds(ctx, time) {
  ctx.fillStyle = 'rgba(60, 40, 80, 0.55)';
  const puffs = [[180, 90, 150], [620, 60, 190], [1020, 120, 160], [420, 150, 120]];
  for (const [bx, by, w] of puffs) {
    const x = (bx + time * 6) % (CANVAS_W + 240) - 120;
    ctx.beginPath();
    ctx.ellipse(x, by, w, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.4, by + 8, w * 0.6, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function distantBoat(ctx, x, y, time) {
  const bob = Math.sin(time * 1.2) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#2a1c12';
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(24, 12); ctx.lineTo(-24, 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
  ctx.fillStyle = '#f3e9d2';
  ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(0, -6); ctx.lineTo(22, -6); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function rocks(ctx, time) {
  ctx.fillStyle = '#3a3348';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 470); ctx.lineTo(120, 430); ctx.lineTo(260, 470); ctx.lineTo(380, 440);
  ctx.lineTo(520, 490); ctx.lineTo(640, 460); ctx.lineTo(780, 500); ctx.lineTo(900, 470);
  ctx.lineTo(1040, 500); ctx.lineTo(1180, 460); ctx.lineTo(1280, 490); ctx.lineTo(1280, 560);
  ctx.closePath(); ctx.fill();
  void time;
}

function lighthouseTower(ctx, x, lit, time) {
  // Striped tower rising off the right edge of the cliff scene.
  ctx.save();
  ctx.translate(x, 0);
  const stripes = ['#e8dcc8', '#b8442e'];
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = stripes[i % 2];
    const y = 120 + i * 72;
    const wTop = 86 - i * 4;
    ctx.beginPath();
    ctx.moveTo(-wTop / 2, y); ctx.lineTo(wTop / 2, y);
    ctx.lineTo(wTop / 2 + 6, y + 72); ctx.lineTo(-wTop / 2 - 6, y + 72);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(-58, 96, 116, 30);
  ctx.fillStyle = lit ? '#ffe9a8' : '#8a7a52';
  ctx.beginPath(); ctx.arc(0, 112, 16, 0, Math.PI * 2); ctx.fill();
  if (lit) {
    const beam = ctx.createLinearGradient(0, 0, -420, 0);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.55)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 100); ctx.lineTo(-430, 40 + Math.sin(time * 0.5) * 40);
    ctx.lineTo(-430, 190 + Math.sin(time * 0.5) * 40); ctx.lineTo(0, 126);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#1c1626';
  ctx.beginPath(); ctx.moveTo(-62, 96); ctx.lineTo(62, 96); ctx.lineTo(46, 78); ctx.lineTo(-46, 78); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function woodenFloor(ctx) {
  ctx.fillStyle = '#5d3f24';
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y + 26; y < CANVAS_H; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_W, y); ctx.stroke();
  }
  for (let x = 90; x < CANVAS_W; x += 170) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR_Y); ctx.lineTo(x - 24, CANVAS_H); ctx.stroke();
  }
}

function rug(ctx, x, y, w, h) {
  ctx.fillStyle = '#7e2f2f';
  ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8c87a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y, w - 14, h - 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e8c87a';
  ctx.beginPath(); ctx.ellipse(x, y, w * 0.45, h * 0.45, 0, 0, Math.PI * 2); ctx.fill();
}

// ---- the keeper, Wren: yellow oilskin, red scarf, readable by silhouette ----
export function drawWren(ctx, x, y, dir, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(walkPhase * 0.5) * 1.5;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);
  // boots
  ctx.fillStyle = '#2c2018';
  const step = moving ? Math.sin(walkPhase) * 7 : 0;
  ctx.fillRect(-12 + step, -12, 10, 12);
  ctx.fillRect(2 - step, -12, 10, 12);
  // oilskin coat
  ctx.fillStyle = '#e8b93a';
  ctx.beginPath();
  ctx.moveTo(-16, -58); ctx.lineTo(16, -58); ctx.lineTo(20, -6); ctx.lineTo(-20, -6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c99a22';
  ctx.fillRect(-20, -34, 40, 5);
  // arm reaching forward
  ctx.fillStyle = '#e8b93a';
  ctx.beginPath(); ctx.arc(16, -44, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(14, -48, 14, 9);
  // red scarf
  ctx.fillStyle = '#b8442e';
  ctx.fillRect(-13, -62, 26, 8);
  ctx.beginPath(); ctx.moveTo(10, -56); ctx.lineTo(22, -38); ctx.lineTo(14, -36); ctx.lineTo(6, -54); ctx.closePath(); ctx.fill();
  // head + hair bun
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(0, -72, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.arc(-1, -76, 12, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-11, -80, 6, 0, Math.PI * 2); ctx.fill();
  // eye
  ctx.fillStyle = '#1c1626';
  ctx.beginPath(); ctx.arc(6, -73, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawPip(ctx, x, y, time, mood) {
  // Pip the one-eyed tabby, sitting, tail curling. Mood: 'happy' wags the tail.
  const wag = mood === 'happy' ? Math.sin(time * 6) * 6 : Math.sin(time * 1.4) * 2;
  ctx.save();
  ctx.translate(x, y);
  // tail
  ctx.strokeStyle = '#d98a3a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-16, -6); ctx.quadraticCurveTo(-34, -16, -26 + wag, -34); ctx.stroke();
  // body
  ctx.fillStyle = '#e8a34a';
  ctx.beginPath(); ctx.ellipse(0, -16, 20, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8762a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-12, -28); ctx.lineTo(-10, -8); ctx.moveTo(-2, -30); ctx.lineTo(0, -6); ctx.moveTo(9, -28); ctx.lineTo(11, -8); ctx.stroke();
  // head + ears
  ctx.fillStyle = '#e8a34a';
  ctx.beginPath(); ctx.arc(6, -38, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-4, -46); ctx.lineTo(-2, -56); ctx.lineTo(4, -48); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -48); ctx.lineTo(14, -58); ctx.lineTo(18, -47); ctx.closePath(); ctx.fill();
  // one good eye (the other winks shut — Pip lost it to a gull, or so he claims)
  ctx.fillStyle = '#1c1626';
  ctx.beginPath(); ctx.arc(10, -39, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1c1626'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(5, -40); ctx.stroke();
  // nose + whiskers
  ctx.fillStyle = '#c25a6a';
  ctx.beginPath(); ctx.moveTo(15, -34); ctx.lineTo(19, -34); ctx.lineTo(17, -31); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(28,22,38,0.7)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(16, -34); ctx.lineTo(28, -38); ctx.moveTo(16, -32); ctx.lineTo(28, -30); ctx.stroke();
  ctx.restore();
}

export function drawGull(ctx, x, y, time, hasFish) {
  const hop = hasFish ? Math.sin(time * 8) * 3 : 0;
  ctx.save();
  ctx.translate(x, y - hop);
  // nest
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(i * 9 - 6, 0); ctx.quadraticCurveTo(i * 8, 8, i * 9 + 6, 0); ctx.stroke();
  }
  // body
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath(); ctx.ellipse(0, -22, 22, 15, -0.15, 0, Math.PI * 2); ctx.fill();
  // wing
  ctx.fillStyle = '#b9c0cc';
  ctx.beginPath(); ctx.ellipse(-4, -24, 15, 8, -0.3, 0, Math.PI * 2); ctx.fill();
  // head + beak
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath(); ctx.arc(18, -36, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a93a';
  ctx.beginPath(); ctx.moveTo(26, -38); ctx.lineTo(38, -34); ctx.lineTo(26, -31); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c1626';
  ctx.beginPath(); ctx.arc(20, -38, 2, 0, Math.PI * 2); ctx.fill();
  // legs
  ctx.strokeStyle = '#e8a93a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(-8, 0); ctx.moveTo(6, -8); ctx.lineTo(6, 0); ctx.stroke();
  ctx.restore();
}

// ---- the three scenes ----
function paintCottage(ctx, state, time) {
  // back wall
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  g.addColorStop(0, '#54401f'); g.addColorStop(1, '#7d5a30');
  ctx.fillStyle = g; ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);
  // beams
  ctx.fillStyle = '#2e2013';
  ctx.fillRect(0, 0, CANVAS_W, 26);
  for (const x of [220, 640, 1060]) ctx.fillRect(x, 26, 26, FLOOR_Y - 26);
  // window: dusk sea + boat outside
  ctx.fillStyle = '#1d3350';
  ctx.fillRect(430, 90, 420, 260);
  ctx.save();
  ctx.beginPath(); ctx.rect(436, 96, 408, 248); ctx.clip();
  sky(ctx, '#2b3a6b', '#7a5a7e', '#e08a5a');
  sun(ctx, 640, 210, 34, time);
  sea(ctx, 250, time);
  distantBoat(ctx, 560, 300, time);
  ctx.restore();
  ctx.strokeStyle = '#2e2013'; ctx.lineWidth = 10;
  ctx.strokeRect(430, 90, 420, 260);
  ctx.beginPath(); ctx.moveTo(640, 90); ctx.lineTo(640, 350); ctx.moveTo(430, 220); ctx.lineTo(850, 220); ctx.stroke();
  // shelf with the oil can
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(120, 300, 220, 16);
  if (!state.flags.oilTaken) {
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(180, 246, 46, 54);
    ctx.fillStyle = '#6a6f76';
    ctx.fillRect(172, 262, 62, 10);
    ctx.beginPath(); ctx.moveTo(226, 252); ctx.lineTo(246, 238); ctx.lineTo(246, 258); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd682';
    ctx.fillRect(196, 268, 14, 18);
  }
  // table with the matches
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(880, 380, 260, 18);
  ctx.fillRect(900, 398, 16, 140);
  ctx.fillRect(1104, 398, 16, 140);
  if (!state.flags.matchesTaken) {
    ctx.fillStyle = '#b8442e';
    ctx.fillRect(960, 352, 64, 28);
    ctx.fillStyle = '#f3e9d2';
    ctx.fillRect(960, 352, 64, 10);
    ctx.fillStyle = '#e8c87a';
    ctx.fillRect(1030, 360, 26, 4);
    ctx.fillRect(1030, 368, 26, 4);
  }
  // pantry jar with the dried fish
  ctx.fillStyle = '#7a5a7e';
  ctx.fillRect(150, 430, 70, 60);
  ctx.fillStyle = '#a87fa8';
  ctx.fillRect(150, 430, 70, 14);
  if (!state.flags.fishTaken) {
    ctx.fillStyle = '#d8c8a0';
    ctx.beginPath(); ctx.ellipse(185, 420, 26, 8, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(208, 416); ctx.lineTo(224, 408); ctx.lineTo(224, 424); ctx.closePath(); ctx.fill();
  }
  // sea chest (locked, just for looking)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(60, 470, 150, 70);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.beginPath(); ctx.ellipse(135, 470, 75, 22, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffd682';
  ctx.fillRect(128, 492, 14, 18);
  // door to the cliff
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(1150, 180, 110, 380);
  ctx.fillStyle = '#6e4a2c';
  ctx.fillRect(1162, 192, 86, 356);
  ctx.fillStyle = '#ffd682';
  ctx.beginPath(); ctx.arc(1232, 380, 7, 0, Math.PI * 2); ctx.fill();
  woodenFloor(ctx);
  rug(ctx, 640, 620, 220, 42);
  drawPip(ctx, 700, 608, time, state.flags.pipHappy ? 'happy' : 'calm');
  // warm lamp glow
  const glow = ctx.createRadialGradient(1010, 300, 20, 1010, 300, 280);
  glow.addColorStop(0, 'rgba(255, 200, 110, 0.30)');
  glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(700, 0, 580, FLOOR_Y);
}

function paintCliff(ctx, state, time) {
  sky(ctx, PALETTE.duskTop, PALETTE.duskMid, PALETTE.duskLow);
  clouds(ctx, time);
  sun(ctx, 300, 150, 42, time);
  sea(ctx, 420, time);
  distantBoat(ctx, 420, 470, time);
  rocks(ctx, time);
  // cliff path
  ctx.fillStyle = '#4a4038';
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 560); ctx.lineTo(240, 520); ctx.lineTo(520, 540);
  ctx.lineTo(820, 520); ctx.lineTo(1080, 560); ctx.lineTo(1280, 540); ctx.lineTo(1280, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 160, 0.12)';
  ctx.beginPath(); ctx.ellipse(640, 620, 420, 40, 0, 0, Math.PI * 2); ctx.fill();
  // gull nest rock, left
  ctx.fillStyle = '#5a4a42';
  ctx.beginPath(); ctx.moveTo(90, 560); ctx.lineTo(130, 470); ctx.lineTo(250, 460); ctx.lineTo(300, 560); ctx.closePath(); ctx.fill();
  drawGull(ctx, 195, 472, time, state.flags.gullFed);
  if (!state.flags.keyTaken && state.flags.gullFed) {
    // the gull dropped the brass key beside the nest
    ctx.save();
    ctx.translate(280, 520);
    ctx.rotate(0.5);
    ctx.strokeStyle = '#ffd682'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-8, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(22, 0); ctx.moveTo(16, 0); ctx.lineTo(16, 8); ctx.moveTo(22, 0); ctx.lineTo(22, 8); ctx.stroke();
    ctx.restore();
  }
  // lighthouse tower + door
  lighthouseTower(ctx, 1150, state.flags.lampLit, time);
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(1020, 420, 110, 140);
  ctx.fillStyle = state.flags.doorOpen ? '#1a1420' : '#6e4a2c';
  ctx.fillRect(1032, 432, 86, 128);
  if (!state.flags.doorOpen) {
    ctx.fillStyle = '#ffd682';
    ctx.beginPath(); ctx.arc(1102, 500, 6, 0, Math.PI * 2); ctx.fill();
  }
  // lens cloth on its hook by the door
  if (!state.flags.clothTaken) {
    ctx.strokeStyle = '#8a7a52'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(985, 440); ctx.lineTo(985, 428); ctx.stroke();
    ctx.fillStyle = '#c8d8e8';
    ctx.beginPath(); ctx.moveTo(968, 432); ctx.lineTo(1002, 432); ctx.lineTo(998, 486); ctx.lineTo(972, 486); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8aa0b8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(972, 452); ctx.lineTo(998, 452); ctx.moveTo(974, 468); ctx.lineTo(996, 468); ctx.stroke();
  }
  // warning sign
  ctx.fillStyle = '#e8dcc8';
  ctx.fillRect(700, 470, 8, 60);
  ctx.fillStyle = '#b8442e';
  ctx.fillRect(664, 420, 80, 56);
  ctx.fillStyle = '#f3e9d2';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ROCKS', 704, 442);
  ctx.fillText('BELOW', 704, 460);
}

function paintLampRoom(ctx, state, time) {
  // round room, storm-dark windows
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#1c1a30'); g.addColorStop(1, '#2e2438');
  ctx.fillStyle = g; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // windows
  for (const wx of [120, 980]) {
    ctx.fillStyle = '#0e1a2e';
    ctx.beginPath(); ctx.arc(wx + 70, 200, 110, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(wx + 70, 200, 104, 0, Math.PI * 2); ctx.clip();
    sky(ctx, '#232c52', '#4a3a5e', '#8a5a4a');
    sea(ctx, 240, time);
    distantBoat(ctx, wx + 40, 285, time);
    ctx.restore();
    ctx.strokeStyle = '#4a3a2e'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(wx + 70, 200, 110, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx + 70, 90); ctx.lineTo(wx + 70, 310); ctx.moveTo(wx - 40, 200); ctx.lineTo(wx + 180, 200); ctx.stroke();
  }
  // floor
  ctx.fillStyle = '#3a2f28';
  ctx.beginPath(); ctx.ellipse(640, 640, 560, 70, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(640, 640, 420, 50, 0, 0, Math.PI * 2); ctx.stroke();
  // the great Fresnel lens
  const lx = 640, ly = 330;
  const lit = state.flags.lampLit;
  if (lit) {
    const glow = ctx.createRadialGradient(lx, ly, 20, lx, ly, 420);
    glow.addColorStop(0, 'rgba(255, 230, 150, 0.75)');
    glow.addColorStop(0.35, 'rgba(255, 210, 110, 0.25)');
    glow.addColorStop(1, 'rgba(255, 210, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(lx - 26, ly + 130, 52, 90);
  // brass frame
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(lx, ly, 150, 0, Math.PI * 2); ctx.stroke();
  // glass rings — sooty when dirty, clear and bright when clean
  const rings = [140, 112, 84, 56, 28];
  for (let i = 0; i < rings.length; i++) {
    const r = rings[i];
    ctx.fillStyle = state.flags.lensClean
      ? `rgba(190, 225, 255, ${0.22 + i * 0.05})`
      : `rgba(90, 80, 70, ${0.5 - i * 0.04})`;
    ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = state.flags.lensClean ? 'rgba(220, 240, 255, 0.7)' : 'rgba(60, 52, 44, 0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // the lamp flame
  if (lit) {
    const flick = Math.sin(time * 9) * 4;
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.ellipse(lx, ly - 10 + flick * 0.4, 16, 34 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.ellipse(lx, ly - 4, 8, 16, 0, 0, Math.PI * 2); ctx.fill();
    // rotating beam through the windows
    ctx.save();
    ctx.globalAlpha = 0.5;
    const beam = ctx.createLinearGradient(lx, ly, lx - 560, ly - 120);
    beam.addColorStop(0, 'rgba(255, 235, 160, 0.8)');
    beam.addColorStop(1, 'rgba(255, 235, 160, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 20); ctx.lineTo(60, 120); ctx.lineTo(60, 300); ctx.lineTo(lx, ly + 20);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (state.flags.lampFilled) {
    // wick, ready but unlit
    ctx.fillStyle = '#2c2018';
    ctx.fillRect(lx - 3, ly - 12, 6, 16);
  }
  // oil tank + gauge
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(880, 480, 120, 70);
  ctx.fillStyle = '#6a6f76';
  ctx.fillRect(880, 480, 120, 12);
  ctx.fillStyle = state.flags.lampFilled ? '#ffd682' : '#3a3348';
  ctx.fillRect(892, 500, 96, 12);
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 940, 540);
  // stairs down
  ctx.fillStyle = '#4a3220';
  for (let i = 0; i < 5; i++) ctx.fillRect(80 + i * 14, 560 + i * 12, 90, 10);
  // soot smudge on the lens when dirty
  if (!state.flags.lensClean) {
    ctx.fillStyle = 'rgba(40, 32, 24, 0.55)';
    ctx.beginPath(); ctx.ellipse(lx - 40, ly - 60, 60, 34, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(lx + 60, ly + 40, 46, 26, 0.3, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintScene(ctx, sceneId, state, time) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.textAlign = 'left';
  if (sceneId === 'cottage') paintCottage(ctx, state, time);
  else if (sceneId === 'cliff') paintCliff(ctx, state, time);
  else paintLampRoom(ctx, state, time);
}

// ---- inventory icons: tiny paintings of each object ----
export function drawIcon(canvas, itemId) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.lineCap = 'round';
  if (itemId === 'matches') {
    ctx.fillStyle = '#b8442e';
    ctx.fillRect(8, 22, 30, 16);
    ctx.fillStyle = '#f3e9d2';
    ctx.fillRect(8, 22, 30, 5);
    ctx.strokeStyle = '#e8c87a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(12, 18); ctx.lineTo(20, 8); ctx.moveTo(22, 18); ctx.lineTo(30, 8); ctx.stroke();
    ctx.fillStyle = '#ffd682';
    ctx.beginPath(); ctx.arc(20, 7, 2.5, 0, Math.PI * 2); ctx.arc(30, 7, 2.5, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'fish') {
    ctx.fillStyle = '#d8c8a0';
    ctx.beginPath(); ctx.ellipse(22, 24, 15, 7, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(35, 22); ctx.lineTo(43, 15); ctx.lineTo(43, 29); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1c1626';
    ctx.beginPath(); ctx.arc(12, 22, 1.8, 0, Math.PI * 2); ctx.fill();
  } else if (itemId === 'key') {
    ctx.strokeStyle = '#ffd682'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(14, 22, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(21, 22); ctx.lineTo(38, 22); ctx.moveTo(32, 22); ctx.lineTo(32, 28); ctx.moveTo(38, 22); ctx.lineTo(38, 28); ctx.stroke();
  } else if (itemId === 'oilcan') {
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(12, 18, 20, 20);
    ctx.beginPath(); ctx.moveTo(32, 22); ctx.lineTo(42, 12); ctx.lineTo(42, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a6f76';
    ctx.fillRect(18, 12, 8, 6);
    ctx.fillStyle = '#ffd682';
    ctx.fillRect(16, 24, 6, 8);
  } else if (itemId === 'cloth') {
    ctx.fillStyle = '#c8d8e8';
    ctx.beginPath(); ctx.moveTo(10, 12); ctx.lineTo(36, 12); ctx.lineTo(33, 36); ctx.lineTo(13, 36); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8aa0b8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(12, 20); ctx.lineTo(34, 20); ctx.moveTo(13, 28); ctx.lineTo(33, 28); ctx.stroke();
  }
}
