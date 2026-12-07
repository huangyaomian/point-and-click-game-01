// The three scenes: where the hotspots are, where Wren stands, and how the
// background is painted. Every picture is canvas vector art, drawn fresh
// each frame from the game's seed — no image files, no network.

import { SCENE_H, VIEW_W } from './state.js';
import { drawMarlow, drawWren } from './people.js';

// ---- shared painting helpers ----

function skyGradient(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
}

function stars(ctx, game) {
  for (const s of game.decor.stars) {
    const a = 0.35 + 0.4 * Math.abs(Math.sin(game.time * 0.7 + s.tw));
    ctx.fillStyle = `rgba(255,244,214,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function gulls(ctx, game) {
  ctx.strokeStyle = 'rgba(20,24,40,0.85)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const g of game.decor.gulls) {
    const x = g.x + Math.sin(game.time * 0.25 + g.x) * 14;
    const y = g.y + Math.cos(game.time * 0.4 + g.x) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 9 * g.s, y);
    ctx.quadraticCurveTo(x - 3 * g.s, y - 6 * g.s, x, y);
    ctx.quadraticCurveTo(x + 3 * g.s, y - 6 * g.s, x + 9 * g.s, y);
    ctx.stroke();
  }
}

// ---- scene 1: the cliff path ----

function paintCliff(ctx, game) {
  skyGradient(ctx, '#1b2340', '#4a3560', '#c96f4a');
  stars(ctx, game);
  gulls(ctx, game);

  // Low sun, half sunk.
  const sun = ctx.createRadialGradient(330, 330, 6, 330, 330, 120);
  sun.addColorStop(0, 'rgba(255,196,110,0.95)');
  sun.addColorStop(0.4, 'rgba(255,150,90,0.5)');
  sun.addColorStop(1, 'rgba(255,150,90,0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(330, 330, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(330, 330, 34, 0, Math.PI * 2);
  ctx.fill();

  // The sea, with the far ship's lights.
  ctx.fillStyle = '#233a5e';
  ctx.fillRect(0, 360, VIEW_W, 130);
  ctx.fillStyle = '#2e4d78';
  for (const w of game.decor.waves) {
    const bob = Math.sin(game.time * 1.1 + w.ph) * 3;
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + bob);
    ctx.quadraticCurveTo(w.x + w.len / 2, w.y + bob - 5, w.x + w.len, w.y + bob);
    ctx.strokeStyle = 'rgba(180,210,240,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // The supply ship, small and far away.
  ctx.fillStyle = '#10182a';
  ctx.beginPath();
  ctx.moveTo(150, 402);
  ctx.lineTo(230, 402);
  ctx.lineTo(222, 416);
  ctx.lineTo(158, 416);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(186, 386, 8, 16);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(170, 398, 3, 0, Math.PI * 2);
  ctx.arc(205, 398, 3, 0, Math.PI * 2);
  ctx.fill();

  // Sun path glittering on the water.
  ctx.fillStyle = 'rgba(255,196,110,0.25)';
  for (let i = 0; i < 7; i += 1) {
    const y = 380 + i * 14;
    ctx.fillRect(300 - i * 8, y, 60 + i * 16, 3);
  }

  // The cliff and the path.
  ctx.fillStyle = '#4a3a33';
  ctx.beginPath();
  ctx.moveTo(0, 490);
  ctx.quadraticCurveTo(240, 462, 480, 486);
  ctx.quadraticCurveTo(760, 512, 1000, 486);
  ctx.lineTo(VIEW_W, 470);
  ctx.lineTo(VIEW_W, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4a3d';
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.quadraticCurveTo(320, 516, 640, 542);
  ctx.quadraticCurveTo(960, 566, VIEW_W, 540);
  ctx.lineTo(VIEW_W, SCENE_H);
  ctx.lineTo(0, SCENE_H);
  ctx.closePath();
  ctx.fill();
  // Path stones.
  ctx.fillStyle = '#6d584a';
  for (const [sx, sy, sr] of [[180, 590, 16], [340, 600, 12], [470, 586, 14], [640, 604, 11], [830, 592, 13]]) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, sr, sr * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass tufts.
  ctx.strokeStyle = '#3f5a34';
  ctx.lineWidth = 2;
  for (const [gx, gy] of [[90, 520], [250, 505], [720, 512], [880, 505], [1180, 520]]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 5, gy - 14);
    ctx.moveTo(gx + 3, gy);
    ctx.lineTo(gx + 4, gy - 16);
    ctx.moveTo(gx + 7, gy);
    ctx.lineTo(gx + 12, gy - 12);
    ctx.stroke();
  }

  // The lighthouse: white tower with red bands, gallery and lamp room.
  const tx = 960;
  ctx.fillStyle = '#e8e0cc';
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx + 18, 590);
  ctx.lineTo(tx + 34, 130);
  ctx.lineTo(tx + 146, 130);
  ctx.lineTo(tx + 162, 590);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Red bands.
  ctx.fillStyle = '#a33327';
  for (const [by, bh] of [[210, 34], [330, 34], [450, 34]]) {
    ctx.beginPath();
    ctx.moveTo(tx + 26 + (590 - by - bh) * 0.027, by);
    ctx.lineTo(tx + 154 - (590 - by - bh) * 0.027, by);
    ctx.lineTo(tx + 154 - (590 - by) * 0.027, by + bh);
    ctx.lineTo(tx + 26 + (590 - by) * 0.027, by + bh);
    ctx.closePath();
    ctx.fill();
  }
  // Gallery railing and lamp room.
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(tx + 22, 108, 136, 22);
  ctx.fillStyle = '#3a3a44';
  ctx.fillRect(tx + 44, 66, 92, 44);
  ctx.fillStyle = game.flags.wickLit ? '#ffe9a3' : '#1c2733';
  ctx.beginPath();
  ctx.arc(tx + 90, 88, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tx + 40, 66);
  ctx.lineTo(tx + 90, 44);
  ctx.lineTo(tx + 140, 66);
  ctx.stroke();
  // Small windows up the tower.
  ctx.fillStyle = '#2c2c34';
  for (const wy of [180, 290, 400]) {
    ctx.beginPath();
    ctx.arc(tx + 90, wy, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // The door at the tower's foot.
  const doorOpen = game.flags.doorOpen;
  ctx.fillStyle = '#5a3d24';
  ctx.strokeStyle = '#3a2812';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1000, 590);
  ctx.lineTo(1000, 452);
  ctx.quadraticCurveTo(1055, 420, 1110, 452);
  ctx.lineTo(1110, 590);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (doorOpen) {
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(1008, 590);
    ctx.lineTo(1008, 456);
    ctx.quadraticCurveTo(1055, 428, 1102, 456);
    ctx.lineTo(1102, 590);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(58,40,18,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1055, 432);
    ctx.lineTo(1055, 590);
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(1075, 520, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // The loose stone on the path.
  ctx.fillStyle = '#7a7568';
  ctx.strokeStyle = '#4a463c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(560, 578, 52, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8d887a';
  ctx.beginPath();
  ctx.ellipse(548, 572, 22, 8, -0.2, 0, Math.PI * 2);
  ctx.fill();

  drawMarlow(ctx, 730, 592, game.time);
  drawWren(ctx, game.wren.x, 600, game.wren.facing, game.wren.walking ? game.time * 9 : 0);
}

// ---- scene 2: the keeper's room ----

function paintRoom(ctx, game) {
  const lit = game.flags.roomLit;
  // Walls and floor.
  ctx.fillStyle = '#6b4a30';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#7d5a3c';
  for (let y = 0; y < SCENE_H; y += 64) {
    ctx.fillRect(0, y, VIEW_W, 3);
  }
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 520, VIEW_W, 120);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 520);
    ctx.lineTo(x - 30, SCENE_H);
    ctx.stroke();
  }

  // Round window with the dusk sea.
  ctx.fillStyle = '#1b2340';
  ctx.beginPath();
  ctx.arc(120, 190, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c96f4a';
  ctx.beginPath();
  ctx.arc(120, 210, 60, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#233a5e';
  ctx.fillRect(48, 210, 144, 40);
  ctx.strokeStyle = '#3a2812';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(120, 190, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(42, 190);
  ctx.lineTo(198, 190);
  ctx.moveTo(120, 112);
  ctx.lineTo(120, 268);
  ctx.stroke();

  // The door back out.
  ctx.fillStyle = '#5a3d24';
  ctx.strokeStyle = '#3a2812';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.rect(40, 300, 110, 260);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(132, 440, 5, 0, Math.PI * 2);
  ctx.fill();

  // The cupboard.
  ctx.fillStyle = '#4a3220';
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.rect(210, 230, 170, 330);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(222, 242, 66, 150);
  ctx.fillRect(294, 242, 66, 150);
  ctx.fillRect(222, 404, 66, 144);
  ctx.fillRect(294, 404, 66, 144);
  ctx.strokeStyle = '#2c1e10';
  ctx.strokeRect(222, 242, 66, 150);
  ctx.strokeRect(294, 242, 66, 150);
  ctx.strokeRect(222, 404, 66, 144);
  ctx.strokeRect(294, 404, 66, 144);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(284, 322, 4, 0, Math.PI * 2);
  ctx.arc(298, 322, 4, 0, Math.PI * 2);
  ctx.fill();
  if (!game.flags.hasOil) {
    // A sliver of oil-can grey inside the open cupboard gap.
    ctx.fillStyle = '#7a8a99';
    ctx.fillRect(240, 380, 30, 8);
  }

  // The desk with charts and the log.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.rect(520, 430, 260, 130);
  ctx.fill();
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#f2e8cf';
  ctx.save();
  ctx.translate(600, 420);
  ctx.rotate(-0.06);
  ctx.fillRect(-46, -14, 92, 30);
  ctx.restore();
  ctx.save();
  ctx.translate(700, 424);
  ctx.rotate(0.08);
  ctx.fillRect(-40, -12, 80, 26);
  ctx.restore();
  ctx.fillStyle = '#a33327';
  ctx.fillRect(548, 448, 10, 26);
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.arc(742, 448, 12, 0, Math.PI * 2);
  ctx.fill();

  // The cloth on its hook by the stairs.
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(895, 232, 5, 0, Math.PI * 2);
  ctx.fill();
  if (!game.flags.hasCloth) {
    ctx.fillStyle = '#aeb8c4';
    ctx.strokeStyle = '#6b7683';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(868, 240);
    ctx.quadraticCurveTo(895, 228, 922, 242);
    ctx.quadraticCurveTo(928, 300, 916, 350);
    ctx.quadraticCurveTo(895, 362, 874, 348);
    ctx.quadraticCurveTo(866, 300, 868, 240);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // The spiral stairs up.
  ctx.fillStyle = '#3a2812';
  ctx.beginPath();
  ctx.moveTo(1060, 560);
  ctx.lineTo(1060, 180);
  ctx.lineTo(1220, 180);
  ctx.lineTo(1220, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d5a3c';
  for (let i = 0; i < 8; i += 1) {
    const y = 210 + i * 44;
    ctx.fillRect(1072, y, 136, 14);
  }
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.moveTo(1140, 180);
  ctx.lineTo(1180, 180);
  ctx.lineTo(1180, 150);
  ctx.quadraticCurveTo(1160, 138, 1140, 150);
  ctx.closePath();
  ctx.fill();

  // The hanging lamp.
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(655, 0);
  ctx.lineTo(655, 76);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(655, 110, 4, 655, 110, 150);
    glow.addColorStop(0, 'rgba(255,214,120,0.5)');
    glow.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(655, 110, 150, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d9a441';
  ctx.strokeStyle = '#6b4f1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(638, 76, 34, 62);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = lit ? '#ffe9a3' : '#3a2c14';
  ctx.beginPath();
  ctx.ellipse(655, 107, 9, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dust motes drifting in the lamplight.
  if (lit) {
    ctx.fillStyle = 'rgba(255,230,170,0.5)';
    for (const d of game.decor.dust) {
      const y = (d.y + game.time * 6) % SCENE_H;
      ctx.beginPath();
      ctx.arc(d.x, y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Darkness until the lantern is hung.
  if (!lit) {
    ctx.fillStyle = 'rgba(8,10,24,0.72)';
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
    const hole = ctx.createRadialGradient(game.wren.x, 540, 10, game.wren.x, 540, 120);
    hole.addColorStop(0, 'rgba(255,214,120,0.20)');
    hole.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = hole;
    ctx.beginPath();
    ctx.arc(game.wren.x, 540, 120, 0, Math.PI * 2);
    ctx.fill();
  }

  drawWren(ctx, game.wren.x, 560, game.wren.facing, game.wren.walking ? game.time * 9 : 0);
}

// ---- scene 3: the lamp room ----

function paintLamp(ctx, game) {
  const f = game.flags;
  // Round room walls.
  ctx.fillStyle = '#2c2c3a';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#3a3a4a';
  for (let x = 0; x < VIEW_W; x += 160) {
    ctx.fillRect(x, 0, 6, SCENE_H);
  }
  ctx.fillStyle = '#23232e';
  ctx.fillRect(0, 520, VIEW_W, 120);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 520);
    ctx.lineTo(x - 40, SCENE_H);
    ctx.stroke();
  }

  // Big windows on the night sea.
  for (const wx of [90, 960]) {
    ctx.fillStyle = '#10182a';
    ctx.beginPath();
    ctx.rect(wx, 130, 230, 250);
    ctx.fill();
    ctx.fillStyle = '#1b2340';
    ctx.fillRect(wx + 8, 138, 214, 120);
    ctx.fillStyle = '#233a5e';
    ctx.fillRect(wx + 8, 258, 214, 114);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(wx + 60, 320, 3, 0, Math.PI * 2);
    ctx.arc(wx + 150, 330, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a463c';
    ctx.lineWidth = 8;
    ctx.strokeRect(wx, 130, 230, 250);
    ctx.beginPath();
    ctx.moveTo(wx + 115, 130);
    ctx.lineTo(wx + 115, 380);
    ctx.moveTo(wx, 255);
    ctx.lineTo(wx + 230, 255);
    ctx.stroke();
  }

  // Stars through the glass.
  stars(ctx, game);

  // The great lamp: brass base, glass chamber, lens panels.
  const cx = 645;
  if (f.wickLit) {
    const beam = ctx.createRadialGradient(cx, 220, 10, cx, 220, 420);
    beam.addColorStop(0, f.lensClean ? 'rgba(255,230,150,0.55)' : 'rgba(255,230,150,0.22)');
    beam.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(cx, 220, 420, 0, Math.PI * 2);
    ctx.fill();
    // The beam out of the window, sweeping slowly.
    const ang = Math.sin(game.time * 0.35) * 0.5;
    ctx.save();
    ctx.translate(cx, 220);
    ctx.rotate(ang);
    ctx.fillStyle = f.lensClean ? 'rgba(255,240,180,0.35)' : 'rgba(255,240,180,0.12)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-560, -90);
    ctx.lineTo(-560, 90);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Pedestal.
  ctx.fillStyle = '#4a3a28';
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.rect(cx - 90, 470, 180, 90);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5d4a33';
  ctx.fillRect(cx - 110, 540, 220, 20);
  // Oil reservoir gauge.
  ctx.fillStyle = '#d9c27a';
  ctx.beginPath();
  ctx.arc(cx - 60, 500, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = f.oilFilled ? '#3f7a34' : '#a33327';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 60, 500);
  ctx.lineTo(cx - 60 + (f.oilFilled ? 8 : -8), 500 - 8);
  ctx.stroke();

  // Brass column and glass chamber.
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(cx - 18, 300, 36, 170);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(cx - 26, 290, 52, 16);
  ctx.fillStyle = f.wickLit ? 'rgba(255,233,163,0.9)' : 'rgba(180,200,220,0.25)';
  ctx.strokeStyle = '#6b4f1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.rect(cx - 62, 190, 124, 100);
  ctx.fill();
  ctx.stroke();
  // The flame.
  if (f.wickLit) {
    const flick = Math.sin(game.time * 7) * 3;
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.ellipse(cx, 258, 12 + flick * 0.4, 26 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.ellipse(cx, 264, 6, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#3a2c14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, 286);
    ctx.lineTo(cx, 262);
    ctx.stroke();
  }

  // The great lens: panels above the lamp.
  ctx.save();
  ctx.translate(cx, 130);
  for (let i = -2; i <= 2; i += 1) {
    ctx.fillStyle = f.lensClean ? 'rgba(200,230,255,0.55)' : 'rgba(120,120,110,0.75)';
    ctx.strokeStyle = '#6b4f1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(i * 34 - 14, -52);
    ctx.lineTo(i * 34 + 14, -52);
    ctx.lineTo(i * 34 + 18, 52);
    ctx.lineTo(i * 34 - 18, 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
  // Lens frame.
  ctx.strokeStyle = '#8a6a2a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 96, 78);
  ctx.lineTo(cx + 96, 78);
  ctx.moveTo(cx - 96, 182);
  ctx.lineTo(cx + 96, 182);
  ctx.stroke();

  // The stairs down.
  ctx.fillStyle = '#3a2812';
  ctx.beginPath();
  ctx.moveTo(1080, 560);
  ctx.lineTo(1080, 380);
  ctx.lineTo(1210, 380);
  ctx.lineTo(1210, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d5a3c';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(1090, 400 + i * 40, 110, 12);
  }

  drawWren(ctx, game.wren.x, 580, game.wren.facing, game.wren.walking ? game.time * 9 : 0);
}

// ---- the scene table ----

export const SCENES = {
  cliff: {
    name: 'The Cliff Path',
    floorY: 600,
    hotspots: [
      { id: 'sea', label: 'The sea', x: 0, y: 300, w: 620, h: 170 },
      { id: 'tower', label: 'The lighthouse', x: 955, y: 60, w: 200, h: 340 },
      { id: 'marlow', label: 'Old Marlow', x: 665, y: 355, w: 130, h: 240 },
      { id: 'stone', label: 'Loose stone', x: 500, y: 550, w: 120, h: 60 },
      { id: 'door', label: 'Lighthouse door', x: 995, y: 420, w: 115, h: 175 },
    ],
    paint: paintCliff,
  },
  room: {
    name: "The Keeper's Room",
    floorY: 560,
    hotspots: [
      { id: 'doorOut', label: 'Door out', x: 40, y: 300, w: 110, h: 260 },
      { id: 'cupboard', label: 'Cupboard', x: 210, y: 230, w: 170, h: 330 },
      { id: 'desk', label: 'Desk', x: 520, y: 430, w: 260, h: 130 },
      { id: 'hanglamp', label: 'Hanging lamp', x: 620, y: 70, w: 70, h: 110 },
      { id: 'cloth', label: 'Cloth on a hook', x: 850, y: 230, w: 90, h: 140 },
      { id: 'stairsUp', label: 'Stairs up', x: 1060, y: 180, w: 160, h: 380 },
    ],
    paint: paintRoom,
  },
  lamp: {
    name: 'The Lamp Room',
    floorY: 580,
    hotspots: [
      { id: 'window', label: 'Window', x: 90, y: 130, w: 230, h: 250 },
      { id: 'lens', label: 'The great lens', x: 549, y: 78, w: 192, h: 104 },
      { id: 'lamp', label: 'The great lamp', x: 545, y: 190, w: 200, h: 280 },
      { id: 'stairsDown', label: 'Stairs down', x: 1080, y: 380, w: 130, h: 180 },
    ],
    paint: paintLamp,
  },
};
