import { BATH_TOYS } from './data.js';

export const BATH_ZONES = {
  TUB: { x: 82, y: 312, w: 286, h: 128 },
  SINK: { x: 426, y: 294, w: 146, h: 146 },
  MIRROR: { x: 444, y: 112, w: 112, h: 138 },
  TOOTHBRUSH: { x: 522, y: 274, w: 38, h: 42 },
  PJ_RACK: { x: 598, y: 214, w: 74, h: 118 },
  TOILET: { x: 698, y: 184, w: 126, h: 256 },
  DOOR: { x: 855, y: 120, w: 86, h: 224 },
};

export function createBathState() {
  return {
    toys: BATH_TOYS.map((t) => ({ ...t, x: t.startX, y: t.startY, inTub: false, bounce: 0 })),
    inTub: false,
    bathTaken: false,
    toiletUsed: false,
    toiletBusyTimer: 0, // >0 while frosted privacy curtain is closed
    handsWashed: false,
    teethBrushed: false,
    teethClean: [false, false, false, false, false, false],
    pajamasOn: false,
    bubblesPopped: 0,
    floatingBubbles: [],
    bubbleSpawnTimer: 0.9,
  };
}

export function getBathCleanScore(bath) {
  let score = 0;
  if (bath.bathTaken) score += 25;
  if (bath.teethBrushed) score += 25;
  if (bath.toiletUsed) score += 15;
  if (bath.handsWashed) score += 15;
  if (bath.pajamasOn) score += 10;
  const toysIn = bath.toys.filter((t) => t.inTub).length;
  score += Math.min(10, toysIn * 4);
  return Math.min(100, score);
}

export function spawnFloatingBubble(bath, x = null, y = null) {
  if (bath.floatingBubbles.length > 18) return;
  bath.floatingBubbles.push({
    x: x ?? 125 + Math.random() * 200,
    y: y ?? 316,
    r: 10 + Math.random() * 11,
    vy: 26 + Math.random() * 24,
    wobble: Math.random() * Math.PI * 2,
    hue: 185 + Math.random() * 140,
  });
}

export function updateBath(state, dt, { onToiletDone }) {
  const bath = state.bath;

  for (const t of bath.toys) {
    if (t.bounce > 0) t.bounce = Math.max(0, t.bounce - dt * 3.5);
  }

  // Privacy curtain timer for wholesome toilet break
  if (bath.toiletBusyTimer > 0) {
    bath.toiletBusyTimer -= dt;
    if (bath.toiletBusyTimer <= 0) {
      bath.toiletBusyTimer = 0;
      bath.toiletUsed = true;
      onToiletDone();
    }
  }

  // Spawn gentle bubbles from tub
  const toysIn = bath.toys.filter((t) => t.inTub).length;
  bath.bubbleSpawnTimer -= dt * (1 + toysIn * 0.45 + (bath.inTub ? 0.6 : 0));
  if (bath.bubbleSpawnTimer <= 0) {
    spawnFloatingBubble(bath);
    bath.bubbleSpawnTimer = 1.2 + Math.random() * 0.9;
  }

  // Float bubbles upward
  for (let i = bath.floatingBubbles.length - 1; i >= 0; i--) {
    const b = bath.floatingBubbles[i];
    b.y -= b.vy * dt;
    b.wobble += dt * 2.5;
    b.x += Math.sin(b.wobble) * 18 * dt;
    if (b.y < -24) bath.floatingBubbles.splice(i, 1);
  }
}

function hitRect(px, py, r, pad = 6) {
  return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
}

export function findBathInteractable(state, x, y) {
  const bath = state.bath;

  // Poppable floating bubbles (instant pop without walking!)
  for (let i = bath.floatingBubbles.length - 1; i >= 0; i--) {
    const b = bath.floatingBubbles[i];
    if (Math.hypot(x - b.x, y - b.y) <= b.r + 10) {
      return { type: 'popBubble', index: i, bubble: b, label: 'Pop Bubble! 🫧', instant: true };
    }
  }

  // Mom peeking in doorway, OR click doorway to walk to Bedroom!
  if (hitRect(x, y, BATH_ZONES.DOOR, 10)) {
    if (state.dad.status === 'peeking') {
      return { type: 'parent', label: 'Talk to Mom 👋', walkX: 790 };
    }
    return { type: 'doorway', nextScene: 'bed', label: 'Walk to Bedroom 🚪', walkX: 885 };
  }

  // Bath toys not yet in tub
  for (let i = bath.toys.length - 1; i >= 0; i--) {
    const t = bath.toys[i];
    if (!t.inTub && hitRect(x, y, t, 10)) {
      return { type: 'bathToy', item: t, label: `Toss ${t.label} in Tub`, walkX: t.x + t.w / 2 };
    }
  }

  // Toothbrush / Mirror -> Brush Teeth mini-game
  if (hitRect(x, y, BATH_ZONES.TOOTHBRUSH, 10) || hitRect(x, y, BATH_ZONES.MIRROR, 6)) {
    return {
      type: 'brushTeeth',
      label: bath.teethBrushed ? 'Teeth Sparkly Clean ✨' : 'Brush Teeth 🪥',
      walkX: 500,
    };
  }

  // Sink -> Wash Hands
  if (hitRect(x, y, BATH_ZONES.SINK, 6)) {
    return {
      type: 'washHands',
      label: bath.handsWashed ? 'Wash Hands Again 🧼' : 'Wash Hands with Soap 🧼',
      walkX: 495,
    };
  }

  // Starry Pajamas / Towel Rack
  if (hitRect(x, y, BATH_ZONES.PJ_RACK, 10)) {
    return {
      type: 'pajamas',
      label: bath.pajamasOn ? 'Wearing Cozy Starry PJs 🌙' : 'Put on Cozy Pajamas 🌙',
      walkX: 634,
    };
  }

  // Wholesome Privacy Toilet Stall
  if (hitRect(x, y, BATH_ZONES.TOILET, 6)) {
    return {
      type: 'toilet',
      label: bath.toiletBusyTimer > 0 ? 'Occupied! ✨' : 'Use Bathroom Stall 🚽',
      walkX: 752,
    };
  }

  // Pet
  if (Math.hypot(x - state.pet.x, y - (state.pet.y - 16)) < 36) {
    return { type: 'pet', label: `Pet ${state.petPreset.name} 🐾`, walkX: state.pet.x };
  }

  // Bubble Bathtub
  if (hitRect(x, y, BATH_ZONES.TUB, 8)) {
    if (state.kid.carrying?.kind === 'bathToy') {
      return { type: 'tubDrop', label: `Drop ${state.kid.carrying.item.label} in Tub!`, walkX: 250 };
    }
    return {
      type: 'tubToggle',
      label: bath.inTub ? 'Hop Out of Bubble Bath' : 'Hop Into Bubble Bath! 🛁',
      walkX: 235,
    };
  }

  return null;
}

// ---------- Drawing ----------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawBathToyIcon(ctx, t, x, y) {
  ctx.save();
  if (t.id === 'ducky') {
    // Cute yellow rubber ducky
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(x + 18, y + 22, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 28, y + 12, 9, 0, Math.PI * 2);
    ctx.fill();
    // Orange beak
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(x + 37, y + 13, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eye
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x + 30, y + 10, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (t.id === 'boat') {
    // Red & white toy sailboat
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 22);
    ctx.lineTo(x + 40, y + 22);
    ctx.lineTo(x + 34, y + 34);
    ctx.lineTo(x + 10, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 2);
    ctx.lineTo(x + 36, y + 20);
    ctx.lineTo(x + 22, y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 6);
    ctx.lineTo(x + 10, y + 20);
    ctx.lineTo(x + 20, y + 20);
    ctx.closePath();
    ctx.fill();
  } else if (t.id === 'soap') {
    // Mega bubble bottle
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, x + 6, y + 10, 22, 26, 7);
    ctx.fill();
    ctx.fillStyle = '#f472b6';
    roundRect(ctx, x + 10, y + 2, 14, 9, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + 17, y + 22, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMom(ctx, state) {
  if (state.dad.slide <= 0.01) return;
  const x = 935 - state.dad.slide * 48;
  const y = 266;
  const tone = state.parentTone || { skin: '#f3c49d', hair: '#7c2d12' };

  ctx.save();
  ctx.translate(x, y);

  // Hair behind head
  ctx.fillStyle = tone.hair;
  roundRect(ctx, -23, -36, 46, 46, 18);
  ctx.fill();

  // Cozy lavender sweater
  ctx.fillStyle = '#9333ea';
  roundRect(ctx, -22, -4, 44, 72, 14);
  ctx.fill();

  // Head
  ctx.fillStyle = tone.skin;
  ctx.beginPath();
  ctx.arc(0, -24, 21, 0, Math.PI * 2);
  ctx.fill();

  // Front hair bangs
  ctx.fillStyle = tone.hair;
  ctx.beginPath();
  ctx.arc(0, -30, 21, Math.PI, 0);
  ctx.fill();

  // Friendly eyes & smile
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-7, -23, 2.5, 0, Math.PI * 2);
  ctx.arc(4, -23, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-2, -16, 6, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  if (state.dad.status === 'peeking' && !state.dad.dialogueOpen) {
    const bob = Math.sin(state.elapsed * 5) * 4;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    roundRect(ctx, -84, -86 + bob, 104, 34, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 13px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Bath time! 👋', -32, -65 + bob);
  }

  ctx.restore();
}

export function drawBathScene(ctx, state, drawKid, drawPet) {
  const W = 960;
  const H = 540;
  const bath = state.bath;

  // Pastel aqua tile wall
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 344);
  wallGrad.addColorStop(0, '#e0f2fe');
  wallGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, W, 344);

  // Tile grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 344);
    ctx.stroke();
  }
  for (let y = 0; y < 344; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Decorative mint tile trim stripe
  ctx.fillStyle = '#5eead4';
  ctx.fillRect(0, 290, W, 12);

  // Bathroom tile floor
  const floorGrad = ctx.createLinearGradient(0, 344, 0, H);
  floorGrad.addColorStop(0, '#cbd5e1');
  floorGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 344, W, H - 344);

  // Floor checker accents
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 16; col++) {
      if ((row + col) % 2 === 0) {
        ctx.fillRect(col * 60, 344 + row * 48, 60, 48);
      }
    }
  }

  // Frosted Evening Star Window (upper left-center)
  const wx = 232, wy = 62, ww = 140, wh = 112;
  ctx.save();
  roundRect(ctx, wx, wy, ww, wh, 14);
  ctx.clip();
  const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  sky.addColorStop(0, '#312e81');
  sky.addColorStop(1, '#818cf8');
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);
  // Crescent moon & stars
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(wx + 98, wy + 38, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#312e81';
  ctx.beginPath();
  ctx.arc(wx + 104, wy + 34, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  [[260, 90], [285, 118], [346, 125], [270, 145]].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  roundRect(ctx, wx, wy, ww, wh, 14);
  ctx.stroke();

  // Toy shelf above bathtub
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  roundRect(ctx, 92, 248, 128, 14, 6);
  ctx.fill();
  ctx.stroke();

  // Fluffy pastel bathmat in front of tub
  ctx.fillStyle = '#f472b6';
  roundRect(ctx, 118, 434, 218, 44, 22);
  ctx.fill();
  ctx.strokeStyle = '#fbcfe8';
  ctx.lineWidth = 4;
  roundRect(ctx, 128, 442, 198, 28, 14);
  ctx.stroke();

  // Bathroom Doorway (right)
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.roundRect(855, 118, 90, 226, [44, 44, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(863, 126, 74, 218, [38, 38, 0, 0]);
  ctx.fill();

  // Vanity Mirror
  ctx.fillStyle = '#e0f2fe';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  roundRect(ctx, 446, 114, 108, 132, 24);
  ctx.fill();
  ctx.stroke();
  // Mirror shine
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(466, 140);
  ctx.lineTo(486, 128);
  ctx.moveTo(466, 162);
  ctx.lineTo(506, 136);
  ctx.stroke();
  if (bath.teethBrushed) {
    ctx.font = '20px system-ui';
    ctx.fillText('✨', 526, 142);
  }

  // Vanity Sink Cabinet
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  roundRect(ctx, 432, 316, 136, 120, 12);
  ctx.fill();
  ctx.stroke();
  // Sink basin + faucet
  ctx.fillStyle = '#e2e8f0';
  roundRect(ctx, 452, 304, 96, 20, 10);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(500, 306);
  ctx.lineTo(500, 286);
  ctx.quadraticCurveTo(500, 276, 490, 284);
  ctx.stroke();
  // Blue soap pump
  ctx.fillStyle = '#06b6d4';
  roundRect(ctx, 456, 286, 16, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(462, 278, 4, 8);
  ctx.fillRect(459, 278, 12, 3);
  // Toothbrush cup
  ctx.fillStyle = '#a855f7';
  roundRect(ctx, 526, 288, 22, 20, 5);
  ctx.fill();
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(535, 290);
  ctx.lineTo(542, 270);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(540, 267, 7, 5);

  // Cozy Starry Pajamas & Towel Rack
  ctx.fillStyle = '#64748b';
  roundRect(ctx, 600, 226, 70, 8, 4);
  ctx.fill();
  // Hanging starry pajamas (or fluffy towel if already wearing PJs!)
  ctx.fillStyle = bath.pajamasOn ? '#f9a8d4' : '#312e81';
  roundRect(ctx, 608, 234, 54, 72, 10);
  ctx.fill();
  if (!bath.pajamasOn) {
    ctx.fillStyle = '#fde047';
    [[624, 254], [646, 266], [628, 284], [648, 294]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 11px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(bath.pajamasOn ? 'TOWEL' : 'STAR PJs', 635, 322);

  // Wholesome Privacy Toilet Stall
  ctx.fillStyle = '#f1f5f9';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  roundRect(ctx, 702, 188, 118, 248, [18, 18, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Stall interior (clean minimalist cartoon toilet silhouette when open)
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 744, 336, 44, 58, 10);
  ctx.fill();
  roundRect(ctx, 738, 376, 56, 42, 16);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Frosted privacy curtain: partially open normally, 100% opaque closed when occupied!
  const curtainW = bath.toiletBusyTimer > 0 ? 114 : 36;
  ctx.fillStyle = bath.toiletBusyTimer > 0 ? '#a5f3fc' : 'rgba(165, 243, 252, 0.85)';
  roundRect(ctx, 704, 192, curtainW, 240, 12);
  ctx.fill();
  // Curtain vertical folds
  ctx.strokeStyle = 'rgba(14, 116, 144, 0.22)';
  ctx.lineWidth = 3;
  for (let cx = 716; cx < 704 + curtainW - 8; cx += 18) {
    ctx.beginPath();
    ctx.moveTo(cx, 196);
    ctx.lineTo(cx, 428);
    ctx.stroke();
  }
  // Cute sign on stall
  ctx.fillStyle = bath.toiletBusyTimer > 0 ? '#f59e0b' : bath.toiletUsed ? '#16a34a' : '#0284c7';
  roundRect(ctx, 718, 206, 86, 26, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    bath.toiletBusyTimer > 0 ? 'Occupied! ✨' : bath.toiletUsed ? '🚽 Done ✓' : '🚽 Restroom',
    761,
    223
  );

  // ---------- Clawfoot Bubble Bathtub (100% opaque fluffy bubble mountain!) ----------
  // Back rim of tub
  ctx.fillStyle = '#e2e8f0';
  roundRect(ctx, 90, 326, 270, 26, 13);
  ctx.fill();
  // Faucet on left
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(106, 336);
  ctx.lineTo(106, 304);
  ctx.quadraticCurveTo(106, 294, 124, 304);
  ctx.stroke();

  // Kid's smiling head peeking above the tall opaque bubble mountain when inTub!
  if (bath.inTub) {
    drawKid(232, 332, true);
    // Cute foamy bubble crown on top of kid's head!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(224, 276, 10, 0, Math.PI * 2);
    ctx.arc(234, 271, 12, 0, Math.PI * 2);
    ctx.arc(244, 277, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tall, fluffy, opaque white bubble mound covering the entire tub surface!
  const bubbleMounds = [
    [122, 332, 26], [154, 322, 30], [190, 318, 32], [232, 322, 34],
    [272, 318, 30], [308, 324, 28], [336, 332, 24],
    [140, 340, 26], [210, 338, 30], [285, 338, 28],
  ];
  ctx.fillStyle = '#ffffff';
  for (const [bx, by, br] of bubbleMounds) {
    ctx.beginPath();
    ctx.arc(bx, by + Math.sin(state.elapsed * 2 + bx) * 1.5, br, 0, Math.PI * 2);
    ctx.fill();
  }
  // Soft iridescent bubble highlights
  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 2;
  for (const [bx, by, br] of bubbleMounds.slice(0, 7)) {
    ctx.beginPath();
    ctx.arc(bx, by, br - 3, Math.PI * 1.1, Math.PI * 1.75);
    ctx.stroke();
  }

  // Toys floating on top of the bubbles!
  const toySpots = { ducky: [152, 298], boat: [288, 294], soap: [112, 306] };
  for (const t of bath.toys) {
    if (t.inTub) {
      const [tx, ty] = toySpots[t.id];
      const bob = Math.sin(state.elapsed * 3.5 + tx) * 3;
      drawBathToyIcon(ctx, t, tx, ty + bob);
    }
  }

  // Front porcelain body of clawfoot bathtub (completely solid & opaque)
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(86, 336, 278, 86, [12, 12, 42, 42]);
  ctx.fill();
  ctx.stroke();
  // Top porcelain lip
  ctx.fillStyle = '#f8fafc';
  roundRect(ctx, 80, 330, 290, 14, 7);
  ctx.fill();
  ctx.stroke();
  // Cute golden claw feet
  ctx.fillStyle = '#f59e0b';
  roundRect(ctx, 114, 418, 22, 18, 6);
  ctx.fill();
  roundRect(ctx, 314, 418, 22, 18, 6);
  ctx.fill();

  // Loose unplaced bath toys (on shelf / sink)
  for (const t of bath.toys) {
    if (t.inTub) continue;
    if (state.kid.carrying?.item === t) continue;
    if (state.pointer.dragging?.item === t && state.pointer.dragging.moved) continue;
    drawBathToyIcon(ctx, t, t.x, t.y);
  }

  // Mom peeking in doorway
  drawMom(ctx, state);

  // Pet buddy on bathroom floor
  drawPet();

  // Kid standing in room (unless currently in tub or behind privacy stall curtain)
  if (!bath.inTub && bath.toiletBusyTimer <= 0) {
    drawKid(state.kid.x, state.kid.y, false);
  }

  // Floating poppable rainbow bubbles!
  for (const b of bath.floatingBubbles) {
    ctx.save();
    ctx.fillStyle = `hsla(${b.hue}, 90%, 82%, 0.36)`;
    ctx.strokeStyle = `hsla(${b.hue}, 85%, 70%, 0.85)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little white shine dot
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
