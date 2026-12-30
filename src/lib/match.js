import { BOARDS, KIT } from '../data/shop.js';

/* Preview rules based on litres. ThunderMonkey should approve them before launch. */
export const LEVELS = {
  new: { label: 'Brand new', says: 'brand new', factor: 1.0, cats: ['soft', 'fun', 'long'], kit: ['Surf leash', 'Dry bag'], why: 'A leash keeps the board with you. No tail pad yet: you will not need it while learning to stand.' },
  beginner: { label: 'Beginner', says: 'a beginner', factor: 0.82, cats: ['soft', 'fun', 'long'], kit: ['Surf leash', 'Surf travel bag 8 mm'], why: 'A leash for the water and a padded bag for the ride to the beach.' },
  progressing: { label: 'Progressing', says: 'progressing', factor: 0.66, cats: ['fun', 'long', 'soft'], kit: ['Surf leash', 'NSP tail pad', 'Surf travel bag 8 mm'], why: 'A tail pad gives your back foot grip as you start to turn.' },
  intermediate: { label: 'Intermediate', says: 'intermediate', factor: 0.5, cats: ['fun', 'fish', 'long', 'short'], kit: ['Surf leash', 'NSP tail pad', 'Surf travel bag 8 mm'], why: 'Grip for harder turns, and protection for the board between sessions.' },
  experienced: { label: 'Experienced', says: 'experienced', factor: 0.4, cats: ['short', 'fish', 'fun'], kit: ['Surf leash', 'NSP tail pad', 'Surf travel bag 8 mm'], why: 'The working basics: leash, grip and a travel bag.' },
};
export const WAVES = { small: { label: 'Small', factor: 1.05, height: 5 }, medium: { label: 'Medium', factor: 1, height: 13 }, big: { label: 'Big', factor: 0.96, height: 22 } };

export function matchBoards({ kg, level, waves }) {
  const L = LEVELS[level];
  const target = kg * L.factor * WAVES[waves].factor;
  const boards = BOARDS.map(board => {
    const gap = Math.max(board.min - target, target - board.max, 0);
    const cat = L.cats.indexOf(board.cat);
    const score = (board.price ? 0 : 8) + gap * 2 + (cat < 0 ? 40 : cat * 2) + Math.abs((board.min + board.max) / 2 - target) * 0.15;
    return { board, score };
  }).sort((a, b) => a.score - b.score).slice(0, 3).map(x => x.board);
  // say so when the best board is still well away from the target
  const far = Math.max(boards[0].min - target, target - boards[0].max) > target * 0.12;
  return { target: Math.round(target), boards, far };
}

export const kitFor = level => LEVELS[level].kit.map(name => KIT.find(k => k.name === name));
