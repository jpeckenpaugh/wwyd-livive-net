import { openSketchbook } from './sketchbook.js';
import { sfx } from './audio.js';
import { createTourController } from './tour.js';
import {
  KID_PRESETS,
  PET_PRESETS,
  PARENT_TONES,
  FORT_PIECES,
  TABLE_MESS,
  HOMEWORK_QUESTIONS,
  DAD_CHECKINS,
  SCENES,
  MOM_CHECKINS,
  BEDTIME_STORIES,
  BEDROOM_CHECKINS,
  BACKPACK_COLORS,
  PLAYGROUND_CHECKINS,
  SCHOOL_CHECKINS,
  TEACHER_PROMPTS,
  MEAL_CONFIGS,
  DAY_PLAN,
  DAY_PACKS,
  BEACH_CHECKINS,
  ZOO_CHECKINS,
} from './data.js';
import {
  BATH_ZONES,
  createBathState,
  getBathCleanScore,
  spawnFloatingBubble,
  updateBath,
  findBathInteractable,
  drawBathToyIcon,
  drawBathScene,
} from './bath.js';
import {
  BED_ZONES,
  createBedState,
  getBedCozyScore,
  findBedInteractable,
  drawBedToyIcon,
  drawBedScene,
} from './bedroom.js';
import {
  createPlaygroundState,
  getPlaygroundScore,
  findPlaygroundInteractable,
  drawPlaygroundScene,
} from './playground.js';
import {
  createSchoolState,
  getSchoolScore,
  findSchoolInteractable,
  drawSchoolScene,
  drawCafeteria,
} from './school.js';
import {
  BEACH_SHELLS,
  createBeachState,
  getBeachScore,
  findBeachInteractable,
  drawBeachScene,
} from './beach.js';
import {
  ZOO_ANIMALS,
  createZooState,
  getZooScore,
  findZooInteractable,
  drawZooScene,
} from './zoo.js';

const W = 960;
const H = 540;
const FLOOR_Y = 442;
const TOTAL_TIME = 150; // 2m 30s cozy afternoon before dinner bell

// Zones in logical canvas coordinates
const FORT_ZONE = { x: 225, y: 245, w: 230, h: 205 };
const ART_BIN = { x: 584, y: 382, w: 62, h: 58 };
const TABLE_RECT = { x: 668, y: 348, w: 178, h: 96 };
const HOMEWORK_SPOT = { x: 682, y: 334, w: 42, h: 26 };
const COOKIE_JAR = { x: 874, y: 280, w: 46, h: 52 };
const DAD_DOOR = { x: 855, y: 120, w: 86, h: 224 };

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

// UI elements
const ui = {
  timer: document.getElementById('hud-timer'),
  cozyBar: document.getElementById('hud-cozy-bar'),
  cozyText: document.getElementById('hud-cozy-text'),
  pillFort: document.getElementById('pill-fort'),
  pillTable: document.getElementById('pill-table'),
  pillHw: document.getElementById('pill-hw'),
  toast: document.getElementById('toast'),
  btnScene: document.getElementById('btn-scene'),
  btnSound: document.getElementById('btn-sound'),
  btnRing: document.getElementById('btn-ring'),
  btnRestart: document.getElementById('btn-restart'),
  btnDayplan: document.getElementById('btn-dayplan'),
  btnDayplanNext: document.getElementById('btn-dayplan-next'),
  btnDayplanSkip: document.getElementById('btn-dayplan-skip'),
  dayplanCurrent: document.getElementById('dayplan-current'),
  dayplanModal: document.getElementById('modal-dayplan'),
  dayplanList: document.getElementById('dayplan-list'),
  dayplanProgress: document.getElementById('dayplan-progress'),
  btnDayplanClose: document.getElementById('btn-dayplan-close'),
  controlsStrip: document.getElementById('controls-strip'),
  // Title modal
  titleModal: document.getElementById('modal-title'),
  titleDesc: document.getElementById('title-desc'),
  dayPicker: document.getElementById('day-picker'),
  scenePicker: document.getElementById('scene-picker'),
  kidPicker: document.getElementById('kid-picker'),
  petPicker: document.getElementById('pet-picker'),
  backpackPicker: document.getElementById('backpack-picker'),
  btnStart: document.getElementById('btn-start'),
  btnFreePlay: document.getElementById('btn-freeplay'),
  // Homework modal
  hwModal: document.getElementById('modal-hw'),
  hwProgress: document.getElementById('hw-progress'),
  hwSubject: document.getElementById('hw-subject'),
  hwPrompt: document.getElementById('hw-prompt'),
  hwChoices: document.getElementById('hw-choices'),
  hwHintText: document.getElementById('hw-hint-text'),
  btnHwHint: document.getElementById('btn-hw-hint'),
  btnHwClose: document.getElementById('btn-hw-close'),
  // Brush teeth modal
  brushModal: document.getElementById('modal-brush'),
  brushProgress: document.getElementById('brush-progress'),
  teethGrid: document.getElementById('teeth-grid'),
  btnBrushClose: document.getElementById('btn-brush-close'),
  // Bedtime story modal
  storyModal: document.getElementById('modal-story'),
  storyProgress: document.getElementById('story-progress'),
  storyTitle: document.getElementById('story-title'),
  storyPageEmoji: document.getElementById('story-page-emoji'),
  storyPageText: document.getElementById('story-page-text'),
  storyChoices: document.getElementById('story-choices'),
  storyBlurb: document.getElementById('story-blurb'),
  btnStoryNext: document.getElementById('btn-story-next'),
  btnStoryClose: document.getElementById('btn-story-close'),
  // Dinner modal
  dinnerModal: document.getElementById('modal-dinner'),
  dinnerTitle: document.getElementById('dinner-title'),
  dinnerProgress: document.getElementById('dinner-progress'),
  dinnerPrompt: document.getElementById('dinner-prompt'),
  dinnerEmoji: document.getElementById('dinner-emoji'),
  dinnerLine: document.getElementById('dinner-line'),
  dinnerChoices: document.getElementById('dinner-choices'),
  btnDinnerClose: document.getElementById('btn-dinner-close'),
  // Dad speech bubble
  dadPopup: document.getElementById('dad-popup'),
  dadLine: document.getElementById('dad-line'),
  dadOptions: document.getElementById('dad-options'),
  // End report modal
  endModal: document.getElementById('modal-end'),
  endTitle: document.getElementById('end-title'),
  endSubtitle: document.getElementById('end-subtitle'),
  endStats: document.getElementById('end-stats'),
  btnEndFree: document.getElementById('btn-end-free'),
  btnEndAgain: document.getElementById('btn-end-again'),
};

function dispatchWwydEvent(detail) {
  if (typeof CustomEvent !== 'function' || typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
  try {
    window.dispatchEvent(new CustomEvent('wwyd:event', { detail: { v: 1, ...detail } }));
  } catch {
    // A broken listener must never break gameplay.
  }
}

function pickRandomParentTone() {
  return PARENT_TONES[Math.floor(Math.random() * PARENT_TONES.length)];
}

const state = {
  scene: 'fort', // 'fort' | 'bath' | 'bed' | 'playground' | 'school' | 'beach' | 'zoo'
  mode: 'title', // 'title' | 'playing' | 'freeplay' | 'ended'
  paused: false,
  dayPackId: 'school-day',
  dayDuration: TOTAL_TIME,
  timeLeft: TOTAL_TIME,
  elapsed: 0,
  kidPreset: KID_PRESETS[0],
  petPreset: PET_PRESETS[0],
  parentTone: pickRandomParentTone(),
  backpackColor: BACKPACK_COLORS[0],
  bath: createBathState(),
  bed: createBedState(BACKPACK_COLORS[0]),
  playground: createPlaygroundState(),
  school: createSchoolState(),
  beach: createBeachState(),
  zoo: createZooState(),
  picnic: { active: false, step: 0, done: false, log: [] },
  dinner: { active: false, step: 0, done: false, log: [] },
  car: { active: false, phase: 'idle', timer: 0, destination: null },
  activeDayId: DAY_PLAN[0].id,
  outfitMode: 'pajamas',
  dayPlan: DAY_PLAN.map(step => ({ ...step, status: 'todo' })),
  kid: {
    x: 340,
    y: FLOOR_Y,
    targetX: null,
    facing: 1,
    walkPhase: 0,
    stepTimer: 0,
    carrying: null, // { kind: 'fort'|'mess', item }
    inFort: false,
    boostTimer: 0,
    pendingAction: null,
  },
  pet: {
    x: 420,
    y: FLOOR_Y + 8,
    targetX: 480,
    facing: 1,
    walkPhase: 0,
    waitTimer: 2,
    happyCount: 0,
    inFort: false,
    heartTimer: 0,
  },
  dad: {
    status: 'away', // 'away' | 'warning' | 'peeking' | 'leaving'
    timer: 26, // seconds until first peek
    slide: 0, // 0..1 animation
    dialogueOpen: false,
    impressed: false,
    visits: 0,
  },
  fortPieces: [],
  tableMess: [],
  homework: {
    questions: [],
    solved: 0,
    total: 3,
    done: false,
    currentIdx: 0,
  },
  cookiesEaten: 0,
  cookieCooldown: 0,
  particles: [],
  clouds: [
    { x: 265, y: 92, s: 0.9, v: 6 },
    { x: 375, y: 118, s: 0.7, v: 4.5 },
  ],
  keys: { left: false, right: false },
  pointer: { x: -100, y: -100, dragging: null, down: false },
  hoverLabel: '',
  toastTimer: 0,
  lightsFlicker: 0,
  transition: null, // { phase: 'walkOut'|'fadeOut'|'fadeIn'|'walkIn', nextScene, alpha, label }
};

function getDayPack(id = state.dayPackId) {
  return DAY_PACKS.find((pack) => pack.id === id) || DAY_PACKS[0];
}

function getDayScenes(pack = getDayPack()) {
  return pack.scenes
    .map((id) => SCENES.find((scene) => scene.id === id))
    .filter(Boolean);
}

function getMealConfig(type) {
  return MEAL_CONFIGS[type] || MEAL_CONFIGS.dinner;
}

function getMealState(type) {
  if (type === 'breakfast') return state.breakfast;
  if (type === 'lunch') return state.lunch;
  if (type === 'picnic') return state.picnic;
  return state.dinner;
}

function resetDayPlan(pack = getDayPack()) {
  state.dayDuration = pack.duration || TOTAL_TIME;
  state.dayPlan = pack.steps.map((step) => ({ ...step, status: 'todo' }));
  state.activeDayId = pack.steps[0]?.id ?? null;
  state.pendingDayEntry = false;
}

function selectDayPack(pack) {
  state.dayPackId = pack.id;
  state.scene = pack.startScene;
  resetDayPlan(pack);
  state.timeLeft = state.dayDuration;
  if (ui.titleDesc) ui.titleDesc.textContent = pack.blurb;
  initPickers();
  updateDayPlanUI();
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showToast(text, duration = 2.6) {
  ui.toast.textContent = text;
  ui.toast.classList.add('visible');
  state.toastTimer = duration;
}

function spawnParticles(x, y, color, count = 12, kind = 'spark') {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 120;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 55,
      life: 0.55 + Math.random() * 0.45,
      maxLife: 1,
      size: kind === 'heart' ? 10 : 4 + Math.random() * 5,
      color,
      kind,
    });
  }
}

function resetGame(mode = 'playing', changingRooms = false) {
  state.mode = mode;
  state.paused = false;
  state.timeLeft = state.dayDuration || TOTAL_TIME;
  state.elapsed = 0;

  state.kid = {
    x: 340,
    y: FLOOR_Y,
    targetX: null,
    facing: 1,
    walkPhase: 0,
    stepTimer: 0,
    carrying: null,
    inFort: false,
    boostTimer: 0,
    pendingAction: null,
  };

  state.pet = {
    x: 470,
    y: FLOOR_Y + 10,
    targetX: 520,
    facing: 1,
    walkPhase: 0,
    waitTimer: 1.5,
    happyCount: 0,
    inFort: false,
    heartTimer: 0,
  };

  state.dad = {
    status: 'away',
    timer: mode === 'freeplay' ? 9999 : 28,
    slide: 0,
    dialogueOpen: false,
    impressed: false,
    visits: 0,
  };

  state.fortPieces = FORT_PIECES.map((p) => ({
    ...p,
    x: p.startX,
    y: p.startY,
    placed: false,
    bounce: 0,
  }));

  state.tableMess = TABLE_MESS.map((m) => ({
    ...m,
    cleared: false,
    flying: null,
  }));

  state.homework = {
    questions: shuffle(HOMEWORK_QUESTIONS).slice(0, 3),
    solved: 0,
    total: 3,
    done: false,
    currentIdx: 0,
  };

  state.cookiesEaten = 0;
  state.cookieCooldown = 0;
  state.particles = [];
  state.pointer.dragging = null;
  state.parentTone = pickRandomParentTone();
  state.bath = createBathState();
  state.bed = createBedState(state.backpackColor);
  state.playground = createPlaygroundState();
  state.school = createSchoolState();
  state.beach = createBeachState();
  state.zoo = createZooState();
  state.dinner = { active: false, step: 0, done: false, log: [] };
  state.breakfast = { active:false, step:0, done:false, log:[] };
  state.lunch = { active:false, step:0, done:false, log:[] };
  state.picnic = { active:false, step:0, done:false, log:[] };
  state.car = { active: false, phase: 'idle', timer: 0, destination: null, stepId: null };
  state.outfitMode = state.scene === 'bed' ? 'pajamas' : 'school';
  resetDayPlan();

  // scene-specific starting positions
  if (state.scene === 'playground') { state.kid.x = 120; state.pet.x = 170; }
  if (state.scene === 'school') { state.kid.x = 140; state.pet.x = 190; }
  if (state.scene === 'beach') { state.kid.x = 235; state.pet.x = 300; }
  if (state.scene === 'zoo') { state.kid.x = 230; state.pet.x = 295; }
  if (state.scene === 'bath') { state.kid.x = 360; state.pet.x = 430; }
  if (state.scene === 'bed') {
    state.kid.x = 120; state.pet.x = 200;
    state.bed.inBed = true;
  }

  ui.titleModal.hidden = true;
  ui.hwModal.hidden = true;
  ui.brushModal.hidden = true;
  ui.storyModal.hidden = true;
  if (ui.dinnerModal) ui.dinnerModal.hidden = true;
  ui.dadPopup.hidden = true;
  ui.endModal.hidden = true;

  if (changingRooms) return;
  updateHud();
  updateDayPlanUI();
  if (mode === 'playing') {
    showToast(getCurrentDayStep()?.hint || 'Your day is ready!', 4);
  } else if (state.scene === 'bath') {
    showToast(mode === 'freeplay' ? 'Free Play Bath Time! Pop bubbles, brush teeth & get cozy.' : 'Take a bubble bath, use the restroom, wash hands, brush teeth & grab cozy PJs!', 3.8);
  } else if (state.scene === 'bed') {
    showToast(mode === 'freeplay' ? 'Free Play Bedroom! Turn on the star lamp, pick a story, and tuck into bed.' : 'Tidy toys, pack your backpack, pick a story & turn on the star lamp!', 3.8);
  } else if (state.scene === 'playground') {
    showToast('Playground time! Try the slide, swings, and sandbox. 🚗 Car can drive you to school or home.', 3.8);
  } else if (state.scene === 'school') {
    showToast('School day! Say hi to the teacher, do desk work, and put your backpack in the cubby.', 3.8);
  } else if (state.scene === 'beach') {
    showToast('Beach day! Build a sandcastle, splash in the waves, and collect shells. 🏖️', 3.8);
  } else if (state.scene === 'zoo') {
    showToast('Zoo day! Visit the animals, petting zoo, and train. 🦁', 3.8);
  } else {
    showToast(mode === 'freeplay' ? 'Free Play! Build your fort, pet your buddy, and hang out.' : 'Build your Blanket Fort, clear the table & finish homework before dinner!', 3.6);
  }
}

function getCozyScore() {
  let score = 0;
  for (const p of state.fortPieces) {
    if (p.placed) score += p.cozy;
  }
  if (state.pet.inFort) score = Math.min(100, score + 10);
  return Math.min(100, score);
}

function getPlacedFortCount() {
  return state.fortPieces.filter((p) => p.placed).length;
}

function getClearedMessCount() {
  return state.tableMess.filter((m) => m.cleared).length;
}

function nextScene() {
  const scenes = state.mode === 'freeplay' ? SCENES : getDayScenes();
  const index = scenes.findIndex((scene) => scene.id === state.scene);
  if (index < 0) return scenes[0] || SCENES[0];
  return scenes[(index + 1) % scenes.length];
}

function updateHud() {
  ui.btnScene.textContent = nextScene().label;
  if (state.mode === 'freeplay') {
    ui.timer.textContent = '☀️ Free Play';
  } else {
    const mins = Math.floor(Math.max(0, state.timeLeft) / 60);
    const secs = Math.floor(Math.max(0, state.timeLeft) % 60);
    ui.timer.textContent = `⏰ ${mins}:${String(secs).padStart(2, '0')}`;
    ui.timer.classList.toggle('urgent', state.timeLeft <= 25 && state.mode === 'playing');
  }

  if (state.scene === 'bath') {
    const clean = getBathCleanScore(state.bath);
    ui.cozyBar.style.width = `${clean}%`;
    ui.cozyText.textContent = `${clean}% Sparkly`;

    const bathDone = state.bath.bathTaken;
    const toiletWashDone = state.bath.toiletUsed && state.bath.handsWashed;
    const brushDone = state.bath.teethBrushed;

    ui.pillFort.textContent = bathDone ? '🛁 Bath ✓' : '🛁 Bubble Bath';
    ui.pillFort.classList.toggle('done', bathDone);

    ui.pillTable.textContent = toiletWashDone
      ? '🧼 Restroom & Hands ✓'
      : state.bath.toiletUsed
        ? '🧼 Wash Hands!'
        : '🚽 Restroom & Soap';
    ui.pillTable.classList.toggle('done', toiletWashDone);

    ui.pillHw.textContent = brushDone ? '🪥 Teeth Sparkly ✓' : '🪥 Brush Teeth';
    ui.pillHw.classList.toggle('done', brushDone);

    ui.btnRing.textContent = '🌙 Bedtime';
    ui.controlsStrip.innerHTML =
      'Tap or drag bath toys into the tub • Pop floating bubbles 🫧 • Brush teeth at the mirror';
    return;
  }

  if (state.scene === 'bed') {
    const b = state.bed;
    const cozy = getBedCozyScore(b);
    ui.cozyBar.style.width = `${cozy}%`;
    ui.cozyText.textContent = `${cozy}% Cozy`;

    const tidied = b.toys.filter((t) => t.tidied).length;
    ui.pillFort.textContent = `🧸 Toys ${tidied}/${b.toys.length}`;
    ui.pillFort.classList.toggle('done', tidied === b.toys.length);

    ui.pillTable.textContent = b.backpackPacked ? '🎒 Backpack ✓' : '🎒 Pack Bag';
    ui.pillTable.classList.toggle('done', b.backpackPacked);

    ui.pillHw.textContent = b.storyRead ? '📖 Story ✓' : '📖 Pick Story';
    ui.pillHw.classList.toggle('done', b.storyRead);

    ui.btnRing.textContent = '🌙 Lights Out';
    ui.controlsStrip.innerHTML = state.mode === 'playing' && ['wake', 'ready', 'dress'].includes(state.activeDayId)
      ? 'Tap the floor to get up. Tap the wardrobe to change clothes.'
      : 'Tap or drag toys into the Toy Chest • Tap the Star Lamp ✨ for glow-in-the-dark stars • Pick a bedtime story 📖 • Tuck into bed 🛏️';
    return;
  }

  if (state.scene === 'beach') {
    const beach = state.beach;
    const score = getBeachScore(beach);
    ui.cozyBar.style.width = `${score}%`;
    ui.cozyText.textContent = `${score}% Beach Day`;

    ui.pillFort.textContent = `🏰 Sandcastle ${beach.sandcastle}/3`;
    ui.pillFort.classList.toggle('done', beach.sandcastle >= 3);
    ui.pillTable.textContent = `🐚 Shells ${beach.shells.size}/3`;
    ui.pillTable.classList.toggle('done', beach.shells.size >= BEACH_SHELLS.length);
    ui.pillHw.textContent = beach.swimDone ? '🌊 Waves ✓' : '🌊 Splash Time';
    ui.pillHw.classList.toggle('done', beach.swimDone);

    ui.btnRing.textContent = beach.picnicDone ? '🚗 Drive Home' : '🧺 Picnic Lunch';
    ui.controlsStrip.innerHTML =
      'Tap the sandcastle to build it • Splash in the waves • Collect 3 shells • Have a picnic lunch 🧺 • Car drives home 🚗';
    return;
  }

  if (state.scene === 'zoo') {
    const zoo = state.zoo;
    const score = getZooScore(zoo);
    const visited = Object.values(zoo.visited).filter(Boolean).length;
    ui.cozyBar.style.width = `${score}%`;
    ui.cozyText.textContent = `${score}% Zoo Day`;

    ui.pillFort.textContent = `🐘 Animals ${visited}/3`;
    ui.pillFort.classList.toggle('done', visited === 3);
    ui.pillTable.textContent = zoo.pettingDone ? '🐐 Petting Zoo ✓' : '🐐 Petting Zoo';
    ui.pillTable.classList.toggle('done', zoo.pettingDone);
    ui.pillHw.textContent = zoo.trainRide ? '🚂 Train ✓' : '🚂 Zoo Train';
    ui.pillHw.classList.toggle('done', zoo.trainRide);

    ui.btnRing.textContent = zoo.picnicDone ? '🚗 Drive Home' : '🧺 Picnic Lunch';
    ui.controlsStrip.innerHTML =
      'Tap the elephants, monkeys, and giraffes • Visit the petting zoo 🐐 • Ride the train 🚂 • Picnic lunch 🧺 • Car drives home 🚗';
    return;
  }

  if (state.scene === 'playground') {
    const pg = state.playground;
    const score = getPlaygroundScore(pg);
    ui.cozyBar.style.width = `${score}%`;
    ui.cozyText.textContent = `${score}% Play`;
    const done = Object.values(pg.played).filter(Boolean).length;
    ui.pillFort.textContent = `🛝 Play ${done}/3`;
    ui.pillFort.classList.toggle('done', done === 3);
    ui.pillTable.textContent = done === 3 ? '🚗 Ready to go!' : '🚗 Car is here';
    ui.pillTable.classList.toggle('done', done === 3);
    ui.pillHw.textContent = '🏫 School next';
    ui.pillHw.classList.toggle('done', false);
    ui.btnRing.textContent = '🚗 Drive Home';
    ui.controlsStrip.innerHTML = 'Tap the slide, swings, or sandbox to play • Tap the car to drive home • Walk to the gate for school 🏫';
    return;
  }

  if (state.scene === 'school') {
    const sc = state.school;
    const score = getSchoolScore(sc);
    ui.cozyBar.style.width = `${score}%`;
    ui.cozyText.textContent = `${score}% School Day`;
    ui.pillFort.textContent = sc.teacherSolved ? '👩‍🏫 Teacher ✓' : '👩‍🏫 Teacher';
    ui.pillFort.classList.toggle('done', sc.teacherSolved);
    ui.pillTable.textContent = sc.deskDone ? '📚 Desk ✓' : '📚 Desk Work';
    ui.pillTable.classList.toggle('done', sc.deskDone);
    ui.pillHw.textContent = sc.cubbyDone ? '🎒 Cubby ✓' : '🎒 Cubby';
    ui.pillHw.classList.toggle('done', sc.cubbyDone);
    ui.btnRing.textContent = !state.lunch?.done ? '🥪 Lunch' : '🚗 Drive Home';
    ui.controlsStrip.innerHTML = 'Talk to the teacher, do your desk work, and hang your backpack in the cubby • Use Lunch button for lunch break • Car goes home 🚗';
    return;
  }

  const cozy = getCozyScore();
  ui.cozyBar.style.width = `${cozy}%`;
  ui.cozyText.textContent = `${cozy}% Cozy`;

  const fortDone = getPlacedFortCount();
  const messDone = getClearedMessCount();
  const hwDone = state.homework.solved;

  ui.pillFort.textContent = `⛺ Fort ${fortDone}/${state.fortPieces.length}`;
  ui.pillFort.classList.toggle('done', fortDone === state.fortPieces.length);

  ui.pillTable.textContent = `🖍️ Table ${messDone}/${state.tableMess.length}`;
  ui.pillTable.classList.toggle('done', messDone === state.tableMess.length);

  ui.pillHw.textContent = `📘 Homework ${hwDone}/${state.homework.total}`;
  ui.pillHw.classList.toggle('done', state.homework.done);

  if (!state.breakfast?.done) ui.btnRing.textContent = '🥞 Breakfast';
  else if (!state.dinner?.done) ui.btnRing.textContent = '🍽️ Dinner';
  else ui.btnRing.textContent = '🔔 Finish Day';
  ui.controlsStrip.innerHTML =
    'Tap or drag fort pieces &amp; art supplies • Tap the cookie jar 🍪 for speed zoomies • Use Day Plan for next step';
}

// ---------- Actions ----------

function placeFortPiece(piece) {
  if (piece.placed) return;
  piece.placed = true;
  piece.bounce = 1;
  state.kid.carrying = null;
  sfx.poof();
  spawnParticles(FORT_ZONE.x + FORT_ZONE.w / 2, FORT_ZONE.y + FORT_ZONE.h / 2, piece.color, 18, 'spark');
  if (getPlacedFortCount() === state.fortPieces.length) {
    sfx.sparkle();
    showToast('✨ ULTIMATE BLANKET FORT COMPLETE! Click the fort to hang out inside!', 3.8);
  } else {
    showToast(`Added ${piece.label} to Fort HQ! (+${piece.cozy}% Cozy)`);
  }
  updateHud();
}

function showSketchbook() {
  state.paused = true;
  openSketchbook(() => { state.paused = false; });
}

function clearMessItem(item) {
  if (item.cleared) return;
  item.cleared = true;
  state.kid.carrying = null;
  sfx.tidy();
  spawnParticles(ART_BIN.x + ART_BIN.w / 2, ART_BIN.y + 10, item.color, 14, 'spark');
  if (getClearedMessCount() === state.tableMess.length) {
    sfx.sparkle();
    showToast('🍽️ Dinner table is spotless! Plates are ready!', 3.0);
  } else {
    showToast(`Stashed ${item.label} in the Art Bin!`);
  }
  updateHud();
}

function petThePet() {
  state.pet.happyCount++;
  state.pet.heartTimer = 1.6;
  sfx.purr();
  spawnParticles(state.pet.x, state.pet.y - 24, '#ff6b8b', 8, 'heart');
  const lines = [
    `${state.petPreset.name} purrs happily!`,
    `${state.petPreset.name} loves belly rubs!`,
    `${state.petPreset.name} wants to nap in your fort!`,
  ];
  showToast(lines[state.pet.happyCount % lines.length], 2.0);
}

function sneakCookie() {
  if (state.cookieCooldown > 0) {
    showToast('Wait a sec before grabbing another cookie! 🍪', 1.8);
    return;
  }
  state.cookiesEaten++;
  state.cookieCooldown = 14;
  state.kid.boostTimer = 9;
  sfx.crunch();
  spawnParticles(COOKIE_JAR.x + 20, COOKIE_JAR.y + 15, '#d97706', 14, 'spark');
  showToast('🍪 Cookie Zoomies! Super speed for 9 seconds!', 2.4);
}

function toggleHideInFort() {
  if (getPlacedFortCount() < 2) {
    showToast('Add at least 2 pieces to build your fort first!', 2.2);
    return;
  }
  state.kid.inFort = !state.kid.inFort;
  sfx.poof();
  if (state.kid.inFort) {
    state.kid.x = FORT_ZONE.x + FORT_ZONE.w * 0.45;
    state.kid.targetX = null;
    showToast('Cozy inside Fort HQ! Click anywhere to come back out.', 2.6);
  } else {
    showToast('Back out into the living room!', 1.6);
  }
}

// ---------- Homework Modal ----------

function openHomework() {
  if (state.homework.done) {
    showToast('Homework is already 100% finished! 🎉', 2.2);
    return;
  }
  state.paused = true;
  renderHomeworkQuestion();
  ui.hwModal.hidden = false;
}

function renderHomeworkQuestion() {
  const hw = state.homework;
  const q = hw.questions[hw.currentIdx];
  ui.hwProgress.textContent = `Question ${hw.currentIdx + 1} of ${hw.total}`;
  ui.hwSubject.textContent = q.subject;
  ui.hwPrompt.textContent = q.prompt;
  ui.hwHintText.textContent = '';
  ui.hwHintText.hidden = true;
  ui.hwChoices.replaceChildren();

  q.choices.forEach((choiceText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.textContent = choiceText;
    btn.addEventListener('click', () => {
      if (idx === q.answer) {
        sfx.correct();
        btn.classList.add('correct');
        hw.solved++;
        hw.currentIdx++;
        updateHud();
        if (hw.solved >= hw.total) {
          hw.done = true;
          updateHud();
          setTimeout(() => {
            ui.hwModal.hidden = true;
            state.paused = false;
            sfx.sparkle();
            spawnParticles(HOMEWORK_SPOT.x + 20, HOMEWORK_SPOT.y, '#38bdf8', 20, 'spark');
            showToast('📘 Homework finished! Gold star earned! ⭐', 3.2);
            dispatchWwydEvent({ type: 'win', label: 'homework', score: 100, solved: hw.total });
          }, 520);
        } else {
          setTimeout(() => renderHomeworkQuestion(), 520);
        }
      } else {
        sfx.oops();
        btn.classList.add('wrong');
        btn.disabled = true;
      }
    });
    ui.hwChoices.append(btn);
  });
}

ui.btnHwHint.addEventListener('click', () => {
  const q = state.homework.questions[state.homework.currentIdx];
  ui.hwHintText.textContent = `💡 Hint: ${q.hint}`;
  ui.hwHintText.hidden = false;
  sfx.pickup();
});

ui.btnHwClose.addEventListener('click', () => {
  ui.hwModal.hidden = true;
  state.paused = false;
});

// ---------- Bath Time Actions & Brush Teeth Mini-Game ----------

function placeBathToy(toy) {
  if (toy.inTub) return;
  toy.inTub = true;
  toy.bounce = 1;
  state.kid.carrying = null;
  sfx.splash();
  for (let i = 0; i < 4; i++) spawnFloatingBubble(state.bath);
  spawnParticles(225, 315, '#38bdf8', 14, 'spark');
  showToast(`Splash! ${toy.label} is floating in the bubbles! 🫧`);
  updateHud();
}

function toggleBubbleBath() {
  const bath = state.bath;
  bath.inTub = !bath.inTub;
  sfx.splash();
  if (bath.inTub) {
    bath.bathTaken = true;
    checkBathProgress();
    state.kid.x = 235;
    state.kid.targetX = null;
    for (let i = 0; i < 5; i++) spawnFloatingBubble(bath);
    spawnParticles(232, 310, '#bae6fd', 18, 'spark');
    showToast('🫧 Bubble crown! Squeaky-clean bubble bath! Click anywhere to hop out.', 3.0);
  } else {
    showToast('Hopped out of the bubbles! Grab your starry pajamas from the rack! 🌙', 2.6);
  }
  updateHud();
}

function usePrivacyToilet() {
  const bath = state.bath;
  if (bath.toiletBusyTimer > 0) return;
  bath.inTub = false;
  bath.toiletBusyTimer = 1.8;
  state.kid.targetX = null;
  sfx.pickup();
  showToast('Privacy curtain closed! ✨', 1.8);
}

function washHandsAtSink() {
  const bath = state.bath;
  bath.handsWashed = true;
  checkBathProgress();
  sfx.splash();
  spawnParticles(496, 300, '#38bdf8', 16, 'spark');
  showToast('🧼 Scrub-a-dub! Hands are squeaky clean!', 2.4);
  updateHud();
}

function putOnPajamas() {
  const bath = state.bath;
  state.outfitMode = 'pajamas';
  bath.pajamasOn = true;
  checkBathProgress();
  bath.inTub = false;
  sfx.sparkle();
  spawnParticles(state.kid.x, state.kid.y - 40, '#fde047', 18, 'spark');
  showToast('🌙 Cozy starry pajamas on! Ready for story time!', 2.6);
  updateHud();
}

function checkBathProgress() {
  const bath = state.bath;
  if (bath.teethBrushed && bath.handsWashed) markDayStepDone('ready');
  if (bath.bathTaken && bath.pajamasOn) markDayStepDone('evening_bath');
}

function openBrushTeeth() {
  if (state.bath.teethBrushed) {
    showToast('Your smile is already 100% minty-fresh! ✨', 2.2);
    return;
  }
  state.paused = true;
  renderTeethGrid();
  ui.brushModal.hidden = false;
}

function renderTeethGrid() {
  const teeth = state.bath.teethClean;
  const cleanCount = teeth.filter(Boolean).length;
  ui.brushProgress.textContent = `${cleanCount} / ${teeth.length} Sparkly`;
  ui.teethGrid.replaceChildren();

  teeth.forEach((isClean, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tooth-btn' + (isClean ? ' clean' : '');
    btn.textContent = isClean ? '✨' : '🦠';
    const scrub = () => {
      if (teeth[idx]) return;
      teeth[idx] = true;
      sfx.brush();
      renderTeethGrid();
      if (teeth.every(Boolean)) {
        state.bath.teethBrushed = true;
        checkBathProgress();
        updateHud();
        setTimeout(() => {
          ui.brushModal.hidden = true;
          state.paused = false;
          sfx.sparkle();
          spawnParticles(500, 210, '#38bdf8', 20, 'spark');
          showToast('🪥 Minty-fresh! Super sparkly smile! ✨', 3.0);
          dispatchWwydEvent({ type: 'win', label: 'brush-teeth', score: 100 });
        }, 420);
      }
    };
    btn.addEventListener('click', scrub);
    btn.addEventListener('pointerenter', (e) => {
      if (e.buttons > 0) scrub();
    });
    ui.teethGrid.append(btn);
  });
}

ui.btnBrushClose.addEventListener('click', () => {
  ui.brushModal.hidden = true;
  state.paused = false;
});

// ---------- Bedroom Actions & Bedtime Story Picker ----------

function tidyBedToy(toy) {
  if (toy.tidied) return;
  toy.tidied = true;
  state.kid.carrying = null;
  sfx.tidy();
  spawnParticles(BED_ZONES.CHEST.x + 54, BED_ZONES.CHEST.y + 10, toy.color, 14, 'spark');
  if (state.bed.toys.every((t) => t.tidied)) {
    sfx.sparkle();
    showToast('🧸 Floor is spotless! All toys are in the Toy Chest!', 3.0);
  } else {
    showToast(`Put ${toy.label} away in the Toy Chest!`);
  }
  updateHud();
}

function packBackpack() {
  if (state.bed.backpackPacked) {
    showToast('School backpack is already packed and ready for tomorrow! 🎒', 2.2);
    return;
  }
  state.bed.backpackPacked = true;
  sfx.correct();
  spawnParticles(BED_ZONES.BACKPACK.x + 27, BED_ZONES.BACKPACK.y + 20, '#10b981', 16, 'spark');
  showToast('🎒 Zip! Backpack packed and ready for school tomorrow!', 2.6);
  updateHud();
}

function toggleStarLamp() {
  state.bed.starLampOn = !state.bed.starLampOn;
  sfx.lamp();
  spawnParticles(331, 315, '#fde047', 16, 'spark');
  showToast(
    state.bed.starLampOn
      ? '✨ Star Projector ON! Glowing stars across your bedroom!'
      : 'Lights back on!',
    2.4
  );
  updateHud();
}

function getDressedForSchool() {
  if (state.outfitMode === 'school') { showToast('You are already dressed for school! 👕', 1.8); return; }
  state.outfitMode = 'school';
  state.bath.pajamasOn = false;
  sfx.sparkle();
  spawnParticles(state.kid.x + 20, state.kid.y - 60, '#60a5fa', 16, 'spark');
  showToast('Changed into school clothes! Ready for the day. 👕🎒', 2.6);
  markDayStepDone('dress');
  updateHud();
}

function leaveBed() {
  if (!state.bed.inBed) return;
  state.bed.inBed = false;
  markDayStepDone('wake');
}

function toggleInBed() {
  const gettingUp = state.bed.inBed;
  sfx.poof();
  if (!gettingUp) {
    state.bed.inBed = true;
    if (state.bed.storyRead) markDayStepDone('bedtime');
    state.kid.x = 120;
    state.kid.targetX = null;
    showToast('🛏️ Tucked under the cozy quilt! Click anywhere to hop out.', 2.6);
  } else {
    showToast('Hopped out of bed! Good morning!', 1.8);
    leaveBed();
  }
  updateHud();
}

function openStoryPicker() {
  state.paused = true;
  ui.storyModal.hidden = false;
  ui.btnStoryNext.hidden = true;
  ui.storyBlurb.hidden = true;
  renderStoryPicker();
}

function renderStoryPicker() {
  state.bed.storyPage = 0;
  state.bed.storyChoice = null;
  ui.storyProgress.textContent = 'Pick Tonight’s Book';
  ui.storyTitle.textContent = 'Which bedtime story sounds best tonight?';
  ui.storyPageEmoji.textContent = '📚';
  ui.storyPageText.textContent = 'Choose a book to begin your bedtime adventure.';
  ui.storyChoices.replaceChildren();
  ui.btnStoryNext.hidden = true;
  ui.storyBlurb.hidden = true;
  BEDTIME_STORIES.forEach((story) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dad-btn';
    btn.textContent = story.title;
    btn.addEventListener('click', () => {
      state.bed.chosenStory = story;
      state.bed.storyPage = 0;
      sfx.pickup();
      renderStoryPage();
    });
    ui.storyChoices.append(btn);
  });
}

function renderStoryPage() {
  const story = state.bed.chosenStory;
  if (!story) return renderStoryPicker();
  const page = story.pages[state.bed.storyPage];
  if (!page) return;
  ui.storyProgress.textContent = `${story.title} • Page ${state.bed.storyPage + 1}/${story.pages.length}`;
  ui.storyTitle.textContent = story.title;
  ui.storyPageEmoji.textContent = page.emoji || '📖';
  ui.storyPageText.textContent = page.text;
  ui.storyChoices.replaceChildren();
  ui.storyBlurb.hidden = true;
  ui.btnStoryNext.hidden = true;

  if (page.choices && page.choices.length) {
    page.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dad-btn';
      btn.textContent = choice.label;
      btn.addEventListener('click', () => {
        state.bed.storyChoice = choice.label;
        if (choice.reaction) {
          ui.storyBlurb.textContent = choice.reaction;
          ui.storyBlurb.hidden = false;
        }
        sfx.sparkle();
        state.bed.storyPage = Math.min(choice.next, story.pages.length - 1);
        renderStoryPage();
      });
      ui.storyChoices.append(btn);
    });
    return;
  }

  if (page.ending) {
    ui.storyBlurb.textContent = page.ending;
    ui.storyBlurb.hidden = false;
    state.bed.storyRead = true;
    if (state.bed.inBed) markDayStepDone('bedtime');
    updateHud();
    const again = document.createElement('button');
    again.type = 'button';
    again.className = 'dad-btn';
    again.textContent = 'Read a different story 📚';
    again.addEventListener('click', () => { renderStoryPicker(); });
    ui.storyChoices.append(again);
    return;
  }

  // plain page with next
  ui.btnStoryNext.hidden = false;
  ui.btnStoryNext.onclick = () => {
    state.bed.storyPage = Math.min(state.bed.storyPage + 1, story.pages.length - 1);
    sfx.pickup();
    renderStoryPage();
  };
}

ui.btnStoryClose.addEventListener('click', () => {
  ui.storyModal.hidden = true;
  state.paused = false;
  if (state.bed.storyRead) {
    spawnParticles(622, 260, '#fde047', 16, 'spark');
    const t = state.bed.chosenStory ? state.bed.chosenStory.title : 'a story';
    showToast(`📖 Story time complete: ${t}!`, 2.6);
  }
});

// ---------- Parent Check-in (Dad in Living Room, Mom in Bath Time) ----------

function openDadDialogue() {
  if (state.dad.dialogueOpen) return;
  state.dad.dialogueOpen = true;
  state.paused = true;

  let speaker = 'Dad';
  let scenario;
  if (state.scene === 'bath') {
    speaker = 'Mom';
    const b = state.bath;
    scenario = !b.bathTaken || !b.teethBrushed
      ? MOM_CHECKINS.needsBath
      : !b.handsWashed || !b.pajamasOn
        ? MOM_CHECKINS.almostDone
        : MOM_CHECKINS.allClean;
  } else if (state.scene === 'bed') {
    speaker = 'Parent';
    const b = state.bed;
    const messy = b.toys.some((t) => !t.tidied) || !b.backpackPacked;
    scenario = messy
      ? BEDROOM_CHECKINS.messyRoom
      : !b.storyRead || !b.starLampOn
        ? BEDROOM_CHECKINS.almostCozy
        : BEDROOM_CHECKINS.allCozy;
  } else if (state.scene === 'beach') {
    speaker = 'Mom';
    const beach = state.beach;
    scenario = beach.sandcastle >= 3 && beach.swimDone && beach.shells.size >= BEACH_SHELLS.length
      ? BEACH_CHECKINS.allDone
      : beach.sandcastle > 0 || beach.swimDone || beach.shells.size > 0
        ? BEACH_CHECKINS.almostDone
        : BEACH_CHECKINS.sunscreen;
  } else if (state.scene === 'zoo') {
    speaker = 'Dad';
    const zoo = state.zoo;
    const visited = Object.values(zoo.visited).filter(Boolean).length;
    scenario = visited >= 3 && zoo.pettingDone && zoo.trainRide
      ? ZOO_CHECKINS.allDone
      : visited > 0 || zoo.pettingDone || zoo.trainRide
        ? ZOO_CHECKINS.almostDone
        : ZOO_CHECKINS.start;
  } else {
    const messLeft = state.tableMess.some((m) => !m.cleared);
    scenario = messLeft
      ? DAD_CHECKINS.messyTable
      : !state.homework.done
        ? DAD_CHECKINS.cleanTableNoHw
        : DAD_CHECKINS.allGood;
  }

  ui.dadLine.textContent = `${speaker}: “${scenario.line}”`;
  ui.dadOptions.replaceChildren();

  scenario.options.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dad-btn';
    btn.textContent = opt.label;
    btn.addEventListener('click', () => resolveDadChoice(opt.effect));
    ui.dadOptions.append(btn);
  });

  ui.dadPopup.hidden = false;
}

function resolveDadChoice(effect) {
  ui.dadPopup.hidden = true;
  state.dad.dialogueOpen = false;
  state.paused = false;
  state.dad.status = 'leaving';

  if (effect === 'stash') {
    const nextMess = state.tableMess.find((m) => !m.cleared);
    if (nextMess) clearMessItem(nextMess);
    showToast('Dad: “Awesome, thanks kiddo!”', 2.4);
  } else if (effect === 'time') {
    if (state.mode === 'playing') state.timeLeft += 30;
    sfx.correct();
    updateHud();
    showToast(
      state.scene === 'bath'
        ? 'Mom: “Okay, 30 extra seconds of bubble time!” (+0:30)'
        : 'Dad: “Alright, 30 extra seconds! Dinner is simmering.” (+0:30)',
      2.8
    );
  } else if (effect === 'showFort') {
    const placed = getPlacedFortCount();
    if (placed >= 3) {
      state.dad.impressed = true;
      if (state.mode === 'playing') state.timeLeft += 20;
      sfx.sparkle();
      spawnParticles(FORT_ZONE.x + FORT_ZONE.w / 2, FORT_ZONE.y + 40, '#ffd166', 20, 'spark');
      showToast('Dad: “Whoa, that fort is epic! Take an extra 20 seconds!”', 3.0);
    } else {
      sfx.pickup();
      showToast('Dad: “Looking promising! Add a few more pieces and show me later!”', 2.6);
    }
  } else if (effect === 'openHw') {
    openHomework();
  } else if (effect === 'cookie') {
    state.kid.boostTimer = 12;
    state.cookiesEaten++;
    sfx.crunch();
    showToast('Dad tossed you a warm cookie! 🍪 Super speed!', 2.6);
  } else if (effect === 'openBrush') {
    openBrushTeeth();
  } else if (effect === 'showBath') {
    if (state.mode === 'playing') state.timeLeft += 20;
    sfx.sparkle();
    for (let i = 0; i < 6; i++) spawnFloatingBubble(state.bath);
    showToast('Mom: “Haha, best bubble bath ever! Extra 20 seconds!” (+0:20)', 2.8);
  } else if (effect === 'bubbleParty') {
    sfx.sparkle();
    for (let i = 0; i < 10; i++) spawnFloatingBubble(state.bath);
    showToast('🫧 Victory Bubble Party! Pop as many as you want!', 2.6);
  } else if (effect === 'tidyToy') {
    const nextToy = state.bed.toys.find((t) => !t.tidied);
    if (nextToy) tidyBedToy(nextToy);
    showToast('“Nice job tidying up!”', 2.4);
  } else if (effect === 'showStars') {
    if (state.bed.starLampOn) {
      if (state.mode === 'playing') state.timeLeft += 20;
      sfx.sparkle();
      showToast('“Whoa, those glowing stars are awesome! Extra 20 seconds!” (+0:20)', 2.8);
    } else {
      showToast('“Turn on the star lamp on your nightstand and show me!” ✨', 2.6);
    }
  } else if (effect === 'openStory') {
    openStoryPicker();
  } else if (effect === 'petOnBed') {
    state.bed.petOnBed = true;
    sfx.purr();
    spawnParticles(180, 355, '#ff6b8b', 12, 'heart');
    showToast(`“Of course! ${state.petPreset.name} can curl up right on the quilt!” 🐾`, 2.8);
  } else if (effect === 'dinner' || effect === 'eatDinner') {
    openDinnerSequence();
  } else if (effect === 'driveHome') {
    startCarDrive('fort');
  } else if (effect === 'goSchool' || effect === 'driveSchool') {
    startCarDrive('school');
  } else if (effect === 'goPlayground') {
    startSceneTransition('playground');
  } else if (effect === 'teacherTalk') {
    openTeacherPrompt();
  } else if (effect === 'cheer') {
    sfx.sparkle();
    spawnParticles(state.kid.x + 20, state.kid.y - 70, '#fde047', 12, 'spark');
    const lines = state.scene === 'beach'
      ? ['Mom: “That sandcastle is amazing!”', 'Mom: “Look at all those shells!”', 'Mom: “Best beach day ever!”']
      : ['Dad: “The giraffes are so tall!”', 'Dad: “That train was fun, huh?”', 'Dad: “You are a great zoo guide!”'];
    showToast(lines[Math.floor(Math.random() * lines.length)], 2.8);
  } else if (effect === 'finish') {
    finishAfternoon();
  }
}

// ---------- End Report ----------

function playPlaygroundActivity(activity) {
  const pg = state.playground;
  if (!pg.played[activity]) {
    pg.played[activity] = true;
    pg.energy += 1;
    sfx.sparkle();
    spawnParticles(state.kid.x + 30, state.kid.y - 60, '#fde047', 16, 'spark');
    const names = { slide: 'Wheee! Down the slide!', swing: 'So high on the swings!', sandbox: 'Awesome sand castle!' };
    showToast(names[activity] || 'Fun!', 2.2);
    if (Object.values(pg.played).every(Boolean)) {
      markDayStepDone('playground');
      showToast('You played on everything! Playground mission complete! 🛝⭐', 3.2);
    }
  } else {
    showToast('That was fun again! 😄', 1.6);
  }
  updateHud();
}

function checkBeachProgress() {
  const beach = state.beach;
  const step = state.dayPlan.find((item) => item.id === 'beach_fun');
  if (!step || step.status === 'done') return;
  if (beach.sandcastle >= 3 && beach.swimDone && beach.shells.size >= BEACH_SHELLS.length) {
    markDayStepDone('beach_fun');
    showToast('Beach mission complete! Sandcastle, waves, and shells! 🏰🌊🐚', 3.4);
  }
}

function buildSandcastle() {
  const beach = state.beach;
  if (beach.sandcastle >= 3) {
    showToast('Your sandcastle is magnificent! 🏰✨', 2.2);
    return;
  }
  beach.sandcastle += 1;
  sfx.tidy();
  spawnParticles(215, 350, '#fcd34d', 14, 'spark');
  showToast(beach.sandcastle >= 3 ? 'Sandcastle complete! It has towers and a flag! 🏰' : 'Pat, pat, pat... the sandcastle is taking shape!', 2.4);
  checkBeachProgress();
  updateHud();
}

function splashInWaves() {
  const beach = state.beach;
  beach.swimDone = true;
  beach.splashCount += 1;
  sfx.bubble();
  spawnParticles(650, 330, '#7dd3fc', 18, 'spark');
  showToast('Splash! The waves are cool and fizzy! 🌊', 2.2);
  checkBeachProgress();
  updateHud();
}

function collectShell() {
  const beach = state.beach;
  const next = BEACH_SHELLS.find((shell) => !beach.shells.has(shell.id));
  if (!next) {
    showToast('Your shell bucket is full! 🐚', 1.8);
    return;
  }
  beach.shells.add(next.id);
  sfx.pickup();
  spawnParticles(next.x, next.y, next.color, 10, 'spark');
  showToast(beach.shells.size >= BEACH_SHELLS.length ? 'All 3 shells collected! 🐚✨' : `Found a shell! ${beach.shells.size}/3 🐚`, 2.2);
  checkBeachProgress();
  updateHud();
}

function openBeachPicnic() {
  openMealSequence('picnic', 'beach_lunch');
}

function checkZooProgress() {
  const zoo = state.zoo;
  const animalsDone = Object.values(zoo.visited).filter(Boolean).length;
  const animalStep = state.dayPlan.find((item) => item.id === 'zoo_animals');
  if (animalStep && animalStep.status !== 'done' && animalsDone >= 3) {
    markDayStepDone('zoo_animals');
    showToast('You visited all three animal exhibits! 🐘🐒🦒', 3.2);
  }
  const funStep = state.dayPlan.find((item) => item.id === 'zoo_fun');
  if (funStep && funStep.status !== 'done' && zoo.pettingDone && zoo.trainRide) {
    markDayStepDone('zoo_fun');
    showToast('Petting zoo and train ride complete! 🐐🚂', 3.2);
  }
}

function visitZooAnimal(animalId) {
  const zoo = state.zoo;
  const animal = ZOO_ANIMALS.find((item) => item.id === animalId);
  if (!animal) return;
  const firstVisit = !zoo.visited[animalId];
  zoo.visited[animalId] = true;
  sfx.sparkle();
  spawnParticles(animal.zone.x + animal.zone.w / 2, animal.zone.y + animal.zone.h / 2, '#fde047', 14, 'spark');
  showToast(firstVisit ? `${animal.emoji} Hello, ${animal.label.toLowerCase()}!` : `${animal.emoji} The ${animal.label.toLowerCase()} wave back!`, 2.4);
  checkZooProgress();
  updateHud();
}

function visitPettingZoo() {
  state.zoo.pettingDone = true;
  sfx.purr();
  spawnParticles(760, 330, '#fbbf24', 12, 'heart');
  showToast('The goats and sheep are so friendly! 🐐🐑', 2.4);
  checkZooProgress();
  updateHud();
}

function rideZooTrain() {
  state.zoo.trainRide = true;
  sfx.sparkle();
  spawnParticles(800, 452, '#ef4444', 16, 'spark');
  showToast('Choo choo! The zoo train is so fun! 🚂', 2.4);
  checkZooProgress();
  updateHud();
}

function openZooPicnic() {
  openMealSequence('picnic', 'zoo_lunch');
}

function openTeacherPrompt() {
  const sc = state.school;
  sc.greetedTeacher = true;
  const prompt = TEACHER_PROMPTS[sc.teacherPromptIdx % TEACHER_PROMPTS.length];
  state.dad.dialogueOpen = true;
  state.paused = true;
  ui.dadPopup.hidden = false;
  ui.dadLine.textContent = prompt.line;
  ui.dadOptions.replaceChildren();
  prompt.choices.forEach((choice) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dad-option';
    btn.textContent = choice.label;
    btn.addEventListener('click', () => {
      ui.dadPopup.hidden = true;
      state.dad.dialogueOpen = false;
      state.paused = false;
      if (choice.correct) {
        sc.teacherSolved = true;
        sc.stars += 1;
        sfx.correct();
        spawnParticles(state.kid.x + 40, state.kid.y - 80, '#fde047', 18, 'spark');
      } else {
        sfx.wrong();
      }
      if (sc.teacherSolved && sc.deskDone && sc.cubbyDone) markDayStepDone('school');
      showToast(choice.reply, 3.0);
      updateHud();
    });
    ui.dadOptions.append(btn);
  });
  updateHud();
}

function doSchoolDeskWork() {
  const sc = state.school;
  if (sc.deskDone) { showToast('Your desk work is already done! 📚', 1.8); return; }
  sc.deskDone = true;
  sfx.correct();
  spawnParticles(state.kid.x + 30, state.kid.y - 70, '#60a5fa', 14, 'spark');
  if (state.school.teacherSolved && state.school.deskDone && state.school.cubbyDone) markDayStepDone('school');
  showToast('You finished your desk work! Great focus. ✏️', 2.4);
  updateHud();
}

function hangBackpackInCubby() {
  const sc = state.school;
  if (sc.cubbyDone) { showToast('Your backpack is already in the cubby. 🎒', 1.8); return; }
  sc.cubbyDone = true;
  sfx.tidy();
  spawnParticles(820, 340, state.backpackColor?.color || '#3b82f6', 14, 'spark');
  if (state.school.teacherSolved && state.school.deskDone && state.school.cubbyDone) markDayStepDone('school');
  showToast('Backpack hung in your cubby. Ready for class!', 2.2);
  updateHud();
}

function getCurrentDayStepIndex() {
  return state.dayPlan.findIndex((s) => s.id === state.activeDayId);
}

function getCurrentDayStep() {
  const i = getCurrentDayStepIndex();
  return i >= 0 ? state.dayPlan[i] : null;
}

function updateDayPlanUI() {
  const step = getCurrentDayStep();
  const done = state.dayPlan.filter((s) => s.status === 'done').length;
  const skipped = state.dayPlan.filter((s) => s.status === 'skipped').length;
  const total = state.dayPlan.length;
  const destination = state.pendingDayEntry ? step : nextTodoAfter(step);
  ui.dayplanCurrent.textContent = step ? (state.pendingDayEntry ? '🗓️ Ready to continue' : `🗓️ Current: ${step.label}`) : `🗓️ End of plan (${done}/${total})`;
  ui.btnDayplanNext.textContent = destination ? `Next: ${destination.label} ▶` : 'Finish day plan';
  const narration = document.getElementById('day-narration');
  narration.hidden = state.mode !== 'playing' || !step;
  if (step) narration.textContent = state.pendingDayEntry ? `Up next: ${step.label}. Tap Next to begin.` : step.hint;
  const traveling = Boolean(state.transition || state.car?.active);
  ui.btnDayplanNext.disabled = !step || traveling;
  ui.btnDayplanSkip.disabled = !step || traveling;
  ui.dayplanProgress.textContent = `${done} of ${total} completed · ${skipped} skipped`;
  if (ui.dayplanList && !ui.dayplanModal.hidden) renderDayPlan();
}

function nextTodoAfter(step) {
  const index = state.dayPlan.indexOf(step);
  return state.dayPlan.slice(index + 1).find(item => item.status === 'todo');
}

function markDayStepDone(id) {
  const step = state.dayPlan.find(item => item.id === id);
  if (!step || step.status === 'done') return;
  const wasCurrent = step.id === state.activeDayId;
  step.status = 'done';
  if (wasCurrent) {
    const next = nextTodoAfter(step);
    state.activeDayId = next?.id ?? null;
    state.pendingDayEntry = Boolean(next);
  }
  updateDayPlanUI();
  const done = state.dayPlan.filter((item) => item.status === 'done').length;
  dispatchWwydEvent({
    type: 'step',
    label: 'day-step-done',
    stepId: step.id,
    done,
    total: state.dayPlan.length
  });
}

function enterDayStep(step) {
  state.pendingDayEntry = false;
  updateDayPlanUI();
  if (!step) {
    showToast('End of the plan. Open My Day Plan to revisit any activity.', 3);
    return;
  }
  showToast(`${step.label} — ${step.hint}`, 2.6);
  if (step.kind === 'travel' || step.destination) {
    startCarDrive(step.destination || step.scene, step.id);
  } else if (step.scene !== state.scene) {
    startSceneTransition(step.scene);
    state.transition.dayStep = step;
    state.transition.label = step.label;
  } else {
    startDayActivity(step);
  }
}

function startDayActivity(step) {
  if (!step) return;
  if (step.kind === 'meal' || step.meal) {
    const mealType = step.meal || step.id;
    const meal = getMealState(mealType);
    if (meal?.done) markDayStepDone(step.id);
    else openMealSequence(mealType, step.id);
    return;
  }
  if (step.kind === 'activity') {
    showToast(step.hint, 2.6);
  }
}

function advanceDayPlan(skip = false) {
  const step = getCurrentDayStep();
  if (!step || state.transition || state.paused) return;
  if (state.pendingDayEntry && !skip) {
    enterDayStep(step);
    return;
  }
  if (skip && step.status !== 'done') step.status = 'skipped';
  const next = nextTodoAfter(step);
  state.activeDayId = next?.id ?? null;
  enterDayStep(next);
}

function jumpToDayStep(id) {
  const step = state.dayPlan.find(item => item.id === id);
  if (!step || state.transition || state.car?.active) return;
  state.activeDayId = step.id;
  closeDayPlan();
  enterDayStep(step);
}

function renderDayPlan() {
  if (!ui.dayplanList) return;
  ui.dayplanList.replaceChildren();
  state.dayPlan.forEach((step, i) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'dayplan-item dayplan-' + step.status;
    if (step.id === state.activeDayId) {
      row.classList.add('dayplan-current');
      row.setAttribute('aria-current', 'step');
    }
    const icon = step.status === 'done' ? '✅' : step.status === 'skipped' ? '⏭️' : step.id === state.activeDayId ? '👉' : '⬜';
    row.innerHTML = `<span class="dayplan-icon">${icon}</span><span class="dayplan-label">${i + 1}. ${step.label}</span><span class="dayplan-hint">${step.hint}</span>`;
    row.addEventListener('click', () => jumpToDayStep(step.id));
    ui.dayplanList.append(row);
  });
}

function openDayPlan() {
  state.paused = true;
  ui.dayplanModal.hidden = false;
  updateDayPlanUI();
}

function closeDayPlan() {
  ui.dayplanModal.hidden = true;
  state.paused = false;
}

function openMealSequence(type = 'dinner', stepId = null) {
  const meal = getMealState(type);
  const config = getMealConfig(type);
  if (meal?.done) {
    if (type === 'dinner') finishAfternoon(true);
    else showToast(config.donePrompt, 1.8);
    return;
  }
  state.paused = true;
  meal.active = true; meal.step = 0; meal.done = false; meal.log = [];
  state.activeMealType = type;
  state.activeMealStepId = stepId;
  ui.dinnerModal.classList.toggle('cafeteria', type === 'lunch');
  if (type === 'lunch') drawCafeteria(document.getElementById('cafeteria-view'));
  ui.btnDinnerClose.textContent = config.closeLabel;
  ui.dinnerModal.hidden = false;
  ui.btnDinnerClose.hidden = true;
  renderMealStep();
}

function renderMealStep() {
  const type = state.activeMealType || 'dinner';
  const config = getMealConfig(type);
  const meal = getMealState(type);
  const steps = config.steps;
  const step = steps[meal.step];
  const total = steps.length;
  ui.dinnerTitle.textContent = config.title;
  ui.dinnerProgress.textContent = `Step ${Math.min(meal.step + 1, total)} of ${total}`;
  ui.dinnerPrompt.textContent = step ? step.label : (config.title || 'Meal time!');
  ui.dinnerEmoji.textContent = config.emojis?.[meal.step] || '🍽️';
  ui.dinnerLine.textContent = config.lines[Math.floor(Math.random() * config.lines.length)];
  ui.dinnerChoices.replaceChildren();
  if (!step) { ui.btnDinnerClose.hidden = false; return; }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'primary-btn';
  btn.textContent = step.label;
  btn.addEventListener('click', () => {
    sfx.correct();
    meal.log.push(step.id);
    meal.step += 1;
    if (meal.step >= steps.length) {
      meal.done = true; meal.active = false;
      const defaultStepId = type === 'breakfast' ? 'breakfast' : type === 'lunch' ? 'lunch' : type === 'picnic' ? null : 'dinner';
      const completedStepId = state.activeMealStepId || defaultStepId;
      if (completedStepId) markDayStepDone(completedStepId);
      if (type === 'picnic') {
        if (state.scene === 'beach') state.beach.picnicDone = true;
        if (state.scene === 'zoo') state.zoo.picnicDone = true;
      }
      ui.dinnerPrompt.textContent = config.donePrompt;
      ui.dinnerEmoji.textContent = '😋✨💖';
      ui.dinnerLine.textContent = config.doneLine;
      ui.dinnerProgress.textContent = 'All done!';
      ui.dinnerChoices.replaceChildren();
      ui.btnDinnerClose.hidden = false;
      updateHud();
    } else {
      renderMealStep();
    }
  });
  ui.dinnerChoices.append(btn);
}

function openDinnerSequence() { openMealSequence('dinner'); }

if (ui.btnDinnerClose) {
  ui.btnDinnerClose.addEventListener('click', () => {
    ui.dinnerModal.hidden = true;
    state.paused = false;
    const type = state.activeMealType || 'dinner';
    const meal = getMealState(type);
    meal.active = false;
    state.activeMealStepId = null;
    if (type === 'dinner' && state.mode === 'playing' && state.timeLeft <= 0) finishAfternoon(true);
  });
}

function finishAfternoon(fromDinner = false) {
  if (state.mode === 'ended') return;
  state.mode = 'ended';
  state.paused = true;
  ui.dadPopup.hidden = true;
  ui.hwModal.hidden = true;
  ui.brushModal.hidden = true;
  ui.storyModal.hidden = true;
  sfx.bell();

  const pack = getDayPack();
  if (pack.id === 'beach-day' || pack.id === 'zoo-day') {
    const storyDone = state.bed?.storyRead ? 'Read ✓' : 'Not yet';
    if (pack.id === 'beach-day') {
      const beach = state.beach;
      ui.endTitle.textContent = beach.sandcastle >= 3 && beach.picnicDone
        ? '🏖️ Beach Day Champion!'
        : '☀️ Happy Beach Explorer!';
      ui.endSubtitle.textContent = 'Sandy toes, salty air, and a cozy picnic. Here is how your beach day went:';
      ui.endStats.innerHTML = `
        <div class="stat-card"><span>🏰 Sandcastle</span><strong>${beach.sandcastle} / 3 ${beach.sandcastle >= 3 ? '✓' : ''}</strong></div>
        <div class="stat-card"><span>🌊 Waves</span><strong>${beach.swimDone ? 'Splashed! ✓' : 'Not yet'}</strong></div>
        <div class="stat-card"><span>🐚 Seashells</span><strong>${beach.shells.size} / ${BEACH_SHELLS.length}</strong></div>
        <div class="stat-card"><span>🧺 Picnic</span><strong>${beach.picnicDone ? 'Yummy! ✓' : 'Not yet'}</strong></div>
        <div class="stat-card"><span>📖 Bedtime Story</span><strong>${storyDone}</strong></div>
        <div class="stat-card"><span>🌙 Day</span><strong>${state.dayPlan.filter((s) => s.status === 'done').length} / ${state.dayPlan.length} steps done</strong></div>
      `;
    } else {
      const zoo = state.zoo;
      const visited = Object.values(zoo.visited).filter(Boolean).length;
      ui.endTitle.textContent = visited === 3 && zoo.trainRide
        ? '🦁 Zoo Day Expert!'
        : '🐘 Happy Zoo Explorer!';
      ui.endSubtitle.textContent = 'What a wild day! Here is how your zoo day went:';
      ui.endStats.innerHTML = `
        <div class="stat-card"><span>🐘 Animals Visited</span><strong>${visited} / 3</strong></div>
        <div class="stat-card"><span>🐐 Petting Zoo</span><strong>${zoo.pettingDone ? 'Visited! ✓' : 'Not yet'}</strong></div>
        <div class="stat-card"><span>🚂 Zoo Train</span><strong>${zoo.trainRide ? 'Ridden! ✓' : 'Not yet'}</strong></div>
        <div class="stat-card"><span>🧺 Picnic</span><strong>${zoo.picnicDone ? 'Yummy! ✓' : 'Not yet'}</strong></div>
        <div class="stat-card"><span>📖 Bedtime Story</span><strong>${storyDone}</strong></div>
        <div class="stat-card"><span>🌙 Day</span><strong>${state.dayPlan.filter((s) => s.status === 'done').length} / ${state.dayPlan.length} steps done</strong></div>
      `;
    }
    ui.endModal.hidden = false;
    return;
  }

  if (state.scene === 'bed') {
    const b = state.bed;
    const tidied = b.toys.filter((t) => t.tidied).length;
    const cozy = getBedCozyScore(b);
    let rankTitle = '🌙 Cozy Night Owl';
    if (tidied === b.toys.length && b.backpackPacked && b.storyRead && b.starLampOn) {
      rankTitle = '👑 Starry Bedtime Champion!';
    } else if (cozy >= 70) {
      rankTitle = '✨ Super Cozy Bedroom Pro!';
    }
    ui.endTitle.textContent = rankTitle;
    ui.endSubtitle.textContent =
      'Sweet dreams! Here is how your bedtime routine went:';
    ui.endStats.innerHTML = `
      <div class="stat-card"><span>🧸 Floor Toys</span><strong>${tidied} / ${b.toys.length} (${cozy}% Cozy)</strong></div>
      <div class="stat-card"><span>🎒 School Bag</span><strong>${b.backpackPacked ? 'Packed ✓' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>📖 Bedtime Story</span><strong>${b.storyRead ? 'Read! ⭐' : 'Skipped'}</strong></div>
      <div class="stat-card"><span>✨ Star Projector</span><strong>${b.starLampOn ? 'Glowing ✨' : 'Off'} • ${b.inBed ? 'Tucked In 🛏️' : 'Up'}</strong></div>
    `;
    ui.endModal.hidden = false;
    return;
  }

  if (state.scene === 'bath') {
    const b = state.bath;
    const clean = getBathCleanScore(b);
    let rankTitle = '🫧 Bubbly Bedtime Explorer';
    if (b.bathTaken && b.teethBrushed && b.toiletUsed && b.handsWashed && b.pajamasOn) {
      rankTitle = '👑 Squeaky-Clean Bedtime Champion!';
    } else if (clean >= 70) {
      rankTitle = '✨ Minty-Fresh Bubble Pro!';
    } else if (b.bathTaken) {
      rankTitle = '🦆 Rubber Ducky Captain!';
    }
    ui.endTitle.textContent = rankTitle;
    ui.endSubtitle.textContent =
      'Time for cozy bedtime stories! Here is how Bath Time went:';
    ui.endStats.innerHTML = `
      <div class="stat-card"><span>🛁 Bubble Bath</span><strong>${b.bathTaken ? 'Squeaky Clean! ✨' : 'Skipped'} (${clean}%)</strong></div>
      <div class="stat-card"><span>🪥 Brush Teeth</span><strong>${b.teethBrushed ? 'Sparkly Smile! ⭐' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>🚽 Restroom &amp; Soap</span><strong>${b.toiletUsed ? '✓' : '—'} / ${b.handsWashed ? 'Washed ✓' : '—'}</strong></div>
      <div class="stat-card"><span>🌙 Cozy PJs &amp; Bubbles</span><strong>${b.pajamasOn ? 'Star PJs ✓' : 'Day Clothes'} • ${b.bubblesPopped} 🫧</strong></div>
    `;
    ui.endModal.hidden = false;
    return;
  }

  if (state.scene === 'beach') {
    const beach = state.beach;
    const score = getBeachScore(beach);
    ui.endTitle.textContent = beach.picnicDone && beach.sandcastle >= 3
      ? '🏖️ Beach Day Champion!'
      : '☀️ Happy Beach Explorer!';
    ui.endSubtitle.textContent = 'Sandy toes, salty air, and a cozy picnic. Here is your beach report:';
    ui.endStats.innerHTML = `
      <div class="stat-card"><span>🏰 Sandcastle</span><strong>${beach.sandcastle} / 3 ${beach.sandcastle >= 3 ? '✓' : ''}</strong></div>
      <div class="stat-card"><span>🌊 Waves</span><strong>${beach.swimDone ? 'Splashed! ✓' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>🐚 Seashells</span><strong>${beach.shells.size} / ${BEACH_SHELLS.length}</strong></div>
      <div class="stat-card"><span>🧺 Picnic</span><strong>${beach.picnicDone ? 'Yummy! ✓' : 'Not yet'} • ${score}% Beach Day</strong></div>
    `;
    ui.endModal.hidden = false;
    return;
  }

  if (state.scene === 'zoo') {
    const zoo = state.zoo;
    const visited = Object.values(zoo.visited).filter(Boolean).length;
    const score = getZooScore(zoo);
    ui.endTitle.textContent = visited === 3 && zoo.trainRide
      ? '🦁 Zoo Day Expert!'
      : '🐘 Happy Zoo Explorer!';
    ui.endSubtitle.textContent = 'What a wild day! Here is your zoo report:';
    ui.endStats.innerHTML = `
      <div class="stat-card"><span>🐘 Animals Visited</span><strong>${visited} / 3</strong></div>
      <div class="stat-card"><span>🐐 Petting Zoo</span><strong>${zoo.pettingDone ? 'Visited! ✓' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>🚂 Zoo Train</span><strong>${zoo.trainRide ? 'Ridden! ✓' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>🧺 Picnic</span><strong>${zoo.picnicDone ? 'Yummy! ✓' : 'Not yet'} • ${score}% Zoo Day</strong></div>
    `;
    ui.endModal.hidden = false;
    return;
  }

  if (state.scene === 'playground') {
    const pg = state.playground;
    const done = Object.values(pg.played).filter(Boolean).length;
    ui.endTitle.textContent = done === 3 ? '🛝 Playground Champion!' : '🌤️ Playground Explorer!';
    ui.endSubtitle.textContent = 'What a fun day outside! Here is your playground report:';
    ui.endStats.innerHTML = `
      <div class="stat-card"><span>🛝 Slide</span><strong>${pg.played.slide ? 'Played! ✓' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>🎠 Swings</span><strong>${pg.played.swing ? 'Played! ✓' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>🏖️ Sandbox</span><strong>${pg.played.sandbox ? 'Played! ✓' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>⭐ Play Score</span><strong>${done} / 3</strong></div>
    `;
    ui.endModal.hidden = false;
    return;
  }

  if (state.scene === 'school') {
    const sc = state.school;
    const score = getSchoolScore(sc);
    ui.endTitle.textContent = sc.teacherSolved && sc.deskDone && sc.cubbyDone ? '🏫 Super School Star!' : '📚 Great School Day!';
    ui.endSubtitle.textContent = 'School day wrap-up:';
    ui.endStats.innerHTML = `
      <div class="stat-card"><span>👩‍🏫 Teacher</span><strong>${sc.teacherSolved ? 'Answered! ⭐' : sc.greetedTeacher ? 'Said hi' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>📚 Desk Work</span><strong>${sc.deskDone ? 'Done! ✓' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>🎒 Cubby</span><strong>${sc.cubbyDone ? 'Backpack away ✓' : 'Not yet'}</strong></div>
      <div class="stat-card"><span>⭐ School Score</span><strong>${score}%</strong></div>
    `;
    ui.endModal.hidden = false;
    return;
  }

  const fortCount = getPlacedFortCount();
  const messCount = getClearedMessCount();
  const cozy = getCozyScore();

  let rankTitle = 'Cozy Blanket Hideout';
  if (fortCount === state.fortPieces.length && messCount === state.tableMess.length && state.homework.done) {
    rankTitle = '👑 Legendary After-School Master!';
  } else if (fortCount >= 5) {
    rankTitle = '🏰 Grand Blanket Fort Architect!';
  } else if (messCount === state.tableMess.length && state.homework.done) {
    rankTitle = '⭐ Super Responsible Kid!';
  } else if (fortCount >= 3) {
    rankTitle = '⛺ Cozy Fort Builder!';
  }

  ui.endTitle.textContent = rankTitle;
  ui.endSubtitle.textContent = state.dinner?.done
    ? 'Ding-ding! You ate dinner with your parents. Here is how your day turned out:'
    : 'Ding-ding! Dinner is on the table! Here is how your afternoon turned out:';

  ui.endStats.innerHTML = `
    <div class="stat-card"><span>⛺ Fort Built</span><strong>${fortCount} / ${state.fortPieces.length} (${cozy}% Cozy)</strong></div>
    <div class="stat-card"><span>🍽️ Table / Dinner</span><strong>${messCount} / ${state.tableMess.length} cleared • ${state.dinner?.done ? 'Ate with parents ✓' : 'Dinner not yet'}</strong></div>
    <div class="stat-card"><span>📘 Homework</span><strong>${state.homework.done ? 'Finished! ⭐' : `${state.homework.solved} / ${state.homework.total}`}</strong></div>
    <div class="stat-card"><span>🐾 ${state.petPreset.name} Pets</span><strong>${state.pet.happyCount} pets • ${state.cookiesEaten} 🍪</strong></div>
  `;

  ui.endModal.hidden = false;
}

// ---------- Hit Testing & Input ----------

function canvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * W,
    y: ((e.clientY - rect.top) / rect.height) * H,
  };
}

function hitRect(px, py, r, pad = 6) {
  return px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
}

function findInteractableAt(x, y) {
  if (state.scene === 'bath') {
    return findBathInteractable(state, x, y);
  }
  if (state.scene === 'bed') {
    return findBedInteractable(state, x, y);
  }
  if (state.scene === 'playground') {
    return findPlaygroundInteractable(state, x, y);
  }
  if (state.scene === 'school') {
    return findSchoolInteractable(state, x, y);
  }
  if (state.scene === 'beach') {
    return findBeachInteractable(state, x, y);
  }
  if (state.scene === 'zoo') {
    return findZooInteractable(state, x, y);
  }
  // Dad when peeking, OR click doorway (above cookie jar) to walk to Bath Time!
  if (hitRect(x, y, DAD_DOOR, 10) && !hitRect(x, y, COOKIE_JAR, 8)) {
    if (state.dad.status === 'peeking') {
      return { type: 'dad', label: 'Talk to Dad 👋', walkX: 790 };
    }
    return { type: 'doorway', nextScene: 'bath', label: 'Walk to Bath Time 🚪', walkX: 885 };
  }
  // Unplaced fort pieces
  for (let i = state.fortPieces.length - 1; i >= 0; i--) {
    const p = state.fortPieces[i];
    if (!p.placed && hitRect(x, y, p, 10)) {
      return { type: 'fortPiece', item: p, label: `Grab ${p.label}`, walkX: p.x + p.w / 2 };
    }
  }
  // Table mess
  for (let i = state.tableMess.length - 1; i >= 0; i--) {
    const m = state.tableMess[i];
    if (!m.cleared && hitRect(x, y, { x: m.x - 18, y: m.y - 18, w: 36, h: 36 }, 8)) {
      return { type: 'mess', item: m, label: m.id === 'sketchbook' ? 'Open Sketchbook' : `Tidy ${m.label}`, walkX: m.x };
    }
  }
  // Homework notebook
  if (hitRect(x, y, HOMEWORK_SPOT, 12)) {
    return {
      type: 'homework',
      label: state.homework.done ? 'Homework Done ⭐' : 'Do Homework 📘',
      walkX: HOMEWORK_SPOT.x + 20,
    };
  }
  // Pet
  if (Math.hypot(x - state.pet.x, y - (state.pet.y - 16)) < 36) {
    return { type: 'pet', label: `Pet ${state.petPreset.name} 🐾`, walkX: state.pet.x };
  }
  // Cookie jar
  if (hitRect(x, y, COOKIE_JAR, 10)) {
    return { type: 'cookie', label: 'Sneak a Cookie 🍪', walkX: 840 };
  }
  // Art bin (when carrying mess)
  if (state.kid.carrying?.kind === 'mess' && hitRect(x, y, ART_BIN, 14)) {
    return { type: 'artBin', label: 'Drop in Art Bin', walkX: ART_BIN.x + 30 };
  }
  if (hitRect(x, y, ART_BIN, 10) && state.tableMess.some(item => item.id === 'sketchbook' && item.cleared)) {
    return { type: 'sketchbook', label: 'Open Sketchbook', walkX: ART_BIN.x };
  }
  // Fort zone
  if (hitRect(x, y, FORT_ZONE, 8)) {
    if (state.kid.carrying?.kind === 'fort') {
      return { type: 'fortDrop', label: `Add ${state.kid.carrying.item.label} to Fort!`, walkX: FORT_ZONE.x + 115 };
    }
    if (getPlacedFortCount() >= 2) {
      return {
        type: 'fortToggle',
        label: state.kid.inFort ? 'Come out of Fort' : 'Hang out in Fort HQ ✨',
        walkX: FORT_ZONE.x + 115,
      };
    }
  }
  return null;
}

function executeTargetAction(target) {
  if (!target) return;
  if (target.type === 'dad' || target.type === 'parent') {
    openDadDialogue();
  } else if (target.type === 'fortPiece') {
    if (!target.item.placed) {
      state.kid.carrying = { kind: 'fort', item: target.item };
      sfx.pickup();
      showToast(`Carrying ${target.item.label}! Click the Fort to place it.`, 2.4);
    }
  } else if (target.type === 'fortDrop') {
    if (state.kid.carrying?.kind === 'fort') {
      placeFortPiece(state.kid.carrying.item);
    }
  } else if (target.type === 'mess') {
    if (!target.item.cleared) {
      clearMessItem(target.item);
    }
  } else if (target.type === 'sketchbook') {
    showSketchbook();
  } else if (target.type === 'artBin') {
    if (state.kid.carrying?.kind === 'mess') {
      clearMessItem(state.kid.carrying.item);
    }
  } else if (target.type === 'homework') {
    openHomework();
  } else if (target.type === 'pet') {
    petThePet();
  } else if (target.type === 'cookie') {
    sneakCookie();
  } else if (target.type === 'fortToggle') {
    toggleHideInFort();
  } else if (target.type === 'bathToy') {
    if (!target.item.inTub) {
      placeBathToy(target.item);
    }
  } else if (target.type === 'tubDrop') {
    if (state.kid.carrying?.kind === 'bathToy') {
      placeBathToy(state.kid.carrying.item);
    }
  } else if (target.type === 'tubToggle') {
    toggleBubbleBath();
  } else if (target.type === 'brushTeeth') {
    openBrushTeeth();
  } else if (target.type === 'washHands') {
    washHandsAtSink();
  } else if (target.type === 'pajamas') {
    putOnPajamas();
  } else if (target.type === 'toilet') {
    usePrivacyToilet();
  } else if (target.type === 'bedToy') {
    if (!target.item.tidied) {
      tidyBedToy(target.item);
    }
  } else if (target.type === 'chestDrop') {
    if (state.kid.carrying?.kind === 'bedToy') {
      tidyBedToy(state.kid.carrying.item);
    }
  } else if (target.type === 'packBackpack') {
    packBackpack();
  } else if (target.type === 'toggleLamp') {
    toggleStarLamp();
  } else if (target.type === 'openStory') {
    openStoryPicker();
  } else if (target.type === 'bedToggle') {
    toggleInBed();
  } else if (target.type === 'getDressed') {
    getDressedForSchool();
  } else if (target.type === 'doorway') {
    startSceneTransition(target.nextScene);
  } else if (target.type === 'carDrive') {
    startCarDrive(target.destination || 'fort');
  } else if (target.type === 'playgroundPlay') {
    playPlaygroundActivity(target.activity);
  } else if (target.type === 'teacherTalk') {
    openTeacherPrompt();
  } else if (target.type === 'schoolDesk') {
    doSchoolDeskWork();
  } else if (target.type === 'schoolCubby') {
    hangBackpackInCubby();
  } else if (target.type === 'beachSandcastle') {
    buildSandcastle();
  } else if (target.type === 'beachSwim') {
    splashInWaves();
  } else if (target.type === 'beachShells') {
    collectShell();
  } else if (target.type === 'beachPicnic') {
    openBeachPicnic();
  } else if (target.type === 'zooAnimal') {
    visitZooAnimal(target.animal);
  } else if (target.type === 'zooPetting') {
    visitPettingZoo();
  } else if (target.type === 'zooTrain') {
    rideZooTrain();
  } else if (target.type === 'zooPicnic') {
    openZooPicnic();
  }
}

function snapshotProgress() {
  return {
    fortPieces: state.fortPieces,
    tableMess: state.tableMess,
    homework: state.homework,
    bath: state.bath,
    bed: state.bed,
    playground: state.playground,
    school: state.school,
    beach: state.beach,
    zoo: state.zoo,
    dinner: state.dinner,
    breakfast: state.breakfast,
    lunch: state.lunch,
    picnic: state.picnic,
    dayPlan: state.dayPlan,
    activeDayId: state.activeDayId,
    dayPackId: state.dayPackId,
    dayDuration: state.dayDuration,
    outfitMode: state.outfitMode,
    pendingDayEntry: state.pendingDayEntry,
    cookiesEaten: state.cookiesEaten,
    timeLeft: state.timeLeft,
    elapsed: state.elapsed,
  };
}

function restoreProgress(snapshot) {
  Object.assign(state, snapshot);
}

function travelLabel(destination) {
  if (destination === 'school') return 'Going to school 🏫';
  if (destination === 'playground') return 'Going to the playground 🛝';
  if (destination === 'beach') return 'Going to the beach 🏖️';
  if (destination === 'zoo') return 'Going to the zoo 🦁';
  return 'Going home 🏠';
}

function arrivalMessage(destination) {
  if (destination === 'school') return '🚗 You arrived at school!';
  if (destination === 'playground') return '🚗 You arrived at the playground!';
  if (destination === 'beach') return '🚗 You arrived at the beach! 🏖️';
  if (destination === 'zoo') return '🚗 You arrived at the zoo! 🦁';
  return '🚗 Home sweet home!';
}

function completeTravelStep(destination, stepId) {
  if (stepId) {
    markDayStepDone(stepId);
    return;
  }
  const current = getCurrentDayStep();
  if (current?.kind === 'travel' && current.destination === destination) {
    markDayStepDone(current.id);
  } else if (destination === 'school') {
    markDayStepDone('drive_school');
  } else if (destination === 'fort') {
    // Preserve the original school-day rule: only count the drive home after
    // school or playground progress. Beach/zoo drives are always meaningful.
    if (getDayPack().id !== 'school-day' || state.school?.teacherSolved || state.playground?.played) {
      markDayStepDone('drive_home');
    }
  }
}

function startCarDrive(destination, stepId = null) {
  if (state.car?.active || state.transition) return;
  state.car = { active: true, phase: 'ready', timer: 0, destination, stepId };
  updateDayPlanUI();
  state.paused = true;
  state.kid.targetX = null;
  state.kid.pendingAction = null;
  sfx.pickup();
  showToast('🚗 Buckle up! Click the car to drive.', 2.2);
}

function updateCar(dt) {
  const car = state.car;
  if (!car?.active) return;
  car.timer += dt;
  if (car.phase === 'driving') {
    if (car.timer > 1.8) {
      const dest = car.destination || 'fort';
      const travelStepId = car.stepId;
      car.active = false;
      car.phase = 'idle';
      state.paused = false;
      const keepMode = state.mode === 'freeplay' ? 'freeplay' : 'playing';
      const preserve = snapshotProgress();
      state.scene = dest;
      resetGame(keepMode, true);
      restoreProgress(preserve);
      updateDayPlanUI();
      updateHud();
      initPickers();
      completeTravelStep(dest, travelStepId);
      if (dest === 'school' && getCurrentDayStep()?.id === 'school') {
        state.pendingDayEntry = false;
        updateDayPlanUI();
      }
      showToast(arrivalMessage(dest), 2.4);
    }
  }
}

function drawCarOverlay(ctx) {
  const car = state.car;
  if (!car?.active) return;
  const t = car.phase === 'driving' ? car.timer : 0;
  const scroll = car.phase === 'driving' ? t * 420 : 0;

  ctx.save();
  // Full-screen travel scene: sky, hills, town, and the open road.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(0.62, '#bae6fd');
  sky.addColorStop(1, '#fde68a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Sun and clouds
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(820, 82, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  [[140, 82, 50], [196, 90, 34], [560, 66, 42], [610, 74, 28]].forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx - (scroll * 0.2) % 960, cy, r, 0, Math.PI * 2);
    ctx.arc(cx + 960 - (scroll * 0.2) % 960, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Rolling hills
  ctx.fillStyle = '#86efac';
  ctx.beginPath();
  ctx.moveTo(0, 300);
  for (let x = 0; x <= W; x += 80) {
    ctx.lineTo(x, 280 + Math.sin((x + scroll * 0.35) / 120) * 28);
  }
  ctx.lineTo(W, 390);
  ctx.lineTo(0, 390);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(0, 350, W, 80);

  // Houses and trees scrolling by
  for (let i = 0; i < 6; i++) {
    const base = (i * 210 - scroll * 0.7) % 1260;
    const x = base < -120 ? base + 1260 : base;
    const y = 318;
    ctx.fillStyle = i % 2 ? '#fca5a5' : '#fcd34d';
    roundRect(x, y, 76, 58, 6);
    ctx.fill();
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x + 38, y - 34);
    ctx.lineTo(x + 84, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 14, y + 18, 16, 16);
    ctx.fillRect(x + 46, y + 18, 16, 16);
    ctx.fillStyle = '#a16207';
    ctx.fillRect(x + 150, y + 20, 10, 42);
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(x + 155, y + 12, 25, 0, Math.PI * 2);
    ctx.arc(x + 136, y + 26, 18, 0, Math.PI * 2);
    ctx.arc(x + 174, y + 26, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Road
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 390, W, 150);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(0, 390, W, 10);
  ctx.fillStyle = '#fef08a';
  const dashOffset = scroll % 140;
  for (let i = -1; i < 8; i++) {
    ctx.fillRect(i * 140 - dashOffset, 458, 78, 10);
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 400, W, 5);
  ctx.fillRect(0, 520, W, 5);

  // Car
  const x = car.phase === 'driving' ? 100 + t * 360 : 300;
  const y = 268;
  ctx.fillStyle = '#ef4444';
  roundRect(x, y + 44, 270, 84, 18);
  ctx.fill();
  ctx.fillStyle = '#b91c1c';
  roundRect(x, y + 44, 270, 22, 18);
  ctx.fill();
  ctx.fillStyle = '#bfdbfe';
  roundRect(x + 48, y, 140, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(x + 58, y + 130, 28, 0, Math.PI * 2);
  ctx.arc(x + 210, y + 130, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(x + 58, y + 130, 12, 0, Math.PI * 2);
  ctx.arc(x + 210, y + 130, 12, 0, Math.PI * 2);
  ctx.fill();

  // Passengers
  ctx.fillStyle = state.parentTone?.skin || '#f1c27d';
  ctx.beginPath();
  ctx.arc(x + 92, y + 36, 16, 0, Math.PI * 2);
  ctx.arc(x + 145, y + 36, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.kidPreset.skin;
  ctx.beginPath();
  ctx.arc(x + 190, y + 44, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(x + 224, y + 82, 9, 0, Math.PI * 2);
  ctx.fill();

  // HUD copy
  ctx.fillStyle = 'rgba(15,23,42,0.82)';
  roundRect(W / 2 - 230, 32, 460, 96, 22);
  ctx.fill();
  ctx.fillStyle = '#fff7ed';
  ctx.font = 'bold 30px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(car.phase === 'driving' ? 'On the road...' : 'Ready to drive?', W / 2, 72);
  ctx.font = '19px Fredoka, system-ui, sans-serif';
  ctx.fillStyle = '#fde68a';
  ctx.fillText(travelLabel(car.destination), W / 2, 110);

  if (car.phase !== 'driving') {
    ctx.fillStyle = '#fde047';
    roundRect(W / 2 - 130, 160, 260, 58, 18);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 24px Fredoka, system-ui, sans-serif';
    ctx.fillText('Buckle up & Go! 🚗', W / 2, 197);
  }
  ctx.restore();
}

function startSceneTransition(nextScene) {
  if (state.transition) return;
  const meta = SCENES.find((s) => s.id === nextScene);
  state.kid.inFort = false;
  state.bath.inTub = false;
  state.bed.inBed = false;
  state.kid.carrying = null;
  state.kid.pendingAction = null;
  state.kid.targetX = null;
  state.pointer.dragging = null;
  state.hoverLabel = '';
  state.transition = {
    phase: 'walkOut',
    nextScene,
    alpha: 0,
    label: meta ? `Heading to ${meta.label}...` : 'Switching rooms...',
  };
  updateDayPlanUI();
  sfx.pickup();
}

canvas.addEventListener('pointerdown', (e) => {
  if (state.car?.active) {
    if (state.car.phase === 'ready') {
      state.car.phase = 'driving';
      state.car.timer = 0;
      sfx.sparkle();
    }
    return;
  }
  if (state.mode === 'title' || state.paused || state.transition) return;
  const pos = canvasCoords(e);
  state.pointer.x = pos.x;
  state.pointer.y = pos.y;
  state.pointer.down = true;

  const hit = findInteractableAt(pos.x, pos.y);

  // Instant bubble pop!
  if (hit && hit.type === 'popBubble') {
    const b = hit.bubble;
    state.bath.floatingBubbles.splice(hit.index, 1);
    state.bath.bubblesPopped++;
    sfx.bubble();
    spawnParticles(b.x, b.y, `hsl(${b.hue}, 85%, 75%)`, 8, 'spark');
    return;
  }

  // Support direct drag-and-drop for fort pieces, table mess, bath toys, & bedroom toys!
  if (hit && (hit.type === 'fortPiece' || hit.type === 'mess' || hit.type === 'bathToy' || hit.type === 'bedToy')) {
    state.pointer.dragging = {
      type: hit.type,
      item: hit.item,
      startX: pos.x,
      startY: pos.y,
      moved: false,
    };
    sfx.pickup();
    return;
  }

  if (state.kid.inFort && (!hit || hit.type !== 'fortToggle')) {
    state.kid.inFort = false;
  }
  if (state.scene === 'bath' && state.bath.inTub && (!hit || hit.type !== 'tubToggle')) {
    state.bath.inTub = false;
  }
  if (state.scene === 'bed' && state.bed.inBed && (!hit || hit.type !== 'bedToggle')) {
    leaveBed();
  }
  if (state.scene === 'bath' && state.bath.toiletBusyTimer > 0) return;

  if (hit) {
    state.kid.targetX = Math.max(70, Math.min(W - 85, hit.walkX));
    state.kid.pendingAction = hit;
  } else {
    // Walk to clicked floor position
    state.kid.targetX = Math.max(70, Math.min(W - 85, pos.x));
    state.kid.pendingAction = null;
  }
});

canvas.addEventListener('pointermove', (e) => {
  const pos = canvasCoords(e);
  state.pointer.x = pos.x;
  state.pointer.y = pos.y;

  if (state.pointer.dragging) {
    if (Math.hypot(pos.x - state.pointer.dragging.startX, pos.y - state.pointer.dragging.startY) > 10) {
      state.pointer.dragging.moved = true;
    }
    return;
  }

  if (state.mode !== 'title' && !state.paused) {
    const hit = findInteractableAt(pos.x, pos.y);
    state.hoverLabel = hit ? hit.label : '';
    canvas.style.cursor = hit ? 'pointer' : 'default';
  }
});

window.addEventListener('pointerup', (e) => {
  if (!state.pointer.dragging) return;
  const drag = state.pointer.dragging;
  state.pointer.dragging = null;
  state.pointer.down = false;
  const pos = canvasCoords(e);

  if (drag.moved) {
    if (drag.type === 'fortPiece' && hitRect(pos.x, pos.y, FORT_ZONE, 30)) {
      state.kid.targetX = FORT_ZONE.x + 115;
      placeFortPiece(drag.item);
      return;
    }
    if (drag.type === 'mess' && hitRect(pos.x, pos.y, ART_BIN, 35)) {
      state.kid.targetX = ART_BIN.x + 30;
      clearMessItem(drag.item);
      return;
    }
    if (drag.type === 'bathToy' && hitRect(pos.x, pos.y, BATH_ZONES.TUB, 35)) {
      state.kid.targetX = 235;
      placeBathToy(drag.item);
      return;
    }
    if (drag.type === 'bedToy' && hitRect(pos.x, pos.y, BED_ZONES.CHEST, 35)) {
      state.kid.targetX = BED_ZONES.CHEST.x + 54;
      tidyBedToy(drag.item);
      return;
    }
  } else {
    if (drag.item.id === 'sketchbook') {
      showSketchbook();
      return;
    }
    // Treated as a click — walk over and pick up / tidy / splash!
    state.kid.inFort = false;
    state.bath.inTub = false;
    leaveBed();
    const walkX =
      drag.type === 'fortPiece' || drag.type === 'bathToy' || drag.type === 'bedToy'
        ? drag.item.x + drag.item.w / 2
        : drag.item.x;
    state.kid.targetX = Math.max(70, Math.min(W - 85, walkX));
    state.kid.pendingAction = { type: drag.type, item: drag.item };
  }
});

window.addEventListener('keydown', (e) => {
  if (state.mode === 'title' || state.paused || state.transition) return;
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    state.keys.left = true;
    state.kid.targetX = null;
    state.kid.pendingAction = null;
    state.kid.inFort = false;
  }
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    state.keys.right = true;
    state.kid.targetX = null;
    state.kid.pendingAction = null;
    state.kid.inFort = false;
  }
  if (e.key === ' ' || e.key === 'e' || e.key === 'E') {
    e.preventDefault();
    interactNearest();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') state.keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') state.keys.right = false;
});

function interactNearest() {
  const kx = state.kid.x;
  if (state.kid.carrying?.kind === 'fort' && Math.abs(kx - (FORT_ZONE.x + 115)) < 130) {
    placeFortPiece(state.kid.carrying.item);
    return;
  }
  if (state.dad.status === 'peeking' && Math.abs(kx - 820) < 120) {
    openDadDialogue();
    return;
  }
  // Check nearby fort pieces
  for (const p of state.fortPieces) {
    if (!p.placed && Math.abs(kx - (p.x + p.w / 2)) < 75) {
      executeTargetAction({ type: 'fortPiece', item: p });
      return;
    }
  }
  // Check nearby table mess
  for (const m of state.tableMess) {
    if (!m.cleared && Math.abs(kx - m.x) < 65) {
      clearMessItem(m);
      return;
    }
  }
  if (Math.abs(kx - HOMEWORK_SPOT.x) < 70) {
    openHomework();
    return;
  }
  if (Math.abs(kx - state.pet.x) < 65) {
    petThePet();
    return;
  }
  if (Math.abs(kx - COOKIE_JAR.x) < 85) {
    sneakCookie();
    return;
  }
  if (Math.abs(kx - (FORT_ZONE.x + 115)) < 110 && getPlacedFortCount() >= 2) {
    toggleHideInFort();
  }
}

// ---------- Update Loop ----------

function update(dt) {
  state.elapsed += dt;
  state.lightsFlicker += dt * 3;
  if (state.car?.active) updateCar(dt);

  // Drift clouds
  for (const c of state.clouds) {
    c.x += c.v * dt;
    if (c.x > 460) c.x = 225;
  }

  // Toast timer
  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) ui.toast.classList.remove('visible');
  }

  // Particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.kind === 'heart' ? -30 * dt : 240 * dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  // Fort piece bounce decay
  for (const p of state.fortPieces) {
    if (p.bounce > 0) p.bounce = Math.max(0, p.bounce - dt * 3.5);
  }

  if (state.mode === 'title' || state.paused || state.mode === 'ended') return;

  // Smooth walk-out -> fade -> walk-in scene transition
  if (state.transition) {
    const tr = state.transition;
    const walkSpeed = 340;
    if (tr.phase === 'walkOut') {
      state.kid.facing = 1;
      state.kid.x += walkSpeed * dt;
      state.kid.walkPhase += dt * 13;
      state.kid.stepTimer -= dt;
      if (state.kid.stepTimer <= 0) {
        sfx.step();
        state.kid.stepTimer = 0.2;
      }
      // Pet trots along behind!
      if (state.pet.x < state.kid.x - 44) {
        state.pet.facing = 1;
        state.pet.x += 220 * dt;
        state.pet.walkPhase += dt * 10;
      }
      if (state.kid.x >= 920) {
        tr.phase = 'fadeOut';
      }
    } else if (tr.phase === 'fadeOut') {
      tr.alpha = Math.min(1, tr.alpha + dt * 3.6);
      state.kid.x += 90 * dt;
      if (tr.alpha >= 1) {
        const keepMode = state.mode === 'freeplay' ? 'freeplay' : 'playing';
        const preserve = snapshotProgress();
        state.scene = tr.nextScene;
        resetGame(keepMode, true);
        // restore progress across scene transitions
        restoreProgress(preserve);
        updateDayPlanUI();
        updateHud();
        initPickers();
        // Enter from the doorway on the right side of the destination room!
        state.kid.x = 935;
        state.kid.facing = -1;
        state.pet.x = 975;
        state.pet.facing = -1;
        state.pet.targetX = 810;
        tr.phase = 'fadeIn';
      }
    } else if (tr.phase === 'fadeIn') {
      tr.alpha = Math.max(0, tr.alpha - dt * 3.4);
      state.kid.facing = -1;
      state.kid.x = Math.max(760, state.kid.x - 240 * dt);
      state.kid.walkPhase += dt * 11;
      state.pet.facing = -1;
      state.pet.x = Math.max(820, state.pet.x - 210 * dt);
      state.pet.walkPhase += dt * 9;
      if (tr.alpha <= 0) {
        tr.phase = 'walkIn';
      }
    } else if (tr.phase === 'walkIn') {
      state.kid.facing = -1;
      state.kid.x -= 240 * dt;
      state.kid.walkPhase += dt * 11;
      if (state.pet.x > 815) {
        state.pet.facing = -1;
        state.pet.x -= 200 * dt;
        state.pet.walkPhase += dt * 9;
      }
      if (state.kid.x <= 755) {
        state.kid.x = 755;
        state.kid.walkPhase = 0;
        state.transition = null;
        updateDayPlanUI();
        if (tr.dayStep) startDayActivity(tr.dayStep);
      }
    }
    return;
  }

  // Afternoon clock
  if (state.mode === 'playing') {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHud();
      if (state.scene === 'fort' && !state.dinner?.done) {
        openDinnerSequence();
      } else {
        finishAfternoon();
      }
      return;
    }
    updateHud();
  }

  if (state.cookieCooldown > 0) state.cookieCooldown -= dt;
  if (state.kid.boostTimer > 0) state.kid.boostTimer -= dt;

  // Kid movement
  const speed = state.kid.boostTimer > 0 ? 360 : 230;
  let vx = 0;
  if (state.keys.left) vx -= speed;
  if (state.keys.right) vx += speed;

  if (vx === 0 && state.kid.targetX !== null) {
    const dx = state.kid.targetX - state.kid.x;
    if (Math.abs(dx) <= speed * dt + 4) {
      state.kid.x = state.kid.targetX;
      state.kid.targetX = null;
      if (state.kid.pendingAction) {
        const act = state.kid.pendingAction;
        state.kid.pendingAction = null;
        executeTargetAction(act);
      }
    } else {
      vx = Math.sign(dx) * speed;
    }
  }

  if (vx !== 0) {
    state.kid.x = Math.max(68, Math.min(W - 85, state.kid.x + vx * dt));
    state.kid.facing = vx > 0 ? 1 : -1;
    state.kid.walkPhase += dt * (state.kid.boostTimer > 0 ? 15 : 10);
    state.kid.stepTimer -= dt;
    if (state.kid.stepTimer <= 0) {
      sfx.step();
      state.kid.stepTimer = state.kid.boostTimer > 0 ? 0.18 : 0.28;
    }
  } else {
    state.kid.walkPhase = 0;
  }

  // Pet AI — wanders, and loves napping inside the fort once a blanket is up!
  const blanketUp = state.fortPieces.some((p) => p.id === 'blanket' && p.placed);
  if (state.pet.heartTimer > 0) state.pet.heartTimer -= dt;

  if (state.pet.waitTimer > 0) {
    state.pet.waitTimer -= dt;
  } else {
    const dx = state.pet.targetX - state.pet.x;
    if (Math.abs(dx) < 6) {
      state.pet.inFort = blanketUp && Math.abs(state.pet.x - (FORT_ZONE.x + 135)) < 45;
      state.pet.waitTimer = state.pet.inFort ? 5.5 : 2.2 + Math.random() * 2.5;
      if (blanketUp && Math.random() < 0.55) {
        state.pet.targetX = FORT_ZONE.x + 125 + Math.random() * 35;
      } else {
        state.pet.targetX = 120 + Math.random() * 680;
      }
      updateHud();
    } else {
      state.pet.inFort = false;
      const petSpeed = 78;
      state.pet.x += Math.sign(dx) * petSpeed * dt;
      state.pet.facing = dx > 0 ? 1 : -1;
      state.pet.walkPhase += dt * 8;
    }
  }

  // Bath Time update (floating bubbles & privacy stall timer)
  if (state.scene === 'bath') {
    updateBath(state, dt, {
      onToiletDone: () => {
        sfx.flush();
        spawnParticles(760, 260, '#38bdf8', 14, 'spark');
        showToast('🚽 All done! Don’t forget to wash your hands at the sink! 🧼', 3.0);
        updateHud();
      },
    });
  }

  // Parent peek-in cycle (playing mode)
  if (state.mode === 'playing') {
    if (state.dad.status === 'away') {
      state.dad.timer -= dt;
      if (state.dad.timer <= 0) {
        state.dad.status = 'warning';
        state.dad.timer = 2.2;
        sfx.knock();
        showToast(
          state.scene === 'bath'
            ? '👣 Footsteps in the hallway... Mom is checking in!'
            : state.scene === 'beach'
              ? '👣 Mom walks over with sunscreen... checking in!'
              : state.scene === 'zoo'
                ? '👣 Dad checks the zoo map... checking in!'
                : '👣 Footsteps from the kitchen... Dad is peeking in!',
          2.4
        );
      }
    } else if (state.dad.status === 'warning') {
      state.dad.timer -= dt;
      if (state.dad.timer <= 0) {
        state.dad.status = 'peeking';
        state.dad.visits++;
        state.dad.timer = 11;
      }
    } else if (state.dad.status === 'peeking') {
      state.dad.slide = Math.min(1, state.dad.slide + dt * 3.2);
      state.dad.timer -= dt;
      if (state.dad.timer <= 0 && !state.dad.dialogueOpen) {
        state.dad.status = 'leaving';
      }
    } else if (state.dad.status === 'leaving') {
      state.dad.slide = Math.max(0, state.dad.slide - dt * 2.8);
      if (state.dad.slide <= 0) {
        state.dad.status = 'away';
        state.dad.timer = 34;
      }
    }
  }
}

// ---------- Drawing ----------

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawRoomBackground() {
  // Progress through afternoon (0 = bright afternoon, 1 = golden sunset)
  const sunset = state.mode === 'freeplay' ? 0.2 : 1 - Math.max(0, state.timeLeft / (state.dayDuration || TOTAL_TIME));

  // Wall gradient
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 342);
  wallGrad.addColorStop(0, '#fdf3dc');
  wallGrad.addColorStop(1, '#f6dfb8');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, W, 342);

  // Subtle wallpaper stripes
  ctx.fillStyle = 'rgba(217, 165, 114, 0.11)';
  for (let x = 0; x < W; x += 48) {
    ctx.fillRect(x, 0, 20, 342);
  }

  // Baseboard
  ctx.fillStyle = '#fff9ec';
  ctx.fillRect(0, 330, W, 14);
  ctx.fillStyle = '#d4b48c';
  ctx.fillRect(0, 328, W, 3);

  // Hardwood floor
  const floorGrad = ctx.createLinearGradient(0, 344, 0, H);
  floorGrad.addColorStop(0, '#c68b59');
  floorGrad.addColorStop(1, '#9c6239');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 344, W, H - 344);

  // Plank lines
  ctx.strokeStyle = 'rgba(84, 44, 18, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 368; y < H; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Window with dynamic afternoon-to-sunset sky
  const wx = 248, wy = 58, ww = 186, wh = 148;
  ctx.save();
  roundRect(wx, wy, ww, wh, 12);
  ctx.clip();

  const skyGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  if (sunset < 0.55) {
    skyGrad.addColorStop(0, '#7dd3fc');
    skyGrad.addColorStop(1, '#fef08a');
  } else {
    skyGrad.addColorStop(0, '#f97316');
    skyGrad.addColorStop(0.6, '#fb7185');
    skyGrad.addColorStop(1, '#fde047');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(wx, wy, ww, wh);

  // Sun sinking gently
  const sunY = wy + 46 + sunset * 62;
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.arc(wx + 132, sunY, 22, 0, Math.PI * 2);
  ctx.fill();

  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  for (const c of state.clouds) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 16 * c.s, 0, Math.PI * 2);
    ctx.arc(c.x + 14 * c.s, c.y - 5 * c.s, 14 * c.s, 0, Math.PI * 2);
    ctx.arc(c.x + 26 * c.s, c.y, 13 * c.s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant green hills
  ctx.fillStyle = '#65a30d';
  ctx.beginPath();
  ctx.ellipse(wx + 55, wy + wh + 6, 95, 36, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#4d7c0f';
  ctx.beginPath();
  ctx.ellipse(wx + 150, wy + wh + 10, 90, 32, 0, Math.PI, 0);
  ctx.fill();
  ctx.restore();

  // Window frame & panes
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  roundRect(wx, wy, ww, wh, 12);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();

  // Warm sunbeam on floor
  ctx.save();
  ctx.fillStyle = sunset > 0.55 ? 'rgba(255, 180, 100, 0.14)' : 'rgba(255, 245, 180, 0.14)';
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.lineTo(wx + ww + 70, H);
  ctx.lineTo(wx - 40, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Framed wall art (left)
  ctx.fillStyle = '#8b5e3c';
  roundRect(78, 88, 86, 66, 8);
  ctx.fill();
  ctx.fillStyle = '#dbeafe';
  ctx.fillRect(86, 96, 70, 50);
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(86, 146);
  ctx.lineTo(112, 114);
  ctx.lineTo(136, 146);
  ctx.fill();
  ctx.fillStyle = '#60a5fa';
  ctx.beginPath();
  ctx.moveTo(116, 146);
  ctx.lineTo(140, 120);
  ctx.lineTo(156, 146);
  ctx.fill();

  // Kitchen archway (right)
  ctx.fillStyle = '#3b2f2f';
  ctx.beginPath();
  ctx.roundRect(855, 118, 90, 226, [44, 44, 0, 0]);
  ctx.fill();
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(863, 126, 74, 218, [38, 38, 0, 0]);
  ctx.fill();
  // Kitchen tile hints
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(863, 250, 74, 94);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(863, 326, 74, 18);

  // Small kitchen counter + Cookie Jar
  ctx.fillStyle = '#a16207';
  roundRect(860, 324, 80, 24, 4);
  ctx.fill();

  // Cozy Rug in center-left
  ctx.fillStyle = '#e76f51';
  ctx.beginPath();
  ctx.ellipse(340, 456, 152, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f4a261';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(340, 456, 134, 32, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawFurniture() {
  // Sofa (left)
  ctx.fillStyle = '#2a9d8f';
  roundRect(26, 308, 184, 118, 22);
  ctx.fill();
  ctx.fillStyle = '#21867a';
  roundRect(26, 368, 184, 58, 14);
  ctx.fill();
  // Sofa arms
  ctx.fillStyle = '#264653';
  roundRect(20, 344, 24, 82, 10);
  ctx.fill();
  roundRect(190, 344, 24, 82, 10);
  ctx.fill();
  // Sofa legs
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(36, 424, 12, 18);
  ctx.fillRect(186, 424, 12, 18);

  // Bookshelf (center-right)
  ctx.fillStyle = '#8d5524';
  roundRect(474, 174, 110, 174, 8);
  ctx.fill();
  ctx.fillStyle = '#6f421b';
  ctx.fillRect(482, 184, 94, 46);
  ctx.fillRect(482, 238, 94, 46);
  ctx.fillRect(482, 292, 94, 48);

  // Colorful books on bottom shelf
  const bookColors = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#f77f00'];
  bookColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(488 + i * 14, 304 + (i % 2) * 4, 11, 36 - (i % 2) * 4);
  });
  // Potted plant on top of bookshelf
  ctx.fillStyle = '#c2410c';
  roundRect(546, 152, 26, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(559, 144, 14, 0, Math.PI * 2);
  ctx.arc(549, 148, 10, 0, Math.PI * 2);
  ctx.arc(569, 148, 10, 0, Math.PI * 2);
  ctx.fill();

  // Art Bin on floor
  ctx.fillStyle = '#38bdf8';
  roundRect(ART_BIN.x, ART_BIN.y, ART_BIN.w, ART_BIN.h, 10);
  ctx.fill();
  ctx.fillStyle = '#0284c7';
  roundRect(ART_BIN.x - 4, ART_BIN.y - 4, ART_BIN.w + 8, 14, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px Fredoka, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ART BIN', ART_BIN.x + ART_BIN.w / 2, ART_BIN.y + 36);

  // Highlight Art Bin when carrying or dragging mess
  const carryingMess =
    state.kid.carrying?.kind === 'mess' || state.pointer.dragging?.type === 'mess';
  if (carryingMess) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.setLineDash([6, 4]);
    roundRect(ART_BIN.x - 6, ART_BIN.y - 8, ART_BIN.w + 12, ART_BIN.h + 12, 12);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Dinner Table
  ctx.fillStyle = '#b07d4f';
  roundRect(TABLE_RECT.x, TABLE_RECT.y, TABLE_RECT.w, 18, 6);
  ctx.fill();
  ctx.fillStyle = '#7f5539';
  ctx.fillRect(TABLE_RECT.x + 14, TABLE_RECT.y + 18, 12, 78);
  ctx.fillRect(TABLE_RECT.x + TABLE_RECT.w - 26, TABLE_RECT.y + 18, 12, 78);

  // If table mess is all cleared, show neat dinner plates!
  if (getClearedMessCount() === state.tableMess.length) {
    [728, 792].forEach((px) => {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(px, TABLE_RECT.y - 2, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }

  // Homework Notebook on left side of table
  ctx.fillStyle = state.homework.done ? '#22c55e' : '#3b82f6';
  roundRect(HOMEWORK_SPOT.x, HOMEWORK_SPOT.y, HOMEWORK_SPOT.w, HOMEWORK_SPOT.h, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(HOMEWORK_SPOT.x + 6, HOMEWORK_SPOT.y + 5, 30, 4);
  ctx.fillRect(HOMEWORK_SPOT.x + 6, HOMEWORK_SPOT.y + 13, 22, 4);
  if (state.homework.done) {
    ctx.font = '16px system-ui';
    ctx.fillText('⭐', HOMEWORK_SPOT.x + 36, HOMEWORK_SPOT.y + 6);
  }

  // Cookie Jar on kitchen counter
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  roundRect(COOKIE_JAR.x + 6, COOKIE_JAR.y + 10, 34, 36, 10);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Cookies inside jar
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.arc(COOKIE_JAR.x + 18, COOKIE_JAR.y + 34, 7, 0, Math.PI * 2);
  ctx.arc(COOKIE_JAR.x + 29, COOKIE_JAR.y + 32, 7, 0, Math.PI * 2);
  ctx.arc(COOKIE_JAR.x + 23, COOKIE_JAR.y + 23, 7, 0, Math.PI * 2);
  ctx.fill();
  // Lid
  ctx.fillStyle = '#ef4444';
  roundRect(COOKIE_JAR.x + 4, COOKIE_JAR.y + 4, 38, 10, 5);
  ctx.fill();
}

function drawFort() {
  const placed = Object.fromEntries(state.fortPieces.map((p) => [p.id, p]));
  const carryingFort =
    state.kid.carrying?.kind === 'fort' || state.pointer.dragging?.type === 'fortPiece';

  // Dashed build guide if not finished or currently carrying a fort piece
  if (getPlacedFortCount() === 0 || carryingFort) {
    ctx.save();
    ctx.strokeStyle = carryingFort ? '#fde047' : 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = carryingFort ? 4 : 3;
    ctx.setLineDash([10, 7]);
    roundRect(FORT_ZONE.x, FORT_ZONE.y + 32, FORT_ZONE.w, FORT_ZONE.h - 32, 24);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
    roundRect(FORT_ZONE.x + 36, FORT_ZONE.y + 10, 158, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    ctx.font = 'bold 13px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      carryingFort ? 'Drop piece on Fort!' : '⛺ Build Fort HQ Here!',
      FORT_ZONE.x + 115,
      FORT_ZONE.y + 29
    );
    ctx.restore();
  }

  // 1. Dining Chair support wall (right side of fort)
  if (placed.chair.placed) {
    const s = 1 + placed.chair.bounce * 0.12;
    ctx.save();
    ctx.translate(422, 444);
    ctx.scale(s, s);
    ctx.fillStyle = '#9c6644';
    roundRect(-22, -96, 12, 96, 4);
    ctx.fill();
    roundRect(-22, -48, 44, 12, 4);
    ctx.fill();
    ctx.fillRect(10, -40, 10, 40);
    ctx.restore();
  }

  // 2. Starry Blanket Roof (dramatic draped canopy!)
  if (placed.blanket.placed) {
    const s = 1 + placed.blanket.bounce * 0.1;
    ctx.save();
    ctx.translate(335, 355);
    ctx.scale(s, s);
    // Cozy dark interior
    ctx.fillStyle = state.kid.inFort || placed.lights.placed ? '#2e1f47' : '#1e1b3a';
    ctx.beginPath();
    ctx.moveTo(-112, 90);
    ctx.quadraticCurveTo(-85, -80, 0, -92);
    ctx.quadraticCurveTo(95, -75, 110, 90);
    ctx.closePath();
    ctx.fill();

    // Warm interior lantern glow if kid is inside or lights are up
    if (state.kid.inFort || placed.lights.placed) {
      const glow = ctx.createRadialGradient(0, 25, 10, 0, 25, 95);
      glow.addColorStop(0, 'rgba(255, 224, 130, 0.55)');
      glow.addColorStop(1, 'rgba(255, 224, 130, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 25, 95, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outer starry blanket canopy
    ctx.fillStyle = '#5e60ce';
    ctx.beginPath();
    ctx.moveTo(-125, 86);
    ctx.quadraticCurveTo(-92, -92, 0, -104);
    ctx.quadraticCurveTo(100, -86, 122, 86);
    ctx.lineTo(86, 86);
    ctx.quadraticCurveTo(60, -35, 0, -42);
    ctx.quadraticCurveTo(-60, -35, -86, 86);
    ctx.closePath();
    ctx.fill();

    // Gold stars on blanket
    ctx.fillStyle = '#ffd166';
    [
      [-72, -20], [-42, -62], [8, -76], [56, -54], [78, -8], [-88, 32], [88, 38],
    ].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // 3. Sofa Cushions inside fort floor
  if (placed.cushions.placed) {
    const s = 1 + placed.cushions.bounce * 0.14;
    ctx.save();
    ctx.translate(335, 434);
    ctx.scale(s, s);
    ctx.fillStyle = '#e07a5f';
    roundRect(-72, -16, 66, 26, 12);
    ctx.fill();
    ctx.fillStyle = '#f2cc8f';
    roundRect(-12, -20, 68, 28, 12);
    ctx.fill();
    ctx.restore();
  }

  // Kid peeking out if inside fort!
  if (state.kid.inFort) {
    drawKid(FORT_ZONE.x + 110, FLOOR_Y + 4, true);
  }

  // 4. Fairy Lights string across entrance
  if (placed.lights.placed) {
    ctx.save();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(232, 342);
    ctx.quadraticCurveTo(335, 295, 438, 342);
    ctx.stroke();

    const bulbColors = ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#fb923c', '#fde047', '#c084fc'];
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const bx = 232 + t * 206;
      const by = 342 - Math.sin(t * Math.PI) * 26;
      const pulse = 0.75 + Math.sin(state.lightsFlicker + i) * 0.25;
      ctx.fillStyle = bulbColors[i];
      ctx.globalAlpha = 0.35 * pulse;
      ctx.beginPath();
      ctx.arc(bx, by, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Dino Plushie Guard
  if (placed.plushie.placed) {
    drawDinoPlushie(252, 404, 1 + placed.plushie.bounce * 0.15);
  }

  // 6. Secret Cardboard Sign
  if (placed.sign.placed) {
    const s = 1 + placed.sign.bounce * 0.14;
    ctx.save();
    ctx.translate(335, 272);
    ctx.rotate(-0.04);
    ctx.scale(s, s);
    ctx.fillStyle = '#f4a261';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 3;
    roundRect(-48, -18, 96, 34, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#264653';
    ctx.font = 'bold 14px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FORT HQ ★', 0, 4);
    ctx.restore();
  }
}

function drawDinoPlushie(x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2ec4b6';
  roundRect(-14, -4, 28, 30, 12);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -10, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cbf3f0';
  ctx.beginPath();
  ctx.ellipse(0, 10, 8, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cute eyes
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-5, -12, 2.3, 0, Math.PI * 2);
  ctx.arc(5, -12, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLooseItems() {
  // Unplaced fort pieces
  for (const p of state.fortPieces) {
    if (p.placed) continue;
    if (state.kid.carrying?.item === p) continue;
    if (state.pointer.dragging?.item === p && state.pointer.dragging.moved) continue;
    drawFortPieceIcon(p, p.x, p.y);
  }

  // Uncleared table mess
  for (const m of state.tableMess) {
    if (m.cleared) continue;
    if (state.pointer.dragging?.item === m && state.pointer.dragging.moved) continue;
    drawMessIcon(m, m.x, m.y);
  }
}

function drawFortPieceIcon(p, x, y) {
  ctx.save();
  if (p.id === 'cushions') {
    ctx.fillStyle = p.color;
    roundRect(x, y, p.w, p.h, 12);
    ctx.fill();
    ctx.fillStyle = p.accent;
    roundRect(x + 8, y - 10, p.w - 16, 20, 9);
    ctx.fill();
  } else if (p.id === 'chair') {
    ctx.fillStyle = p.color;
    roundRect(x, y, 10, p.h, 3);
    ctx.fill();
    roundRect(x, y + 26, p.w, 10, 3);
    ctx.fill();
    ctx.fillRect(x + p.w - 10, y + 32, 8, 26);
  } else if (p.id === 'blanket') {
    ctx.fillStyle = p.color;
    roundRect(x, y, p.w, p.h, 10);
    ctx.fill();
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.arc(x + 16, y + 14, 4, 0, Math.PI * 2);
    ctx.arc(x + 36, y + 10, 3.5, 0, Math.PI * 2);
    ctx.arc(x + 48, y + 20, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.id === 'lights') {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 14);
    ctx.quadraticCurveTo(x + 24, y + 4, x + 44, y + 14);
    ctx.stroke();
    ['#fde047', '#f472b6', '#38bdf8', '#4ade80'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x + 8 + i * 11, y + 14, 5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (p.id === 'plushie') {
    drawDinoPlushie(x + 20, y + 18, 0.85);
  } else if (p.id === 'sign') {
    ctx.fillStyle = p.color;
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 2;
    roundRect(x, y, p.w, p.h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.accent;
    ctx.font = 'bold 10px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FORT HQ', x + p.w / 2, y + 20);
  }
  ctx.restore();
}

function drawMessIcon(m, x, y) {
  ctx.save();
  if (m.id === 'markers') {
    ['#ef476f', '#06d6a0', '#ffd166'].forEach((c, i) => {
      ctx.save();
      ctx.translate(x + (i - 1) * 9, y);
      ctx.rotate((i - 1) * 0.25);
      ctx.fillStyle = c;
      roundRect(-4, -14, 8, 22, 3);
      ctx.fill();
      ctx.restore();
    });
  } else if (m.id === 'sketchbook') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#118ab2';
    ctx.lineWidth = 2.5;
    roundRect(x - 16, y - 10, 32, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef476f';
    ctx.beginPath();
    ctx.arc(x, y + 1, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (m.id === 'glitter') {
    ctx.fillStyle = '#ffd166';
    roundRect(x - 8, y - 14, 16, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#ef476f';
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 14);
    ctx.lineTo(x, y - 24);
    ctx.lineTo(x + 5, y - 14);
    ctx.fill();
  }
  ctx.restore();
}

function drawKid(x, y, peekingOnly = false) {
  const k = state.kidPreset;
  const bob = Math.abs(Math.sin(state.kid.walkPhase)) * 5;
  const swing = Math.sin(state.kid.walkPhase) * 8;
  const headY = peekingOnly ? -32 : -72;

  ctx.save();
  ctx.translate(x, y - bob);

  // Back hair layer (drawn behind body & head)
  ctx.fillStyle = k.hair;
  if (k.hairStyle === 'long') {
    roundRect(-23, headY - 8, 46, 46, 18);
    ctx.fill();
  } else if (k.hairStyle === 'pigtails') {
    // Left & right pigtails
    ctx.beginPath();
    ctx.ellipse(-25, headY + 4, 8, 16, 0.25, 0, Math.PI * 2);
    ctx.ellipse(25, headY + 4, 8, 16, -0.25, 0, Math.PI * 2);
    ctx.fill();
    // Hair ties
    ctx.fillStyle = k.hairAccent || '#fde047';
    ctx.beginPath();
    ctx.arc(-20, headY - 6, 4.5, 0, Math.PI * 2);
    ctx.arc(20, headY - 6, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (k.hairStyle === 'puffs') {
    ctx.beginPath();
    ctx.arc(-21, headY - 14, 12, 0, Math.PI * 2);
    ctx.arc(21, headY - 14, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = k.hairAccent || '#38bdf8';
    ctx.beginPath();
    ctx.arc(-16, headY - 10, 4.5, 0, Math.PI * 2);
    ctx.arc(16, headY - 10, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!peekingOnly) {
    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 6 + bob, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Speed boost aura
    if (state.kid.boostTimer > 0) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -34, 34, 0, Math.PI * 2);
      ctx.stroke();
    }

    const wearingPjs = state.outfitMode === 'pajamas';

    // Legs
    ctx.strokeStyle = wearingPjs
      ? '#312e81'
      : k.outfit === 'dress' || k.outfit === 'skirt'
        ? k.skin
        : k.pants;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, -22);
    ctx.lineTo(-7 - swing, 0);
    ctx.moveTo(7, -22);
    ctx.lineTo(7 + swing, 0);
    ctx.stroke();

    // Shoes (or cozy slippers in PJs)
    ctx.fillStyle = wearingPjs ? '#f472b6' : '#1e293b';
    ctx.beginPath();
    ctx.ellipse(-7 - swing, 2, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(7 + swing, 2, 6, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outfit torso
    if (wearingPjs) {
      ctx.fillStyle = '#312e81';
      roundRect(-18, -56, 36, 38, 12);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      [[-8, -44], [7, -38], [-3, -28], [10, -48]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (k.outfit === 'dress') {
      ctx.fillStyle = k.hoodie;
      ctx.beginPath();
      ctx.moveTo(-14, -56);
      ctx.lineTo(14, -56);
      ctx.lineTo(24, -14);
      ctx.lineTo(-24, -14);
      ctx.closePath();
      ctx.fill();
      // Waist ribbon
      ctx.fillStyle = k.hairAccent || '#f472b6';
      ctx.fillRect(-17, -38, 34, 6);
    } else if (k.outfit === 'skirt') {
      ctx.fillStyle = k.hoodie;
      roundRect(-16, -56, 32, 24, 10);
      ctx.fill();
      ctx.fillStyle = k.pants;
      ctx.beginPath();
      ctx.moveTo(-16, -34);
      ctx.lineTo(16, -34);
      ctx.lineTo(23, -15);
      ctx.lineTo(-23, -15);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = k.hoodie;
      roundRect(-18, -56, 36, 38, 12);
      ctx.fill();
      // Hoodie pocket
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      roundRect(-10, -34, 20, 12, 5);
      ctx.fill();
    }
  }

  // Head
  ctx.fillStyle = k.skin;
  ctx.beginPath();
  ctx.arc(0, headY, 20, 0, Math.PI * 2);
  ctx.fill();

  // Front hair cap & style details
  ctx.fillStyle = k.hair;
  ctx.beginPath();
  ctx.arc(0, headY - 4, 21, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();

  if (k.hairStyle === 'long') {
    // Swept bangs + headband bow
    ctx.beginPath();
    ctx.arc(-13, headY - 7, 8, 0, Math.PI * 2);
    ctx.arc(13, headY - 7, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = k.hairAccent || '#f472b6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, headY - 4, 19, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    // Little bow on right
    ctx.fillStyle = k.hairAccent || '#f472b6';
    ctx.beginPath();
    ctx.arc(13, headY - 19, 4.5, 0, Math.PI * 2);
    ctx.arc(19, headY - 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (k.hairStyle === 'curly') {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(i * 8, headY - 17 + Math.abs(i) * 2, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (k.hairStyle === 'spiky') {
    ctx.beginPath();
    ctx.moveTo(-16, headY - 14);
    ctx.lineTo(-10, headY - 28);
    ctx.lineTo(-3, headY - 17);
    ctx.lineTo(3, headY - 30);
    ctx.lineTo(9, headY - 17);
    ctx.lineTo(16, headY - 26);
    ctx.lineTo(18, headY - 12);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(-14, headY - 6, 8, 0, Math.PI * 2);
    ctx.arc(14, headY - 6, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyes & smile
  const dir = peekingOnly ? 0 : state.kid.facing * 4;
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(-6 + dir, headY + 1, 2.7, 0, Math.PI * 2);
  ctx.arc(6 + dir, headY + 1, 2.7, 0, Math.PI * 2);
  ctx.fill();
  // Cute eyelashes for girl presets
  if (k.gender === 'girl') {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-8 + dir, headY - 1);
    ctx.lineTo(-10.5 + dir, headY - 3);
    ctx.moveTo(8 + dir, headY - 1);
    ctx.lineTo(10.5 + dir, headY - 3);
    ctx.stroke();
  }
  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.42)';
  ctx.beginPath();
  ctx.arc(-11 + dir, headY + 6, 3.5, 0, Math.PI * 2);
  ctx.arc(11 + dir, headY + 6, 3.5, 0, Math.PI * 2);
  ctx.fill();
  // Smile
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(dir, headY + 5, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Carried item held happily overhead
  if (!peekingOnly && state.kid.carrying) {
    const c = state.kid.carrying;
    if (c.kind === 'fort') {
      drawFortPieceIcon(c.item, -c.item.w / 2, -124);
    } else {
      drawMessIcon(c.item, 0, -108);
    }
  }

  ctx.restore();
}

function drawPet() {
  const pet = state.pet;
  const preset = state.petPreset;
  const bob = pet.waitTimer > 0 ? Math.sin(state.elapsed * 3) * 1.5 : Math.abs(Math.sin(pet.walkPhase)) * 4;

  ctx.save();
  ctx.translate(pet.x, pet.y - bob);
  ctx.scale(pet.facing, 1);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tail
  ctx.strokeStyle = preset.color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -10);
  ctx.quadraticCurveTo(-28, -22 + Math.sin(state.elapsed * 6) * 5, -22, -30);
  ctx.stroke();

  // Body
  ctx.fillStyle = preset.color;
  roundRect(-16, -20, 32, 22, 10);
  ctx.fill();

  // Head
  ctx.beginPath();
  ctx.arc(14, -22, 12, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  if (preset.type === 'cat') {
    ctx.beginPath();
    ctx.moveTo(6, -30);
    ctx.lineTo(10, -40);
    ctx.lineTo(14, -31);
    ctx.moveTo(16, -31);
    ctx.lineTo(22, -40);
    ctx.lineTo(24, -29);
    ctx.fill();
  } else {
    // Floppy puppy ears
    ctx.fillStyle = '#78350f';
    roundRect(4, -28, 7, 14, 4);
    ctx.fill();
    roundRect(20, -28, 7, 14, 4);
    ctx.fill();
  }

  // Belly patch
  ctx.fillStyle = preset.accent;
  ctx.beginPath();
  ctx.ellipse(2, -8, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Face
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(18, -24, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.arc(23, -21, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Floating "Zzz" if napping in fort
  if (pet.inFort) {
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 14px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('zZz', pet.x + 14, pet.y - 42 - Math.sin(state.elapsed * 2) * 4);
  }
}

function drawDad() {
  if (state.dad.slide <= 0.01) return;
  const x = 935 - state.dad.slide * 48;
  const y = 266;
  const tone = state.parentTone || { skin: '#f1c27d', hair: '#4a2e1f' };

  ctx.save();
  ctx.translate(x, y);

  // Shirt
  ctx.fillStyle = '#1d4ed8';
  roundRect(-22, -4, 44, 72, 14);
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
  // Glasses & friendly smile
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.strokeRect(-14, -29, 10, 8);
  ctx.strokeRect(-1, -29, 10, 8);
  ctx.beginPath();
  ctx.arc(-3, -16, 6, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Clickable speech prompt above Dad
  if (state.dad.status === 'peeking' && !state.dad.dialogueOpen) {
    const bob = Math.sin(state.elapsed * 5) * 4;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    roundRect(-78, -86 + bob, 98, 34, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 13px Fredoka, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hey kiddo! 👋', -29, -65 + bob);
  }

  ctx.restore();
}

function drawParticlesAndOverlay() {
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    if (p.kind === 'heart') {
      ctx.font = `${p.size + 6}px system-ui`;
      ctx.fillText('💖', p.x, p.y);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Dragged item under cursor
  if (state.pointer.dragging?.moved) {
    const d = state.pointer.dragging;
    ctx.save();
    ctx.globalAlpha = 0.92;
    if (d.type === 'fortPiece') {
      drawFortPieceIcon(d.item, state.pointer.x - d.item.w / 2, state.pointer.y - d.item.h / 2);
    } else if (d.type === 'bathToy') {
      drawBathToyIcon(ctx, d.item, state.pointer.x - d.item.w / 2, state.pointer.y - d.item.h / 2);
    } else if (d.type === 'bedToy') {
      drawBedToyIcon(ctx, d.item, state.pointer.x - d.item.w / 2, state.pointer.y - d.item.h / 2);
    } else {
      drawMessIcon(d.item, state.pointer.x, state.pointer.y);
    }
    ctx.restore();
  }

  // Hover tooltip pill
  if (state.hoverLabel && !state.paused && !state.transition && state.mode !== 'title') {
    ctx.save();
    ctx.font = 'bold 14px Fredoka, system-ui, sans-serif';
    const tw = ctx.measureText(state.hoverLabel).width + 22;
    const tx = Math.max(12, Math.min(W - tw - 12, state.pointer.x - tw / 2));
    const ty = Math.max(16, state.pointer.y - 42);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    roundRect(tx, ty, tw, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    ctx.textAlign = 'center';
    ctx.fillText(state.hoverLabel, tx + tw / 2, ty + 20);
    ctx.restore();
  }

  drawCarOverlay(ctx);

  // Cozy room transition curtain overlay
  if (state.transition && state.transition.alpha > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(30, 27, 75, ${state.transition.alpha})`;
    ctx.fillRect(0, 0, W, H);
    if (state.transition.alpha > 0.35) {
      ctx.globalAlpha = Math.min(1, (state.transition.alpha - 0.35) / 0.5);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 30px Fredoka, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.transition.label, W / 2, H / 2);
    }
    ctx.restore();
  }
}

function render() {
  ctx.clearRect(0, 0, W, H);
  if (state.scene === 'bath') {
    drawBathScene(ctx, state, drawKid, drawPet);
    drawParticlesAndOverlay();
    return;
  }
  if (state.scene === 'bed') {
    drawBedScene(ctx, state, drawKid, drawPet);
    drawParticlesAndOverlay();
    return;
  }
  if (state.scene === 'playground') {
    drawPlaygroundScene(ctx, state, W, H, drawKid, drawPet);
    drawParticlesAndOverlay();
    return;
  }
  if (state.scene === 'school') {
    drawSchoolScene(ctx, state, W, H, drawKid, drawPet);
    drawParticlesAndOverlay();
    return;
  }
  if (state.scene === 'beach') {
    drawBeachScene(ctx, state, W, H, drawKid, drawPet);
    drawDad();
    drawParticlesAndOverlay();
    return;
  }
  if (state.scene === 'zoo') {
    drawZooScene(ctx, state, W, H, drawKid, drawPet);
    drawDad();
    drawParticlesAndOverlay();
    return;
  }
  drawRoomBackground();
  drawFurniture();
  drawFort();
  drawLooseItems();
  drawDad();
  drawPet();
  if (!state.kid.inFort) {
    drawKid(state.kid.x, state.kid.y, false);
  }
  drawParticlesAndOverlay();
}

// ---------- Setup Pickers & Buttons ----------

function initPickers() {
  if (ui.titleDesc) ui.titleDesc.textContent = getDayPack().blurb;

  if (ui.dayPicker) {
    ui.dayPicker.replaceChildren();
    DAY_PACKS.forEach((pack) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'picker-chip day-picker-chip' + (state.dayPackId === pack.id ? ' active' : '');
      btn.textContent = `${pack.emoji} ${pack.title}`;
      btn.title = pack.blurb;
      btn.addEventListener('click', () => {
        sfx.pickup();
        selectDayPack(pack);
      });
      ui.dayPicker.append(btn);
    });
  }

  ui.scenePicker.replaceChildren();
  const pickerScenes = state.mode === 'freeplay' ? SCENES : getDayScenes();
  pickerScenes.forEach((sc) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'picker-chip' + (state.scene === sc.id ? ' active' : '');
    btn.textContent = `${sc.label} (${sc.room})`;
    btn.addEventListener('click', () => {
      state.scene = sc.id;
      sfx.pickup();
      initPickers();
      updateHud();
    });
    ui.scenePicker.append(btn);
  });

  ui.kidPicker.replaceChildren();
  KID_PRESETS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'picker-chip' + (state.kidPreset.id === preset.id ? ' active' : '');
    const icon = preset.gender === 'girl' ? '👧' : '👦';
    btn.innerHTML = `<span class="swatch" style="background:${preset.hoodie}"></span>${icon} ${preset.name}`;
    btn.addEventListener('click', () => {
      state.kidPreset = preset;
      sfx.pickup();
      initPickers();
    });
    ui.kidPicker.append(btn);
  });

  ui.petPicker.replaceChildren();
  PET_PRESETS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'picker-chip' + (state.petPreset.id === preset.id ? ' active' : '');
    btn.innerHTML = `<span class="swatch" style="background:${preset.color}"></span>${preset.name} (${preset.label})`;
    btn.addEventListener('click', () => {
      state.petPreset = preset;
      sfx.purr();
      initPickers();
    });
    ui.petPicker.append(btn);
  });

  ui.backpackPicker.replaceChildren();
  BACKPACK_COLORS.forEach((c) => {
    const item = document.createElement('div');
    item.className = 'picker-item';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'picker-swatch' + (state.backpackColor.id === c.id ? ' selected' : '');
    btn.style.background = c.color;
    btn.title = c.name;
    btn.addEventListener('click', () => {
      state.backpackColor = c;
      if (state.bed) state.bed.backpackColor = c;
      sfx.pickup();
      initPickers();
    });
    const name = document.createElement('span');
    name.className = 'picker-name';
    name.textContent = c.name;
    item.append(btn, name);
    ui.backpackPicker.append(item);
  });
}

if (ui.btnDayplan) ui.btnDayplan.addEventListener('click', openDayPlan);
if (ui.btnDayplanClose) ui.btnDayplanClose.addEventListener('click', closeDayPlan);
if (ui.btnDayplanNext) ui.btnDayplanNext.addEventListener('click', () => { advanceDayPlan(); });
if (ui.btnDayplanSkip) ui.btnDayplanSkip.addEventListener('click', () => { advanceDayPlan(true); });

ui.btnStart.addEventListener('click', () => {
  sfx.sparkle();
  state.scene = getDayPack().startScene;
  resetGame('playing');
});

ui.btnFreePlay.addEventListener('click', () => {
  sfx.sparkle();
  resetGame('freeplay');
});

ui.btnScene.addEventListener('click', () => {
  const destination = nextScene().id;
  if (state.mode === 'title' || state.mode === 'ended') {
    state.scene = destination;
    sfx.sparkle();
    resetGame(state.mode === 'freeplay' ? 'freeplay' : 'playing');
    initPickers();
  } else {
    startSceneTransition(destination);
  }
});

ui.btnSound.addEventListener('click', () => {
  const muted = sfx.toggleMute();
  ui.btnSound.textContent = muted ? '🔇' : '🔊';
  ui.btnSound.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
});

ui.btnRing.addEventListener('click', () => {
  if (!(state.mode === 'playing' || state.mode === 'freeplay')) return;
  if (state.scene === 'fort') {
    if (!state.breakfast?.done) { openMealSequence('breakfast'); return; }
    if (!state.dinner?.done) { openDinnerSequence(); return; }
    finishAfternoon();
    return;
  }
  if (state.scene === 'school') {
    if (!state.lunch?.done) { openMealSequence('lunch'); return; }
    startCarDrive('fort');
    return;
  }
  if (state.scene === 'playground') {
    startCarDrive('fort');
    return;
  }
  if (state.scene === 'beach') {
    if (!state.beach.picnicDone) { openBeachPicnic(); return; }
    startCarDrive('fort');
    return;
  }
  if (state.scene === 'zoo') {
    if (!state.zoo.picnicDone) { openZooPicnic(); return; }
    startCarDrive('fort');
    return;
  }
  finishAfternoon();
});

ui.btnRestart.addEventListener('click', () => {
  ui.titleModal.hidden = false;
  state.paused = true;
  initPickers();
});

ui.btnEndFree.addEventListener('click', () => {
  ui.endModal.hidden = true;
  state.mode = 'freeplay';
  state.paused = false;
  updateDayPlanUI();
  updateHud();
  showToast('Free Play unlocked! Keep hanging out in Fort HQ!', 2.6);
});

ui.btnEndAgain.addEventListener('click', () => {
  state.scene = getDayPack().startScene;
  resetGame('playing');
});

// Initialize preview state behind title overlay
state.fortPieces = FORT_PIECES.map((p) => ({ ...p, x: p.startX, y: p.startY, placed: false, bounce: 0 }));
state.tableMess = TABLE_MESS.map((m) => ({ ...m, cleared: false }));
initPickers();
updateHud();

// ---------- Guided tour / control API ----------

function buildWwydTourSteps() {
  return [
    {
      label: 'start-day',
      run() {
        const pack = DAY_PACKS.find((item) => item.id === 'school-day') || DAY_PACKS[0];
        if (pack) selectDayPack(pack);
        state.scene = 'fort';
        resetGame('playing');
        state.activeDayId = 'wake';
        state.pendingDayEntry = false;
        updateDayPlanUI();
        updateHud();
        dispatchWwydEvent({
          type: 'state',
          label: 'day-started',
          dayPackId: state.dayPackId,
          scene: state.scene
        });
      }
    },
    {
      label: 'pet-buddy',
      run() {
        petThePet();
      }
    },
    {
      label: 'tidy-table',
      run() {
        const item = state.tableMess.find((entry) => !entry.cleared);
        if (item) clearMessItem(item);
      }
    },
    {
      label: 'build-fort',
      run() {
        const piece = state.fortPieces.find((entry) => !entry.placed);
        if (piece) placeFortPiece(piece);
      }
    },
    {
      label: 'build-fort-more',
      run() {
        const piece = state.fortPieces.find((entry) => !entry.placed);
        if (piece) placeFortPiece(piece);
      }
    },
    {
      label: 'advance-day-plan',
      run() {
        for (const step of state.dayPlan.slice(0, 3)) {
          if (step.status === 'todo') step.status = 'done';
        }
        const next = state.dayPlan.find((step) => step.status === 'todo');
        state.activeDayId = next?.id ?? null;
        state.pendingDayEntry = false;
        updateDayPlanUI();
        updateHud();
        dispatchWwydEvent({
          type: 'state',
          label: 'day-plan-advanced',
          done: state.dayPlan.filter((step) => step.status === 'done').length,
          total: state.dayPlan.length
        });
      }
    },
    {
      label: 'show-day-plan',
      run() {
        openDayPlan();
      }
    },
    {
      label: 'close-day-plan',
      run() {
        closeDayPlan();
      }
    },
    {
      label: 'cozy-score',
      run() {
        dispatchWwydEvent({
          type: 'score',
          label: 'cozy',
          score: getCozyScore(),
          fortPlaced: getPlacedFortCount(),
          messCleared: getClearedMessCount()
        });
      }
    }
  ];
}

function wwydTourCleanup() {
  if (ui.dayplanModal && !ui.dayplanModal.hidden) closeDayPlan();
  if (ui.dadPopup) ui.dadPopup.hidden = true;
  if (state.dad) state.dad.dialogueOpen = false;
  if (state.mode !== 'title' && state.mode !== 'ended') state.paused = false;
}

const tourController = createTourController({
  steps: buildWwydTourSteps(),
  intervalMs: 900,
  dispatch: dispatchWwydEvent,
  onStop: wwydTourCleanup
});

function getWwydControlState() {
  const pack = getDayPack();
  return {
    game: 'wwyd',
    version: 1,
    tour: tourController.getState(),
    state: {
      mode: state.mode,
      scene: state.scene,
      paused: state.paused,
      dayPackId: pack?.id || state.dayPackId,
      dayPackTitle: pack?.title || '',
      activeStepId: state.activeDayId,
      dayPlan: state.dayPlan.map((step) => ({
        id: step.id,
        label: step.label,
        scene: step.scene || null,
        kind: step.kind || null,
        status: step.status
      })),
      cozyScore: getCozyScore(),
      fort: { placed: getPlacedFortCount(), total: state.fortPieces.length },
      table: { cleared: getClearedMessCount(), total: state.tableMess.length },
      homework: {
        solved: state.homework.solved,
        total: state.homework.total,
        done: state.homework.done
      },
      bath: {
        teethBrushed: Boolean(state.bath?.teethBrushed),
        bubblesPopped: state.bath?.bubblesPopped || 0
      },
      pet: { name: state.petPreset?.name || '', pets: state.pet.happyCount },
      cookies: state.cookiesEaten
    }
  };
}

const wwydControl = {
  getState() {
    return JSON.parse(JSON.stringify(getWwydControlState()));
  },
  startTour() {
    return tourController.start();
  },
  stopTour() {
    return tourController.stop('api');
  },
  restart() {
    tourController.stop('restart');
    return tourController.start();
  }
};

window.wwyd = {
  version: 1,
  control: wwydControl
};

window.addEventListener('keydown', (event) => {
  if (event.isTrusted && tourController.isActive()) tourController.stop('user-input');
}, true);
window.addEventListener('pointerdown', (event) => {
  if (event.isTrusted && tourController.isActive()) tourController.stop('user-input');
}, true);

// Small debug hook for local smoke tests; does nothing unless ?debug is present.
if (new URLSearchParams(location.search).has('debug')) {
  window.__wwyd = {
    state,
    getDayPack,
    selectDayPack,
    buildSandcastle,
    splashInWaves,
    collectShell,
    visitZooAnimal,
    visitPettingZoo,
    rideZooTrain,
    markDayStepDone,
    resetGame,
    startCarDrive,
    startSceneTransition,
    enterDayStep,
    advanceDayPlan,
    updateCar,
    openMealSequence,
    updateHud,
    updateDayPlanUI,
  };
}

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  update(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
