import { BEDROOM_TOYS } from './data.js';

export const BED_ZONES = {
  BED: { x: 46, y: 292, w: 238, h: 150 },
  LAMP: { x: 298, y: 290, w: 64, h: 146 },
  CHEST: { x: 432, y: 348, w: 108, h: 78 },
  BOOKSHELF: { x: 568, y: 176, w: 112, h: 170 },
  DESK: { x: 700, y: 320, w: 126, h: 118 },
  BACKPACK: { x: 742, y: 368, w: 54, h: 66 },
  WARDROBE: { x: 700, y: 170, w: 90, h: 140 },
  DOOR: { x: 855, y: 120, w: 86, h: 224 },
};

export function createBedState(backpackColor = null) {
  return {
    toys: BEDROOM_TOYS.map((t) => ({ ...t, x: t.startX, y: t.startY, tidied: false })),
    starLampOn: false,
    backpackPacked: false,
    backpackColor,
    storyRead: false,
    chosenStory: null,
    storyPage: 0,
    storyChoice: null,
    inBed: false,
    petOnBed: false,
  };
}

export function getBedCozyScore(bed) {
  let score = 0;
  const tidied = bed.toys.filter((t) => t.tidied).length;
  score += tidied * 12; // up to 36
  if (bed.backpackPacked) score += 20;
  if (bed.storyRead) score += 22;
  if (bed.starLampOn) score += 12;
  if (bed.inBed) score += 10;
  return Math.min(100, score);
}

function hitRect(px, py, r, pad = 6) {
  return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
}

export function findBedInteractable(state, x, y) {
  const bed = state.bed;

  // Parent peeking in doorway, OR click doorway to walk to Living Room!
  if (hitRect(x, y, BED_ZONES.DOOR, 10)) {
    if (state.dad.status === 'peeking') {
      return { type: 'parent', label: 'Talk to Parent 👋', walkX: 790 };
    }
    return { type: 'doorway', nextScene: 'fort', label: 'Walk to Living Room 🚪', walkX: 885 };
  }

  // Floor toys not yet tidied
  for (let i = bed.toys.length - 1; i >= 0; i--) {
    const t = bed.toys[i];
    if (!t.tidied && hitRect(x, y, t, 10)) {
      return { type: 'bedToy', item: t, label: `Put away ${t.label}`, walkX: t.x + t.w / 2 };
    }
  }

  // Toy Chest (when carrying a toy)
  if (state.kid.carrying?.kind === 'bedToy' && hitRect(x, y, BED_ZONES.CHEST, 14)) {
    return { type: 'chestDrop', label: 'Drop in Toy Chest!', walkX: BED_ZONES.CHEST.x + 54 };
  }

  // School Backpack
  if (hitRect(x, y, BED_ZONES.BACKPACK, 10)) {
    return {
      type: 'packBackpack',
      label: bed.backpackPacked ? 'Backpack Packed for Tomorrow ✓' : 'Pack School Backpack 🎒',
      walkX: 760,
    };
  }

  // Star Projector Lamp on Nightstand
  if (hitRect(x, y, BED_ZONES.LAMP, 10)) {
    return {
      type: 'toggleLamp',
      label: bed.starLampOn ? 'Turn Off Star Projector' : 'Turn On Star Projector ✨',
      walkX: 330,
    };
  }

  // Wardrobe / Get Dressed
  if (hitRect(x, y, BED_ZONES.WARDROBE, 8)) {
    return {
      type: 'getDressed',
      label: state.kid?.outfitMode === 'school' ? 'Already dressed for school ✓' : 'Get Dressed for School 👕',
      walkX: 740,
    };
  }

  // Bedtime Storybook Shelf
  if (hitRect(x, y, BED_ZONES.BOOKSHELF, 8)) {
    return {
      type: 'openStory',
      label: bed.storyRead ? 'Pick Another Story 📖' : 'Pick a Bedtime Story 📖',
      walkX: 622,
    };
  }

  // Pet
  if (Math.hypot(x - state.pet.x, y - (state.pet.y - 16)) < 36) {
    return { type: 'pet', label: `Pet ${state.petPreset.name} 🐾`, walkX: state.pet.x };
  }

  // Cozy Bed
  if (hitRect(x, y, BED_ZONES.BED, 8)) {
    return {
      type: 'bedToggle',
      label: bed.inBed ? 'Hop Out of Bed' : 'Tuck Into Cozy Bed 🛏️',
      walkX: 255,
    };
  }

  return null;
}

// ---------- Drawing ----------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawBedToyIcon(ctx, t, x, y) {
  ctx.save();
  if (t.id === 'ball') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 17, y + 17, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(x + 17, y + 17, 5, 0, Math.PI * 2);
    ctx.arc(x + 10, y + 9, 3, 0, Math.PI * 2);
    ctx.arc(x + 25, y + 11, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (t.id === 'robot') {
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, x + 5, y + 10, 24, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    roundRect(ctx, x + 9, y + 2, 16, 10, 4);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x + 12, y + 5, 4, 3);
    ctx.fillRect(x + 18, y + 5, 4, 3);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(x + 15, y - 3, 4, 5);
  } else if (t.id === 'comic') {
    ctx.fillStyle = '#f43f5e';
    roundRect(ctx, x, y + 2, 36, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x + 5, y + 6, 26, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 5, y + 17, 18, 6);
  }
  ctx.restore();
}

function drawBedroomParent(ctx, state) {
  if (state.dad.slide <= 0.01) return;
  const x = 935 - state.dad.slide * 48;
  const y = 266;
  const tone = state.parentTone || { skin: '#d89b68', hair: '#2c1b12' };

  ctx.save();
  ctx.translate(x, y);

  // Cozy cardigan
  ctx.fillStyle = '#0f766e';
  roundRect(ctx, -22, -4, 44, 72, 14);
  ctx.fill();

  // Head
  ctx.fillStyle = tone.skin;
  ctx.beginPath();
  ctx.arc(0, -24, 21, 0, Math.PI * 2);
  ctx.fill();

  // Hair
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
    roundRect(ctx, -90, -86 + bob, 110, 34, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 13px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Lights out! 🌙', -35, -65 + bob);
  }

  ctx.restore();
}

export function drawBedScene(ctx, state, drawKid, drawPet) {
  const W = 960;
  const H = 540;
  const bed = state.bed;
  const night = bed.starLampOn;

  // Bedroom wall (warm lavender-cream normally, deep starry indigo when Star Lamp is on!)
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 344);
  if (night) {
    wallGrad.addColorStop(0, '#1e1b4b');
    wallGrad.addColorStop(1, '#312e81');
  } else {
    wallGrad.addColorStop(0, '#ede9fe');
    wallGrad.addColorStop(1, '#ddd6fe');
  }
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, W, 344);

  // Glowing projected ceiling/wall stars when Star Projector is ON!
  if (night) {
    const stars = [
      [110, 62], [185, 92], [250, 48], [340, 74], [460, 56], [530, 102],
      [635, 64], [730, 88], [805, 52], [150, 150], [420, 148], [690, 140],
    ];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy] = stars[i];
      const pulse = 0.55 + 0.45 * Math.sin(state.elapsed * 3 + i);
      ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5 + (i % 2) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Baseboard
  ctx.fillStyle = night ? '#4338ca' : '#ffffff';
  ctx.fillRect(0, 330, W, 14);

  // Cozy hardwood floor
  const floorGrad = ctx.createLinearGradient(0, 344, 0, H);
  floorGrad.addColorStop(0, night ? '#5b3a29' : '#c08552');
  floorGrad.addColorStop(1, night ? '#3b2418' : '#8c5830');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 344, W, H - 344);

  // Bedroom window (moon & fireflies)
  const wx = 336, wy = 66, ww = 164, wh = 128;
  ctx.save();
  roundRect(ctx, wx, wy, ww, wh, 12);
  ctx.clip();
  const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  sky.addColorStop(0, '#0f172a');
  sky.addColorStop(1, '#312e81');
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);
  // Moon
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(wx + 122, wy + 40, 18, 0, Math.PI * 2);
  ctx.fill();
  // Stars
  ctx.fillStyle = '#ffffff';
  [[362, 95], [398, 122], [430, 88], [374, 152], [472, 145]].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
  ctx.strokeStyle = night ? '#818cf8' : '#ffffff';
  ctx.lineWidth = 7;
  roundRect(ctx, wx, wy, ww, wh, 12);
  ctx.stroke();

  // Cute poster on left wall
  ctx.fillStyle = '#38bdf8';
  roundRect(ctx, 118, 102, 94, 72, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.font = '32px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('🚀', 165, 148);

  // Round bedroom rug
  ctx.fillStyle = night ? '#4c1d95' : '#8b5cf6';
  ctx.beginPath();
  ctx.ellipse(485, 456, 156, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c4b5fd';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(485, 456, 134, 30, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Bedroom Doorway (right)
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(855, 118, 90, 226, [44, 44, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(863, 126, 74, 218, [38, 38, 0, 0]);
  ctx.fill();

  // Nightstand + Star Projector Lamp
  ctx.fillStyle = '#9c6644';
  roundRect(ctx, 302, 354, 58, 76, 8);
  ctx.fill();
  ctx.fillStyle = '#ddb892';
  roundRect(ctx, 310, 366, 42, 22, 4);
  ctx.fill();
  // Star Lamp
  ctx.fillStyle = '#475569';
  roundRect(ctx, 316, 336, 30, 18, 5);
  ctx.fill();
  ctx.fillStyle = night ? '#fde047' : '#cbd5e1';
  ctx.beginPath();
  ctx.arc(331, 324, 16, Math.PI, 0);
  ctx.fill();
  if (night) {
    const glow = ctx.createRadialGradient(331, 322, 4, 331, 322, 65);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.6)');
    glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(331, 322, 65, 0, Math.PI * 2);
    ctx.fill();
  }

  // Toy Chest
  ctx.fillStyle = '#f59e0b';
  roundRect(ctx, BED_ZONES.CHEST.x, BED_ZONES.CHEST.y + 14, BED_ZONES.CHEST.w, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#d97706';
  roundRect(ctx, BED_ZONES.CHEST.x - 4, BED_ZONES.CHEST.y + 4, BED_ZONES.CHEST.w + 8, 18, 7);
  ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.font = 'bold 12px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TOY CHEST', BED_ZONES.CHEST.x + BED_ZONES.CHEST.w / 2, BED_ZONES.CHEST.y + 52);

  // Highlight Toy Chest when dragging/carrying a floor toy
  if (state.kid.carrying?.kind === 'bedToy' || state.pointer.dragging?.type === 'bedToy') {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.setLineDash([6, 4]);
    roundRect(ctx, BED_ZONES.CHEST.x - 8, BED_ZONES.CHEST.y, BED_ZONES.CHEST.w + 16, 84, 12);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Storybook Shelf
  ctx.fillStyle = '#8d5524';
  roundRect(ctx, BED_ZONES.BOOKSHELF.x, BED_ZONES.BOOKSHELF.y, 112, 168, 8);
  ctx.fill();
  ctx.fillStyle = '#6f421b';
  ctx.fillRect(BED_ZONES.BOOKSHELF.x + 8, BED_ZONES.BOOKSHELF.y + 12, 96, 44);
  ctx.fillRect(BED_ZONES.BOOKSHELF.x + 8, BED_ZONES.BOOKSHELF.y + 64, 96, 44);
  ctx.fillRect(BED_ZONES.BOOKSHELF.x + 8, BED_ZONES.BOOKSHELF.y + 116, 96, 42);
  // Colorful storybooks
  const cols = ['#ef476f', '#ffd166', '#06d6a0', '#38bdf8', '#a855f7', '#fb923c'];
  cols.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(BED_ZONES.BOOKSHELF.x + 14 + i * 14, BED_ZONES.BOOKSHELF.y + 22, 11, 34);
    ctx.fillRect(BED_ZONES.BOOKSHELF.x + 14 + i * 14, BED_ZONES.BOOKSHELF.y + 74, 11, 34);
  });
  ctx.fillStyle = '#fffbeb';
  ctx.font = 'bold 11px Fredoka, system-ui, sans-serif';
  ctx.fillText(bed.storyRead ? 'STORIES ✓' : 'STORIES 📖', BED_ZONES.BOOKSHELF.x + 56, BED_ZONES.BOOKSHELF.y + 142);

  // Wardrobe
  const wd = BED_ZONES.WARDROBE;
  ctx.fillStyle = '#a16207';
  roundRect(ctx, wd.x, wd.y, wd.w, wd.h, 8); ctx.fill();
  ctx.fillStyle = '#d97706';
  roundRect(ctx, wd.x+6, wd.y+8, wd.w-12, wd.h-16, 6); ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 11px Fredoka, system-ui, sans-serif'; ctx.textAlign='center';
  ctx.fillText(state.kid?.outfitMode === 'school' ? 'DRESSED ✓' : 'GET DRESSED', wd.x+wd.w/2, wd.y+wd.h+16);

  // Study Desk + School Backpack
  ctx.fillStyle = '#b07d4f';
  roundRect(ctx, BED_ZONES.DESK.x, BED_ZONES.DESK.y, 126, 16, 6);
  ctx.fill();
  ctx.fillStyle = '#7f5539';
  ctx.fillRect(BED_ZONES.DESK.x + 10, BED_ZONES.DESK.y + 16, 12, 98);
  ctx.fillRect(BED_ZONES.DESK.x + 104, BED_ZONES.DESK.y + 16, 12, 98);

  // School Backpack sitting under/beside desk
  const bp = BED_ZONES.BACKPACK;
  const bag = bed.backpackColor || { color: '#3b82f6', accent: '#93c5fd', pocket: '#1d4ed8' };
  ctx.fillStyle = bag.color;
  roundRect(ctx, bp.x, bp.y, bp.w, bp.h, 14);
  ctx.fill();
  // straps
  ctx.strokeStyle = bag.accent;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bp.x + 14, bp.y + 4);
  ctx.quadraticCurveTo(bp.x + 10, bp.y - 10, bp.x + 18, bp.y - 10);
  ctx.moveTo(bp.x + bp.w - 14, bp.y + 4);
  ctx.quadraticCurveTo(bp.x + bp.w - 10, bp.y - 10, bp.x + bp.w - 18, bp.y - 10);
  ctx.stroke();
  // pocket
  ctx.fillStyle = bag.pocket || 'rgba(0,0,0,0.16)';
  roundRect(ctx, bp.x + 9, bp.y + 30, bp.w - 18, 22, 7);
  ctx.fill();
  ctx.fillStyle = bag.accent;
  ctx.fillRect(bp.x + bp.w / 2 - 5, bp.y + 36, 10, 3);
  // packed check overlay
  if (bed.backpackPacked) {
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(bp.x + bp.w - 6, bp.y + 10, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✓', bp.x + bp.w - 6, bp.y + 11);
  }
  // badge
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 12px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(bed.backpackPacked ? 'READY!' : 'PACK ME', bp.x + bp.w / 2, bp.y - 6);

  // ---------- Cozy Bed (left) ----------
  // Wooden headboard & frame
  ctx.fillStyle = '#7f5539';
  roundRect(ctx, 48, 286, 20, 152, 8);
  ctx.fill();
  roundRect(ctx, 264, 348, 18, 90, 6);
  ctx.fill();
  // Fluffy white pillow
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, 72, 336, 56, 28, 12);
  ctx.fill();

  // Kid tucked in under quilt!
  if (bed.inBed) {
    drawKid(102, 366, true);
  }

  // Cozy patterned quilt
  ctx.fillStyle = '#6366f1';
  roundRect(ctx, 68, 358, 202, 56, 16);
  ctx.fill();
  // Folded quilt trim
  ctx.fillStyle = '#f472b6';
  roundRect(ctx, 122, 358, 20, 56, 6);
  ctx.fill();
  // Cute stars on quilt
  ctx.fillStyle = '#fde047';
  [[168, 378], [206, 392], [238, 376]].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  // Bed base rail
  ctx.fillStyle = '#9c6644';
  roundRect(ctx, 56, 408, 220, 18, 6);
  ctx.fill();

  // Un-tidied floor toys
  for (const t of bed.toys) {
    if (t.tidied) continue;
    if (state.kid.carrying?.item === t) continue;
    if (state.pointer.dragging?.item === t && state.pointer.dragging.moved) continue;
    drawBedToyIcon(ctx, t, t.x, t.y);
  }

  // Parent peeking in doorway
  drawBedroomParent(ctx, state);

  // Pet buddy (curls up on bed if petOnBed or inBed!)
  drawPet();

  // Kid standing in room (unless tucked in bed)
  if (!bed.inBed) {
    drawKid(state.kid.x, state.kid.y, false);
  }
}
