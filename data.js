// Game data for After School: Blanket Fort HQ

export const KID_PRESETS = [
  {
    id: 'maya',
    name: 'Maya',
    gender: 'girl',
    hairStyle: 'long',
    outfit: 'dress',
    hair: '#4a2e1f',
    hairAccent: '#f472b6',
    skin: '#f3c49d',
    hoodie: '#ff6b6b',
    pants: '#475569',
  },
  {
    id: 'chloe',
    name: 'Chloe',
    gender: 'girl',
    hairStyle: 'pigtails',
    outfit: 'skirt',
    hair: '#854d0e',
    hairAccent: '#fde047',
    skin: '#fbd3b6',
    hoodie: '#a855f7',
    pants: '#ec4899',
  },
  {
    id: 'zara',
    name: 'Zara',
    gender: 'girl',
    hairStyle: 'puffs',
    outfit: 'skirt',
    hair: '#1f2937',
    hairAccent: '#38bdf8',
    skin: '#8d5524',
    hoodie: '#14b8a6',
    pants: '#f59e0b',
  },
  {
    id: 'leo',
    name: 'Leo',
    gender: 'boy',
    hairStyle: 'short',
    outfit: 'hoodie',
    hair: '#1f2937',
    hairAccent: '#38bdf8',
    skin: '#c68652',
    hoodie: '#38bdf8',
    pants: '#334155',
  },
  {
    id: 'sam',
    name: 'Sam',
    gender: 'boy',
    hairStyle: 'curly',
    outfit: 'hoodie',
    hair: '#b45309',
    hairAccent: '#34d399',
    skin: '#fbd3b6',
    hoodie: '#34d399',
    pants: '#475569',
  },
  {
    id: 'noah',
    name: 'Noah',
    gender: 'boy',
    hairStyle: 'spiky',
    outfit: 'hoodie',
    hair: '#3b2416',
    hairAccent: '#f59e0b',
    skin: '#f3c49d',
    hoodie: '#f59e0b',
    pants: '#1e293b',
  },
];

export const PET_PRESETS = [
  { id: 'mochi', name: 'Mochi', type: 'cat', color: '#f59e0b', accent: '#fef3c7', label: 'Orange Cat' },
  { id: 'oreo', name: 'Oreo', type: 'cat', color: '#1f2937', accent: '#f8fafc', label: 'Tuxedo Cat' },
  { id: 'biscuit', name: 'Biscuit', type: 'dog', color: '#c08457', accent: '#fef3c7', label: 'Cozy Pup' },
];

export const PARENT_TONES = [
  { skin: '#fbd3b6', hair: '#6b4226' },
  { skin: '#f1c27d', hair: '#4a2e1f' },
  { skin: '#d89b68', hair: '#2c1b12' },
  { skin: '#a86b3e', hair: '#1f1712' },
  { skin: '#7c4a2d', hair: '#18181b' },
];

// Pieces the player gathers/drags around the room to build their Blanket Fort
export const FORT_PIECES = [
  {
    id: 'cushions',
    label: 'Sofa Cushions',
    hint: 'Grab the squishy cushions from the sofa!',
    startX: 118,
    startY: 368,
    w: 58,
    h: 34,
    cozy: 18,
    color: '#e07a5f',
    accent: '#f2cc8f',
  },
  {
    id: 'chair',
    label: 'Dining Chair',
    hint: 'Borrow a chair from the table for a fort wall!',
    startX: 655,
    startY: 392,
    w: 44,
    h: 58,
    cozy: 16,
    color: '#9c6644',
    accent: '#ddb892',
  },
  {
    id: 'blanket',
    label: 'Starry Blanket',
    hint: 'Drape the starry blanket over the top!',
    startX: 175,
    startY: 342,
    w: 62,
    h: 30,
    cozy: 22,
    color: '#5e60ce',
    accent: '#ffd166',
  },
  {
    id: 'lights',
    label: 'Fairy Lights',
    hint: 'Grab the fairy lights from the bookshelf!',
    startX: 492,
    startY: 228,
    w: 48,
    h: 28,
    cozy: 20,
    color: '#ffd166',
    accent: '#fff3b0',
  },
  {
    id: 'plushie',
    label: 'Dino Guard',
    hint: 'Put the plushie dino on fort guard duty!',
    startX: 548,
    startY: 288,
    w: 40,
    h: 42,
    cozy: 14,
    color: '#2ec4b6',
    accent: '#cbf3f0',
  },
  {
    id: 'sign',
    label: 'Secret Sign',
    hint: 'Hang the "FORT HQ" sign on the entrance!',
    startX: 498,
    startY: 192,
    w: 50,
    h: 30,
    cozy: 10,
    color: '#f4a261',
    accent: '#264653',
  },
];

// Art supplies scattered on the dinner table that need to go into the Art Bin
export const TABLE_MESS = [
  { id: 'markers', label: 'Markers', x: 744, y: 342, color: '#ef476f' },
  { id: 'sketchbook', label: 'Sketchbook', x: 786, y: 344, color: '#118ab2' },
  { id: 'glitter', label: 'Glitter Glue', x: 826, y: 342, color: '#ffd166' },
];

// Age-appropriate (8-10 yr old) quick homework challenges
export const HOMEWORK_QUESTIONS = [
  {
    subject: 'Math Puzzle',
    prompt: 'You want 4 pillows for each of your 3 fort rooms. How many pillows total?',
    choices: ['7 pillows', '12 pillows', '14 pillows', '16 pillows'],
    answer: 1,
    hint: 'Think 3 groups of 4: 4 + 4 + 4!',
  },
  {
    subject: 'Word Riddle',
    prompt: 'What has keys that open no locks, space but no room, and lets you enter without going inside?',
    choices: ['A treasure chest', 'A keyboard', 'A piano bench', 'A treehouse'],
    answer: 1,
    hint: 'You might be typing on one right now!',
  },
  {
    subject: 'Pattern Lab',
    prompt: 'What number comes next in this secret fort code?  3, 6, 12, 24, ___',
    choices: ['30', '36', '48', '42'],
    answer: 2,
    hint: 'Each number doubles the one before it!',
  },
  {
    subject: 'Science Spark',
    prompt: 'Which planet in our solar system is famous for its giant icy rings?',
    choices: ['Mars', 'Mercury', 'Saturn', 'Venus'],
    answer: 2,
    hint: 'Its name starts with S and you can see its rings through a telescope!',
  },
  {
    subject: 'Quick Math',
    prompt: 'Dinner is at 6:00. If it is 5:35 right now, how many minutes until dinner?',
    choices: ['15 minutes', '25 minutes', '35 minutes', '20 minutes'],
    answer: 1,
    hint: 'Count up from 35 to 60: 35 + 5 = 40, plus 20 more!',
  },
  {
    subject: 'Word Craft',
    prompt: 'Which word is a synonym (means almost the same thing) as "enormous"?',
    choices: ['Tiny', 'Gigantic', 'Quiet', 'Speedy'],
    answer: 1,
    hint: 'Think about the size of a T-Rex or a whale!',
  },
];

export const DAD_CHECKINS = {
  messyTable: {
    line: 'Hey kiddo! Dinner is getting close—can you clear your art supplies off the table?',
    options: [
      { id: 'clear', label: 'On it! (Quick-stash 1 item)', effect: 'stash' },
      { id: 'negotiate', label: 'Can I have 30 extra seconds?', effect: 'time' },
      { id: 'showFort', label: 'Wait—check out my fort first!', effect: 'showFort' },
    ],
  },
  cleanTableNoHw: {
    line: 'Whoa, the table is spotless! Nice work. How is that homework page coming along?',
    options: [
      { id: 'doHw', label: 'Doing it right now!', effect: 'openHw' },
      { id: 'negotiate', label: 'One quick fort tweak first?', effect: 'time' },
      { id: 'showFort', label: 'Come see my Blanket Fort HQ!', effect: 'showFort' },
    ],
  },
  allGood: {
    line: 'Table clear AND homework done?! You’re a legend. Need an extra cookie for the fort?',
    options: [
      { id: 'cookie', label: 'Yes please! 🍪', effect: 'cookie' },
      { id: 'showFort', label: 'Inspect Fort HQ!', effect: 'showFort' },
    ],
  },
};

// ---------- Scene 2: Bath Time ----------

export const SCENES = [
  { id: 'fort', label: '⛺ Blanket Fort', room: 'Living Room' },
  { id: 'bath', label: '🛁 Bath Time', room: 'Bathroom' },
  { id: 'bed', label: '🛏️ Bedroom', room: 'Bedtime' },
];

export const BATH_TOYS = [
  {
    id: 'ducky',
    label: 'Rubber Ducky',
    startX: 112,
    startY: 222,
    w: 40,
    h: 34,
    color: '#facc15',
  },
  {
    id: 'boat',
    label: 'Toy Sailboat',
    startX: 162,
    startY: 218,
    w: 44,
    h: 36,
    color: '#ef4444',
  },
  {
    id: 'soap',
    label: 'Mega Bubbles',
    startX: 432,
    startY: 318,
    w: 34,
    h: 38,
    color: '#38bdf8',
  },
];

export const MOM_CHECKINS = {
  needsBath: {
    line: 'Bedtime is coming up! Ready to hop into the bubble bath and brush those teeth?',
    options: [
      { id: 'moreTime', label: 'Can I have 30 more seconds for bubbles?', effect: 'time' },
      { id: 'brushNow', label: 'Let me brush my teeth right now! 🪥', effect: 'openBrush' },
      { id: 'showBubbles', label: 'Look at all the bath toys I set up!', effect: 'showBath' },
    ],
  },
  almostDone: {
    line: 'Ooh, it smells minty-fresh in here! Don’t forget to wash hands and grab your cozy pajamas!',
    options: [
      { id: 'moreTime', label: 'Just 30 more seconds, Mom!', effect: 'time' },
      { id: 'showBubbles', label: 'Check out my bubble beard! 🫧', effect: 'showBath' },
    ],
  },
  allClean: {
    line: 'Squeaky clean, teeth sparkling, AND cozy pajamas on?! Story time is going to be awesome!',
    options: [
      { id: 'extraBubbles', label: 'Pop a few victory bubbles! 🫧', effect: 'bubbleParty' },
      { id: 'bedtime', label: 'Ready for bedtime! 🌙', effect: 'finish' },
    ],
  },
};

// ---------- Scene 3: Bedroom (Bedtime) ----------

export const BEDROOM_TOYS = [
  { id: 'ball', label: 'Soccer Ball', startX: 392, startY: 432, w: 34, h: 34, color: '#f8fafc' },
  { id: 'robot', label: 'Mini Robot', startX: 525, startY: 426, w: 34, h: 40, color: '#38bdf8' },
  { id: 'comic', label: 'Comic Book', startX: 646, startY: 434, w: 40, h: 30, color: '#f43f5e' },
];

export const BEDTIME_STORIES = [
  {
    id: 'spacecat',
    title: '🚀 Captain Whiskers in Space',
    blurb: 'A brave tabby cat builds a cardboard rocket, discovers a planet made of yarn, and naps on a warm moonbeam.',
  },
  {
    id: 'dragon',
    title: '🐉 The Dragon Who Sneezed Confetti',
    blurb: 'Barnaby the little green dragon couldn’t breathe fire—only rainbow sparkles—and became the kingdom’s best party planner!',
  },
  {
    id: 'treehouse',
    title: '🌳 The Secret Treehouse Map',
    blurb: 'Two friends follow glowing fireflies up an oak tree and find a library where every book whispers its own sound effects.',
  },
];

export const BEDROOM_CHECKINS = {
  messyRoom: {
    line: 'Lights out soon! Can you toss those floor toys in the chest and pack your backpack for tomorrow?',
    options: [
      { id: 'tidyOne', label: 'On it! (Quick-stash 1 toy)', effect: 'tidyToy' },
      { id: 'moreTime', label: 'Can I have 30 more seconds to read?', effect: 'time' },
      { id: 'showStars', label: 'Wait—check out my star lamp! ✨', effect: 'showStars' },
    ],
  },
  almostCozy: {
    line: 'Your room is looking super tidy! Have you picked a bedtime story or turned on your star projector?',
    options: [
      { id: 'pickStory', label: 'Let’s pick a story right now! 📖', effect: 'openStory' },
      { id: 'moreTime', label: 'Just 30 more seconds, please!', effect: 'time' },
      { id: 'showStars', label: 'Look at the glowing stars! ✨', effect: 'showStars' },
    ],
  },
  allCozy: {
    line: 'Toys put away, backpack packed, and story read! Sweet dreams, superstar!',
    options: [
      { id: 'petOnBed', label: 'Can my pet sleep on the bed? 🐾', effect: 'petOnBed' },
      { id: 'goodnight', label: 'Goodnight! 🌙', effect: 'finish' },
    ],
  },
};
