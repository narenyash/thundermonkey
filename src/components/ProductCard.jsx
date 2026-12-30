import AddButton from './AddButton.jsx';
import Photo from './Photo.jsx';
import Water from './Water.jsx';
import { media, rupees } from '../lib/format.js';

export const boardImage = b => (b.name === 'Sleep Walker Elements' ? media('sleep.png') : b.img);

export default function ProductCard({ board: b, inSet }) {
  const specs = [['Volume', `${b.min} to ${b.max} L`], ['Length', b.sizes], ['Level', b.ability], ['Waves', b.waves]].filter(s => s[1]);
  return (
    <article className="card">
      <div className="shot"><Water kind="water" /><Photo src={boardImage(b)} alt={b.name} /></div>
      {inSet && <span className="tag">In your set</span>}
      <h3>{b.name}</h3>
      <p className="price">{b.price ? rupees(b.price) + (b.high ? ' to ' + rupees(b.high) : '') : 'Ask for price'}</p>
      <dl>{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="row">
        <AddButton name={b.name} price={b.price} />
        <a href={b.url} target="_blank" rel="noopener noreferrer">Full details</a>
      </div>
    </article>
  );
}
