import { useState } from 'react';
import AddButton from './AddButton.jsx';
import Photo from './Photo.jsx';
import Water from './Water.jsx';
import { PHOTOS } from '../data/shop.js';
import { SCHOOL_BOARDS } from '../data/content.js';
import { useShop } from '../ShopContext.jsx';
import { rupees } from '../lib/format.js';

const EXTRA = [['Surf Wide P2 Basic', '80.9 to 109.6 L softboard for early lessons', 46500], ['Funboard Protech', 'For students ready to move on', 42000], ['HIT Cruiser', 'Paddleboard for programmes and rentals', 90000], ['Rescue Board', 'For lifeguard and event teams', 99000]];
const STEPS = [['Tell us about your school', 'Location, student numbers, lesson format, current boards.'], ['We narrow the direction', 'The likely mix and the main gaps.'], ['You review it', 'Products, quantities, pricing and availability.'], ['Confirm the order', 'Delivery needs and future replacements.']];

export default function FleetPlanner() {
  const { setQty, setListOpen } = useShop();
  const [students, setStudents] = useState(12);
  const total = students + Math.max(2, Math.ceil(students * 0.15));
  const a = Math.round(total * 0.3), b = Math.round(total * 0.45);
  const counts = [a, b, total - a - b];
  const cost = counts.reduce((s, c, i) => s + c * SCHOOL_BOARDS[i][2], 0);

  return (
    <section id="path">
      <Water />
      <div className="wrap">
        <h2 id="pathTitle">Build your school fleet</h2>
        <div className="split">
          <div>
            <label htmlFor="students">Students in one session: <b id="studentsOut">{students}</b></label>
            <input id="students" type="range" min="4" max="40" value={students} onChange={e => setStudents(+e.target.value)} />
            <div id="mix">
              {SCHOOL_BOARDS.map(([name, note, price], i) => (
                <div className="line" key={name}><b className="count">{counts[i]}×</b><span><b>{name}</b><small>{note}, {rupees(price)} each</small></span></div>
              ))}
              <p className="total">{total} boards, about {rupees(cost)} at listed prices</p>
              <button className="btn main" id="fleetAdd" onClick={() => { SCHOOL_BOARDS.forEach(([name, , price], i) => setQty(name, price, counts[i])); setListOpen(true); }}>Put this fleet in my list</button>
            </div>
            <p className="note">A starting point: one board per student plus spares. ThunderMonkey confirms the final plan.</p>
          </div>
          <div>
            <Photo className="photo" src={PHOTOS.line} alt="Boards lined up on the beach" />
            <h3 className="sub">Add to the fleet</h3>
            <ul className="rows">
              {EXTRA.map(([name, text, price]) => (
                <li key={name}><span><b>{name}</b><small>{text}, from {rupees(price)}</small></span><AddButton name={name} price={price} /></li>
              ))}
            </ul>
          </div>
        </div>
        <ol className="steps">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </div>
    </section>
  );
}
