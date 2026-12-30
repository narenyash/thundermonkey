// Product details read from thundermonkey.in on 29 December 2026.
export const SITE = 'https://thundermonkey.in';
export const PHONE = '919740210101';

const U = SITE + '/wp-content/uploads/';
// name, category, min litres, max litres, price from, slug, image
export const BOARDS = [
  ['Hybrid Elements', 'fish', 25.3, 51.9, 42000, 'elements-hybrid', '2024/08/Hybrid-Elements-White-Deck.webp'],
  ['Funboard Elements', 'fun', 42.1, 54.4, 46000, 'funboard-elements', '2024/08/taildip.webp'],
  ['Double Up Protech', 'fun', 72, 85, 52000, 'double-up', '2024/08/1600x1600_Protech_Double_Up_White_Deck.webp'],
  ['Tinder-D8 CSE', 'short', 25.9, 47.9, 42000, 'tinder_d8-cse', '2024/08/5_10-Tinder-D8-CSE-deck.webp'],
  ['Butter Knife CSE', 'long', 55, 64.5, 68900, 'butter-knife-cse', '2024/08/1600x1600-CSE-8_6_-Butter-Knife-Deck.webp'],
  ['Volume Midlength CSE', 'fun', 38.1, 47.5, 52000, 'volume-midlength', '2026/01/1600x1600-Midlength-Volume-3in1.webp'],
  ['Sleep Walker HDT', 'long', 70.5, 93.4, 56000, 'sleepwalker-hdt-elements-longboard', '2025/12/1600x1600-Sleepwalker-9_4-Blue-HDT-Deck.webp'],
  ['Double Vision Elements', 'fish', 31, 47.8, 48000, 'double-vision-elements', '2025/10/1600x1600-Double-Vision-5_11-White-Elements-3in1.webp'],
  ['Funboard EVO-Tech', 'soft', 42.1, 54.4, 47000, 'funboard-evo-tech', '2025/10/1600x1600-Funboard-7_2-EVO-Tech-3in1.webp'],
  ['Hooligan CocoFlax', 'long', 61.3, 69.8, 58000, 'nsp-hooligan-cocoflax', '2025/07/1600x1600_Hooligan_8_4x22_CocoFlax_3in1.webp'],
  ['Speed Line HDT', 'fun', 49.5, 58.8, 54000, 'nsp-hdt-speedline', '2025/07/NSP-Speed-Line-HDT-Yellow-Deck.webp'],
  ['Fish Elements', 'fish', 28.1, 51.3, 46000, 'elements-hdt-fish', '2025/07/front-deck.webp'],
  ['Sleep Walker Elements', 'long', 78.1, 93.4, 56000, 'nsp-sleep-walker-elements', '2024/08/1600x1600_Sleep_Walker_9_6_Sea_mist_Elemants_Deck.webp'],
  ['Fighting Fish PU', 'fish', 31.2, 36.6, 45000, 'pu-fighting-fish', '2024/08/PU_Clear_Fighting_Fish_Deck.webp'],
  ['Sundowner', 'soft', 45, 86, 0, 'nsp-sundowner', '2024/08/8_0-Sundowner-deck.webp'],
  ['Longboard Protech', 'long', 56.9, 73.2, 48000, 'protech-longboard', '2024/08/8_6_x22_1-4-Protech-Longboard-Red_Deck-scaled-1.webp'],
  ['Funboard Protech', 'fun', 42.1, 54.4, 42000, 'protech-funboard', '2024/08/Protech_Funboard_White_Deck.webp'],
  ['Fish Protech', 'fish', 28.1, 43.7, 40000, 'protech-fish', '2024/08/1600x1600_Fish_White_Protech_Deck.webp'],
].map(([name, cat, min, max, price, slug, img]) => ({ name, cat, min, max, price, url: `${SITE}/product/${slug}/`, img: U + img }));

// price up to, ability, waves, listed sizes: read from each product page
const MORE = {
  'elements-hybrid': [48000, 'Intermediate', '1 to 6 ft', "5'6 to 6'4"], 'funboard-elements': [50000, 'All levels', '1 to 6 ft', "6'8 to 7'6"],
  'double-up': [54000, 'All levels', '1 to 6 ft', "7'4 to 8'4"], 'tinder_d8-cse': [52000, 'Intermediate', '', "5'6 to 6'2"],
  'butter-knife-cse': [71900, 'All levels', '1 to 6 ft', "8'0 to 8'6"], 'volume-midlength': [60000, 'Intermediate', '1 to 6 ft', "6'6 to 7'2"],
  'sleepwalker-hdt-elements-longboard': [64000, 'All levels', '1 to 6 ft', "9'2 to 10'0"], 'double-vision-elements': [54000, 'Intermediate', '', "5'6 to 6'5"],
  'funboard-evo-tech': [53000, 'All levels', '1 to 6 ft', "6'8 to 7'6"], 'nsp-hooligan-cocoflax': [60000, 'All levels', '1 to 6 ft', "8'4 to 9'0"],
  'nsp-hdt-speedline': [60000, 'Intermediate', '2 to 6 ft', "7'2 to 7'10"], 'nsp-sleep-walker-elements': [60000, 'All levels', '1 to 6 ft', "9'4 to 10'0"],
  'pu-fighting-fish': [49500, 'Intermediate', '1 to 5 ft', "6'0 to 6'6"], 'nsp-sundowner': [0, 'Progressing', '1 to 5 ft', ''],
  'protech-longboard': [52000, 'All levels', '1 to 6 ft', "8'0 to 9'0"], 'protech-funboard': [47000, 'All levels', '1 to 6 ft', "6'8 to 7'6"],
  'protech-fish': [46000, 'All levels', '1 to 6 ft', "5'6 to 6'8"],
};
for (const b of BOARDS) { const [high, ability, waves, sizes] = MORE[b.url.split('/product/')[1].replace('/', '')] || []; Object.assign(b, { high, ability, waves, sizes }); }

// name, what it is for, price from, image
export const KIT = [
  ['Surf leash', '7 mm urethane cord. Keeps your board with you.', 2600, '2024/08/NSP-surf-Leash-main-image.webp'],
  ['NSP tail pad', 'Grip and a reference point for your back foot.', 3000, '2024/08/Traction_Pad_Night_Blue_01.webp'],
  ['Surf travel bag 8 mm', 'Padding for trains, trucks and flights.', 9000, '2024/08/Sup-travel-8mm-e1596451035344.jpg'],
  ['Dry bag', 'Fused seams for clothes and small essentials.', 0, '2024/08/drybag10la-1.webp'],
].map(([name, note, price, img]) => ({ name, note, price, img: U + img }));
export const PHOTOS = { rider: U + '2026/09/saumya-4.webp', line: U + '2026/11/Surf-Schools-%E2%80%93-boards-lined-on-the-beach.webp', warmup: U + '2026/11/Surf-Schools-warm-up-line.webp' };
