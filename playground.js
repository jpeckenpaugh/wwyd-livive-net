import { PLAYGROUND_ACTIVITIES } from './data.js';

export const PLAYGROUND_ZONES = {
  SLIDE: { x: 170, y: 280, w: 120, h: 170 },
  SWING: { x: 390, y: 250, w: 150, h: 190 },
  SANDBOX: { x: 620, y: 360, w: 170, h: 90 },
  GATE: { x: 842, y: 150, w: 96, h: 220 },
  CAR: { x: 20, y: 360, w: 120, h: 90 },
};

export function createPlaygroundState() {
  return {
    played: { slide: false, swing: false, sandbox: false },
    friendWave: false,
    energy: 0,
  };
}

export function getPlaygroundScore(pg) {
  const done = Object.values(pg.played).filter(Boolean).length;
  return Math.round((done / 3) * 100);
}

function hitRect(px, py, r, pad = 8) {
  return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
}

export function findPlaygroundInteractable(state, x, y) {
  const pg = state.playground;
  if (hitRect(x, y, PLAYGROUND_ZONES.GATE, 10)) {
    return { type: 'doorway', nextScene: 'school', label: 'Walk to School 🏫', walkX: 885 };
  }
  if (hitRect(x, y, PLAYGROUND_ZONES.CAR, 10)) {
    return { type: 'carDrive', destination: 'fort', label: 'Drive Home 🚗', walkX: 90 };
  }
  if (hitRect(x, y, PLAYGROUND_ZONES.SLIDE, 10)) {
    return { type: 'playgroundPlay', activity: 'slide', label: pg.played.slide ? 'Slide again! 🛝' : 'Go down the slide! 🛝', walkX: 230 };
  }
  if (hitRect(x, y, PLAYGROUND_ZONES.SWING, 10)) {
    return { type: 'playgroundPlay', activity: 'swing', label: pg.played.swing ? 'Swing again! 🎠' : 'Swing high! 🎠', walkX: 465 };
  }
  if (hitRect(x, y, PLAYGROUND_ZONES.SANDBOX, 10)) {
    return { type: 'playgroundPlay', activity: 'sandbox', label: pg.played.sandbox ? 'Build more sand castles! 🏖️' : 'Play in the sandbox! 🏖️', walkX: 700 };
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

export function drawPlaygroundScene(ctx, state, W, H, drawKid, drawPet) {
  const pg = state.playground;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#7dd3fc');
  sky.addColorStop(0.7, '#bae6fd');
  sky.addColorStop(1, '#86efac');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // sun
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(850, 90, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.beginPath(); ctx.arc(850, 90, 28, 0, Math.PI * 2); ctx.fill();

  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  [[180,90,60],[240,95,45],[560,70,55],[620,75,40]].forEach(([cx,cy,r])=>{ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();});

  // grass
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(0, 360, W, 180);
  ctx.fillStyle = '#86efac';
  ctx.fillRect(0, 360, W, 18);
  // path
  ctx.fillStyle = '#fde68a';
  roundRect(ctx, 0, 430, W, 70, 0); ctx.fill();
  ctx.fillStyle = '#fcd34d';
  for(let i=0;i<10;i++){ ctx.fillRect(40+i*90, 455, 40, 10); }

  // school gate on right
  const gate = PLAYGROUND_ZONES.GATE;
  ctx.fillStyle = '#a78bfa';
  roundRect(ctx, gate.x, gate.y, gate.w, gate.h, 10); ctx.fill();
  ctx.fillStyle = '#7c3aed';
  ctx.fillRect(gate.x + 38, gate.y, 20, gate.h);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 16px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCHOOL', gate.x + gate.w/2, gate.y + 30);
  ctx.fillText('🏫', gate.x + gate.w/2, gate.y + 120);

  // car (left)
  const car = PLAYGROUND_ZONES.CAR;
  ctx.fillStyle = '#ef4444';
  roundRect(ctx, car.x, car.y + 20, car.w, 45, 10); ctx.fill();
  ctx.fillStyle = '#bfdbfe';
  roundRect(ctx, car.x + 20, car.y, 70, 35, 8); ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath(); ctx.arc(car.x + 28, car.y + 68, 14, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(car.x + 92, car.y + 68, 14, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 12px Fredoka, system-ui, sans-serif';
  ctx.fillText('DRIVE HOME', car.x + 60, car.y - 6);

  // slide
  const sl = PLAYGROUND_ZONES.SLIDE;
  ctx.fillStyle = '#f97316';
  ctx.fillRect(sl.x + 10, sl.y + 20, 18, 130); // ladder side
  ctx.fillRect(sl.x + 46, sl.y + 20, 18, 130);
  for(let i=0;i<6;i++){ ctx.fillStyle='#fdba74'; ctx.fillRect(sl.x+10, sl.y+35+i*20, 54, 6); }
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.moveTo(sl.x+64, sl.y+40); ctx.lineTo(sl.x+130, sl.y+150); ctx.lineTo(sl.x+100, sl.y+150); ctx.lineTo(sl.x+54, sl.y+70); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff7ed';
  ctx.font = 'bold 14px Fredoka, system-ui, sans-serif';
  ctx.fillText('SLIDE', sl.x + 55, sl.y + 10);
  if (pg.played.slide) { ctx.fillText('✅', sl.x + 95, sl.y + 10); }

  // swings
  const sw = PLAYGROUND_ZONES.SWING;
  ctx.strokeStyle = '#64748b'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(sw.x+20, sw.y+170); ctx.lineTo(sw.x+45, sw.y+10); ctx.lineTo(sw.x+120, sw.y+10); ctx.lineTo(sw.x+145, sw.y+170); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = '#94a3b8';
  // swing 1
  ctx.beginPath(); ctx.moveTo(sw.x+60, sw.y+12); ctx.lineTo(sw.x+55, sw.y+110); ctx.moveTo(sw.x+85, sw.y+12); ctx.lineTo(sw.x+90, sw.y+110); ctx.stroke();
  ctx.fillStyle = '#38bdf8'; roundRect(ctx, sw.x+48, sw.y+108, 50, 14, 5); ctx.fill();
  // swing 2
  ctx.beginPath(); ctx.moveTo(sw.x+100, sw.y+12); ctx.lineTo(sw.x+95, sw.y+95); ctx.moveTo(sw.x+125, sw.y+12); ctx.lineTo(sw.x+130, sw.y+95); ctx.stroke();
  ctx.fillStyle = '#f472b6'; roundRect(ctx, sw.x+88, sw.y+93, 50, 14, 5); ctx.fill();
  ctx.fillStyle = '#1e293b'; ctx.font='bold 14px Fredoka, system-ui, sans-serif'; ctx.fillText('SWINGS', sw.x+75, sw.y);
  if (pg.played.swing) { ctx.fillText('✅', sw.x+120, sw.y); }

  // sandbox
  const sb = PLAYGROUND_ZONES.SANDBOX;
  ctx.fillStyle = '#f59e0b';
  roundRect(ctx, sb.x, sb.y, sb.w, sb.h, 10); ctx.fill();
  ctx.fillStyle = '#fde68a';
  roundRect(ctx, sb.x+10, sb.y+10, sb.w-20, sb.h-20, 8); ctx.fill();
  ctx.fillStyle = '#d97706';
  ctx.font='bold 14px Fredoka, system-ui, sans-serif'; ctx.fillText('SANDBOX', sb.x+85, sb.y-8);
  if (pg.played.sandbox) { ctx.fillStyle='#1e293b'; ctx.fillText('✅', sb.x+140, sb.y-8); }
  // bucket
  ctx.fillStyle = '#ef4444'; roundRect(ctx, sb.x+28, sb.y+45, 28, 28, 4); ctx.fill();
  ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(sb.x+110, sb.y+52, 18, Math.PI, 0); ctx.fill();

  // parent/teacher hint near gate
  if (state.dad.status !== 'away') {
    const px=820, py=420; const tone=state.parentTone||{skin:'#e0ac69',hair:'#4a2e1f'};
    ctx.fillStyle=tone.hair; ctx.beginPath(); ctx.arc(px,py-58,16,Math.PI,0); ctx.fill();
    ctx.fillStyle=tone.skin; ctx.beginPath(); ctx.arc(px,py-52,14,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#7c3aed'; roundRect(ctx,px-18,py-38,36,50,10); ctx.fill();
    ctx.fillStyle='#374151'; ctx.fillRect(px-14,py+10,10,28); ctx.fillRect(px+4,py+10,10,28);
  }

  // kid + pet
  drawPet(state.pet.x, state.pet.y, state.pet.facing, state.pet.walkPhase, false);
  drawKid(state.kid.x, state.kid.y, false);

  // labels
  ctx.fillStyle = 'rgba(15,23,42,0.75)';
  ctx.font = 'bold 20px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Playground', 24, 40);
}
