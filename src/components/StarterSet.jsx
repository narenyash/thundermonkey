import { useState } from 'react';
import Photo from './Photo.jsx';
import Water from './Water.jsx';
import BoardFinder from './BoardFinder.jsx';
import LazyVideo from './LazyVideo.jsx';
import { boardImage } from './ProductCard.jsx';
import { BOARDS, KIT } from '../data/shop.js';
import { SCHOOL_BOARDS } from '../data/content.js';
import { useShop } from '../ShopContext.jsx';
import { rupees, wa } from '../lib/format.js';

function lookup(name) {
  const b = BOARDS.find(x => x.name === name);
  if (b) return { name, price: b.price, note: `${b.min} to ${b.max} L, ${b.sizes}`, img: boardImage(b) };
  const k = KIT.find(x => x.name === name);
  if (k) return { name, price: k.price, note: k.note, img: k.img };
  const [, note, price] = SCHOOL_BOARDS.find(x => x[0] === name);
  return { name, price, note, img: '' };
}

/* Mounted with key={who}, so the ticks reset when the visitor changes. */
function SetBox() {
  const { person, setQty, setListOpen } = useShop();
  const [off, setOff] = useState([]);
  const items = person.set.map(([name, qty = 1]) => ({ ...lookup(name), qty, on: !off.includes(name) }));
  const on = items.filter(i => i.on);
  const sum = on.reduce((t, i) => t + i.price * i.qty, 0);
  const unpriced = on.filter(i => !i.price).map(i => i.name.toLowerCase());
  const total = sum ? rupees(sum) + (unpriced.length ? ' + ' + unpriced.join(', ') : '') : 'Ask for price';
  const ask = `Hi ThunderMonkey, I am ${person.chip}. Please confirm price and stock for this set:\n${on.map(i => `- ${i.qty} x ${i.name}`).join('\n')}`;

  return (
    <div className="setbox">
      <h2 id="setTitle">{person.setTitle}</h2>
      <p id="setNote">{person.setNote}</p>
      <div id="setItems">
        {items.map(i => (
          <button className="item" key={i.name} aria-pressed={i.on} onClick={() => setOff(i.on ? [...off, i.name] : off.filter(n => n !== i.name))}>
            <span className="thumb">{i.img && <><Water kind="water" /><Photo src={i.img} /></>}</span>
            <span className="what"><b>{i.qty > 1 ? `${i.qty} × ` : ''}{i.name}</b><small>{i.note}</small></span>
            <span className="cost">{i.price ? rupees(i.price * i.qty) : 'Ask'}</span>
          </button>
        ))}
      </div>
      <div className="sum"><span>Set total, from</span><b id="setTotal">{total}</b></div>
      <div className="row">
        <button className="btn main" id="setAdd" disabled={!on.length} onClick={() => { on.forEach(i => setQty(i.name, i.price, i.qty)); setListOpen(true); }}>Add set to my list</button>
        <a className="btn wa" id="setAsk" href={wa(ask)} target="_blank" rel="noopener noreferrer">Ask about this set</a>
      </div>
    </div>
  );
}

export default function StarterSet({ filmRef }) {
  const { who, person } = useShop();
  return (
    <section id="deal">
      <div className="duo">
        <div className="film" ref={filmRef}>
          <LazyVideo name="close" />
          <p id="filmLine">{person.film}</p>
        </div>
        <BoardFinder key={who} />
      </div>
      <div className="wrap">
        <Water />
        <div className="dealgrid"><SetBox key={who} /></div>
      </div>
    </section>
  );
}
