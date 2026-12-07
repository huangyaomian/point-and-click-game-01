// The things Wren can carry. Each item knows its name, its description, and
// how to draw its little icon in the inventory strip (canvas, no images).

export const ITEMS = {
  letter: {
    name: "Keeper's Letter",
    blurb: 'A letter from the old keeper, in a shaky hand.',
    color: '#e8dcc0',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#f2e8cf';
      ctx.strokeStyle = '#8a7a52';
      ctx.lineWidth = Math.max(1, s * 0.03);
      ctx.beginPath();
      ctx.rect(-s * 0.42, -s * 0.3, s * 0.84, s * 0.6);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#5a4a2a';
      ctx.lineWidth = Math.max(1, s * 0.025);
      ctx.beginPath();
      for (let i = 0; i < 3; i += 1) {
        const ly = -s * 0.16 + i * s * 0.14;
        ctx.moveTo(-s * 0.3, ly);
        ctx.lineTo(s * 0.3, ly);
      }
      ctx.stroke();
      ctx.fillStyle = '#a33327';
      ctx.beginPath();
      ctx.arc(s * 0.26, s * 0.18, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  },
  lantern: {
    name: 'Hand Lantern',
    blurb: 'A brass lantern. Its flame is small, but it is yours.',
    color: '#f7c948',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#3a2c14';
      ctx.fillRect(-s * 0.16, -s * 0.42, s * 0.32, s * 0.08);
      ctx.fillStyle = '#d9a441';
      ctx.strokeStyle = '#6b4f1a';
      ctx.lineWidth = Math.max(1, s * 0.03);
      ctx.beginPath();
      ctx.rect(-s * 0.24, -s * 0.34, s * 0.48, s * 0.6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe9a3';
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.04, s * 0.13, s * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2c14';
      ctx.fillRect(-s * 0.28, s * 0.26, s * 0.56, s * 0.08);
      ctx.strokeStyle = '#6b4f1a';
      ctx.beginPath();
      ctx.arc(0, -s * 0.42, s * 0.14, Math.PI, 0);
      ctx.stroke();
      ctx.restore();
    },
  },
  key: {
    name: 'Brass Key',
    blurb: 'Heavy, old, and warm from the sun. It must fit the door.',
    color: '#d9a441',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.6);
      ctx.strokeStyle = '#d9a441';
      ctx.fillStyle = '#d9a441';
      ctx.lineWidth = Math.max(2, s * 0.07);
      ctx.beginPath();
      ctx.arc(-s * 0.18, 0, s * 0.14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.04, 0);
      ctx.lineTo(s * 0.36, 0);
      ctx.stroke();
      ctx.fillRect(s * 0.2, 0, s * 0.06, s * 0.16);
      ctx.fillRect(s * 0.3, 0, s * 0.06, s * 0.12);
      ctx.restore();
    },
  },
  oil: {
    name: 'Oil Can',
    blurb: 'Full of lamp oil, and it sloshes when you walk.',
    color: '#7a8a99',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#5f7285';
      ctx.strokeStyle = '#33414f';
      ctx.lineWidth = Math.max(1, s * 0.03);
      ctx.beginPath();
      ctx.roundRect(-s * 0.3, -s * 0.18, s * 0.6, s * 0.44, s * 0.06);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.18, -s * 0.14);
      ctx.quadraticCurveTo(s * 0.42, -s * 0.3, s * 0.4, -s * 0.44);
      ctx.lineTo(s * 0.3, -s * 0.44);
      ctx.quadraticCurveTo(s * 0.3, -s * 0.26, s * 0.1, -s * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#33414f';
      ctx.fillRect(-s * 0.08, -s * 0.34, s * 0.16, s * 0.18);
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath();
      ctx.ellipse(0, s * 0.1, s * 0.16, s * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  },
  matches: {
    name: 'Matches',
    blurb: 'A box of matches, dry as bone. Just what a dark lamp needs.',
    color: '#c96f4a',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#b4552d';
      ctx.strokeStyle = '#7a3018';
      ctx.lineWidth = Math.max(1, s * 0.03);
      ctx.beginPath();
      ctx.rect(-s * 0.32, -s * 0.22, s * 0.64, s * 0.44);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f2e8cf';
      ctx.fillRect(-s * 0.2, -s * 0.12, s * 0.4, s * 0.24);
      ctx.fillStyle = '#a33327';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f2e8cf';
      ctx.lineWidth = Math.max(1, s * 0.04);
      ctx.beginPath();
      ctx.moveTo(s * 0.34, -s * 0.34);
      ctx.lineTo(s * 0.44, -s * 0.44);
      ctx.moveTo(s * 0.34, -s * 0.2);
      ctx.lineTo(s * 0.46, -s * 0.3);
      ctx.stroke();
      ctx.restore();
    },
  },
  cloth: {
    name: 'Cleaning Cloth',
    blurb: 'Soft, grey, and clean. The lens has not seen one in years.',
    color: '#9aa5b1',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#aeb8c4';
      ctx.strokeStyle = '#6b7683';
      ctx.lineWidth = Math.max(1, s * 0.03);
      ctx.beginPath();
      ctx.moveTo(-s * 0.36, -s * 0.2);
      ctx.quadraticCurveTo(0, -s * 0.42, s * 0.36, -s * 0.18);
      ctx.quadraticCurveTo(s * 0.42, s * 0.1, s * 0.2, s * 0.3);
      ctx.quadraticCurveTo(-s * 0.1, s * 0.4, -s * 0.34, s * 0.22);
      ctx.quadraticCurveTo(-s * 0.44, 0, -s * 0.36, -s * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#7d8896';
      ctx.lineWidth = Math.max(1, s * 0.025);
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -s * 0.08);
      ctx.quadraticCurveTo(0, s * 0.06, s * 0.2, -s * 0.06);
      ctx.moveTo(-s * 0.18, s * 0.14);
      ctx.quadraticCurveTo(0, s * 0.26, s * 0.18, s * 0.14);
      ctx.stroke();
      ctx.restore();
    },
  },
};

/** The inventory slot size used by both the renderer and the click math. */
export const SLOT = { w: 104, h: 64, gap: 10 };
