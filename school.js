import { TEACHER_PROMPTS } from './data.js';

export const SCHOOL_ZONES = {
  BOARD: { x: 250, y: 170, w: 220, h: 130 },
  TEACHER: { x: 170, y: 250, w: 70, h: 170 },
  DESK: { x: 420, y: 350, w: 150, h: 90 },
  CUBBY: { x: 760, y: 280, w: 120, h: 160 },
  DOOR: { x: 20, y: 150, w: 96, h: 220 },
  CAR: { x: 842, y: 360, w: 110, h: 90 },
};

export function createSchoolState() {
  return {
    greetedTeacher: false,
    deskDone: false,
    cubbyDone: false,
    teacherPromptIdx: Math.floor(Math.random() * TEACHER_PROMPTS.length),
    teacherSolved: false,
    stars: 0,
  };
}

export function getSchoolScore(sc) {
  let n = 0;
  if (sc.greetedTeacher) n++;
  if (sc.teacherSolved) n++;
  if (sc.deskDone) n++;
  if (sc.cubbyDone) n++;
  return Math.round((n / 4) * 100);
}

function hitRect(px, py, r, pad = 8) {
  return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
}

export function findSchoolInteractable(state, x, y) {
  const sc = state.school;
  if (hitRect(x, y, SCHOOL_ZONES.DOOR, 10)) {
    return { type: 'doorway', nextScene: 'playground', label: 'Go to Playground 🛝', walkX: 70 };
  }
  if (hitRect(x, y, SCHOOL_ZONES.CAR, 10)) {
    return { type: 'carDrive', destination: 'fort', label: 'Drive Home 🚗', walkX: 880 };
  }
  if (hitRect(x, y, SCHOOL_ZONES.TEACHER, 10) || hitRect(x, y, SCHOOL_ZONES.BOARD, 10)) {
    return { type: 'teacherTalk', label: sc.teacherSolved ? 'Talk to Teacher again 👩‍🏫' : 'Answer Teacher\'s question 👩‍🏫', walkX: 260 };
  }
  if (hitRect(x, y, SCHOOL_ZONES.DESK, 10)) {
    return { type: 'schoolDesk', label: sc.deskDone ? 'Desk work done ✓' : 'Do desk work 📚', walkX: 500 };
  }
  if (hitRect(x, y, SCHOOL_ZONES.CUBBY, 10)) {
    return { type: 'schoolCubby', label: sc.cubbyDone ? 'Backpack in cubby ✓' : 'Hang backpack in cubby 🎒', walkX: 800 };
  }
  if (state.dad.status === 'peeking' && x > 760 && y < 320) {
    return { type: 'parent', label: 'Talk to Parent 👋', walkX: 800 };
  }
  return null;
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

export function drawSchoolScene(ctx, state, W, H, drawKid, drawPet) {
  const sc = state.school;
  // wall/floor
  const wall = ctx.createLinearGradient(0,0,0,H);
  wall.addColorStop(0,'#fef3c7'); wall.addColorStop(0.6,'#fde68a'); wall.addColorStop(1,'#d97706');
  ctx.fillStyle = wall; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = '#f59e0b'; ctx.fillRect(0,360,W,180);
  ctx.fillStyle = '#fbbf24'; ctx.fillRect(0,360,W,12);
  // floor tiles
  ctx.strokeStyle = 'rgba(120,53,15,0.12)';
  for(let x=0;x<W;x+=60){ ctx.beginPath(); ctx.moveTo(x,360); ctx.lineTo(x,H); ctx.stroke(); }

  // board
  const b = SCHOOL_ZONES.BOARD;
  ctx.fillStyle = '#14532d'; roundRect(ctx,b.x,b.y,b.w,b.h,10); ctx.fill();
  ctx.fillStyle = '#92400e'; roundRect(ctx,b.x-8,b.y+b.h,b.w+16,14,4); ctx.fill();
  ctx.fillStyle = '#ecfccb'; ctx.font = 'bold 22px Fredoka, system-ui, sans-serif'; ctx.textAlign='center';
  ctx.fillText('Welcome to Class!', b.x+b.w/2, b.y+50);
  ctx.font = '16px Fredoka, system-ui, sans-serif';
  ctx.fillText(sc.teacherSolved ? '⭐ Great answer!' : 'Ask the teacher a question', b.x+b.w/2, b.y+90);

  // teacher
  const t = SCHOOL_ZONES.TEACHER;
  // body
  ctx.fillStyle = '#7c3aed'; roundRect(ctx,t.x+10,t.y+60,t.w-20,80,10); ctx.fill();
  ctx.fillStyle = '#f1c27d'; ctx.beginPath(); ctx.arc(t.x+t.w/2,t.y+38,28,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = '#4a2e1f'; ctx.beginPath(); ctx.arc(t.x+t.w/2,t.y+28,28,Math.PI,0); ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath(); ctx.arc(t.x+t.w/2-8,t.y+42,3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(t.x+t.w/2+8,t.y+42,3,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#1f2937'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(t.x+t.w/2,t.y+52,7,0,Math.PI); ctx.stroke();
  ctx.fillStyle='#1e293b'; ctx.font='bold 13px Fredoka, system-ui, sans-serif'; ctx.textAlign='center';
  ctx.fillText('Teacher', t.x+t.w/2, t.y+156);

  // desk
  const d = SCHOOL_ZONES.DESK;
  ctx.fillStyle = '#b07d4f'; roundRect(ctx,d.x,d.y,d.w,18,6); ctx.fill();
  ctx.fillStyle = '#7f5539'; ctx.fillRect(d.x+10,d.y+18,12,70); ctx.fillRect(d.x+d.w-22,d.y+18,12,70);
  ctx.fillStyle = '#e0f2fe'; roundRect(ctx,d.x+30,d.y-28,55,30,4); ctx.fill();
  ctx.fillStyle = '#475569'; ctx.font='bold 12px Fredoka, system-ui, sans-serif'; ctx.fillText(sc.deskDone ? 'Done! ✓' : 'My Desk', d.x+d.w/2, d.y-8);

  // cubby
  const c = SCHOOL_ZONES.CUBBY;
  ctx.fillStyle = '#c4a484'; roundRect(ctx,c.x,c.y,c.w,c.h,10); ctx.fill();
  ctx.fillStyle = '#a16207';
  for(let i=0;i<3;i++){ roundRect(ctx,c.x+10,c.y+12+i*45,c.w-20,35,6); ctx.fill(); }
  ctx.fillStyle = '#fef3c7'; ctx.font='bold 13px Fredoka, system-ui, sans-serif'; ctx.fillText('CUBBIES', c.x+c.w/2, c.y-8);
  if (sc.cubbyDone) { ctx.fillText('🎒✓', c.x+c.w/2, c.y+58); }

  // door left to playground
  const door = SCHOOL_ZONES.DOOR;
  ctx.fillStyle = '#93c5fd'; roundRect(ctx,door.x,door.y,door.w,door.h,10); ctx.fill();
  ctx.fillStyle = '#1d4ed8'; ctx.font='bold 14px Fredoka, system-ui, sans-serif'; ctx.textAlign='center';
  ctx.fillText('PLAYGROUND', door.x+door.w/2, door.y+30); ctx.fillText('🛝', door.x+door.w/2, door.y+120);

  // car right
  const car = SCHOOL_ZONES.CAR;
  ctx.fillStyle = '#ef4444'; roundRect(ctx,car.x,car.y+20,car.w,45,10); ctx.fill();
  ctx.fillStyle = '#bfdbfe'; roundRect(ctx,car.x+20,car.y,70,35,8); ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath(); ctx.arc(car.x+28,car.y+68,14,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(car.x+88,car.y+68,14,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = '#fde68a'; ctx.font='bold 12px Fredoka, system-ui, sans-serif';
  ctx.fillText('DRIVE HOME', car.x+55, car.y-6);

  // parent by car when peeking
  if (state.dad.status !== 'away') {
    const px=820, py=420; const tone=state.parentTone||{skin:'#e0ac69',hair:'#4a2e1f'};
    ctx.fillStyle=tone.hair; ctx.beginPath(); ctx.arc(px,py-58,16,Math.PI,0); ctx.fill();
    ctx.fillStyle=tone.skin; ctx.beginPath(); ctx.arc(px,py-52,14,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#2563eb'; roundRect(ctx,px-18,py-38,36,50,10); ctx.fill();
    ctx.fillStyle='#374151'; ctx.fillRect(px-14,py+10,10,28); ctx.fillRect(px+4,py+10,10,28);
  }

  drawPet(state.pet.x, state.pet.y, state.pet.facing, state.pet.walkPhase, false);
  drawKid(state.kid.x, state.kid.y, false);

  ctx.fillStyle = 'rgba(15,23,42,0.75)'; ctx.font='bold 20px Fredoka, system-ui, sans-serif'; ctx.textAlign='left';
  ctx.fillText('School', 24, 40);
}

export function drawCafeteria(canvas) {
  const ctx = canvas.getContext('2d');
  function block(x, y, w, h, color, radius = 0) {
    ctx.fillStyle = color;
    roundRect(ctx, x, y, w, h, radius);
    ctx.fill();
  }
  block(0, 0, 800, 260, '#e3f5ef');
  block(0, 161, 800, 99, '#dfbc90');
  // The serving hatch looks onto the kitchen.
  block(35, 24, 375, 140, '#34716a', 10);
  block(45, 34, 355, 114, '#fff3d3', 5);
  ctx.textAlign = 'center';
  ctx.font = 'bold 21px system-ui';
  ctx.fillStyle = '#28514c';
  ctx.fillText('SCHOOL KITCHEN', 222, 69);
  ctx.font = '40px system-ui';
  ctx.fillText('🍎      🥪      🥛', 222, 127);
  block(22, 141, 400, 14, '#915636', 6);
  block(481, 27, 253, 92, '#84c6e6', 6);
  block(601, 27, 8, 92, '#fff9e7');
  block(481, 69, 253, 7, '#fff9e7');
  for (const x of [55, 445]) {
    block(x + 32, 198, 13, 54, '#47646c');
    block(x + 241, 198, 13, 54, '#47646c');
    block(x, 172, 286, 37, '#e08755', 14);
    block(x + 6, 222, 274, 12, '#379d92', 6);
    ctx.font = '25px system-ui';
    ctx.fillText('🥪    🍎    🧃', x + 145, 192);
  }
}
