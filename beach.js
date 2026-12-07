// Beach Day scene: sandcastle building, wave splashing, shell collecting, and a picnic.

export const BEACH_ZONES = {
  SANDCASTLE: { x: 120, y: 336, w: 190, h: 118 },
  WATER: { x: 430, y: 246, w: 460, h: 146 },
  SHELLS: { x: 700, y: 430, w: 170, h: 76 },
  PICNIC: { x: 340, y: 404, w: 176, h: 96 },
  CAR: { x: 20, y: 428, w: 132, h: 86 },
};

export const BEACH_SHELLS = [
  { id: 'shell-1', x: 742, y: 470, color: '#fb7185' },
  { id: 'shell-2', x: 790, y: 452, color: '#fbbf24' },
  { id: 'shell-3', x: 838, y: 478, color: '#f472b6' },
];

export function createBeachState() {
  return {
    sandcastle: 0,
    swimDone: false,
    shells: new Set(),
    picnicDone: false,
    splashCount: 0,
  };
}

export function getBeachScore(beach) {
  let score = 0;
  score += Math.min(3, beach.sandcastle) * 20; // up to 60
  if (beach.swimDone) score += 15;
  score += Math.min(3, beach.shells.size) * 5; // up to 15
  if (beach.picnicDone) score += 10;
  return Math.min(100, score);
}

function hitRect(px, py, r, pad = 8) {
  return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function findBeachInteractable(state, x, y) {
  const beach = state.beach;

  if (hitRect(x, y, BEACH_ZONES.CAR, 10)) {
    return { type: 'carDrive', destination: 'fort', label: 'Drive Home 🚗', walkX: 92 };
  }

  if (state.dad.status === 'peeking' && x > 780 && y < 330) {
    return { type: 'parent', label: 'Talk to Mom 👋', walkX: 820 };
  }

  if (hitRect(x, y, BEACH_ZONES.SANDCASTLE, 10)) {
    return {
      type: 'beachSandcastle',
      label: beach.sandcastle >= 3 ? 'Admire the sandcastle 🏰' : 'Build the sandcastle 🏰',
      walkX: 220,
    };
  }

  if (hitRect(x, y, BEACH_ZONES.SHELLS, 10)) {
    return {
      type: 'beachShells',
      label: beach.shells.size >= BEACH_SHELLS.length ? 'Shells collected ✓' : 'Collect seashells 🐚',
      walkX: 760,
    };
  }

  if (hitRect(x, y, BEACH_ZONES.PICNIC, 10)) {
    return {
      type: 'beachPicnic',
      label: beach.picnicDone ? 'Picnic lunch done ✓' : 'Have picnic lunch 🧺',
      walkX: 420,
    };
  }

  if (hitRect(x, y, BEACH_ZONES.WATER, 4)) {
    return {
      type: 'beachSwim',
      label: beach.swimDone ? 'Splash in the waves again 🌊' : 'Splash in the waves 🌊',
      walkX: 640,
    };
  }

  if (Math.hypot(x - state.pet.x, y - (state.pet.y - 16)) < 36) {
    return { type: 'pet', label: `Pet ${state.petPreset.name} 🐾`, walkX: state.pet.x };
  }

  return null;
}

export function drawBeachScene(ctx, state, W, H, drawKid, drawPet) {
  const beach = state.beach;
  const t = state.elapsed;

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 280);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(1, '#bae6fd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 280);

  // Sun
  const sunGlow = ctx.createRadialGradient(820, 86, 8, 820, 86, 74);
  sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  sunGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(820, 86, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(820, 86, 38, 0, Math.PI * 2);
  ctx.fill();

  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  [[130, 84, 52], [190, 92, 36], [520, 66, 44], [568, 74, 30]].forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Ocean
  const sea = ctx.createLinearGradient(0, 246, 0, 396);
  sea.addColorStop(0, '#0ea5e9');
  sea.addColorStop(1, '#22d3ee');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 246, W, 150);

  // Moving waves
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 5; row++) {
    const y = 268 + row * 26;
    ctx.beginPath();
    for (let x = -40; x < W + 40; x += 24) {
      const wave = Math.sin((x + t * (34 + row * 5)) / 38) * 5;
      if (x === -40) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // Foam line
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 20) {
    const y = 390 + Math.sin((x + t * 22) / 46) * 4;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Sand
  const sand = ctx.createLinearGradient(0, 390, 0, H);
  sand.addColorStop(0, '#fde68a');
  sand.addColorStop(1, '#f59e0b');
  ctx.fillStyle = sand;
  ctx.fillRect(0, 390, W, H - 390);

  // Sand speckles
  ctx.fillStyle = 'rgba(146,64,14,0.16)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 137) % W;
    const y = 400 + ((i * 53) % 125);
    ctx.fillRect(x, y, 2, 2);
  }

  // Palm tree (left)
  ctx.fillStyle = '#a16207';
  ctx.fillRect(44, 206, 12, 196);
  ctx.fillStyle = '#16a34a';
  [[28, 206, -0.6], [76, 200, 0.6], [50, 184, 0], [34, 228, -0.9], [68, 232, 0.9]].forEach(([x, y, rot]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(26, 0, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(48, 214, 6, 0, Math.PI * 2);
  ctx.arc(58, 220, 6, 0, Math.PI * 2);
  ctx.fill();

  // Beach umbrella and picnic blanket
  const picnic = BEACH_ZONES.PICNIC;
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.moveTo(330, 340);
  ctx.lineTo(392, 340);
  ctx.lineTo(361, 286);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fdf2f8';
  ctx.beginPath();
  ctx.moveTo(346, 340);
  ctx.lineTo(376, 340);
  ctx.lineTo(361, 300);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(361, 338);
  ctx.lineTo(361, 420);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  roundRect(ctx, picnic.x, picnic.y + 22, picnic.w, 60, 10);
  ctx.fill();
  ctx.fillStyle = '#fda4af';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(picnic.x + i * 44, picnic.y + 22, 22, 60);
  }
  // Picnic basket
  ctx.fillStyle = '#b45309';
  roundRect(ctx, picnic.x + 54, picnic.y + 8, 66, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(picnic.x + 54, picnic.y + 24, 66, 5);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(picnic.x + 87, picnic.y + 9, 24, Math.PI, 0);
  ctx.stroke();

  // Sandcastle stages
  drawSandcastle(ctx, BEACH_ZONES.SANDCASTLE, beach.sandcastle);

  // Shells (remaining ones only)
  BEACH_SHELLS.forEach((shell) => {
    if (beach.shells.has(shell.id)) return;
    const bob = Math.sin(t * 2 + shell.x) * 1.5;
    ctx.save();
    ctx.translate(shell.x, shell.y + bob);
    ctx.fillStyle = shell.color;
    ctx.beginPath();
    ctx.arc(0, 0, 11, Math.PI, 0);
    ctx.lineTo(11, 8);
    ctx.quadraticCurveTo(0, 14, -11, 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 7);
    ctx.lineTo(-2, -2);
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -3);
    ctx.moveTo(5, 7);
    ctx.lineTo(2, -2);
    ctx.stroke();
    ctx.restore();
  });

  // Car (drive home)
  drawBeachCar(ctx, BEACH_ZONES.CAR);

  // Zone labels
  ctx.fillStyle = 'rgba(15,23,42,0.78)';
  ctx.font = 'bold 13px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(beach.sandcastle >= 3 ? 'SANDCASTLE ✓' : `SANDCASTLE ${beach.sandcastle}/3`, 215, 328);
  ctx.fillText(beach.shells.size >= 3 ? 'SHELLS ✓' : `SHELLS ${beach.shells.size}/3`, 785, 424);
  ctx.fillText(beach.picnicDone ? 'PICNIC ✓' : 'PICNIC', 428, 400);
  ctx.fillText(beach.swimDone ? 'WAVES ✓' : 'WAVES', 650, 286);
  ctx.fillText('DRIVE HOME', 86, 422);

  drawPet();
  drawKid(state.kid.x, state.kid.y, false);
}

function drawSandcastle(ctx, zone, level) {
  const x = zone.x + 70;
  const y = zone.y + 78;
  // Base
  ctx.fillStyle = '#fcd34d';
  roundRect(ctx, x - 52, y - 24, 104, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x - 52, y + 4, 104, 6);

  if (level >= 1) {
    ctx.fillStyle = '#fde68a';
    roundRect(ctx, x - 40, y - 62, 26, 42, 4);
    ctx.fill();
    roundRect(ctx, x + 14, y - 62, 26, 42, 4);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x - 42, y - 66, 30, 6);
    ctx.fillRect(x + 12, y - 66, 30, 6);
  }
  if (level >= 2) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 62);
    ctx.lineTo(x, y - 94);
    ctx.lineTo(x + 18, y - 62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y - 94);
    ctx.lineTo(x, y - 110);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(x, y - 110);
    ctx.lineTo(x + 22, y - 103);
    ctx.lineTo(x, y - 96);
    ctx.closePath();
    ctx.fill();
  }
  if (level >= 3) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(x, y - 34, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(x - 46, y - 58, 5, 0, Math.PI * 2);
    ctx.arc(x + 46, y - 58, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBeachCar(ctx, car) {
  ctx.fillStyle = '#ef4444';
  roundRect(ctx, car.x, car.y + 22, car.w, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#bfdbfe';
  roundRect(ctx, car.x + 22, car.y, 78, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(car.x + 32, car.y + 70, 15, 0, Math.PI * 2);
  ctx.arc(car.x + 100, car.y + 70, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(car.x + 32, car.y + 70, 6, 0, Math.PI * 2);
  ctx.arc(car.x + 100, car.y + 70, 6, 0, Math.PI * 2);
  ctx.fill();
}
