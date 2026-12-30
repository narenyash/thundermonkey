import { useEffect, useRef, useState } from 'react';
import Photo from './Photo.jsx';
import { boardImage } from './ProductCard.jsx';
import { LEVELS, WAVES, kitFor, matchBoards } from '../lib/match.js';
import { useShop } from '../ShopContext.jsx';
import { rupees, wa } from '../lib/format.js';

const START = { learn: 'new', first: 'beginner', better: 'intermediate', school: 'new' };

/* Eases from the old number to the new one. */
function useTween(value) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const a = from.current, start = performance.now();
    let frame;
    const step = now => {
      const t = Math.min(1, (now - start) / 600), v = a + (value - a) * (1 - (1 - t) ** 3);
      from.current = v;
      setShown(v);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return Math.round(shown);
}

/* Two identical halves, so sliding it by one half loops without a jump. */
function wavePath(h) {
  let d = 'M0 30';
  for (let x = 0; x < 1600; x += 200) d += ` q50 ${-h} 100 0 t100 0`;
  return d;
}

function Choice({ label, options, value, onChange }) {
  return (
    <div className="ask">
      <span>{label}</span>
      <div role="group" aria-label={label}>
        {Object.entries(options).map(([k, o]) => <button key={k} aria-pressed={k === value} onClick={() => onChange(k)}>{o.label}</button>)}
      </div>
    </div>
  );
}

export default function BoardFinder() {
  const { who, list, setQty, setListOpen } = useShop();
  const [kg, setKg] = useState(70);
  const [level, setLevel] = useState(START[who]);
  const [waves, setWaves] = useState('small');
  const [picked, setPicked] = useState(null);

  const { target, boards, far } = matchBoards({ kg, level, waves });
  const board = boards.find(b => b.name === picked) || boards[0];
  const litres = useTween(target);
  const items = [{ name: board.name, price: board.price }, ...kitFor(level)];
  const sum = items.reduce((t, i) => t + i.price, 0);
  const unpriced = items.filter(i => !i.price).map(i => (i.name === board.name ? 'board price' : i.name.toLowerCase()));
  const added = items.every(i => list.some(x => x.name === i.name));
  const message = `Hi ThunderMonkey, I weigh ${kg} kg, I am ${LEVELS[level].says} and I surf ${waves} waves. Please confirm this starter kit:\n${items.map(i => `- ${i.name}`).join('\n')}`;

  function addKit() {
    items.forEach(i => { if (!list.some(x => x.name === i.name)) setQty(i.name, i.price, 1); });
    setListOpen(true);
  }

  return (
    <div className="fit" id="finder2">
      <div className="fit-ask">
        <h2>Find your board</h2>
        <div className="ask">
          <label htmlFor="fit-kg">Your weight <b>{kg} kg</b></label>
          <input id="fit-kg" type="range" min="35" max="120" value={kg} style={{ '--fill': `${(kg - 35) / 85 * 100}%` }} onChange={e => { setKg(+e.target.value); setPicked(null); }} />
        </div>
        <Choice label="Your level" options={LEVELS} value={level} onChange={v => { setLevel(v); setPicked(null); }} />
        <Choice label="Your usual waves" options={WAVES} value={waves} onChange={v => { setWaves(v); setPicked(null); }} />
      </div>

      <div className="fit-answer">
        <svg className="fit-wave" viewBox="0 0 1600 60" preserveAspectRatio="none" aria-hidden="true">
          <path style={{ d: `path("${wavePath(WAVES[waves].height)} V60 H0 Z")` }} d={`${wavePath(WAVES[waves].height)} V60 H0 Z`} />
        </svg>
        <div className="fit-inner">
          <p className="fit-litres" aria-live="polite"><span>Start around</span><b>{litres}</b><span>litres</span></p>
          {far && <p className="fit-note">No listed board is close to this volume. Ask us before you choose.</p>}

          <div className="fit-boards" key={`${level}-${waves}-${boards.map(b => b.name).join()}`}>
            {boards.map((b, i) => (
              <button key={b.name} style={{ '--i': i }} aria-pressed={b.name === board.name} onClick={() => setPicked(b.name)}>
                <span className="pic"><Photo src={boardImage(b)} /></span>
                <b>{b.name}</b>
                <small>{b.min} to {b.max} L</small>
                <small>{b.price ? 'From ' + rupees(b.price) : 'Ask for price'}</small>
              </button>
            ))}
          </div>

          <h3>Your starter kit</h3>
          <p className="fit-why">{LEVELS[level].why}</p>
          <ul key={board.name + level}>
            {items.map((i, n) => <li key={i.name} style={{ '--i': n }}><span>{i.name}</span><b>{i.price ? rupees(i.price) : 'Ask'}</b></li>)}
          </ul>
          <p className="fit-total"><span>Kit total, from</span><b>{sum ? rupees(sum) : 'Ask for price'}{sum && unpriced.length ? ` + ${unpriced.join(', ')}` : ''}</b></p>
          <div className="fit-row">
            <button onClick={addKit}>{added ? 'Kit is in my list' : 'Add kit to my list'}</button>
            <a href={wa(message)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
          </div>
          <p className="fit-note">A starting suggestion based on litres. ThunderMonkey confirms the fit before you order.</p>
        </div>
      </div>
    </div>
  );
}
