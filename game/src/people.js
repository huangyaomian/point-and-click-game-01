// The two people in the game, drawn as simple hand-painted canvas figures.
// Wren reads by silhouette: a teal hooded cloak and a brass lantern.
// Marlow reads by his grey beard, blue coat and cap.

/** Draw Wren standing at (x, floorY). `facing` is 1 or -1, `walkPhase` bobs the cloak. */
export function drawWren(ctx, x, floorY, facing, walkPhase) {
  const bob = Math.sin(walkPhase) * 2.5;
  ctx.save();
  ctx.translate(x, floorY + bob * 0.4);
  ctx.scale(facing, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cloak: a teal bell shape, hand-drawn with a wobbly hem.
  ctx.fillStyle = '#2e6f6a';
  ctx.strokeStyle = '#1d4a46';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -92);
  ctx.quadraticCurveTo(16, -88, 20, -66);
  ctx.quadraticCurveTo(28, -40, 30, -8);
  ctx.quadraticCurveTo(15, -2, 0, -4);
  ctx.quadraticCurveTo(-15, -2, -30, -8);
  ctx.quadraticCurveTo(-28, -40, -20, -66);
  ctx.quadraticCurveTo(-16, -88, 0, -92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Cloak fold lines.
  ctx.strokeStyle = 'rgba(29,74,70,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-8, -70);
  ctx.quadraticCurveTo(-12, -40, -10, -12);
  ctx.moveTo(8, -70);
  ctx.quadraticCurveTo(12, -40, 10, -12);
  ctx.stroke();

  // Hood and face.
  ctx.fillStyle = '#2e6f6a';
  ctx.beginPath();
  ctx.arc(0, -98, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1d4a46';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(3, -96, 10, -Math.PI * 0.35, Math.PI * 0.75);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = '#22201c';
  ctx.beginPath();
  ctx.arc(6, -98, 1.4, 0, Math.PI * 2);
  ctx.arc(11, -98, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // The arm holding the lantern out to the side.
  ctx.strokeStyle = '#2e6f6a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -66);
  ctx.quadraticCurveTo(26, -58, 34, -48);
  ctx.stroke();

  // Brass lantern with a warm glow.
  const glow = ctx.createRadialGradient(40, -44, 2, 40, -44, 34);
  glow.addColorStop(0, 'rgba(255,214,120,0.85)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(40, -44, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.strokeStyle = '#6b4f1a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.rect(33, -56, 14, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe9a3';
  ctx.beginPath();
  ctx.ellipse(40, -45, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Draw old Marlow standing at (x, floorY), leaning on his stick. */
export function drawMarlow(ctx, x, floorY, time) {
  const sway = Math.sin(time * 0.8) * 1.2;
  ctx.save();
  ctx.translate(x + sway, floorY);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 36, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Blue sailor's coat.
  ctx.fillStyle = '#33506e';
  ctx.strokeStyle = '#1f3247';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(18, -92, 22, -64);
  ctx.quadraticCurveTo(30, -34, 28, -6);
  ctx.lineTo(-28, -6);
  ctx.quadraticCurveTo(-30, -34, -22, -64);
  ctx.quadraticCurveTo(-18, -92, 0, -96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Coat buttons.
  ctx.fillStyle = '#d9c27a';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -72 + i * 20, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head, grey beard, cap.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -108, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8d0';
  ctx.beginPath();
  ctx.moveTo(-13, -104);
  ctx.quadraticCurveTo(-14, -82, 0, -78);
  ctx.quadraticCurveTo(14, -82, 13, -104);
  ctx.quadraticCurveTo(7, -96, 0, -96);
  ctx.quadraticCurveTo(-7, -96, -13, -104);
  ctx.closePath();
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#2c3e50';
  ctx.beginPath();
  ctx.arc(0, -118, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-15, -120, 30, 5);
  ctx.fillStyle = '#d9c27a';
  ctx.fillRect(-15, -116, 30, 2);

  // Walking stick.
  ctx.strokeStyle = '#6b4f1a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(30, -60);
  ctx.lineTo(34, 0);
  ctx.stroke();

  // Arm resting toward the stick.
  ctx.strokeStyle = '#33506e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -72);
  ctx.quadraticCurveTo(26, -66, 30, -58);
  ctx.stroke();
  ctx.restore();
}
