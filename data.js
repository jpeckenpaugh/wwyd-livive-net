// Game data for What Would You Do?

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

export const BACKPACK_COLORS = [
  { id: 'blue', name: 'Ocean Blue', color: '#3b82f6', accent: '#93c5fd', pocket: '#1d4ed8' },
  { id: 'pink', name: 'Bubble Pink', color: '#ec4899', accent: '#f9a8d4', pocket: '#be185d' },
  { id: 'purple', name: 'Galaxy Purple', color: '#8b5cf6', accent: '#c4b5fd', pocket: '#6d28d9' },
  { id: 'green', name: 'Forest Green', color: '#10b981', accent: '#6ee7b7', pocket: '#047857' },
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
    line: 'Table clear AND homework done?! You’re a legend. Ready to eat dinner with us?',
    options: [
      { id: 'dinner', label: 'Yes! Dinner with family 🍽️', effect: 'dinner' },
      { id: 'cookie', label: 'One cookie first! 🍪', effect: 'cookie' },
      { id: 'showFort', label: 'Inspect Fort HQ!', effect: 'showFort' },
    ],
  },
};

export const SCENES = [
  { id: 'fort', label: '⛺ Living Room', room: 'Living Room' },
  { id: 'playground', label: '🛝 Playground', room: 'Playground' },
  { id: 'school', label: '🏫 School', room: 'School' },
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
    pages: [
      {
        emoji: '🚀🐱',
        text: 'Captain Whiskers the cat found a cardboard box. "This is not a box," she said. "This is a rocket ship!"',
      },
      {
        emoji: '🧶🪐',
        text: 'She zoomed to a planet made of giant yarn balls. A space mouse waved and squeaked, "Want to race?"',
        choices: [
          { label: 'Race the space mouse! 🏁', next: 2, reaction: 'Whiskers zoomed super fast!' },
          { label: 'Ask to explore together 🤝', next: 3, reaction: 'Teamwork makes space cozy!' },
        ],
      },
      {
        emoji: '🏁🌟',
        text: 'Whiskers raced around a yarn ring and won by a whisker! The space mouse cheered and gave her a shiny sticker.',
        ending: 'Captain Whiskers curled up on a warm moonbeam, purring proudly. The end. 🌙',
      },
      {
        emoji: '🧭✨',
        text: 'Whiskers and the space mouse explored together and found a secret cave full of glow-in-the-dark yarn.',
        ending: 'They built a cozy yarn nest and watched the stars twinkle. Best space adventure ever. 🌙',
      },
    ],
  },
  {
    id: 'dragon',
    title: '🐉 The Dragon Who Sneezed Confetti',
    pages: [
      {
        emoji: '🐉🎈',
        text: 'Barnaby the little dragon wanted to breathe fire like the big dragons. But every time he tried... ACHOO! Confetti!',
      },
      {
        emoji: '😕🌈',
        text: 'A village birthday party was about to be ruined because the balloons would not blow up. Barnaby had an idea.',
        choices: [
          { label: 'Help with a confetti sneeze! 🎊', next: 2, reaction: 'Achoo! Sparkly confetti everywhere!' },
          { label: 'Try one more tiny fire puff 🔥', next: 3, reaction: 'He tried... but got glitter instead!' },
        ],
      },
      {
        emoji: '🎉🥳',
        text: 'Barnaby sneezed a rainbow storm of confetti! The balloons popped up, the music started, and everyone laughed with joy.',
        ending: 'Barnaby became the kingdom’s official Party Dragon. The end. 🌙',
      },
      {
        emoji: '✨🎂',
        text: 'A tiny puff came out with glittery sparkles that lit the birthday candles perfectly. Everyone clapped!',
        ending: 'Barnaby learned his special sparkle was exactly what the world needed. The end. 🌙',
      },
    ],
  },
  {
    id: 'treehouse',
    title: '🌳 The Secret Treehouse Map',
    pages: [
      {
        emoji: '🗺️🌳',
        text: 'Two friends found an old map in a library book. It pointed to a giant oak tree behind the playground.',
      },
      {
        emoji: '✨🪜',
        text: 'Fireflies formed a glowing arrow up the tree trunk. At the top was a tiny door with two buttons: blue and gold.',
        choices: [
          { label: 'Press the blue button 🔵', next: 2, reaction: 'The treehouse filled with ocean sounds!' },
          { label: 'Press the gold button 🟡', next: 3, reaction: 'The treehouse lit up like a star!' },
        ],
      },
      {
        emoji: '🌊📚',
        text: 'Inside, the books whispered ocean stories and the floor felt like a gentle boat. A friendly owl read aloud.',
        ending: 'The friends promised to visit the Secret Treehouse every weekend. The end. 🌙',
      },
      {
        emoji: '⭐📖',
        text: 'Inside, the ceiling became a star map. Every book glowed when opened and told a story with funny sound effects.',
        ending: 'The friends giggled until they got sleepy, then climbed down under the moon. The end. 🌙',
      },
    ],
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

// ---------- Playground ----------

export const PLAYGROUND_ACTIVITIES = [
  { id: 'slide', label: 'Slide', x: 170, y: 280, w: 120, h: 160, emoji: '🛝' },
  { id: 'swing', label: 'Swings', x: 390, y: 250, w: 150, h: 190, emoji: '🎠' },
  { id: 'sandbox', label: 'Sandbox', x: 620, y: 360, w: 170, h: 90, emoji: '🏖️' },
];

export const PLAYGROUND_CHECKINS = {
  start: {
    line: "Playtime! Want to try the slide, swings, or sandbox before we head out?",
    options: [
      { id: 'play', label: 'Let’s play! 🛝', effect: 'showPlayground' },
      { id: 'moreTime', label: 'Five more minutes please!', effect: 'time' },
    ],
  },
  allDone: {
    line: 'You played on everything! What a fun playground day. Ready for the next adventure?',
    options: [
      { id: 'goSchool', label: 'Let’s go to school! 🏫', effect: 'goSchool' },
      { id: 'goHome', label: 'Drive home 🚗', effect: 'driveHome' },
    ],
  },
};

// ---------- School / Teacher ----------

export const SCHOOL_ACTIVITIES = [
  { id: 'board', label: 'Chalkboard', x: 250, y: 170, w: 220, h: 130, emoji: '🧑‍🏫' },
  { id: 'desk', label: 'My Desk', x: 420, y: 350, w: 150, h: 90, emoji: '📚' },
  { id: 'cubby', label: 'Backpack Cubby', x: 760, y: 300, w: 110, h: 150, emoji: '🎒' },
];

export const TEACHER_PROMPTS = [
  {
    id: 'kindness',
    line: 'Teacher: "Good morning! What is a kind thing to do when a classmate drops their crayons?"',
    choices: [
      { label: 'Help pick them up 🤝', correct: true, reply: 'Teacher: "Exactly! Kindness makes our class awesome."' },
      { label: 'Laugh and walk away', correct: false, reply: 'Teacher: "Hmm, let’s try a kinder choice next time."' },
      { label: 'Hide them', correct: false, reply: 'Teacher: "Not quite. Helping is the kind move."' },
    ],
  },
  {
    id: 'spelling',
    line: 'Teacher: "Spelling time! Which word is spelled correctly?"',
    choices: [
      { label: 'frend', correct: false, reply: 'Teacher: "Close! Try again: friend."' },
      { label: 'friend', correct: true, reply: 'Teacher: "Yes! F-R-I-E-N-D. Great job!"' },
      { label: 'freind', correct: false, reply: 'Teacher: "Almost. The correct spelling is friend."' },
    ],
  },
  {
    id: 'math',
    line: 'Teacher: "Math warm-up: If you have 5 crayons and get 3 more, how many do you have?"',
    choices: [
      { label: '7', correct: false, reply: 'Teacher: "So close! 5 + 3 = 8."' },
      { label: '8', correct: true, reply: 'Teacher: "Perfect! 5 + 3 = 8."' },
      { label: '9', correct: false, reply: 'Teacher: "A little high. 5 + 3 = 8."' },
    ],
  },
];

export const SCHOOL_CHECKINS = {
  start: {
    line: 'Teacher: "Welcome to class! Hang up your backpack and come say hi."',
    options: [
      { id: 'hi', label: 'Hi Teacher! 👋', effect: 'teacherTalk' },
      { id: 'moreTime', label: 'I need a second...', effect: 'time' },
    ],
  },
  done: {
    line: 'Teacher: "Great school day! Your backpack is ready. Time to head home."',
    options: [
      { id: 'driveHome', label: 'Drive home with parents 🚗', effect: 'driveHome' },
      { id: 'play', label: 'Playground first 🛝', effect: 'goPlayground' },
    ],
  },
};

// ---------- Dinner ----------

export const DINNER_STEPS = [
  { id: 'set', label: 'Set the plates 🍽️', doneLabel: 'Plates set!' },
  { id: 'serve', label: 'Serve the food 🥘', doneLabel: 'Food served!' },
  { id: 'eat', label: 'Eat with parents 🍝', doneLabel: 'Yummy dinner!' },
];

export const DINNER_LINES = [
  'Mom: "How was your day? My favorite part was seeing you."',
  'Dad: "I love family dinner. What made you smile today?"',
  'Mom: "You worked hard today. I am proud of you."',
  'Dad: "Pass the giggles please! ...and maybe the noodles."',
];

export const BREAKFAST_STEPS = [
  { id: 'set', label: 'Set breakfast table 🥣', doneLabel: 'Table set!' },
  { id: 'serve', label: 'Pour cereal & fruit 🍓', doneLabel: 'Breakfast served!' },
  { id: 'eat', label: 'Eat breakfast with parents 🥞', doneLabel: 'Yummy breakfast!' },
];

export const LUNCH_STEPS = [
  { id: 'tray', label: 'Get lunch tray 🍎', doneLabel: 'Tray ready!' },
  { id: 'sit', label: 'Sit with friends 🧃', doneLabel: 'Found a seat!' },
  { id: 'eat', label: 'Eat lunch 🥪', doneLabel: 'Lunch finished!' },
];

export const MEAL_LINES = {
  breakfast: [
    'Mom: "Good morning! Pancakes or cereal today?"',
    'Dad: "A good breakfast helps your brain for school!"',
    'Mom: "Don\'t forget a sip of water too."',
  ],
  lunch: [
    'Teacher: "Enjoy your lunch, everyone!"',
    'Friend: "Want to sit together?"',
    'You: "This sandwich is perfect after recess planning!"',
  ],
};

export const DAY_PLAN = [
  { id: 'wake', label: 'Wake Up', scene: 'bed', hint: 'Good morning! It’s a school day. Tap the floor to climb out of bed.' },
  { id: 'ready', label: 'Get Ready', scene: 'bath', hint: 'Time to freshen up. Brush at the mirror and wash your hands at the sink.' },
  { id: 'dress', label: 'Get Dressed', scene: 'bed', hint: 'All clean! Tap the wardrobe to swap your star pajamas for school clothes.' },
  { id: 'breakfast', label: 'Breakfast', scene: 'fort', hint: 'Breakfast is ready. Join your family and help set the table.' },
  { id: 'drive_school', label: 'Drive to School', scene: 'school', hint: 'Buckle up and go to school.' },
  { id: 'school', label: 'School Time', scene: 'school', hint: 'Teacher, desk, and cubby.' },
  { id: 'lunch', label: 'Lunch', scene: 'school', hint: 'Eat lunch at school.' },
  { id: 'playground', label: 'Recess', scene: 'playground', hint: 'Play on the playground.' },
  { id: 'drive_home', label: 'Drive Home', scene: 'fort', hint: 'Drive back home.' },
  { id: 'dinner', label: 'Dinner & Free Time', scene: 'fort', hint: 'Eat dinner with parents and relax.' },
  { id: 'evening_bath', label: 'Evening Bath (Optional)', scene: 'bath', hint: 'Bath/PJs if you want.' },
  { id: 'bedtime', label: 'Bedtime', scene: 'bed', hint: 'The stars are out. Choose a story, then climb under the quilt.' },
];

