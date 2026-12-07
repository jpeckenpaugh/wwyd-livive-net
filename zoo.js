// Zoo Day scene: animal exhibits, petting zoo, train ride, and a picnic.

export const ZOO_ZONES = {
  ELEPHANTS: { x: 60, y: 230, w: 180, h: 168 },
  MONKEYS: { x: 266, y: 230, w: 180, h: 168 },
  GIRAFFES: { x: 472, y: 208, w: 184, h: 190 },
  PETTING: { x: 686, y: 246, w: 154, h: 152 },
  TRAIN: { x: 678, y: 410, w: 244, h: 82 },
  PICNIC: { x: 380, y: 414, w: 170, h: 86 },
  CAR: { x: 20, y: 410, w: 132, h: 90 },
};

export const ZOO_ANIMALS = [
  { id: 'elephants', label: 'Elephants', emoji: '🐘', zone: ZOO_ZONES.ELEPHANTS, walkX: 150 },
  { id: 'monkeys', label: 'Monkeys', emoji: '🐒', zone: ZOO_ZONES.MONKEYS, walkX: 356 },
  { id: 'giraffes', label: 'Giraffes', emoji: '🦒', zone: ZOO_ZONES.GIRAFFES, walkX: 564 },
];

export function createZooState() {
  return {
    visited: { elephants: false, monkeys: false, giraffes: false },
    pettingDone: false,
    trainRide: false,
    picnicDone: false,
  };
}

export function getZooScore(zoo) {
  const visited = Object.values(zoo.visited).filter(Boolean).length;
  let score = visited * 20; // up to 60
  if (zoo.pettingDone) score += 10;
  if (zoo.trainRide) score += 10;
  if (zoo.picnicDone) score += 20;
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

export function findZooInteractable(state, x, y) {
  const zoo = state.zoo;

  if (hitRect(x, y, ZOO_ZONES.CAR, 10)) {
    return { type: 'carDrive', destination: 'fort', label: 'Drive Home 🚗', walkX: 92 };
  }

  if (state.dad.status === 'peeking' && x > 780 && y < 330) {
    return { type: 'parent', label: 'Talk to Dad 👋', walkX: 820 };
  }

  for (const animal of ZOO_ANIMALS) {
    if (hitRect(x, y, animal.zone, 10)) {
      return {
        type: 'zooAnimal',
        animal: animal.id,
        label: zoo.visited[animal.id] ? `Wave to the ${animal.label} ${animal.emoji}` : `Visit the ${animal.label} ${animal.emoji}`,
        walkX: animal.walkX,
      };
    }
  }

  if (hitRect(x, y, ZOO_ZONES.PETTING, 10)) {
    return {
      type: 'zooPetting',
      label: zoo.pettingDone ? 'Pet the goats again 🐐' : 'Visit the petting zoo 🐐',
      walkX: 758,
    };
  }

  if (hitRect(x, y, ZOO_ZONES.TRAIN, 10)) {
    return {
      type: 'zooTrain',
      label: zoo.trainRide ? 'Ride the train again 🚂' : 'Ride the zoo train 🚂',
      walkX: 760,
    };
  }

  if (hitRect(x, y, ZOO_ZONES.PICNIC, 10)) {
    return {
      type: 'zooPicnic',
      label: zoo.picnicDone ? 'Picnic lunch done ✓' : 'Have picnic lunch 🧺',
      walkX: 456,
    };
  }

  if (Math.hypot(x - state.pet.x, y - (state.pet.y - 16)) < 36) {
    return { type: 'pet', label: `Pet ${state.petPreset.name} 🐾`, walkX: state.pet.x };
  }

  return null;
}

export function drawZooScene(ctx, state, W, H, drawKid, drawPet) {
  const zoo = state.zoo;
  const t = state.elapsed;

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#7dd3fc');
  sky.addColorStop(1, '#e0f2fe');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 380);

  // Sun & clouds
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(850, 74, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  [[140, 74, 46], [190, 82, 32], [540, 62, 40], [582, 70, 26]].forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Distant tree line
  ctx.fillStyle = '#4ade80';
  for (let i = 0; i < 12; i++) {
    const x = i * 88 - 20;
    ctx.beginPath();
    ctx.arc(x, 214, 42 + (i % 3) * 8, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, 214, W, 16);

  // Ground
  const ground = ctx.createLinearGradient(0, 380, 0, H);
  ground.addColorStop(0, '#86efac');
  ground.addColorStop(1, '#4ade80');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 380, W, H - 380);

  // Path
  ctx.fillStyle = '#fde68a';
  roundRect(ctx, 0, 438, W, 64, 0);
  ctx.fill();
  ctx.fillStyle = '#fcd34d';
  for (let i = 0; i < 10; i++) ctx.fillRect(34 + i * 100, 466, 46, 8);

  // Entrance arch (behind enclosures)
  ctx.fillStyle = '#a78bfa';
  roundRect(ctx, 356, 96, 248, 30, 14);
  ctx.fill();
  ctx.fillRect(380, 118, 22, 108);
  ctx.fillRect(558, 118, 22, 108);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 17px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🦁 CITY ZOO 🐘', 480, 118);

  // Animal enclosures
  for (const animal of ZOO_ANIMALS) {
    drawEnclosure(ctx, animal, zoo.visited[animal.id], t);
  }

  // Petting zoo
  drawPettingZoo(ctx, ZOO_ZONES.PETTING, zoo.pettingDone, t);

  // Train
  drawTrain(ctx, ZOO_ZONES.TRAIN, zoo.trainRide, t);

  // Picnic area
  drawPicnic(ctx, ZOO_ZONES.PICNIC, zoo.picnicDone);

  // Car
  drawZooCar(ctx, ZOO_ZONES.CAR);

  // Labels
  ctx.fillStyle = 'rgba(15,23,42,0.8)';
  ctx.font = 'bold 12px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(zoo.visited.elephants ? 'ELEPHANTS ✓' : 'ELEPHANTS', 150, 410);
  ctx.fillText(zoo.visited.monkeys ? 'MONKEYS ✓' : 'MONKEYS', 356, 410);
  ctx.fillText(zoo.visited.giraffes ? 'GIRAFFES ✓' : 'GIRAFFES', 564, 410);
  ctx.fillText(zoo.pettingDone ? 'PETTING ZOO ✓' : 'PETTING ZOO', 763, 410);
  ctx.fillText(zoo.trainRide ? 'TRAIN ✓' : 'ZOO TRAIN', 800, 506);
  ctx.fillText(zoo.picnicDone ? 'PICNIC ✓' : 'PICNIC', 465, 510);
  ctx.fillText('DRIVE HOME', 86, 532);

  drawPet();
  drawKid(state.kid.x, state.kid.y, false);
}

function drawEnclosure(ctx, animal, visited, t) {
  const z = animal.zone;
  // Fence posts
  ctx.fillStyle = '#a16207';
  roundRect(ctx, z.x, z.y + z.h - 34, z.w, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#d97706';
  for (let x = z.x + 8; x < z.x + z.w - 8; x += 24) {
    ctx.fillRect(x, z.y + z.h - 54, 5, 22);
  }

  // Habitat backdrop
  ctx.fillStyle = visited ? 'rgba(74, 222, 128, 0.22)' : 'rgba(255, 255, 255, 0.18)';
  roundRect(ctx, z.x + 6, z.y + 6, z.w - 12, z.h - 50, 12);
  ctx.fill();

  // Animal
  const bob = Math.sin(t * 1.6 + z.x) * 2;
  ctx.save();
  ctx.translate(z.x + z.w / 2, z.y + z.h / 2 - 22 + bob);
  ctx.font = '64px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(animal.emoji, 0, 0);
  ctx.restore();

  if (visited) {
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(z.x + z.w - 18, z.y + 18, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✓', z.x + z.w - 18, z.y + 19);
    ctx.textBaseline = 'alphabetic';
  }
}

function drawPettingZoo(ctx, z, done, t) {
  ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
  roundRect(ctx, z.x, z.y, z.w, z.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  roundRect(ctx, z.x, z.y, z.w, z.h, 12);
  ctx.stroke();

  const bob = Math.sin(t * 2.2) * 2;
  ctx.font = '54px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('🐐', z.x + z.w / 2, z.y + 84 + bob);
  ctx.font = '24px system-ui';
  ctx.fillText('🐑', z.x + 38, z.y + 118 - bob);
  ctx.fillText('🐓', z.x + z.w - 38, z.y + 122 + bob);
  if (done) {
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(z.x + z.w - 16, z.y + 16, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Fredoka, system-ui, sans-serif';
    ctx.fillText('✓', z.x + z.w - 16, z.y + 21);
  }
}

function drawTrain(ctx, z, done, t) {
  const offset = done ? Math.sin(t * 1.5) * 12 : 0;
  ctx.fillStyle = '#78716c';
  ctx.fillRect(z.x, z.y + 48, z.w, 8);
  ctx.fillStyle = '#a8a29e';
  for (let i = 0; i < 8; i++) ctx.fillRect(z.x + i * 32, z.y + 58, 18, 5);

  ctx.fillStyle = '#ef4444';
  roundRect(ctx, z.x + 18 + offset, z.y + 12, 100, 42, 8);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  roundRect(ctx, z.x + 36 + offset, z.y - 6, 56, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(z.x + 44 + offset, z.y + 58, 10, 0, Math.PI * 2);
  ctx.arc(z.x + 94 + offset, z.y + 58, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f97316';
  roundRect(ctx, z.x + 138 + offset, z.y + 18, 78, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(z.x + 152 + offset, z.y + 58, 9, 0, Math.PI * 2);
  ctx.arc(z.x + 202 + offset, z.y + 58, 9, 0, Math.PI * 2);
  ctx.fill();
}

function drawPicnic(ctx, z, done) {
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  roundRect(ctx, z.x, z.y + 22, z.w, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#fda4af';
  for (let i = 0; i < 4; i++) ctx.fillRect(z.x + i * 42, z.y + 22, 21, 56);
  ctx.fillStyle = '#b45309';
  roundRect(ctx, z.x + 52, z.y + 8, 64, 38, 8);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(z.x + 52, z.y + 24, 64, 5);
  if (done) {
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(z.x + z.w - 12, z.y + 12, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✓', z.x + z.w - 12, z.y + 17);
  }
}

function drawZooCar(ctx, car) {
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
