import { useEffect, useRef } from 'react';
import { useShop } from '../ShopContext.jsx';
import { rupees, wa } from '../lib/format.js';

/* Many items, one WhatsApp message. */
export default function EnquiryList() {
  const { list, setQty, listOpen, setListOpen, person } = useShop();
  const panel = useRef(null);
  const count = list.reduce((s, i) => s + i.qty, 0);
  const total = list.reduce((s, i) => s + i.price * i.qty, 0);
  const message = `Hi ThunderMonkey, I am ${person.chip}. Please confirm stock, price and delivery for:\n${list.map(i => `- ${i.qty} x ${i.name}`).join('\n')}\nMy city: `;

  useEffect(() => { panel.current.inert = !listOpen; }, [listOpen]);
  useEffect(() => {
    const close = e => e.key === 'Escape' && setListOpen(false);
    addEventListener('keydown', close);
    return () => removeEventListener('keydown', close);
  }, [setListOpen]);

  return (
    <>
      {count > 0 && <button id="listBtn" key={count} className="pop" onClick={() => setListOpen(true)}>My list <b id="listCount">{count}</b></button>}
      <aside id="list" ref={panel} aria-label="My enquiry list" className={listOpen ? 'open' : ''}>
        <div className="head"><h3>My list</h3><button id="listClose" onClick={() => setListOpen(false)}>Close</button></div>
        <ul id="listItems">
          {list.length === 0 && <li>Your list is empty.</li>}
          {list.map(i => (
            <li key={i.name}>
              <span><b>{i.name}</b><small>{i.price ? 'from ' + rupees(i.price) : 'price on request'}</small></span>
              <span className="qty">
                <button aria-label={`One fewer ${i.name}`} onClick={() => setQty(i.name, i.price, i.qty - 1)}>−</button>
                {i.qty}
                <button aria-label={`One more ${i.name}`} onClick={() => setQty(i.name, i.price, i.qty + 1)}>+</button>
              </span>
            </li>
          ))}
        </ul>
        <p id="listTotal">{total ? `About ${rupees(total)} at starting prices` : ''}</p>
        <a className="btn main" id="listSend" href={wa(message)} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
        <p className="note">Nothing is charged. ThunderMonkey replies with stock, price and delivery.</p>
      </aside>
    </>
  );
}
