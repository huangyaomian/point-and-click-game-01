// Everything the player sees: the painted scene, the pulsing hotspot
// markers, Wren and Marlow (drawn by the scene painters), the dialogue bar,
// the inventory strip, the title screen and the victory screen.

import { DIALOG_H, INV_Y, SCENE_H, VIEW_H, VIEW_W } from './state.js';
import { ITEMS, SLOT } from './items.js';
import { SCENES } from './scenes.js';
import { isMuted } from './audio.js';

const DIALOG_Y = SCENE_H;

/** The inventory slot rectangles, in view coordinates. */
export function slotRect(index) {
  const totalW = 8 * (SLOT.w + SLOT.gap) - SLOT.gap;
  const x0 = (VIEW_W - totalW) / 2;
  return { x: x0 + index * (SLOT.w + SLOT.gap), y: INV_Y + 8, w: SLOT.w, h: SLOT.h };
}

/** Draw a hotspot's pulsing marker: a golden sparkle that says "click me". */
function drawMarker(ctx, hs, time, hovered) {
  const cx = hs.x + hs.w / 2;
  const cy = hs.y + hs.h / 2;
  const pulse = 1 + Math.sin(time * 2.4 + hs.x * 0.01) * 0.18;
  const r = (hovered ? 15 : 11) * pulse;
  const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 2.6);
  glow.addColorStop(0, hovered ? 'rgba(255,220,130,0.85)' : 'rgba(255,220,130,0.5)');
  glow.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Four-point sparkle.
  ctx.fillStyle = '#ffe9a3';
  ctx.strokeStyle = '#8a6a1a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.28, cy - r * 0.28, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.28, cy + r * 0.28, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.28, cy + r * 0.28, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.28, cy - r * 0.28, cx, cy - r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (hovered) {
    ctx.strokeStyle = 'rgba(255,233,163,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Draw the dialogue bar (speaker + line) at the bottom of the scene. */
function drawDialogue(ctx, game) {
  ctx.fillStyle = 'rgba(12,14,28,0.92)';
  ctx.fillRect(0, DIALOG_Y, VIEW_W, DIALOG_H);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, DIALOG_Y);
  ctx.lineTo(VIEW_W, DIALOG_Y);
  ctx.stroke();
  const d = game.dialogue;
  if (!d) {
    ctx.fillStyle = '#8a8fa8';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Click a glowing marker to explore. Click an object in your pack, then a marker, to use it.', 36, DIALOG_Y + DIALOG_H / 2);
    return;
  }
  ctx.fillStyle = '#d9a441';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(d.speaker, 36, DIALOG_Y + 30);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '21px Georgia, serif';
  wrapText(ctx, d.text, 36, DIALOG_Y + 58, VIEW_W - 72, 26);
}

/** Word-wrap `text` into lines inside `maxWidth`. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line !== '') ctx.fillText(line, x, cy);
}

/** Draw the inventory strip: slots, item icons, names, selection highlight. */
function drawInventory(ctx, game) {
  ctx.fillStyle = '#141824';
  ctx.fillRect(0, INV_Y, VIEW_W, VIEW_H - INV_Y);
  ctx.strokeStyle = '#3a4058';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INV_Y);
  ctx.lineTo(VIEW_W, INV_Y);
  ctx.stroke();
  ctx.fillStyle = '#8a8fa8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', 24, INV_Y + 40);
  ctx.textAlign = 'right';
  ctx.fillText(isMuted() ? 'Sound: off (M)' : 'Sound: on (M)', VIEW_W - 24, INV_Y + 40);
  ctx.textAlign = 'left';

  game.inventory.forEach((id, i) => {
    const r = slotRect(i);
    const selected = game.selected === id;
    const hovered = game.hover && game.hover.kind === 'slot' && game.hover.id === id;
    ctx.fillStyle = selected ? '#3a2f14' : hovered ? '#232838' : '#1c2130';
    ctx.strokeStyle = selected ? '#ffd76a' : hovered ? '#8a8fa8' : '#3a4058';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.stroke();
    ITEMS[id].draw(ctx, r.x + r.w / 2, r.y + r.h / 2 - 6, 44);
    ctx.fillStyle = selected ? '#ffd76a' : '#c9cede';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + r.h - 12);
    ctx.textAlign = 'left';
  });
  // Empty slots, faintly outlined, so the strip reads as a pack.
  for (let i = game.inventory.length; i < 8; i += 1) {
    const r = slotRect(i);
    ctx.strokeStyle = 'rgba(58,64,88,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
  }
}

/** Draw the hover tooltip near the cursor. */
function drawTooltip(ctx, game) {
  if (!game.hover || game.hover.kind !== 'hotspot' || !game.mouse) return;
  const hs = SCENES[game.scene].hotspots.find((h) => h.id === game.hover.id);
  if (!hs) return;
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(hs.label).width + 24;
  let x = Math.min(game.mouse.x + 18, VIEW_W - w - 8);
  let y = Math.min(game.mouse.y + 16, SCENE_H - 40);
  ctx.fillStyle = 'rgba(12,14,28,0.92)';
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe9a3';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(hs.label, x + 12, y + 16);
}

/** Draw the title screen over the cliff scene. */
function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(8,10,24,0.55)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText('THE LAST LAMP', VIEW_W / 2, 250);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('A point-and-click adventure on a cliff at dusk', VIEW_W / 2, 305);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#c9cede';
  ctx.fillText('The lighthouse is dark. The supply ship comes at midnight.', VIEW_W / 2, 350);
  ctx.fillText('Find the key. Light the lamp. Bring her home.', VIEW_W / 2, 382);
  const pulse = 0.65 + Math.sin(game.time * 2.5) * 0.35;
  ctx.fillStyle = `rgba(255,217,106,${pulse.toFixed(3)})`;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', VIEW_W / 2, 470);
  ctx.textAlign = 'left';
}

/** Draw the victory screen: the lit lighthouse, the safe ship, the end text. */
function drawWin(ctx, game) {
  // Night sea and sky, repainted over the lamp room.
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#10182a');
  g.addColorStop(0.6, '#1b2340');
  g.addColorStop(1, '#233a5e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  for (const s of game.decor.stars) {
    ctx.fillStyle = 'rgba(255,244,214,0.8)';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // The sea.
  ctx.fillStyle = '#1d3250';
  ctx.fillRect(0, 420, VIEW_W, 220);
  ctx.strokeStyle = 'rgba(180,210,240,0.4)';
  ctx.lineWidth = 2;
  for (const w of game.decor.waves) {
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + 40);
    ctx.quadraticCurveTo(w.x + w.len / 2, w.y + 35, w.x + w.len, w.y + 40);
    ctx.stroke();
  }
  // The lighthouse, lamp blazing. The tower stands clear of the banner
  // panel so the lamp room reads at a glance.
  const tx = 880;
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(tx + 18, 560);
  ctx.lineTo(tx + 34, 120);
  ctx.lineTo(tx + 146, 120);
  ctx.lineTo(tx + 162, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33327';
  ctx.fillRect(tx + 26, 230, 128, 30);
  ctx.fillRect(tx + 24, 360, 132, 30);
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(tx + 22, 100, 136, 20);
  ctx.fillRect(tx + 44, 62, 92, 40);
  // The ship, safe in the beam.
  ctx.fillStyle = '#10182a';
  ctx.beginPath();
  ctx.moveTo(180, 470);
  ctx.lineTo(300, 470);
  ctx.lineTo(288, 492);
  ctx.lineTo(192, 492);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(228, 448, 10, 22);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(205, 466, 4, 0, Math.PI * 2);
  ctx.arc(262, 466, 4, 0, Math.PI * 2);
  ctx.fill();

  // The end banner: a centred panel, leaving the tower visible on the right.
  ctx.fillStyle = 'rgba(8,10,24,0.78)';
  ctx.beginPath();
  ctx.roundRect(40, 96, 780, 150, 12);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', 430, 158);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The beam sweeps the sea — and the supply ship turns for harbour.', 430, 200);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#c9cede';
  ctx.fillText('Wren, Keeper of the Last Lamp — the cliff is safe tonight.', 430, 228);
  ctx.textAlign = 'left';

  // The lamp's glow and the sweeping beam, drawn last so the light washes
  // over the scene instead of hiding behind the banner.
  const glow = ctx.createRadialGradient(tx + 90, 82, 4, tx + 90, 82, 130);
  glow.addColorStop(0, 'rgba(255,233,163,0.95)');
  glow.addColorStop(1, 'rgba(255,233,163,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(tx + 90, 82, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(tx + 90, 82, 20, 0, Math.PI * 2);
  ctx.fill();
  const ang = -0.5 + (Math.sin(game.time * 0.3) * 0.5 + 0.5) * 0.9;
  ctx.save();
  ctx.translate(tx + 90, 82);
  ctx.rotate(ang);
  ctx.fillStyle = 'rgba(255,240,180,0.38)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-760, -70);
  ctx.lineTo(-760, 70);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const pulse = 0.65 + Math.sin(game.time * 2.5) * 0.35;
  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(255,217,106,${pulse.toFixed(3)})`;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click anywhere to play again —', VIEW_W / 2, 590);
  ctx.textAlign = 'left';
}

/** Paint the whole game for the current state. */
export function draw(ctx, game) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (game.screen === 'won') {
    drawWin(ctx, game);
  } else {
    SCENES[game.scene].paint(ctx, game);
    const hoveredId = game.hover && game.hover.kind === 'hotspot' ? game.hover.id : null;
    for (const hs of SCENES[game.scene].hotspots) {
      drawMarker(ctx, hs, game.time, hs.id === hoveredId);
    }
    if (game.screen === 'title') drawTitle(ctx, game);
  }
  drawDialogue(ctx, game);
  drawInventory(ctx, game);
  drawTooltip(ctx, game);
}
