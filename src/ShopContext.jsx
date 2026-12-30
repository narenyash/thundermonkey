import { createContext, useContext, useMemo, useState } from 'react';
import { PEOPLE } from './data/content.js';

const Shop = createContext(null);
export const useShop = () => useContext(Shop);

/* Who the visitor is and their enquiry list. */
export function ShopProvider({ children }) {
  const [who, setWho] = useState('learn');
  const [chosen, setChosen] = useState(false);
  const [list, setList] = useState([]);
  const [listOpen, setListOpen] = useState(false);

  const value = useMemo(() => {
    // qty replaces the current quantity; zero or less removes the item
    const setQty = (name, price, qty) => setList(items => {
      if (qty <= 0) return items.filter(i => i.name !== name);
      return items.some(i => i.name === name)
        ? items.map(i => (i.name === name ? { ...i, qty } : i))
        : [...items, { name, price, qty }];
    });
    return {
      who, person: PEOPLE[who], chosen, list, setQty, listOpen, setListOpen,
      choose: k => { setWho(k); setChosen(true); },
    };
  }, [who, chosen, list, listOpen]);

  return <Shop.Provider value={value}>{children}</Shop.Provider>;
}
