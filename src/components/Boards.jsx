import { useState } from 'react';
import ProductCard from './ProductCard.jsx';
import AddButton from './AddButton.jsx';
import Photo from './Photo.jsx';
import Water from './Water.jsx';
import { BOARDS, KIT } from '../data/shop.js';
import { useShop } from '../ShopContext.jsx';
import { rupees } from '../lib/format.js';

const CATS = [['all', 'All boards'], ['soft', 'Soft tops'], ['long', 'Longboards'], ['fun', 'Funboards and mids'], ['fish', 'Fish and hybrids'], ['short', 'Shortboards']];
const FIRST = 5;

export default function Boards() {
  const { person } = useShop();
  const [filter, setFilter] = useState('all');
  const [all, setAll] = useState(false);

  const inSet = name => person.set.some(s => s[0] === name);
  const rank = b => (inSet(b.name) ? 0 : b.cat === person.filter ? 1 : 2);
  const rows = BOARDS.filter(b => filter === 'all' || b.cat === filter).sort((a, b) => rank(a) - rank(b));

  return (
    <section id="boards">
      <Water />
      <div className="wrap">
        <h2 id="boardsTitle">{person.boards}</h2>
        <div id="filters" className="seg" role="group" aria-label="Board type">
          {CATS.map(([k, label]) => (
            <button key={k} aria-pressed={k === filter} onClick={() => { setFilter(k); setAll(false); }}>
              {label} <small>{BOARDS.filter(b => k === 'all' || b.cat === k).length}</small>
            </button>
          ))}
        </div>
        <div id="shelf" className="grid">
          {rows.slice(0, all ? rows.length : FIRST).map(b => <ProductCard key={b.name} board={b} inSet={inSet(b.name)} />)}
        </div>
        {rows.length > FIRST && <button id="more" className="btn ghost" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${rows.length}`}</button>}

        <h2 className="next">Do not leave the beach without these</h2>
        <div id="kit" className="grid">
          {KIT.map(k => (
            <article className="card" key={k.name}>
              <div className="shot"><Water kind="water" /><Photo src={k.img} alt={k.name} /></div>
              <h3>{k.name}</h3>
              <p>{k.note}</p>
              <p className="price">{k.price ? 'from ' + rupees(k.price) : 'Ask for price'}</p>
              <AddButton name={k.name} price={k.price} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
