// All the words, links and pictures on the Lemar home page.
const SITE = 'https://lemar.legavision.et';
const shot = (name: string) => `${SITE}/landing/${name}.webp`;

export const LINKS = {
  site: SITE + '/',
  play: SITE + '/games',
  schoolsEmail: '', // add an address to show the "Schools and partners" link
};

export const HERO = {
  wordmark: 'Lemar',
  issue: '6 games',
  title: 'ANY LESSON\nINTO A GAME',
  blurb: 'Upload a chapter, notes or a quiz. Lemar turns it into fast 3D games that students choose to play, on any phone, even offline.',
  primaryCta: 'Play now',
  secondaryCta: 'Try a question',
  credit: 'Free to play · Works offline · English and አማርኛ',
  hint: 'Tap the bubbles. They pop.',
};

export const MISSION = {
  bandTitle: 'LEARN IT.\nPLAY IT.',
  kicker: 'WHY LEMAR',
  meta: ['Grade 12 Biology', 'Amharic lessons', 'Offline-first', 'Low-cost Android'],
  title: 'Great learning games exist. Just not for most lessons, or most students.',
  body: 'A good learning game takes designers, developers and months of work, and it teaches one topic. Teachers already have the content. Lemar turns it into learning material once, then any game in the library can play it.',
  stats: [
    { value: '6', label: 'Game styles for every lesson' },
    { value: '100', label: 'Question Grade 12 Biology mock exam' },
    { value: '2', label: 'Languages: English and Amharic' },
    { value: '0', label: 'Data needed after the first visit' },
  ],
};

export type Game = { title: string; summary: string; detail?: string; image?: string; focus?: string };
export const GAMES: Game[] = [
  { title: 'Runner', summary: 'Race down a countryside road to the gate with the right answer.', detail: 'Jump fences, slide under cloths and dodge donkey carts, then run through the gate with the right answer.', image: shot('runner'), focus: '45%' },
  { title: 'Space Defender', summary: 'Blast the right answer out of the sky.', detail: 'Steer your ship under the right answer, then fire.', image: shot('shooter'), focus: '38%' },
  { title: 'Maze Escape', summary: 'Find the crystal with the right answer.', detail: 'Every mistake releases a monster that hunts you. Answer them all, then escape the hedge maze.', image: shot('maze'), focus: '58%' },
  { title: 'Sky Glider', summary: 'Hang-glide through the ring with the right answer.', detail: 'Fly golden hoop chains over a sunset sea, ride thermals up to high hoops, and dodge storms and eagles.', image: shot('glider'), focus: '48%' },
  { title: 'Glass Bridge', summary: 'Jump to the right panel before the clock runs out.', detail: 'Cross a glass bridge high above an arena. Wrong glass cracks and breaks under you.', image: shot('bridge'), focus: '52%' },
  { title: 'Lost Temple', summary: 'Sprint over a jungle gorge as hyenas give chase.', detail: 'Every fork is a question. Take the path with the right answer, or the bridge crumbles.', image: shot('temple'), focus: '50%' },
  { title: 'Story Adventure', summary: 'Every new style plays every lesson on day one.' },
  { title: 'Character Quest', summary: 'It will work with every lesson already in Lemar.' },
];

export const QUESTIONS = [
  { game: 'Space Defender', text: 'Highest mountain in Ethiopia?', options: ['Mount Entoto', 'Ras Dashen', 'Mount Bale'], answer: 1 },
  { game: 'Sky Glider', text: 'Hottest planet in our solar system?', options: ['Venus', 'Mercury', 'Mars'], answer: 0 },
  { game: 'Glass Bridge', text: 'Capital of Senegal?', options: ['Thiès', 'Touba', 'Dakar'], answer: 2 },
  { game: 'Runner', text: 'Capital of Kenya?', options: ['Mombasa', 'Nairobi', 'Kisumu'], answer: 1 },
];

export const STEPS = [
  { title: 'Upload any content', text: 'A PDF, Word or PowerPoint file, photos of pages, or pasted notes. Or simply type questions in.' },
  { title: 'Lemar finds what matters', text: 'AI drafts the questions from your upload. The teacher reviews and edits them before saving.' },
  { title: 'Pick the games', text: 'Six game styles for every lesson. Teachers choose one, or students pick their favourite.' },
  { title: 'Play, review, improve', text: 'A review of every miss, study notes and leaderboards. Class dashboards are next.' },
];

export const RULES = [
  { title: 'Preview, then play', text: 'Every lesson opens with its key answers, so students learn before they are tested.' },
  { title: 'Recall, not re-reading', text: 'Choosing an answer from memory builds stronger memories than reading notes again.' },
  { title: 'Instant feedback', text: 'Right or wrong is clear immediately, with the correct answer shown straight away.' },
  { title: 'Second chances', text: 'Missed questions return later in the session, then 1, 3, 7 and 21 days apart until they stick.' },
  { title: 'Challenge that grows', text: 'Time pressure and difficulty rise as students improve, and streaks reward consistency.' },
  { title: 'Reflection at the end', text: 'Every session ends with a review of what was missed and why, not just a score.' },
];

export const PLAYER_TYPES = [
  { name: 'Student', blurb: 'Practise until it sticks.', perks: ['Six game styles', 'Study notes', 'Leaderboards'], cta: 'Start playing', href: LINKS.play },
  { name: 'Teacher', blurb: 'Make a game in minutes.', perks: ['Upload a lesson', 'Review AI questions', 'Publish or keep private'], cta: 'Make a game', href: LINKS.play },
  { name: 'School', blurb: 'Your own curriculum.', perks: ['Your own lessons', 'Works offline', 'Low-cost phones'], cta: 'See the games', href: LINKS.play },
];
