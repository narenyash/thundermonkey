// One story per reason a visitor comes. Wording is for the client to approve.
export const PEOPLE = {
  learn: {
    setTitle: 'Your first-wave set', setNote: 'For when your lessons are going well.', film: 'Stand up once. Then again.', set: [['Funboard EVO-Tech'], ['Surf leash'], ['Dry bag']],
    pick: 'I want to learn to surf', sub: 'Never stood on a board', dive: 'Your first wave starts here', chip: 'learning to surf',
    cta: 'Ask us about lessons', filter: 'soft', boards: 'Boards people start on', anatomy: true,
  },
  first: {
    setTitle: 'Your first board set', setNote: 'A hardboard that is forgiving, plus what protects it.', film: 'Your own board, every session.', set: [['Funboard Elements'], ['Surf leash'], ['NSP tail pad'], ['Surf travel bag 8 mm']],
    pick: 'I want my first board', sub: 'I have had lessons', dive: 'A board that is yours', chip: 'buying a first board',
    cta: 'Help me pick my first board', filter: 'fun', boards: 'Choose your first board', anatomy: true,
  },
  better: {
    setTitle: 'Your upgrade set', setNote: 'One step sharper. Keep the change small.', film: 'Change one thing. Feel the difference.', set: [['Speed Line HDT'], ['Surf leash'], ['NSP tail pad'], ['Surf travel bag 8 mm']],
    pick: 'I want to surf better', sub: 'I ride green waves', dive: 'Change one thing', chip: 'surfing better',
    cta: 'Compare boards with me', filter: 'fish', boards: 'Shapes to progress on', anatomy: true,
  },
  school: {
    setTitle: 'Your school starter set', setNote: 'For 12 students a session, with spares. Change quantities in your list, or size the fleet below.', film: 'More boards in the water.', set: [['MF Surf School XL 9\'0"', 4], ['MF Surf School XL 8\'0"', 6], ['MF Surf School XL 7\'6"', 4], ['Surf leash', 14]],
    pick: 'I run a surf school', sub: 'Or a rental or club', dive: 'A fleet built for busy days', chip: 'equipping a surf school',
    cta: 'Send my fleet enquiry', filter: 'soft', boards: 'Progression boards for your students', anatomy: false,
  },
};
export const PARTS = [
  { title: 'Length', text: 'More length paddles faster and catches waves earlier. Less length turns more easily.', anchor: { u: 0.9, side: 0, up: 1 }, view: { tip: Math.PI / 2, roll: 0, lean: -0.5, zoom: 1.0 } },
  { title: 'Volume', text: 'Litres of foam inside the board. More litres mean more float under you.', anchor: { u: 0.05, side: 0.9, up: 0.5 }, view: { tip: 1.05, roll: 0.85, lean: -0.85, zoom: 1.08 } },
  { title: 'Rocker and rails', text: 'The curve from nose to tail and the shape of the edges decide how it drops in and holds a turn.', anchor: { u: 0.72, side: 0, up: -1 }, view: { tip: Math.PI / 2, roll: Math.PI / 2, lean: -1.48, zoom: 1.12 } },
  { title: 'Fins', text: 'Fins grip the water. Their number and size change how loose or steady the board feels.', anchor: { u: -0.78, side: 0, up: -2 }, view: { tip: -1.1, roll: 0.25, lean: 2.5, zoom: 1.25 } },
];
export const SCHOOL_BOARDS = [
  ['MF Surf School XL 9\'0"', '130 L, the workhorse', 42000],
  ['MF Surf School XL 8\'0"', '98.5 L, the all-rounder', 40000],
  ['MF Surf School XL 7\'6"', '94.86 L, groms and improvers', 38000],
];
